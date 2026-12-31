import { useState, type ComponentProps } from 'react'

import { Dialogo } from '@/design-system/Dialogo'
import { TelaBoasVindas } from '@/features/boas-vindas/TelaBoasVindas'
import { useTextos } from '@/features/idioma/useTextos'
import { TrazerCopia, useAvisoDeRestaurada } from './TrazerCopia'

type Props = Pick<ComponentProps<typeof TelaBoasVindas>, 'aoTerminar'> & {
  aoRestaurar: () => void
}

/** As boas-vindas, com o caminho de quem trocou de aparelho. Um diálogo, porque aqui não há rotas. */
export function BoasVindasComCopia({ aoTerminar, aoRestaurar }: Props) {
  const { copia, comum } = useTextos()
  const [trazendo, setTrazendo] = useState(false)
  const avisar = useAvisoDeRestaurada()

  return (
    <>
      <TelaBoasVindas aoTerminar={aoTerminar} aoTrazerCopia={() => setTrazendo(true)} />
      <Dialogo
        visivel={trazendo}
        titulo={copia.trazer.titulo}
        textoFechar={comum.fechar}
        aoFechar={() => setTrazendo(false)}
      >
        <TrazerCopia
          aoRestaurar={() => {
            aoRestaurar()
            avisar()
          }}
        />
      </Dialogo>
    </>
  )
}
