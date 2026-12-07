import { expect, it } from 'vitest'
import { codigoDono, segredoWebhook } from './acesso.ts'
import type { Env } from './index.ts'

const env = (extra: Partial<Env> = {}) => ({ TELEGRAM_TOKEN: '123:abc', ...extra }) as Env

it('segredo e código saem do token, sempre iguais e no formato que o Telegram aceita', async () => {
  const s = await segredoWebhook(env())
  const c = await codigoDono(env())
  expect(s).toBe(await segredoWebhook(env()))
  expect(s).toMatch(/^[0-9a-f]{48}$/)
  expect(c).toMatch(/^[0-9a-f]{16}$/)
  expect(c).not.toBe(s.slice(0, 16))
  expect(await segredoWebhook(env({ TELEGRAM_TOKEN: '456:def' }))).not.toBe(s)
})

it('instalação antiga: WEBHOOK_SECRET definido continua valendo', async () => {
  expect(await segredoWebhook(env({ WEBHOOK_SECRET: 'meu-segredo' }))).toBe('meu-segredo')
})
