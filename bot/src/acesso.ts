// Quem pode usar o Leon, sem terminal: as tabelas se criam sozinhas, o segredo do webhook sai do token,
// o primeiro a abrir o link da página /setup vira o dono, e o dono libera amigos pelo próprio Telegram.
import { esc } from './srs.ts'
import { enviar } from './telegram.ts'
import type { Env } from './index.ts'

// Esquema do banco. Roda uma vez por instância do Worker; IF NOT EXISTS deixa rodar de novo sem efeito.
const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS config (
    chat_id INTEGER PRIMARY KEY, nivel TEXT NOT NULL DEFAULT 'B1', nivel_desde INTEGER NOT NULL DEFAULT 0,
    pausado INTEGER NOT NULL DEFAULT 0, pendente TEXT, pendente_em INTEGER)`,
  `CREATE TABLE IF NOT EXISTS mensagens (
    id INTEGER PRIMARY KEY AUTOINCREMENT, chat_id INTEGER NOT NULL,
    papel TEXT NOT NULL CHECK (papel IN ('user', 'assistant')), texto TEXT NOT NULL, ts INTEGER NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS mensagens_chat_ts ON mensagens (chat_id, ts)',
  `CREATE TABLE IF NOT EXISTS itens (
    id INTEGER PRIMARY KEY AUTOINCREMENT, chat_id INTEGER NOT NULL, tipo TEXT NOT NULL, frente TEXT NOT NULL,
    verso TEXT NOT NULL, exemplo TEXT, caixa INTEGER NOT NULL DEFAULT 0, proxima_em INTEGER NOT NULL,
    criado_em INTEGER NOT NULL, UNIQUE (chat_id, frente))`,
  'CREATE INDEX IF NOT EXISTS itens_revisao ON itens (chat_id, proxima_em)',
  `CREATE TABLE IF NOT EXISTS tentativas (
    id INTEGER PRIMARY KEY AUTOINCREMENT, chat_id INTEGER NOT NULL, item_id INTEGER, tipo TEXT NOT NULL,
    acertou INTEGER NOT NULL, ts INTEGER NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS tentativas_chat_ts ON tentativas (chat_id, ts)',
  // Quem usa o Leon: o dono e as pessoas que ele liberou (ou que pediram para entrar).
  `CREATE TABLE IF NOT EXISTS pessoas (
    chat_id INTEGER PRIMARY KEY, nome TEXT, dono INTEGER NOT NULL DEFAULT 0,
    liberado INTEGER NOT NULL DEFAULT 0, pedido_em INTEGER)`,
]

let tabelas: Promise<unknown> | undefined

export function garantirTabelas(env: Env): Promise<unknown> {
  tabelas ??= env.DB.batch(ESQUEMA.map((s) => env.DB.prepare(s))).catch((e: unknown) => {
    tabelas = undefined // tenta de novo na próxima mensagem
    throw e
  })
  return tabelas
}

async function hash(texto: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto))
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Segredo que o Telegram manda em cada chamada. Sai do token, então ninguém precisa inventar um. */
export async function segredoWebhook(env: Env): Promise<string> {
  return env.WEBHOOK_SECRET || (await hash(`leon-webhook:${env.TELEGRAM_TOKEN}`)).slice(0, 48)
}

/** Código do link "virar o dono" (t.me/bot?start=CODIGO), mostrado só enquanto o Leon não tem dono. */
export async function codigoDono(env: Env): Promise<string> {
  return (await hash(`leon-dono:${env.TELEGRAM_TOKEN}`)).slice(0, 16)
}

/** IDs da variável ALLOWED_CHAT_IDS (instalação pelo terminal): contam como donos. */
function idsDaVariavel(env: Env): number[] {
  return (env.ALLOWED_CHAT_IDS ?? '')
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n !== 0)
}

export async function donos(env: Env): Promise<number[]> {
  const r = await env.DB.prepare('SELECT chat_id FROM pessoas WHERE dono = 1').all<{ chat_id: number }>()
  return [...new Set([...idsDaVariavel(env), ...r.results.map((p) => p.chat_id)])]
}

export async function liberados(env: Env): Promise<number[]> {
  const r = await env.DB.prepare('SELECT chat_id FROM pessoas WHERE liberado = 1').all<{ chat_id: number }>()
  return [...new Set([...idsDaVariavel(env), ...r.results.map((p) => p.chat_id)])]
}

export type Quem = 'dono' | 'liberado' | 'novo'

export async function quem(env: Env, chatId: number): Promise<Quem> {
  if ((await donos(env)).includes(chatId)) return 'dono'
  return (await liberados(env)).includes(chatId) ? 'liberado' : 'novo'
}

interface Remetente {
  chat: { id: number }
  text?: string
  from?: { first_name?: string; username?: string }
}

const nomeDe = (m: Remetente) =>
  [m.from?.first_name, m.from?.username ? `@${m.from.username}` : ''].filter(Boolean).join(' ') || 'Alguém'

/**
 * Mensagem de quem ainda não está liberado. Sem dono: o link da página /setup vira a pessoa em dono.
 * Com dono: guarda o pedido e avisa o dono (no máximo uma vez por dia por pessoa), sem gastar IA.
 */
export async function recepcao(env: Env, m: Remetente, origem: string): Promise<'virou-dono' | 'pediu'> {
  const chatId = m.chat.id
  const lista = await donos(env)
  if (lista.length === 0) {
    if (m.text?.trim() === `/start ${await codigoDono(env)}`) {
      await env.DB.prepare(
        'INSERT INTO pessoas (chat_id, nome, dono, liberado) VALUES (?, ?, 1, 1) ON CONFLICT (chat_id) DO UPDATE SET dono = 1, liberado = 1',
      )
        .bind(chatId, nomeDe(m))
        .run()
      return 'virou-dono'
    }
    await enviar(
      env.TELEGRAM_TOKEN,
      chatId,
      `🦎 Este Leon ainda não tem dono.\nSe foi você que instalou, abra ${esc(origem)}/setup e toque em <b>Abrir no Telegram</b>.`,
    )
    return 'pediu'
  }

  const agora = Date.now()
  const antes = await env.DB.prepare('SELECT pedido_em FROM pessoas WHERE chat_id = ?')
    .bind(chatId)
    .first<{ pedido_em: number | null }>()
  // Um pedido por pessoa a cada 24 h: mensagens repetidas de quem não está liberado não gravam,
  // não avisam o dono e não recebem resposta (custa só esta leitura).
  if (antes?.pedido_em && agora - antes.pedido_em < 24 * 3_600_000) return 'pediu'
  await env.DB.prepare(
    'INSERT INTO pessoas (chat_id, nome, pedido_em) VALUES (?, ?, ?) ON CONFLICT (chat_id) DO UPDATE SET nome = excluded.nome, pedido_em = excluded.pedido_em',
  )
    .bind(chatId, nomeDe(m), agora)
    .run()
  for (const d of lista) {
    await enviar(
      env.TELEGRAM_TOKEN,
      d,
      `🦎 <b>${esc(nomeDe(m))}</b> quer usar o seu Leon.\nPara liberar, toque: /liberar_${chatId}`,
    ).catch(() => {})
  }
  await enviar(
    env.TELEGRAM_TOKEN,
    chatId,
    '🦎 Hi! This Leon belongs to someone else.\nAvisei quem cuida dele; quando liberar, eu te mando uma mensagem.',
  )
  return 'pediu'
}

/** Comandos só do dono. Devolve a resposta em HTML, ou null se não era um deles. */
export async function comandoDono(env: Env, texto: string): Promise<string | null> {
  // "/liberar_123" (tocável no Telegram) ou "/liberar 123".
  const [, cmd, arg] = texto.match(/^\/(liberar|remover|pessoas)(?:[_\s]+(-?\d+))?/) ?? []
  if (!cmd) return null
  if (cmd === 'pessoas') {
    const r = await env.DB.prepare(
      'SELECT chat_id, nome, dono, liberado FROM pessoas ORDER BY dono DESC, liberado DESC',
    ).all<{
      chat_id: number
      nome: string | null
      dono: number
      liberado: number
    }>()
    if (!r.results.length) return 'Ninguém além de você por enquanto.'
    return (
      '<b>Pessoas</b>\n' +
      r.results
        .map((p) => {
          const papel = p.dono
            ? 'dono'
            : p.liberado
              ? `liberado · /remover_${p.chat_id}`
              : `pediu · /liberar_${p.chat_id}`
          return `• ${esc(p.nome ?? String(p.chat_id))} (${papel})`
        })
        .join('\n')
    )
  }
  const id = Number(arg)
  if (!id) return `Use /${cmd} seguido do ID, ou toque no link que chegou no pedido.`
  if (cmd === 'liberar') {
    await env.DB.prepare(
      'INSERT INTO pessoas (chat_id, liberado) VALUES (?, 1) ON CONFLICT (chat_id) DO UPDATE SET liberado = 1',
    )
      .bind(id)
      .run()
    await enviar(
      env.TELEGRAM_TOKEN,
      id,
      '🎉 You are in! Pode falar comigo. Manda /start para ver como funciona.',
    ).catch(() => {})
    return `✅ Liberado. Cada pessoa tem o próprio nível e histórico; a cota grátis de IA é dividida entre todos.`
  }
  const r = await env.DB.prepare('UPDATE pessoas SET liberado = 0 WHERE chat_id = ? AND dono = 0')
    .bind(id)
    .run()
  return r.meta.changes
    ? '🚫 Removido. Se mandar mensagem de novo, vira um pedido.'
    : 'Não achei essa pessoa (ou é dono).'
}
