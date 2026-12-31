import Pencil from 'lucide-react-native/icons/pencil'
import Plus from 'lucide-react-native/icons/plus'
import Trash2 from 'lucide-react-native/icons/trash-2'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Repositorios } from '@/data/repositorios'
import { BotaoDeIcone } from '@/design-system/BotaoDeIcone'
import { Cartao } from '@/design-system/Cartao'
import { Dialogo } from '@/design-system/Dialogo'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { useCores } from '@/design-system/useCores'
import { useLetra } from '@/design-system/useLetra'
import type { Pergunta } from '@/domain/pergunta'
import { DialogoDeApagar } from '@/features/diario/DialogoDeApagar'
import { useTextos } from '@/features/idioma/useTextos'
import { CampoDaPergunta } from './CampoDaPergunta'

type Props = {
  perguntas: readonly Pergunta[]
  /** O `escrever` de `useLeitura`: guarda e relê. */
  escrever: (acao: (repositorios: Repositorios) => Promise<unknown>) => Promise<unknown>
}

/** As perguntas que a família quer levar. Ficam até ela apagar, sem marcar como respondidas. */
export function CartaoDasPerguntas({ perguntas, escrever }: Props) {
  const { resumo, comum } = useTextos()
  const cores = useCores()
  const { grande } = useLetra()
  const textos = resumo.perguntas
  const [aberto, setAberto] = useState<{ acao: 'editar' | 'apagar'; pergunta: Pergunta } | null>(
    null,
  )
  const [apagou, setApagou] = useState(false)
  useAnuncioNoIOS(apagou ? textos.apagada : undefined)

  const abrir = (acao: 'editar' | 'apagar', pergunta: Pergunta) => {
    setApagou(false)
    setAberto({ acao, pergunta })
  }
  const fechar = () => setAberto(null)

  return (
    <Cartao>
      <Texto variante="secao" cabecalho>
        {textos.titulo}
      </Texto>
      <Texto cor="textoSecundario">{perguntas.length > 0 ? textos.ajuda : textos.vazio}</Texto>
      {perguntas.map((pergunta) => (
        <View
          key={pergunta.id}
          style={[estilos.pergunta, grande && estilos.emColuna, { borderColor: cores.linha }]}
        >
          <Texto estilo={!grande && estilos.texto}>{pergunta.texto}</Texto>
          <View style={estilos.acoes}>
            <BotaoDeIcone
              icone={Pencil}
              rotulo={`${textos.editar}: ${pergunta.texto}`}
              aoTocar={() => abrir('editar', pergunta)}
            />
            <BotaoDeIcone
              icone={Trash2}
              rotulo={`${textos.apagar}: ${pergunta.texto}`}
              aoTocar={() => abrir('apagar', pergunta)}
            />
          </View>
        </View>
      ))}
      {apagou && (
        <View accessibilityLiveRegion="polite">
          <Texto variante="apoio" cor="positivo">
            {textos.apagada}
          </Texto>
        </View>
      )}
      <CampoDaPergunta
        rotulo={textos.nova}
        textoDoBotao={textos.adicionar}
        tipoDoBotao="secundario"
        icone={Plus}
        aoGuardar={async (texto) => {
          setApagou(false)
          await escrever((repositorios) => repositorios.perguntas.criar(texto))
        }}
      />

      {aberto?.acao === 'editar' && (
        <Dialogo visivel titulo={textos.editar} textoFechar={comum.fechar} aoFechar={fechar}>
          <CampoDaPergunta
            rotulo={textos.titulo}
            inicial={aberto.pergunta.texto}
            textoDoBotao={comum.guardar}
            aoGuardar={async (texto) => {
              const { id } = aberto.pergunta
              await escrever((repositorios) => repositorios.perguntas.editar(id, texto))
              fechar()
            }}
          />
        </Dialogo>
      )}
      {aberto?.acao === 'apagar' && (
        <DialogoDeApagar
          titulo={textos.confirmar}
          oQue={aberto.pergunta.texto}
          aoFechar={fechar}
          aoApagar={async () => {
            const { id } = aberto.pergunta
            await escrever((repositorios) => repositorios.perguntas.apagar(id))
            fechar()
            setApagou(true)
          }}
        />
      )}
    </Cartao>
  )
}

const estilos = StyleSheet.create({
  pergunta: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingBottom: ESPACO.p,
  },
  emColuna: { flexDirection: 'column', alignItems: 'flex-start' },
  texto: { flex: 1 },
  acoes: { flexDirection: 'row' },
})
