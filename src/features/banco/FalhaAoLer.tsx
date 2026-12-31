import { Botao } from '@/design-system/Botao'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { useTextos } from '@/features/idioma/useTextos'

/** Quando `useLeitura` falha. Uma lista vazia diria que não há nada guardado, e isso não se sabe. */
export function FalhaAoLer({ aoTentarDeNovo }: { aoTentarDeNovo: () => void }) {
  const { banco, comum } = useTextos()

  return (
    <>
      <MensagemDeErro texto={comum.naoLeu} />
      <Botao tipo="secundario" rotulo={banco.tentarDeNovo} aoTocar={aoTentarDeNovo} />
    </>
  )
}
