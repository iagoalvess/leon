// Leon: Worker do Cloudflare. O Telegram chama o fetch (webhook); o cron chama o scheduled (perguntas do dia).
import { comandoDono, garantirTabelas, liberados, quem, recepcao, segredoWebhook } from './acesso.ts'
import { ouvir, pedirJson, type Msg } from './ia.ts'
import { promptConversa, promptCorrigir, promptNovaPergunta, promptRevisao } from './prompts.ts'
import {
  ajustarNivel,
  esc,
  formatarResposta,
  nivelValido,
  NIVEIS,
  proximaCaixa,
  proximaRevisao,
  tipoDoHorario,
  type Correcao,
  type Expressao,
  type Nivel,
} from './srs.ts'
import { paginaSetup } from './setup.ts'
import { baixar, digitando, enviar, type Update } from './telegram.ts'

export interface Env {
  DB: D1Database
  TELEGRAM_TOKEN: string
  /** Opcional: sem ele, o segredo sai do token (acesso.ts). */
  WEBHOOK_SECRET?: string
  /** Opcional, instalação antiga pelo terminal: IDs separados por vírgula, tratados como donos. */
  ALLOWED_CHAT_IDS?: string
  GROQ_API_KEY: string
  GEMINI_API_KEY: string
  MODELO_GROQ: string
  MODELO_GROQ_RESERVA: string
  MODELO_GEMINI: string
  MODELO_WHISPER: string
}

interface Config {
  chat_id: number
  nivel: string
  nivel_desde: number
  pausado: number
  pendente: string | null
  pendente_em: number | null
}
interface Pendente {
  question: string
  expected: string
  tipo: string
  item_id: number | null
}
interface Resposta {
  reply: string
  corrections?: Correcao[]
  expression?: Expressao | null
}

const HISTORICO = 20 // mensagens que vão no contexto da conversa
const HORA = 3_600_000

export default {
  async fetch(req, env, ctx): Promise<Response> {
    const url = new URL(req.url)
    if (url.pathname === '/setup') {
      // O fim do token vai no corpo do POST, não na URL, para não ficar no histórico nem em log.
      const fim = req.method === 'POST' ? String((await req.formData()).get('fim') ?? '') : null
      return paginaSetup(env, url.origin, fim)
    }
    if (req.method !== 'POST') return Response.redirect(`${url.origin}/setup`, 302)
    // ponytail: comparação simples; o segredo é aleatório e só o Telegram o conhece.
    if (req.headers.get('x-telegram-bot-api-secret-token') !== (await segredoWebhook(env))) {
      return new Response('forbidden', { status: 403 })
    }
    const msg = ((await req.json()) as Update).message
    if (!msg) return new Response('ok')
    // Responde 200 na hora; o trabalho segue em segundo plano (o Telegram não reenvia).
    ctx.waitUntil(porta(env, msg, url.origin).catch((e) => avisarErro(env, msg.chat.id, e)))
    return new Response('ok')
  },

  async scheduled(evento, env, ctx): Promise<void> {
    await garantirTabelas(env)
    for (const chatId of await liberados(env)) {
      const tarefa = evento.cron === '0 0 * * MON' ? resumo(env, chatId) : perguntar(env, chatId, false)
      ctx.waitUntil(tarefa.catch((e) => avisarErro(env, chatId, e)))
    }
  },
} satisfies ExportedHandler<Env>

/** Só quem está liberado usa a IA (e a cota). Os outros viram pedido para o dono, sem custo de IA. */
async function porta(env: Env, msg: NonNullable<Update['message']>, origem: string): Promise<void> {
  await garantirTabelas(env)
  const q = await quem(env, msg.chat.id)
  if (q === 'novo') {
    if ((await recepcao(env, msg, origem)) === 'virou-dono') {
      await comando(env, await config(env, msg.chat.id), '/start', true)
    }
    return
  }
  await tratar(env, msg, q === 'dono')
}

// ---------- Mensagens recebidas ----------

async function tratar(env: Env, msg: NonNullable<Update['message']>, dono: boolean): Promise<void> {
  const chatId = msg.chat.id
  await digitando(env.TELEGRAM_TOKEN, chatId)
  const cfg = await config(env, chatId)

  let texto = msg.text?.trim() ?? ''
  let cabecalho = ''
  const voz = msg.voice ?? msg.audio
  if (voz) {
    const audio = await ouvir(env, await baixar(env.TELEGRAM_TOKEN, voz.file_id))
    texto = audio.transcript
    cabecalho = `🎙️ <i>${esc(audio.transcript)}</i>`
    if (audio.pronunciation_notes.length) {
      cabecalho += '\n🗣️ <b>Pronúncia</b>\n' + audio.pronunciation_notes.map((n) => `• ${esc(n)}`).join('\n')
    }
  }
  if (!texto) return

  if (texto.startsWith('/')) return comando(env, cfg, texto, dono)

  const nivel = nivelValido(cfg.nivel)
  let corpo: string
  if (cfg.pendente) {
    corpo = await corrigir(env, cfg, nivel, JSON.parse(cfg.pendente) as Pendente, texto)
  } else {
    const historico = await env.DB.prepare(
      'SELECT papel, texto FROM (SELECT papel, texto, ts FROM mensagens WHERE chat_id = ? ORDER BY ts DESC LIMIT ?) ORDER BY ts',
    )
      .bind(chatId, HISTORICO)
      .all<{ papel: 'user' | 'assistant'; texto: string }>()
    const msgs: Msg[] = [
      { role: 'system', content: promptConversa(nivel) },
      ...historico.results.map((h) => ({ role: h.papel, content: h.texto })),
      { role: 'user', content: texto },
    ]
    const r = await pedirJson<Resposta>(env, msgs)
    await salvarExpressao(env, chatId, r.expression)
    corpo = formatarResposta(r)
    await salvarMensagens(env, chatId, texto, r.reply)
  }
  await enviar(env.TELEGRAM_TOKEN, chatId, cabecalho ? `${cabecalho}\n\n${corpo}` : corpo)
}

async function corrigir(env: Env, cfg: Config, nivel: Nivel, p: Pendente, resposta: string): Promise<string> {
  const chatId = cfg.chat_id
  const r = await pedirJson<Resposta & { correct: boolean }>(env, [
    { role: 'system', content: promptCorrigir(nivel, p.question, p.expected) },
    { role: 'user', content: resposta },
  ])
  const agora = Date.now()
  const lote = [
    env.DB.prepare(
      'INSERT INTO tentativas (chat_id, item_id, tipo, acertou, ts) VALUES (?, ?, ?, ?, ?)',
    ).bind(chatId, p.item_id, p.tipo, r.correct ? 1 : 0, agora),
    env.DB.prepare('UPDATE config SET pendente = NULL, pendente_em = NULL WHERE chat_id = ?').bind(chatId),
  ]
  if (p.item_id) {
    const item = await env.DB.prepare('SELECT caixa FROM itens WHERE id = ?')
      .bind(p.item_id)
      .first<{ caixa: number }>()
    if (item) {
      const caixa = proximaCaixa(item.caixa, r.correct)
      lote.push(
        env.DB.prepare('UPDATE itens SET caixa = ?, proxima_em = ? WHERE id = ?').bind(
          caixa,
          proximaRevisao(caixa, agora),
          p.item_id,
        ),
      )
    }
  }
  await env.DB.batch(lote)
  await salvarExpressao(env, chatId, r.expression)
  await salvarMensagens(env, chatId, resposta, r.reply)

  // Ajusta o nível pelas 20 últimas respostas dadas desde a última mudança de nível.
  const ult = await env.DB.prepare(
    'SELECT COUNT(*) AS total, COALESCE(SUM(acertou), 0) AS acertos FROM (SELECT acertou FROM tentativas WHERE chat_id = ? AND ts >= ? ORDER BY ts DESC LIMIT 20)',
  )
    .bind(chatId, cfg.nivel_desde)
    .first<{ total: number; acertos: number }>()
  const novo = ajustarNivel(nivel, ult?.acertos ?? 0, ult?.total ?? 0)
  let aviso = ''
  if (novo !== nivel) {
    // Abre uma janela nova: as próximas 20 respostas contam para o novo nível.
    await env.DB.prepare('UPDATE config SET nivel = ?, nivel_desde = ? WHERE chat_id = ?')
      .bind(novo, agora + 1, chatId)
      .run()
    aviso = `\n\n${NIVEIS.indexOf(novo) > NIVEIS.indexOf(nivel) ? '🎉 Level up' : '🔁 Ajustei o nível'}: <b>${novo}</b>`
  }
  return `${r.correct ? '✅' : '❌'} ${formatarResposta(r)}${aviso}`
}

// ---------- Perguntas do dia ----------

async function perguntar(env: Env, chatId: number, pedida: boolean): Promise<void> {
  const cfg = await config(env, chatId)
  const agora = Date.now()
  if (!pedida) {
    if (cfg.pausado) return
    // Não empilha: se a última pergunta ainda está sem resposta (há menos de 24 h), espera.
    if (cfg.pendente && agora - (cfg.pendente_em ?? 0) < 24 * HORA) return
  }
  const nivel = nivelValido(cfg.nivel)
  const tipo = tipoDoHorario(agora)
  const vencido = await env.DB.prepare(
    'SELECT id, tipo, frente, verso FROM itens WHERE chat_id = ? AND proxima_em <= ? ORDER BY proxima_em LIMIT 1',
  )
    .bind(chatId, agora)
    .first<{ id: number; tipo: string; frente: string; verso: string }>()

  let pendente: Pendente
  // Metade dos disparos é revisão (quando há item vencido); a outra metade ensina coisa nova.
  if (vencido && Math.floor(agora / (3 * HORA)) % 2 === 0) {
    const r = await pedirJson<{ question: string; expected: string }>(env, [
      { role: 'system', content: promptRevisao(nivel, vencido) },
      { role: 'user', content: 'Go.' },
    ])
    pendente = { question: r.question, expected: r.expected, tipo: vencido.tipo, item_id: vencido.id }
  } else {
    const recentes = await env.DB.prepare(
      'SELECT frente FROM itens WHERE chat_id = ? ORDER BY criado_em DESC LIMIT 15',
    )
      .bind(chatId)
      .all<{ frente: string }>()
    const r = await pedirJson<{ question: string; expected: string; item: Expressao | null }>(env, [
      {
        role: 'system',
        content: promptNovaPergunta(
          nivel,
          tipo,
          recentes.results.map((x) => x.frente),
        ),
      },
      { role: 'user', content: 'Go.' },
    ])
    const itemId = r.item?.term
      ? await salvarItem(env, chatId, tipo === 'traducao' ? 'expressao' : tipo, r.item)
      : null
    pendente = { question: r.question, expected: r.expected, tipo, item_id: itemId }
  }

  await env.DB.batch([
    env.DB.prepare('UPDATE config SET pendente = ?, pendente_em = ? WHERE chat_id = ?').bind(
      JSON.stringify(pendente),
      agora,
      chatId,
    ),
    env.DB.prepare('INSERT INTO mensagens (chat_id, papel, texto, ts) VALUES (?, ?, ?, ?)').bind(
      chatId,
      'assistant',
      pendente.question,
      agora,
    ),
  ])
  await enviar(env.TELEGRAM_TOKEN, chatId, `🦎 ${esc(pendente.question)}`)
}

// ---------- Resumo da semana ----------

async function resumo(env: Env, chatId: number): Promise<void> {
  const desde = Date.now() - 7 * 24 * HORA
  const [t, novos, firmes, porTipo] = await env.DB.batch<Record<string, number | string>>([
    env.DB.prepare(
      'SELECT COUNT(*) AS total, COALESCE(SUM(acertou), 0) AS acertos FROM tentativas WHERE chat_id = ? AND ts >= ?',
    ).bind(chatId, desde),
    env.DB.prepare('SELECT COUNT(*) AS n FROM itens WHERE chat_id = ? AND criado_em >= ?').bind(
      chatId,
      desde,
    ),
    env.DB.prepare('SELECT COUNT(*) AS n FROM itens WHERE chat_id = ? AND caixa >= 3').bind(chatId),
    env.DB.prepare(
      'SELECT tipo, COUNT(*) AS erros FROM tentativas WHERE chat_id = ? AND ts >= ? AND acertou = 0 GROUP BY tipo ORDER BY erros DESC LIMIT 3',
    ).bind(chatId, desde),
  ])
  const total = Number(t?.results[0]?.total ?? 0)
  const acertos = Number(t?.results[0]?.acertos ?? 0)
  const nivel = nivelValido((await config(env, chatId)).nivel)
  const nomes: Record<string, string> = {
    verbo: 'verbos',
    vocab: 'vocabulário',
    expressao: 'expressões',
    conversa: 'conversa',
    traducao: 'tradução',
  }
  const erros = (porTipo?.results ?? [])
    .map((e) => `• ${nomes[String(e.tipo)] ?? e.tipo}: ${e.erros}`)
    .join('\n')
  const linhas = [
    '📊 <b>Your week with Leon</b>',
    `Respostas: <b>${total}</b> · acertos: <b>${total ? Math.round((acertos / total) * 100) : 0}%</b>`,
    `Itens novos: <b>${novos?.results[0]?.n ?? 0}</b> · já firmes (caixa 3+): <b>${firmes?.results[0]?.n ?? 0}</b>`,
    `Nível: <b>${nivel}</b>`,
  ]
  if (erros) linhas.push('', 'Onde mais errou:', erros)
  if (!total) linhas.push('', 'Semana quieta. Manda um /pergunta quando quiser voltar 🦎')
  await enviar(env.TELEGRAM_TOKEN, chatId, linhas.join('\n'))
}

// ---------- Comandos ----------

async function comando(env: Env, cfg: Config, texto: string, dono: boolean): Promise<void> {
  const chatId = cfg.chat_id
  const [cmd, arg] = texto.split(/\s+/)
  const ok = (html: string) => enviar(env.TELEGRAM_TOKEN, chatId, html)
  if (dono) {
    const resposta = await comandoDono(env, texto)
    if (resposta) return ok(resposta)
  }
  switch (cmd?.replace(/@.*/, '')) {
    case '/start':
      return ok(
        "Hey! I'm <b>Leon</b>, a chame<b>leon</b> 🦎 I blend in anywhere, and I'll help you blend into English.\n\n" +
          'Fala comigo em inglês (texto ou áudio) que eu respondo e corrijo. Ao longo do dia eu mando perguntas de verbos, vocabulário e conversa.\n\n' +
          '/pergunta: uma pergunta agora\n/resumo: sua semana\n/nivel: ver ou mudar (B1, B2, C1)\n/pausa e /volta: parar e voltar as perguntas\n/reset: começar uma conversa nova' +
          (dono
            ? '\n\n<b>Você é o dono.</b> Quando um amigo mandar “oi”, chega um /liberar para você tocar. /pessoas mostra quem usa.'
            : ''),
      )
    case '/pergunta':
      return perguntar(env, chatId, true)
    case '/resumo':
      return resumo(env, chatId)
    case '/nivel': {
      const pedido = arg?.toUpperCase()
      if (pedido && (NIVEIS as readonly string[]).includes(pedido)) {
        await env.DB.prepare('UPDATE config SET nivel = ?, nivel_desde = ? WHERE chat_id = ?')
          .bind(pedido, Date.now(), chatId)
          .run()
        return ok(`Nível agora: <b>${pedido}</b>`)
      }
      return ok(`Seu nível: <b>${nivelValido(cfg.nivel)}</b>. Para mudar: /nivel B2`)
    }
    case '/pausa':
      await env.DB.prepare('UPDATE config SET pausado = 1 WHERE chat_id = ?').bind(chatId).run()
      return ok('😴 Pausei as perguntas do dia. /volta quando quiser.')
    case '/volta':
      await env.DB.prepare('UPDATE config SET pausado = 0 WHERE chat_id = ?').bind(chatId).run()
      return ok("🦎 I'm back! A próxima pergunta chega no próximo horário.")
    case '/reset':
      await env.DB.batch([
        env.DB.prepare('DELETE FROM mensagens WHERE chat_id = ?').bind(chatId),
        env.DB.prepare('UPDATE config SET pendente = NULL, pendente_em = NULL WHERE chat_id = ?').bind(
          chatId,
        ),
      ])
      return ok('Fresh start. What do you want to talk about?')
    default:
      return ok('Não conheço esse comando. /start mostra a lista.')
  }
}

// ---------- Banco ----------

async function config(env: Env, chatId: number): Promise<Config> {
  await env.DB.prepare('INSERT OR IGNORE INTO config (chat_id) VALUES (?)').bind(chatId).run()
  return (await env.DB.prepare('SELECT * FROM config WHERE chat_id = ?').bind(chatId).first<Config>())!
}

async function salvarMensagens(env: Env, chatId: number, user: string, assistant: string): Promise<void> {
  const agora = Date.now()
  await env.DB.batch([
    env.DB.prepare('INSERT INTO mensagens (chat_id, papel, texto, ts) VALUES (?, ?, ?, ?)').bind(
      chatId,
      'user',
      user,
      agora,
    ),
    env.DB.prepare('INSERT INTO mensagens (chat_id, papel, texto, ts) VALUES (?, ?, ?, ?)').bind(
      chatId,
      'assistant',
      assistant,
      agora + 1,
    ),
    // Guarda só as últimas 200 mensagens: o contexto usa 20, o resto é margem.
    env.DB.prepare(
      'DELETE FROM mensagens WHERE chat_id = ? AND id NOT IN (SELECT id FROM mensagens WHERE chat_id = ? ORDER BY ts DESC LIMIT 200)',
    ).bind(chatId, chatId),
  ])
}

async function salvarExpressao(env: Env, chatId: number, e: Expressao | null | undefined): Promise<void> {
  if (e?.term) await salvarItem(env, chatId, 'expressao', e)
}

/** Salva um item novo para revisão (ou devolve o id do que já existe com o mesmo termo). */
async function salvarItem(env: Env, chatId: number, tipo: string, e: Expressao): Promise<number | null> {
  const agora = Date.now()
  const frente = e.term.trim().slice(0, 120)
  await env.DB.prepare(
    'INSERT OR IGNORE INTO itens (chat_id, tipo, frente, verso, exemplo, caixa, proxima_em, criado_em) VALUES (?, ?, ?, ?, ?, 0, ?, ?)',
  )
    .bind(chatId, tipo, frente, e.meaning_pt ?? '', e.example ?? null, proximaRevisao(0, agora), agora)
    .run()
  const r = await env.DB.prepare('SELECT id FROM itens WHERE chat_id = ? AND frente = ?')
    .bind(chatId, frente)
    .first<{ id: number }>()
  return r?.id ?? null
}

async function avisarErro(env: Env, chatId: number, e: unknown): Promise<void> {
  console.error(e) // vai para os logs do Worker (observability)
  await enviar(
    env.TELEGRAM_TOKEN,
    chatId,
    '😵‍💫 Me enrolei na língua aqui. Tenta de novo daqui a pouco (se a cota grátis da IA acabou, ela volta amanhã).',
  ).catch(() => {})
}
