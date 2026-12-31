import { useState } from 'react'

import { Cartao } from '@/design-system/Cartao'
import { ListaDeOpcoes } from '@/design-system/ListaDeOpcoes'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { IDIOMAS_LIBERADOS, type IdiomaLiberado } from '@/domain/conteudo'
import { useTextos } from '@/features/idioma/useTextos'
import { NOMES_DOS_IDIOMAS } from '@/locales'

const OPCOES = IDIOMAS_LIBERADOS.map((valor) => ({ valor, rotulo: NOMES_DOS_IDIOMAS[valor] }))

type Props = { idioma: IdiomaLiberado; aoEscolher: (idioma: IdiomaLiberado) => Promise<unknown> }

/** O idioma do resumo, à parte do idioma do app. O que a família escreveu não é traduzido. */
export function CartaoDoIdiomaDoDocumento({ idioma, aoEscolher }: Props) {
  const { resumo } = useTextos()
  const [naoTrocou, setNaoTrocou] = useState(false)

  async function escolher(novo: IdiomaLiberado) {
    setNaoTrocou(false)
    try {
      await aoEscolher(novo)
    } catch {
      setNaoTrocou(true)
    }
  }

  return (
    <Cartao>
      <ListaDeOpcoes
        rotulo={resumo.idioma}
        opcoes={OPCOES}
        escolhida={idioma}
        aoEscolher={(novo) => void escolher(novo)}
      />
      <Texto variante="apoio" cor="textoSecundario">
        {resumo.idiomaDoQueFoiEscrito}
      </Texto>
      {naoTrocou && <MensagemDeErro texto={resumo.idiomaNaoTrocou} />}
    </Cartao>
  )
}
