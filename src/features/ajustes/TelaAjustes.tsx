import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'

// Provisória, até a #33.
export function TelaAjustes() {
  const { ajustes } = useTextos()

  return (
    <TelaEmpilhada titulo={ajustes.titulo}>
      <Cartao>
        <Texto cor="textoSecundario">{ajustes.emBreve}</Texto>
      </Cartao>
    </TelaEmpilhada>
  )
}
