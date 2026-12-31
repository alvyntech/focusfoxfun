import { useRouter } from 'expo-router'

import type { Repositorios } from '@/data/repositorios'
import { Texto } from '@/design-system/Texto'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useMicroaulas } from '@/features/idioma/useConteudo'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'
import { usePerfil } from '@/features/perfil/usePerfil'
import { ItemDaMicroaula } from './ItemDaMicroaula'

const lerLidas = async ({ microaulas }: Repositorios) =>
  new Set((await microaulas.leituras()).map(({ microaula }) => microaula))

export function TelaMicroaulas() {
  const router = useRouter()
  const { microaulas: textos } = useTextos()
  const microaulas = useMicroaulas(usePerfil().perfil.faixa)
  const { dados: lidas, falhou, reler } = useLeitura(lerLidas)

  return (
    <TelaDeAba titulo={textos.titulo}>
      <Texto cor="textoSecundario">{textos.descricao}</Texto>
      {/* Só as marcas de “Lida” dependem do banco. A lista aparece de qualquer jeito. */}
      {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
      {microaulas.map(({ id, arte, titulo }) => (
        <ItemDaMicroaula
          key={id}
          arte={arte}
          titulo={titulo}
          lida={lidas?.has(id) ?? false}
          aoTocar={() => router.navigate({ pathname: '/microaula/[id]', params: { id } })}
        />
      ))}
    </TelaDeAba>
  )
}
