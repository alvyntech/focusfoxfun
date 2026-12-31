import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'

// Provisória, até a #23.
export function TelaSessao() {
  const { sessao } = useTextos()

  return (
    <TelaEmpilhada titulo={sessao.titulo}>
      <Cartao>
        <Texto cor="textoSecundario">{sessao.emBreve}</Texto>
      </Cartao>
    </TelaEmpilhada>
  )
}
