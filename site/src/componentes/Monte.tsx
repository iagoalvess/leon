import type { ReactNode } from 'react'
import { CabecaSecao, Codigo, LINKS, Numero, Pilula } from './base'

const link = (href: string, texto: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-texto font-bold underline">
    {texto}
  </a>
)

const PASSOS: { titulo: string; texto: ReactNode }[] = [
  {
    titulo: 'Crie o seu bot no Telegram',
    texto: (
      <>
        No {link(LINKS.botfather, '@BotFather')}, mande <Codigo>/newbot</Codigo>, escolha o nome e guarde o
        token.
      </>
    ),
  },
  {
    titulo: 'Pegue as chaves de IA grátis',
    texto: (
      <>
        Uma no {link(LINKS.groq, 'Groq')} e outra no {link(LINKS.gemini, 'Google AI Studio')}. Nenhuma pede
        cartão.
      </>
    ),
  },
  {
    titulo: 'Clone o projeto e entre no Cloudflare',
    texto: (
      <>
        Conta grátis no {link(LINKS.cloudflare, 'Cloudflare')}, depois <Codigo>npm install</Codigo> e{' '}
        <Codigo>npx wrangler login</Codigo>.
      </>
    ),
  },
  {
    titulo: 'Crie o banco, guarde as chaves e publique',
    texto: (
      <>
        <Codigo>wrangler d1 create</Codigo>, <Codigo>wrangler secret put</Codigo> e{' '}
        <Codigo>wrangler deploy</Codigo>. O README tem cada comando.
      </>
    ),
  },
  {
    titulo: 'Ligue o webhook e mande /start',
    texto: 'Uma chamada para o Telegram apontar para o seu Worker. Pronto: o Leon já responde.',
  },
]

export function Monte() {
  return (
    <section aria-labelledby="monte" className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
      <CabecaSecao
        id="monte"
        sobretitulo="Monte o seu"
        titulo={
          <>
            Seu Leon em <span className="sublinhado">10 minutos</span>.
          </>
        }
      >
        <p>
          O código é aberto. Cada pessoa sobe o próprio Leon, nos planos grátis: Cloudflare Workers e D1 para
          rodar e guardar, Groq e Gemini para pensar e ouvir.
        </p>
      </CabecaSecao>

      <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <ol className="space-y-3">
          {PASSOS.map((p, i) => (
            <li key={p.titulo} className="bg-cartao border-linha flex gap-4 rounded-3xl border p-5 sm:p-6">
              <Numero n={i + 1} />
              <div>
                <h3 className="text-lg">{p.titulo}</h3>
                <p className="text-suave mt-1 leading-relaxed">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <aside className="bg-menta rounded-[2rem] p-6 text-center lg:sticky lg:top-24">
          <img
            src="/mascote/pensando.png"
            alt="O Leon pensando, olhando para cima com a ponta da língua no queixo."
            width={640}
            height={640}
            loading="lazy"
            className="mx-auto w-48"
          />
          <p className="mt-2 text-2xl font-extrabold tracking-tight">R$ 0 por mês</p>
          <p className="text-suave mt-2 leading-relaxed">
            Sem servidor ligado e sem cartão. Para uma pessoa (ou algumas), os planos grátis sobram.
          </p>
          <Pilula href={LINKS.passoAPasso} externo grande className="mt-6 w-full">
            Passo a passo no GitHub
          </Pilula>
        </aside>
      </div>
    </section>
  )
}
