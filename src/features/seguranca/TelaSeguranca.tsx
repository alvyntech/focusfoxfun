import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'

// Provisória, até a #32.
export function TelaSeguranca() {
  const { seguranca } = useTextos()

  return (
    <TelaEmpilhada titulo={seguranca.titulo}>
      <Cartao>
        <Texto cor="textoSecundario">{seguranca.emBreve}</Texto>
      </Cartao>
    </TelaEmpilhada>
  )
}
