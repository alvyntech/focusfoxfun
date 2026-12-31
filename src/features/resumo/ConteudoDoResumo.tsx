import { StyleSheet, View } from 'react-native'

import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import type { Resumo } from '@/domain/resumo'

/** Tudo o que o resumo tem, para ler na tela com a letra do sistema. Está no idioma do documento. */
export function ConteudoDoResumo({ resumo }: { resumo: Resumo }) {
  return (
    <>
      <View style={estilos.parte}>
        <Texto variante="rotulo">{resumo.titulo}</Texto>
        <Texto cor="textoSecundario">{resumo.subtitulo}</Texto>
      </View>
      {resumo.secoes.map(({ id, titulo, itens, vazio }) => (
        <View key={id} style={estilos.parte}>
          <Texto variante="rotulo" cabecalho>
            {titulo}
          </Texto>
          {itens.length === 0 && <Texto cor="textoSecundario">{vazio}</Texto>}
          {itens.map((item) => (
            <Texto key={item.id}>{item.texto}</Texto>
          ))}
        </View>
      ))}
      <Texto variante="apoio" cor="textoSecundario">
        {resumo.origem}
      </Texto>
    </>
  )
}

const estilos = StyleSheet.create({ parte: { gap: ESPACO.p } })
