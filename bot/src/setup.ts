// Página /setup: depois do botão "Deploy to Cloudflare", a pessoa abre essa página uma vez.
// Ela liga o webhook do Telegram, confere o banco e as chaves de IA (sem gastar cota: só lista modelos)
// e, enquanto o Leon não tem dono, mostra o link que transforma quem tocar nele em dono.
import { codigoDono, donos, garantirTabelas, segredoWebhook } from './acesso.ts'
import { esc } from './srs.ts'
import { ligarWebhook, quemSouEu } from './telegram.ts'
import type { Env } from './index.ts'

interface Checagem {
  nome: string
  ok: boolean
  detalhe: string
}

async function checar(nome: string, dica: string, f: () => Promise<string | void>): Promise<Checagem> {
  try {
    return { nome, ok: true, detalhe: (await f()) || 'ok' }
  } catch (e) {
    return { nome, ok: false, detalhe: `${dica} (${String(e).slice(0, 140)})` }
  }
}

async function status(r: Response): Promise<void> {
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 80)}`)
}

/** `fimDoToken`: o que a pessoa digitou no formulário (POST), ou null quando só abriu a página. */
export async function paginaSetup(env: Env, origem: string, fimDoToken: string | null): Promise<Response> {
  let usuario = ''
  const checagens = [
    await checar('Token do Telegram', 'Confira o TELEGRAM_TOKEN que o @BotFather deu', async () => {
      usuario = await quemSouEu(env.TELEGRAM_TOKEN)
      return `@${usuario}`
    }),
    await checar('Telegram ligado neste Leon', 'Precisa de um token válido', async () => {
      await ligarWebhook(env.TELEGRAM_TOKEN, origem, await segredoWebhook(env))
      return origem.replace(/^https?:\/\//, '')
    }),
    await checar('Banco de dados', 'O D1 não respondeu; tente publicar de novo', async () => {
      await garantirTabelas(env)
    }),
    await checar('Chave do Groq', 'Confira a GROQ_API_KEY', async () => {
      await status(
        await fetch('https://api.groq.com/openai/v1/models', {
          headers: { authorization: `Bearer ${env.GROQ_API_KEY}` },
        }),
      )
    }),
    await checar('Chave do Gemini', 'Confira a GEMINI_API_KEY', async () => {
      await status(
        await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', {
          headers: { 'x-goog-api-key': env.GEMINI_API_KEY },
        }),
      )
    }),
  ]
  const tudoOk = checagens.every((c) => c.ok)
  const temDono = tudoOk && (await donos(env)).length > 0

  let final: string
  if (!tudoOk) {
    final = `<p class="aviso">Arrume o que está com ❌ e recarregue a página. Para trocar uma chave: no painel do Cloudflare, abra o Worker <b>leon</b> → <b>Settings</b> → <b>Variables and Secrets</b>.</p>`
  } else if (!temDono && fimDoToken !== null && fimDoToken.trim() === env.TELEGRAM_TOKEN.slice(-6)) {
    // Só quem tem o token chega aqui: o link de dono nunca aparece para quem só descobriu o endereço.
    const link = `https://t.me/${esc(usuario)}?start=${await codigoDono(env)}`
    final = `<p>Tudo certo. Toque no botão e, no Telegram, em <b>Start</b>: você vira o dono deste Leon.</p>
      <a class="botao" href="${link}">Abrir no Telegram e virar o dono</a>`
  } else if (!temDono) {
    final = `${fimDoToken !== null ? '<p class="aviso">Não confere. Copie de novo o fim do token que o @BotFather mandou.</p>' : ''}
      <p>Tudo certo. Para provar que este Leon é seu, digite os <b>últimos 6 caracteres do token</b> do bot (o que o @BotFather mandou).</p>
      <form method="post" action="/setup"><input name="fim" maxlength="6" autocomplete="off" required aria-label="Últimos 6 caracteres do token">
      <button class="botao" type="submit">Continuar</button></form>`
  } else {
    final = `<p>✅ Este Leon já tem dono. Para chamar um amigo: ele manda “oi” para <b>@${esc(usuario)}</b> e o dono recebe um <b>/liberar</b> para tocar.</p>`
  }

  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Leon · setup</title><style>
body{margin:0;background:#F5F1E8;color:#0E3B36;font:500 17px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:560px;margin:0 auto;padding:48px 20px}
h1{font-size:40px;letter-spacing:-.03em;line-height:1;margin:0 0 6px}h1 span{color:#3D998D}
.sub{color:#4D6460;margin:0 0 28px}
ul{list-style:none;padding:0;margin:0 0 28px;display:grid;gap:10px}
li{background:#FFFDF8;border:1px solid #D9D3C7;border-radius:16px;padding:14px 16px}
li b{display:block}li small{color:#4D6460;word-break:break-word}
.botao{display:block;text-align:center;background:#FF8FA3;color:#0E3B36;font-weight:800;text-decoration:none;border-radius:999px;padding:16px;margin-top:16px}
.aviso{background:#FFFDF8;border:2px solid #FF8FA3;border-radius:16px;padding:14px 16px}
input{box-sizing:border-box;width:100%;margin-top:8px;padding:14px 16px;border:2px solid #D9D3C7;border-radius:14px;background:#FFFDF8;font:700 20px ui-monospace,Consolas,monospace;letter-spacing:.15em;color:#0E3B36}
button.botao{width:100%;border:0;cursor:pointer;font-size:17px}
</style></head><body><main>
<h1>🦎 <span>chame</span>leon</h1><p class="sub">Configuração do seu Leon</p>
<ul>${checagens.map((c) => `<li><b>${c.ok ? '✅' : '❌'} ${esc(c.nome)}</b><small>${esc(c.detalhe)}</small></li>`).join('')}</ul>
${final}
</main></body></html>`
  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  })
}
