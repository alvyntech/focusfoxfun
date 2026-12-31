import FileText from 'lucide-react-native/icons/file-text'
import Share2 from 'lucide-react-native/icons/share-2'
import ZoomIn from 'lucide-react-native/icons/zoom-in'
import ZoomOut from 'lucide-react-native/icons/zoom-out'
import { useRef, useState } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { ESPACO, TEXTO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { useLetra } from '@/design-system/useLetra'
import type { Data } from '@/domain/data'
import { FOLHA, paginarResumo } from '@/domain/pagina-do-resumo'
import type { Resumo } from '@/domain/resumo'
import { useTextos } from '@/features/idioma/useTextos'
import type { Textos } from '@/locales'
import { FolhaDaPrevia } from './FolhaDaPrevia'
import { compartilharPdf } from './pdf'
import { TextoCompleto } from './TextoCompleto'

type Props = {
  resumo: Resumo
  hoje: Data
  /** No idioma do documento. */
  documento: Textos['documento']
}

/** A página que a consulta vai receber. Só sai do aparelho quando o adulto compartilha. */
export function Previa({ resumo, hoje, documento }: Props) {
  const { resumo: textos } = useTextos()
  const cores = useCores()
  const margens = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const { escala } = useLetra()
  const [ampliada, setAmpliada] = useState(false)
  const [verTexto, setVerTexto] = useState(false)
  const [situacao, setSituacao] = useState<'parada' | 'gerando' | 'falhou'>('parada')
  const ocupado = useRef(false)
  const gerando = situacao === 'gerando'
  const pagina = paginarResumo(resumo, documento)

  // Por dentro da tela e do cartão, com as bordas do cartão e da folha.
  const disponivel = width - margens.left - margens.right - 4 * ESPACO.g - 4 * BORDA
  const inteira = Math.min(disponivel / FOLHA.largura, 1)
  // Ampliada, a letra do papel fica do tamanho da letra do app, com os ajustes do sistema e do app.
  const legivel = (TEXTO.corpo.fontSize * escala) / FOLHA.letra.corpo
  const folha = <FolhaDaPrevia pagina={pagina} escala={ampliada ? legivel : inteira} />

  async function compartilhar() {
    if (ocupado.current) return
    ocupado.current = true
    setSituacao('gerando')
    try {
      await compartilharPdf(pagina, `${documento.arquivo}-${hoje}.pdf`)
      setSituacao('parada')
    } catch {
      setSituacao('falhou')
    }
    ocupado.current = false
  }

  return (
    <Cartao>
      <Texto variante="secao" cabecalho>
        {textos.previa}
      </Texto>
      <View accessibilityLiveRegion="polite">
        <Texto>{pagina.aviso ? textos.soUmaSelecao : textos.cabeTudo}</Texto>
      </View>
      <Texto variante="apoio" cor="textoSecundario">
        {textos.soOQueRegistrou}
      </Texto>
      <Botao
        tipo="texto"
        icone={ampliada ? ZoomOut : ZoomIn}
        rotulo={ampliada ? textos.reduzir : textos.ampliar}
        aoTocar={() => setAmpliada(!ampliada)}
      />
      {ampliada && (
        <Texto variante="apoio" cor="textoSecundario">
          {textos.dicaDaPagina}
        </Texto>
      )}
      <View
        style={[
          estilos.moldura,
          { alignSelf: ampliada ? 'stretch' : 'center', borderColor: cores.contorno },
        ]}
      >
        {ampliada ? <ScrollView horizontal>{folha}</ScrollView> : folha}
      </View>
      <Texto variante="apoio" cor="textoSecundario">
        {textos.pdf.antes}
      </Texto>
      {situacao === 'falhou' && <MensagemDeErro texto={textos.pdf.falhou} />}
      <Botao
        icone={Share2}
        rotulo={gerando ? textos.pdf.gerando : textos.pdf.compartilhar}
        ocupado={gerando}
        aoTocar={() => void compartilhar()}
      />
      <Botao
        tipo="secundario"
        icone={FileText}
        rotulo={textos.texto.ver}
        aoTocar={() => setVerTexto(true)}
      />
      {verTexto && <TextoCompleto resumo={resumo} aoFechar={() => setVerTexto(false)} />}
    </Cartao>
  )
}

const BORDA = 1

const estilos = StyleSheet.create({ moldura: { borderWidth: BORDA } })
