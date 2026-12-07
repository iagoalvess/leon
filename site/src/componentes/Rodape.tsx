import { LINKS, Marca, Pilula } from './base'

export function ChamadaFinal() {
  return (
    <section aria-labelledby="chamada-final" className="mx-auto max-w-[1200px] px-4 pb-20 sm:px-6">
      <div className="bg-texto text-fundo [&_a:focus-visible]:outline-acao grid items-center gap-6 overflow-hidden rounded-[2.5rem] p-8 sm:p-12 md:grid-cols-[1fr_auto]">
        <div>
          <h2 id="chamada-final" className="text-5xl leading-[1.05] sm:text-6xl">
            Blend in.
          </h2>
          <p className="mt-4 max-w-lg text-lg text-[#d7e6e2]">
            O Leon se mistura em qualquer língua. Monte o seu, mande o primeiro &ldquo;hi&rdquo; e deixe ele
            puxar o assunto pelo resto do dia.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Pilula href="#monte" grande>
              Monte o seu, de graça
            </Pilula>
            <Pilula href={LINKS.github} externo variante="claro" grande>
              Ver no GitHub
            </Pilula>
          </div>
        </div>
        <img
          src="/mascote/perguntando.png"
          alt=""
          width={640}
          height={640}
          loading="lazy"
          className="-mb-16 hidden w-72 md:block"
        />
      </div>
    </section>
  )
}

export function Rodape() {
  return (
    <footer className="border-linha border-t">
      <div className="text-suave mx-auto grid max-w-[1200px] gap-8 px-4 py-12 text-sm leading-relaxed sm:px-6 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="text-texto flex items-center gap-2.5 text-base">
            <img src="/simbolo-96.png" alt="" width={32} height={32} className="size-8 rounded-lg" />
            <Marca className="text-lg" />
          </p>
          <p className="mt-3 max-w-sm">
            Projeto pessoal e de código aberto. Não tem vínculo com o Telegram, o Groq, o Google nem o
            Cloudflare.
          </p>
        </div>
        <div>
          <p className="text-texto font-bold">Por dentro</p>
          <p className="mt-2">
            Cloudflare Workers e D1, Groq (<i>gpt-oss</i> e Whisper) e Gemini. O motivo de cada escolha está
            no README.
          </p>
        </div>
        <div>
          <p className="text-texto font-bold">Projeto</p>
          <ul className="mt-2 space-y-1.5">
            <li>
              <a
                href={LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-texto underline"
              >
                Código no GitHub
              </a>
            </li>
            <li>
              Irmão do{' '}
              <a
                href={LINKS.busao}
                target="_blank"
                rel="noopener noreferrer"
                className="text-texto underline"
              >
                Uai, cadê o busão?
              </a>
            </li>
            <li>
              Feito por{' '}
              <a
                href={LINKS.autor}
                target="_blank"
                rel="noopener noreferrer"
                className="text-texto underline"
              >
                Iago Alves
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
