import { describe, expect, it } from 'vitest'
import {
  ajustarNivel,
  esc,
  extrairJson,
  formatarResposta,
  proximaCaixa,
  proximaRevisao,
  tipoDoHorario,
} from './srs.ts'

describe('caixas de Leitner', () => {
  it('sobe uma caixa no acerto e para na última', () => {
    expect(proximaCaixa(0, true)).toBe(1)
    expect(proximaCaixa(5, true)).toBe(5)
  })
  it('volta para a caixa 0 no erro', () => {
    expect(proximaCaixa(4, false)).toBe(0)
  })
  it('agenda pelo intervalo da caixa', () => {
    expect(proximaRevisao(0, 0)).toBe(86_400_000)
    expect(proximaRevisao(2, 0)).toBe(7 * 86_400_000)
  })
})

describe('nível', () => {
  it('não mexe com menos de 20 respostas', () => {
    expect(ajustarNivel('B1', 19, 19)).toBe('B1')
  })
  it('sobe com 80% e desce com menos de 40%', () => {
    expect(ajustarNivel('B1', 16, 20)).toBe('B2')
    expect(ajustarNivel('C1', 20, 20)).toBe('C1')
    expect(ajustarNivel('B2', 7, 20)).toBe('B1')
    expect(ajustarNivel('B1', 0, 20)).toBe('B1')
  })
})

it('roda pelos quatro tipos a cada 3 horas', () => {
  const h = 3 * 3_600_000
  const tipos = new Set([0, 1, 2, 3].map((i) => tipoDoHorario(i * h)))
  expect(tipos.size).toBe(4)
})

describe('formatação', () => {
  it('escapa HTML do texto do usuário', () => {
    expect(esc('a < b & c')).toBe('a &lt; b &amp; c')
  })
  it('monta resposta com correção e expressão, ignorando correção vazia', () => {
    const t = formatarResposta({
      reply: 'Nice!',
      corrections: [
        { original: 'I am agree', fixed: 'I agree', why_pt: 'agree já é verbo' },
        { original: 'ok', fixed: 'ok', why_pt: '' },
      ],
      expression: { term: 'to be on the same page', meaning_pt: 'estar de acordo' },
    })
    expect(t).toContain('<s>I am agree</s> → <b>I agree</b>')
    expect(t.match(/<s>/g)?.length).toBe(1)
    expect(t).toContain('💡 <b>to be on the same page</b>')
  })
  it('extrai JSON com cerca de código em volta', () => {
    expect(extrairJson<{ a: number }>('```json\n{"a": 1}\n```')).toEqual({ a: 1 })
    expect(() => extrairJson('sem json')).toThrow('Resposta sem JSON')
  })
})
