// Regras puras do professor: caixas de Leitner, nível e formatação das respostas.
// Sem I/O aqui, para dar para testar sem Worker nem banco.

const DIA = 86_400_000
/** Dias até a próxima revisão em cada caixa (0 = errou ou acabou de aprender). */
export const INTERVALOS = [1, 3, 7, 14, 30, 60] as const

export function proximaCaixa(caixa: number, acertou: boolean): number {
  return acertou ? Math.min(caixa + 1, INTERVALOS.length - 1) : 0
}

export function proximaRevisao(caixa: number, agora: number): number {
  return agora + (INTERVALOS[caixa] ?? 1) * DIA
}

export const NIVEIS = ['B1', 'B2', 'C1'] as const
export type Nivel = (typeof NIVEIS)[number]

/**
 * Sobe um nível quando as últimas 20 respostas têm 80% ou mais de acerto; desce com menos de 40%.
 * ponytail: janela fixa das 20 últimas; se oscilar demais, exigir duas janelas seguidas.
 */
export function ajustarNivel(nivel: Nivel, acertos: number, total: number): Nivel {
  if (total < 20) return nivel
  const i = NIVEIS.indexOf(nivel)
  const taxa = acertos / total
  if (taxa >= 0.8) return NIVEIS[Math.min(i + 1, NIVEIS.length - 1)] ?? nivel
  if (taxa < 0.4) return NIVEIS[Math.max(i - 1, 0)] ?? nivel
  return nivel
}

export function nivelValido(n: string | null | undefined): Nivel {
  return (NIVEIS as readonly string[]).includes(n ?? '') ? (n as Nivel) : 'B1'
}

/** Tipos de pergunta do dia, em rodízio. */
export const TIPOS = ['verbo', 'vocab', 'conversa', 'traducao'] as const
export type TipoPergunta = (typeof TIPOS)[number]

export function tipoDoHorario(agora: number): TipoPergunta {
  // Muda a cada disparo do cron (de 3 em 3 horas) e roda pelos quatro tipos.
  return TIPOS[Math.floor(agora / (3 * 3_600_000)) % TIPOS.length] ?? 'conversa'
}

// ---------- Formatação para o Telegram (parse_mode HTML) ----------

export function esc(s: string): string {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export interface Correcao {
  original: string
  fixed: string
  why_pt: string
}
export interface Expressao {
  term: string
  meaning_pt: string
  example?: string
}

export function formatarResposta(r: {
  reply: string
  corrections?: Correcao[]
  expression?: Expressao | null
}): string {
  const partes = [esc(r.reply)]
  const corr = (r.corrections ?? []).filter((c) => c.original && c.fixed && c.original !== c.fixed)
  if (corr.length) {
    partes.push(
      '✏️ <b>Fixes</b>\n' +
        corr
          .slice(0, 3)
          .map((c) => `• <s>${esc(c.original)}</s> → <b>${esc(c.fixed)}</b>\n  <i>${esc(c.why_pt)}</i>`)
          .join('\n'),
    )
  }
  const e = r.expression
  if (e?.term) {
    partes.push(
      `💡 <b>${esc(e.term)}</b>: ${esc(e.meaning_pt)}` + (e.example ? `\n  <i>${esc(e.example)}</i>` : ''),
    )
  }
  return partes.join('\n\n')
}

/** Tira o JSON de uma resposta de modelo, mesmo com ```json em volta ou texto antes. */
export function extrairJson<T>(texto: string): T {
  const limpo = texto.replace(/```(?:json)?/g, '').trim()
  const ini = limpo.indexOf('{')
  const fim = limpo.lastIndexOf('}')
  if (ini < 0 || fim < ini) throw new Error('Resposta sem JSON: ' + texto.slice(0, 200))
  return JSON.parse(limpo.slice(ini, fim + 1)) as T
}
