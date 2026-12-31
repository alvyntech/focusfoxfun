import { useState } from 'react'

import { Cartao } from '@/design-system/Cartao'
import { ListaDeOpcoes } from '@/design-system/ListaDeOpcoes'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { IDIOMAS_LIBERADOS } from '@/domain/conteudo'
import { NOMES_DOS_IDIOMAS } from '@/locales'
import { useIdioma } from './useIdioma'
import { useTextos } from './useTextos'

const OPCOES = IDIOMAS_LIBERADOS.map((valor) => ({ valor, rotulo: NOMES_DOS_IDIOMAS[valor] }))

export function CartaoDoIdioma() {
  const { ajustes } = useTextos()
  const { idioma, trocarIdioma } = useIdioma()
  const [guardou, setGuardou] = useState(true)

  return (
    <Cartao>
      <Texto variante="secao" cabecalho>
        {ajustes.idioma.titulo}
      </Texto>
      <ListaDeOpcoes
        rotulo={ajustes.idioma.pergunta}
        opcoes={OPCOES}
        escolhida={idioma}
        aoEscolher={(novo) => setGuardou(trocarIdioma(novo))}
      />
      <Texto variante="apoio" cor="textoSecundario">
        {ajustes.idioma.oQueNaoMuda}
      </Texto>
      {!guardou && <MensagemDeErro texto={ajustes.naoGuardou} />}
    </Cartao>
  )
}
