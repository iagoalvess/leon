import { CabecaSecao, Codigo } from './base'

const RECURSOS = [
  {
    titulo: 'Corrige e explica',
    texto: 'O motivo de cada correção vem em português, numa frase. Nada de “errado” sem dizer por quê.',
  },
  {
    titulo: 'Revisão espaçada',
    texto:
      'Caixas de Leitner: acertou, a palavra volta mais tarde (3, 7, 14, 30, 60 dias); errou, volta amanhã.',
  },
  {
    titulo: 'Nível que acompanha você',
    texto:
      'Começa no intermediário (B1). Com 80% de acerto nas últimas 20 respostas, sobe para B2 e C1; abaixo de 40%, desce.',
  },
  {
    titulo: 'Ouve você',
    texto: 'Mande áudio: ele transcreve o que você falou de verdade, com os erros, e comenta a pronúncia.',
  },
]

const COMANDOS = [
  ['/pergunta', 'uma pergunta agora'],
  ['/resumo', 'a sua semana'],
  ['/nivel B2', 'ver ou mudar o nível'],
  ['/pausa', 'parar as perguntas'],
  ['/volta', 'voltar as perguntas'],
  ['/reset', 'começar outra conversa'],
] as const

export function Recursos() {
  return (
    <section aria-labelledby="recursos" className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
      <CabecaSecao
        id="recursos"
        sobretitulo="O que ele faz"
        titulo={
          <>
            Um professor <span className="sublinhado">de bolso</span>.
          </>
        }
      >
        <p>Conversa livre, conjugação, vocabulário e pronúncia, no ritmo de quem trabalha o dia todo.</p>
      </CabecaSecao>

      <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1fr_320px]">
        <ul className="grid gap-4 sm:grid-cols-2">
          {RECURSOS.map((r) => (
            <li key={r.titulo} className="bg-cartao border-linha rounded-3xl border p-6">
              <span aria-hidden="true" className="bg-acao block h-2 w-8 rounded-full" />
              <h3 className="mt-4 text-xl">{r.titulo}</h3>
              <p className="text-suave mt-2 leading-relaxed">{r.texto}</p>
            </li>
          ))}
        </ul>
        <img
          src="/mascote/comemorando.png"
          alt="O Leon comemorando, de olho fechado de alegria, com a língua solta como serpentina e confetes."
          width={640}
          height={640}
          loading="lazy"
          className="mx-auto w-56 lg:w-full"
        />
      </div>

      <div className="border-linha mt-8 rounded-3xl border p-6">
        <p className="text-suave text-sm font-bold tracking-wide uppercase">Comandos</p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          {COMANDOS.map(([cmd, o]) => (
            <li key={cmd} className="flex items-center gap-2">
              <Codigo>{cmd}</Codigo>
              <span className="text-suave">{o}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
