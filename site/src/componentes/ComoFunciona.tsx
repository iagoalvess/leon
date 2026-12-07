import type { ReactNode } from 'react'
import { CabecaSecao, Numero } from './base'

const PASSOS = [
  {
    titulo: 'Você fala',
    texto:
      'Escreve ou manda áudio, em inglês, sobre o que quiser. Travou? Escreve em português que ele ensina.',
  },
  {
    titulo: 'O Leon responde e corrige',
    texto:
      'Primeiro ele conversa de verdade. Depois mostra o que saiu torto, com o motivo em português, e um jeito mais natural de dizer.',
  },
  {
    titulo: 'O que você aprende volta',
    texto:
      'Cada expressão nova vira um cartão de revisão. Ela volta em 1, 3, 7, 14, 30 e 60 dias, até ficar firme.',
  },
]

export function ComoFunciona() {
  return (
    <section aria-labelledby="como-funciona" className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
      <CabecaSecao
        id="como-funciona"
        sobretitulo="Como funciona"
        titulo={
          <>
            Fala, erra, <span className="sublinhado">aprende</span>.
          </>
        }
      >
        <p>
          Sem app novo, sem aula marcada. É uma conversa no Telegram com alguém que não deixa passar um
          &ldquo;I have went&rdquo;.
        </p>
      </CabecaSecao>

      <ol className="mt-12 grid gap-4 md:grid-cols-3">
        {PASSOS.map((p, i) => (
          <li key={p.titulo} className="bg-cartao border-linha rounded-3xl border p-6">
            <Numero n={i + 1} />
            <h3 className="mt-5 text-xl">{p.titulo}</h3>
            <p className="text-suave mt-2 leading-relaxed">{p.texto}</p>
          </li>
        ))}
      </ol>

      <Demonstracao />
    </section>
  )
}

/** Um pedaço de conversa no Telegram, no formato que o bot responde de verdade. */
function Demonstracao() {
  return (
    <div className="bg-menta mt-6 grid items-center gap-8 rounded-[2.5rem] p-5 sm:p-10 lg:grid-cols-[1fr_380px]">
      <div className="order-2 lg:order-1">
        <h3 className="text-3xl leading-tight sm:text-4xl">O que vem em cada resposta.</h3>
        <dl className="mt-6 space-y-5 text-lg">
          <Parte icone="💬" titulo="A conversa">
            O Leon responde ao que você disse e puxa a próxima pergunta, como um amigo.
          </Parte>
          <Parte icone="✏️" titulo="Fixes">
            Até 3 correções, riscando o trecho errado, com o motivo em uma frase em português.
          </Parte>
          <Parte icone="💡" titulo="Uma expressão">
            Um jeito mais natural de dizer o que você quis dizer. Ela fica salva para revisão.
          </Parte>
          <Parte icone="🎙️" titulo="No áudio">
            A transcrição do que você falou, sem corrigir, e notas de pronúncia quando algo soou estranho.
          </Parte>
        </dl>
      </div>

      <Telefone />
    </div>
  )
}

function Parte({ icone, titulo, children }: { icone: string; titulo: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <dt
        aria-hidden="true"
        className="bg-cartao grid size-11 shrink-0 place-items-center rounded-2xl text-xl"
      >
        {icone}
      </dt>
      <dd>
        <b className="block">{titulo}</b>
        <span className="text-suave leading-relaxed">{children}</span>
      </dd>
    </div>
  )
}

function Telefone() {
  return (
    <figure
      aria-label="Exemplo de conversa com o Leon no Telegram"
      className="bg-cartao border-linha order-1 mx-auto w-full max-w-[380px] overflow-hidden rounded-[2rem] border shadow-[0_30px_60px_-35px_rgb(14_59_54/0.6)] lg:order-2"
    >
      <div className="border-linha flex items-center gap-3 border-b px-4 py-3">
        <img src="/simbolo-96.png" alt="" width={40} height={40} className="size-10 rounded-full" />
        <div className="leading-tight">
          <b className="block">Leon</b>
          <span className="text-suave text-xs">bot · online</span>
        </div>
      </div>

      <ol className="flex min-h-[470px] flex-col gap-2.5 bg-[#eef6f3] p-3.5 text-[0.9rem] leading-snug">
        <li className="chat-msg max-w-[85%] self-end rounded-2xl rounded-br-md bg-[#d6f0e9] px-3.5 py-2.5">
          Yesterday I have went to the gym after work
        </li>
        <li className="chat-msg bg-cartao max-w-[92%] self-start rounded-2xl rounded-bl-md px-3.5 py-2.5 shadow-sm">
          Nice! What did you train? Legs or upper body? 💪
          <span className="mt-2 block">
            ✏️ <b>Fixes</b>
            <br />• <s className="text-suave">I have went</s> → <b>I went</b>
            <br />
            <i className="text-suave">Com &ldquo;yesterday&rdquo;, use o passado simples.</i>
          </span>
          <span className="mt-2 block">
            💡 <b>to hit the gym</b>: ir malhar
            <br />
            <i className="text-suave">I hit the gym after work.</i>
          </span>
        </li>
        <li className="chat-msg flex items-center gap-2.5 self-end rounded-2xl rounded-br-md bg-[#d6f0e9] px-3.5 py-2.5">
          <span
            aria-hidden="true"
            className="bg-crista text-cartao grid size-8 place-items-center rounded-full text-xs"
          >
            ▶
          </span>
          <span aria-hidden="true" className="onda text-crista">
            {[6, 12, 18, 9, 15, 20, 11, 7, 16, 13, 8, 18, 10, 6, 14].map((h, i) => (
              <i key={i} style={{ height: h }} />
            ))}
          </span>
          <span className="text-suave text-xs">0:07</span>
          <span className="sr-only">Mensagem de áudio de 7 segundos</span>
        </li>
        <li className="chat-msg bg-cartao max-w-[92%] self-start rounded-2xl rounded-bl-md px-3.5 py-2.5 shadow-sm">
          🎙️ <i>Legs. I think I will be sore tomorrow.</i>
          <span className="mt-2 block">
            🗣️ <b>Pronúncia</b>
            <br />• O &ldquo;th&rdquo; de <i>think</i> saiu como &ldquo;f&rdquo;: ponha a língua entre os
            dentes.
          </span>
          <span className="mt-2 block">Leg day, respect! 🦵 What&apos;s your plan for the weekend?</span>
        </li>
      </ol>
    </figure>
  )
}
