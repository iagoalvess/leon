import { Pilula } from './base'

export function Hero() {
  return (
    <section
      id="topo"
      aria-labelledby="titulo-hero"
      className="mx-auto max-w-[1200px] px-4 pt-12 pb-24 sm:px-6 md:pt-20"
    >
      <div className="grid items-center gap-16 md:grid-cols-[1.25fr_1fr] md:gap-10">
        <div>
          <p className="border-linha bg-cartao text-suave mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold">
            <span aria-hidden="true" className="bg-acao h-2.5 w-4 rounded-full" />
            Grátis · no Telegram · texto e áudio
          </p>
          <h1 id="titulo-hero" className="text-[3.1rem] leading-[0.98] sm:text-7xl lg:text-[5.25rem]">
            Treine inglês com um <span className="text-fantasma">chame</span>
            <span className="sublinhado">leon</span>.
          </h1>
          <p className="text-suave mt-7 max-w-xl text-lg leading-relaxed sm:text-xl">
            O Leon conversa com você em inglês no Telegram, corrige o que saiu torto, ouve seus áudios e te
            manda perguntas ao longo do dia. Camaleão se mistura em qualquer lugar. Agora é a sua vez:{' '}
            <b className="text-texto">blend in.</b>
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Pilula href="#monte" grande>
              Monte o seu, de graça
            </Pilula>
            <Pilula href="#como-funciona" variante="contorno" grande>
              Ver como funciona
            </Pilula>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[400px]">
          <div className="bg-texto relative aspect-square rotate-[4deg] rounded-[3rem]">
            <img
              src="/mascote/perguntando.png"
              alt="O Leon, um camaleão verde-água de olho grande, com a língua em espiral formando um ponto de interrogação, mudando de cor como um camaleão."
              width={640}
              height={640}
              className="leon-cores absolute -bottom-[4%] left-1/2 w-[116%] max-w-none -translate-x-1/2"
            />
          </div>

          {/* Pedaços de conversa flutuando em volta, como as mensagens que o Leon manda. */}
          <div aria-hidden="true" className="balao-flutuante balao-1">
            <b className="block">✏️ Fixes</b>
            <s className="text-suave">I have went</s> → <b>I went</b>
          </div>
          <div aria-hidden="true" className="balao-flutuante balao-2">
            🦎 Quick one: what&apos;s the past participle of <i>arise</i>?
          </div>
          <div aria-hidden="true" className="balao-flutuante balao-3">
            💡 <b>to hit the gym</b>: ir malhar
          </div>
        </div>
      </div>
    </section>
  )
}
