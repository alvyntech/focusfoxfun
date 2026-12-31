import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'

// Provisória, até a #26.
export function TelaMicroaulas() {
  const { microaulas } = useTextos()

  return (
    <TelaDeAba titulo={microaulas.titulo}>
      <Cartao>
        <Texto cor="textoSecundario">{microaulas.emBreve}</Texto>
      </Cartao>
    </TelaDeAba>
  )
}
