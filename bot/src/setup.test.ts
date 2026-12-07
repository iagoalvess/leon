import { afterEach, describe, expect, it, vi } from 'vitest'
import { codigoDono } from './acesso.ts'
import { paginaSetup } from './setup.ts'
import type { Env } from './index.ts'

// Banco falso: aceita o esquema e diz quem é dono.
const banco = (temDono: boolean) =>
  ({
    prepare: () => ({ all: async () => ({ results: temDono ? [{ chat_id: 1 }] : [] }) }),
    batch: async () => [],
  }) as unknown as D1Database

const env = (temDono = false) =>
  ({ TELEGRAM_TOKEN: '123:segredoABCDEF', GROQ_API_KEY: 'g', GEMINI_API_KEY: 'm', DB: banco(temDono) }) as Env

// Telegram, Groq e Gemini respondem ok.
vi.stubGlobal('fetch', async () => Response.json({ ok: true, result: { username: 'leon_teste_bot' } }))
afterEach(() => vi.clearAllMocks())

const pagina = async (fim: string | null, temDono = false) =>
  (await paginaSetup(env(temDono), 'https://leon.exemplo.workers.dev', fim)).text()

describe('página /setup: o link de dono só aparece para quem tem o token', () => {
  it('sem digitar nada: mostra o formulário, sem o link', async () => {
    const html = await pagina(null)
    expect(html).toContain('name="fim"')
    expect(html).not.toContain(await codigoDono(env()))
  })

  it('fim errado: avisa e continua sem o link', async () => {
    const html = await pagina('XXXXXX')
    expect(html).toContain('Não confere')
    expect(html).not.toContain(await codigoDono(env()))
  })

  it('fim certo: mostra o link com o código', async () => {
    const html = await pagina(' ABCDEF ')
    expect(html).toContain(`https://t.me/leon_teste_bot?start=${await codigoDono(env())}`)
  })

  it('com dono: nunca mostra o link, nem com o fim certo', async () => {
    const html = await pagina('ABCDEF', true)
    expect(html).toContain('já tem dono')
    expect(html).not.toContain(await codigoDono(env()))
  })
})
