// O mínimo da Bot API do Telegram que o Leon usa.

const api = (token: string, metodo: string) => `https://api.telegram.org/bot${token}/${metodo}`

export interface Update {
  message?: {
    chat: { id: number }
    text?: string
    voice?: { file_id: string; duration: number }
    audio?: { file_id: string; duration: number }
  }
}

async function chamar(token: string, metodo: string, corpo: unknown): Promise<unknown> {
  const r = await fetch(api(token, metodo), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corpo),
  })
  if (!r.ok) throw new Error(`Telegram ${metodo}: ${r.status} ${await r.text()}`)
  return r.json()
}

export async function enviar(token: string, chatId: number, html: string): Promise<void> {
  // O Telegram corta em 4096 caracteres; o Leon responde curto, então só garante o limite.
  await chamar(token, 'sendMessage', {
    chat_id: chatId,
    text: html.slice(0, 4000),
    parse_mode: 'HTML',
    link_preview_options: { is_disabled: true },
  })
}

export async function digitando(token: string, chatId: number): Promise<void> {
  await chamar(token, 'sendChatAction', { chat_id: chatId, action: 'typing' }).catch(() => {})
}

/** Baixa um arquivo (áudio) do Telegram. Limite da Bot API: 20 MB. */
export async function baixar(token: string, fileId: string): Promise<ArrayBuffer> {
  const r = (await chamar(token, 'getFile', { file_id: fileId })) as { result: { file_path: string } }
  const arq = await fetch(`https://api.telegram.org/file/bot${token}/${r.result.file_path}`)
  if (!arq.ok) throw new Error(`Telegram download: ${arq.status}`)
  return arq.arrayBuffer()
}
