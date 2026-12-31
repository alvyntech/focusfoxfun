import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'

// Provisória, até a #30.
export function TelaResumo() {
  const { resumo } = useTextos()

  return (
    <TelaDeAba titulo={resumo.titulo}>
      <Cartao>
        <Texto cor="textoSecundario">{resumo.emBreve}</Texto>
      </Cartao>
    </TelaDeAba>
  )
}
