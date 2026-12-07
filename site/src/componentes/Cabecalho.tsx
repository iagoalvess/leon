import { LINKS, Marca, Pilula } from './base'

const NAV = [
  { href: '#como-funciona', rotulo: 'Como funciona' },
  { href: '#dia', rotulo: 'O dia com o Leon' },
  { href: '#monte', rotulo: 'Monte o seu' },
  { href: '#perguntas', rotulo: 'Perguntas' },
]

export function Cabecalho() {
  return (
    <header className="bg-fundo/90 border-linha sticky top-0 z-20 border-b backdrop-blur">
      <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-4 py-3 sm:px-6">
        <a href="#topo" className="flex items-center gap-2.5" aria-label="Leon, início da página">
          <img src="/simbolo-96.png" alt="" width={36} height={36} className="size-9 rounded-[10px]" />
          <Marca className="text-lg sm:text-xl" />
        </a>
        <nav aria-label="Seções" className="ml-auto hidden md:block">
          <ul className="text-suave flex gap-7 text-sm font-semibold">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="hover:text-texto transition">
                  {item.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Pilula href={LINKS.github} externo className="ml-auto md:ml-4">
          <span className="sm:hidden">GitHub</span>
          <span className="hidden sm:inline">Ver no GitHub</span>
        </Pilula>
      </div>
    </header>
  )
}
