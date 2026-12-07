import { CabecaSecao, Codigo } from './base'

// Horários de Brasília. O tema de cada horário é o do cron (bot/src/srs.ts, tipoDoHorario);
// em 9h, 15h e 21h, se houver item vencido, a pergunta vira revisão.
const HORARIOS = [
  {
    hora: '9h',
    tema: 'Verbos',
    revisao: true,
    exemplo: 'Quick one: By next year, I ___ (work) here for five years.',
  },
  {
    hora: '12h',
    tema: 'Vocabulário',
    revisao: false,
    exemplo: 'What does “to cut corners” mean? Use it in a sentence about your job.',
  },
  {
    hora: '15h',
    tema: 'Conversa',
    revisao: true,
    exemplo: "What's the last thing you had to explain to a coworker? How did it go?",
  },
  {
    hora: '18h',
    tema: 'Tradução',
    revisao: false,
    exemplo: 'Como você diria “tô enrolado hoje, falo contigo amanhã”?',
  },
  {
    hora: '21h',
    tema: 'Verbos',
    revisao: true,
    exemplo: 'If I ___ (know) about the traffic, I would have left earlier.',
  },
]

export function Dia() {
  return (
    <section aria-labelledby="dia" className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
      <CabecaSecao
        id="dia"
        sobretitulo="O dia com o Leon"
        titulo={
          <>
            Ele também <span className="sublinhado">puxa assunto</span>.
          </>
        }
      >
        <p>
          Cinco vezes por dia chega uma pergunta curta. Você responde quando der; ele corrige, marca ✅ ou ❌
          e guarda o resultado. Se a anterior ainda está sem resposta, ele espera.
        </p>
      </CabecaSecao>

      <ol className="relative mt-12 grid gap-4 md:grid-cols-5">
        {HORARIOS.map((h) => (
          <li key={h.hora} className="bg-cartao border-linha flex flex-col rounded-3xl border p-5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-3xl font-extrabold tracking-tight">{h.hora}</span>
              <span className="bg-menta text-crista rounded-full px-2.5 py-0.5 text-xs font-bold">
                {h.tema}
              </span>
            </div>
            <p className="text-suave mt-4 grow leading-relaxed">
              <span aria-hidden="true">🦎 </span>
              {h.exemplo}
            </p>
            {h.revisao && (
              <p className="border-linha text-suave mt-4 border-t pt-3 text-xs font-semibold">
                ou revisão, se tiver item vencido
              </p>
            )}
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_1fr_auto]">
        <div className="bg-texto text-fundo rounded-3xl p-6">
          <p className="text-acao text-sm font-bold tracking-wide uppercase">Domingo, 21h</p>
          <h3 className="mt-2 text-2xl">📊 Your week with Leon</h3>
          <p className="mt-2 leading-relaxed text-[#d7e6e2]">
            Quantas respostas, a taxa de acerto, as palavras novas, as que já ficaram firmes e onde você mais
            errou.
          </p>
        </div>
        <div className="bg-cartao border-linha rounded-3xl border p-6">
          <p className="text-suave text-sm font-bold tracking-wide uppercase">Precisa de uma pausa?</p>
          <p className="mt-2 text-lg leading-relaxed">
            <Codigo>/pausa</Codigo> silencia as perguntas do dia; <Codigo>/volta</Codigo> traz de volta. A
            conversa continua funcionando.
          </p>
        </div>
        <img
          src="/mascote/dormindo.png"
          alt="O Leon dormindo, de olho fechado e língua enrolada."
          width={640}
          height={640}
          loading="lazy"
          className="mx-auto w-40 self-center md:w-44"
        />
      </div>
    </section>
  )
}
