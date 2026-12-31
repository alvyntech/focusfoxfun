import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'

// Provisória, até a #28.
export function TelaDiario() {
  const { diario } = useTextos()

  return (
    <TelaDeAba titulo={diario.titulo}>
      <Cartao>
        <Texto cor="textoSecundario">{diario.emBreve}</Texto>
      </Cartao>
    </TelaDeAba>
  )
}
