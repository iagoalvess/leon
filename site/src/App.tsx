import { Cabecalho } from './componentes/Cabecalho'
import { ComoFunciona } from './componentes/ComoFunciona'
import { Dia } from './componentes/Dia'
import { Hero } from './componentes/Hero'
import { Monte } from './componentes/Monte'
import { Perguntas } from './componentes/Perguntas'
import { Recursos } from './componentes/Recursos'
import { ChamadaFinal, Rodape } from './componentes/Rodape'

export function App() {
  return (
    <>
      <a
        href="#conteudo"
        className="bg-acao text-texto sr-only z-30 rounded-full px-4 py-2 font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Pular para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo" className="overflow-x-clip">
        <Hero />
        <ComoFunciona />
        <Dia />
        <Recursos />
        <Monte />
        <Perguntas />
        <ChamadaFinal />
      </main>
      <Rodape />
    </>
  )
}
