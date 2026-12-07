// Modelos de IA, todos no plano grátis. Texto: Groq (rápido) com reserva no próprio Groq e no Gemini.
// Áudio: Gemini ouve o áudio e comenta a pronúncia; se a cota dele acabar, o Whisper do Groq só transcreve.
import { extrairJson } from './srs.ts'
import type { Env } from './index.ts'

export interface Msg {
  role: 'system' | 'user' | 'assistant'
  content: string
}

const GROQ = 'https://api.groq.com/openai/v1'
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta'

/** Pede uma resposta em JSON, tentando cada provedor até um responder com JSON válido. */
export async function pedirJson<T>(env: Env, mensagens: Msg[]): Promise<T> {
  const tentativas: [string, string, string, Record<string, unknown>][] = [
    [GROQ, env.GROQ_API_KEY, env.MODELO_GROQ, { reasoning_effort: 'low' }],
    [GROQ, env.GROQ_API_KEY, env.MODELO_GROQ_RESERVA, { reasoning_effort: 'low' }],
    [`${GEMINI}/openai`, env.GEMINI_API_KEY, env.MODELO_GEMINI, {}],
  ]
  const erros: string[] = []
  for (const [base, chave, modelo, extra] of tentativas) {
    try {
      const r = await fetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { authorization: `Bearer ${chave}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model: modelo,
          messages: mensagens,
          response_format: { type: 'json_object' },
          temperature: 0.6,
          ...extra,
        }),
        signal: AbortSignal.timeout(25_000),
      })
      if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`)
      const j = (await r.json()) as { choices: { message: { content: string } }[] }
      return extrairJson<T>(j.choices[0]?.message.content ?? '')
    } catch (e) {
      erros.push(`${modelo}: ${String(e)}`)
    }
  }
  throw new Error('Nenhum modelo respondeu. ' + erros.join(' | '))
}

export interface Audio {
  transcript: string
  pronunciation_notes: string[]
}

/** Transcreve o áudio (OGG/Opus do Telegram) e, se der, comenta a pronúncia. */
export async function ouvir(env: Env, audio: ArrayBuffer): Promise<Audio> {
  try {
    const r = await fetch(`${GEMINI}/models/${env.MODELO_GEMINI}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': env.GEMINI_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { inline_data: { mime_type: 'audio/ogg', data: Buffer.from(audio).toString('base64') } },
              {
                text:
                  'A Brazilian learner is practicing spoken English. Transcribe EXACTLY what they said, keeping grammar mistakes (do not fix them). ' +
                  'Then list up to 3 short, concrete pronunciation notes in Brazilian Portuguese (e.g. o "th" de "think" saiu como "f"), only for clear problems; empty list if it sounded fine. ' +
                  'Reply only with JSON: {"transcript": string, "pronunciation_notes": string[]}',
              },
            ],
          },
        ],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      }),
      signal: AbortSignal.timeout(25_000),
    })
    if (!r.ok) throw new Error(`Gemini ${r.status}`)
    const j = (await r.json()) as { candidates: { content: { parts: { text: string }[] } }[] }
    const a = extrairJson<Audio>(j.candidates[0]?.content.parts[0]?.text ?? '')
    if (a.transcript) return { transcript: a.transcript, pronunciation_notes: a.pronunciation_notes ?? [] }
  } catch {
    // cai para o Whisper
  }
  const form = new FormData()
  form.append('file', new Blob([audio], { type: 'audio/ogg' }), 'voz.ogg')
  form.append('model', env.MODELO_WHISPER)
  form.append('language', 'en')
  const r = await fetch(`${GROQ}/audio/transcriptions`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.GROQ_API_KEY}` },
    body: form,
    signal: AbortSignal.timeout(25_000),
  })
  if (!r.ok) throw new Error(`Whisper ${r.status} ${(await r.text()).slice(0, 200)}`)
  return { transcript: ((await r.json()) as { text: string }).text.trim(), pronunciation_notes: [] }
}
