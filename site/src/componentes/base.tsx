import { useState, type ReactNode } from 'react'

export const LINKS = {
  github: 'https://github.com/iagoalvess/leon',
  passoAPasso: 'https://github.com/iagoalvess/leon#colocar-no-ar',
  telegram: 'https://t.me/leon_english_bot',
  autor: 'https://www.linkedin.com/in/iago-alvess',
  groq: 'https://console.groq.com/keys',
  gemini: 'https://aistudio.google.com/apikey',
  deploy: 'https://deploy.workers.cloudflare.com/?url=https://github.com/iagoalvess/leon/tree/main/bot',
  botfather: 'https://t.me/BotFather',
} as const

type PilulaProps = {
  href: string
  children: ReactNode
  /** `claro` é o contorno para fundo escuro. */
  variante?: 'acao' | 'contorno' | 'claro'
  externo?: boolean
  grande?: boolean
  className?: string
}

/** Botão em pílula: rosa com texto escuro (ação) ou só contorno (secundário). */
export function Pilula({
  href,
  children,
  variante = 'acao',
  externo = false,
  grande = false,
  className = '',
}: PilulaProps) {
  const tamanho = grande ? 'px-6 py-3.5 text-base' : 'px-4 py-2.5 text-sm'
  const estilo = {
    acao: 'bg-acao text-texto hover:brightness-105 active:translate-y-px',
    contorno: 'text-texto ring-2 ring-linha ring-inset hover:bg-cartao',
    claro: 'text-fundo ring-2 ring-fundo/40 ring-inset hover:bg-fundo/10',
  }[variante]
  return (
    <a
      href={href}
      {...(externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition ${tamanho} ${estilo} ${className}`}
    >
      {children}
    </a>
  )
}

type CabecaSecaoProps = {
  id: string
  sobretitulo: string
  titulo: ReactNode
  children: ReactNode
}

/** Cabeçalho de seção: título grande à esquerda e o texto de apoio ao lado. */
export function CabecaSecao({ id, sobretitulo, titulo, children }: CabecaSecaoProps) {
  return (
    <div className="grid items-end gap-6 md:grid-cols-[1.3fr_1fr] md:gap-12">
      <div>
        <p className="text-suave mb-3 text-sm font-bold tracking-wide uppercase">{sobretitulo}</p>
        <h2 id={id} className="text-4xl leading-[1.05] sm:text-5xl">
          {titulo}
        </h2>
      </div>
      <div className="text-suave text-lg leading-relaxed">{children}</div>
    </div>
  )
}

/** Número redondo dos passos. */
export function Numero({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="bg-texto text-fundo grid size-9 shrink-0 place-items-center rounded-full text-sm font-extrabold"
    >
      {n}
    </span>
  )
}

/** O logo em texto: "chame" claro e "leon" forte, o Leon escondido em chameleon. */
export function Marca({ className = '' }: { className?: string }) {
  return (
    <span className={`font-extrabold tracking-tight ${className}`}>
      <span className="text-fantasma">chame</span>leon
    </span>
  )
}

/** Trecho de código curto, em pílula. */
export function Codigo({ children }: { children: ReactNode }) {
  return (
    <code className="bg-menta text-texto rounded-md px-1.5 py-0.5 font-mono text-[0.9em] font-semibold [overflow-wrap:anywhere]">
      {children}
    </code>
  )
}

/** Bloco de comandos de terminal, com botão de copiar. As linhas que começam com "#" são comentários. */
export function Comando({ linhas }: { linhas: string[] }) {
  const [copiado, setCopiado] = useState(false)
  const texto = linhas.filter((l) => !l.startsWith('#')).join('\n')
  const copiar = () => {
    void navigator.clipboard.writeText(texto).then(() => {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1600)
    })
  }
  return (
    <div className="bg-texto text-fundo relative mt-3 rounded-2xl">
      <pre className="overflow-x-auto px-4 py-3.5 pr-20 font-mono text-[0.85rem] leading-relaxed">
        {linhas.map((l) => (
          <span key={l} className={`block ${l.startsWith('#') ? 'text-[#8fb8b0]' : ''}`}>
            {l.startsWith('#') ? l : `$ ${l}`}
          </span>
        ))}
      </pre>
      <button
        type="button"
        onClick={copiar}
        className="bg-fundo/10 hover:bg-fundo/20 absolute top-2.5 right-2.5 rounded-full px-3 py-1 text-xs font-bold transition"
      >
        {copiado ? 'Copiado!' : 'Copiar'}
      </button>
    </div>
  )
}
