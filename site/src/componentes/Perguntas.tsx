import type { ReactNode } from 'react'
import { CabecaSecao, Codigo, LINKS } from './base'

const PERGUNTAS: { pergunta: string; resposta: ReactNode }[] = [
  {
    pergunta: 'É de graça mesmo?',
    resposta:
      'É. Tudo roda em planos gratuitos que não pedem cartão: Telegram, Cloudflare Workers e D1, Groq e o Gemini do Google AI Studio. Se a cota grátis de IA do dia acabar, o Leon avisa e volta no dia seguinte; não existe cobrança.',
  },
  {
    pergunta: 'Posso conversar com o seu Leon?',
    resposta: (
      <>
        O Leon de cada pessoa é privado: só responde aos IDs liberados, para ninguém gastar a cota de outra
        pessoa. Quem não está na lista recebe o próprio ID e pode pedir para ser liberado; o dono faz isso com
        um comando (veja{' '}
        <a href="#amigos" className="text-texto font-bold underline">
          chamar um amigo
        </a>
        ). Ou{' '}
        <a href="#monte" className="text-texto font-bold underline">
          monte o seu
        </a>
        .
      </>
    ),
  },
  {
    pergunta: 'Qual nível de inglês ele espera?',
    resposta: (
      <>
        Ele começa no intermediário (B1) e sobe ou desce sozinho pela sua taxa de acerto. Dá para escolher na
        mão com <Codigo>/nivel B2</Codigo> ou <Codigo>/nivel C1</Codigo>.
      </>
    ),
  },
  {
    pergunta: 'Por que Telegram e não WhatsApp?',
    resposta:
      'No WhatsApp, um bot de IA paga por mensagem e só pode puxar assunto com modelos aprovados e pagos. No Telegram, criar o bot leva um minuto, ele pode mandar as perguntas do dia de graça e o áudio funciona igual.',
  },
  {
    pergunta: 'Para onde vão as minhas mensagens?',
    resposta:
      'O histórico, as palavras e os acertos ficam no seu banco D1, no seu Cloudflare. As mensagens passam pelo Groq e pelo Google para gerar as respostas; no plano grátis, o Google pode usar o conteúdo para melhorar os produtos dele. Para treinar inglês tudo bem, mas não mande nada sensível.',
  },
  {
    pergunta: 'E se a IA sair do ar?',
    resposta:
      'Ele tenta três modelos em sequência (dois no Groq e um no Gemini). Se nenhum responder, ele manda o “me enrolei na língua” e você tenta de novo depois. Os nomes dos modelos ficam num arquivo de configuração, então dá para trocar sem mexer no código.',
  },
]

export function Perguntas() {
  return (
    <section aria-labelledby="perguntas" className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
      <CabecaSecao id="perguntas" sobretitulo="Perguntas" titulo="Perguntas frequentes">
        <p>
          Não achou a sua?{' '}
          <a
            href={`${LINKS.github}/issues`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-texto font-bold underline"
          >
            Abra uma issue no GitHub
          </a>
          .
        </p>
      </CabecaSecao>

      <div className="mt-12 space-y-3">
        {PERGUNTAS.map((item) => (
          <details key={item.pergunta} className="group bg-cartao border-linha rounded-2xl border">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-lg font-bold sm:p-6 [&::-webkit-details-marker]:hidden">
              {item.pergunta}
              <span
                aria-hidden="true"
                className="bg-fundo grid size-8 shrink-0 place-items-center rounded-full text-xl leading-none transition group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <div className="text-suave -mt-1 max-w-3xl px-5 pb-6 leading-relaxed sm:px-6">
              {item.resposta}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
