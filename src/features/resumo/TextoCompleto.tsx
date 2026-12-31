import { setStringAsync } from 'expo-clipboard'
import Check from 'lucide-react-native/icons/check'
import Copy from 'lucide-react-native/icons/copy'
import Share2 from 'lucide-react-native/icons/share-2'
import { useState } from 'react'
import { Share, View } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { Dialogo } from '@/design-system/Dialogo'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { textoDoResumo, type Resumo } from '@/domain/resumo'
import { useTextos } from '@/features/idioma/useTextos'
import { ConteudoDoResumo } from './ConteudoDoResumo'

/** Tudo o que o resumo tem, sem os cortes da página, para ler, copiar ou compartilhar. */
export function TextoCompleto({ resumo, aoFechar }: { resumo: Resumo; aoFechar: () => void }) {
  const { resumo: textosDoResumo, comum } = useTextos()
  const textos = textosDoResumo.texto
  const texto = textoDoResumo(resumo)
  // Se o diário mudar com o diálogo aberto, o que está copiado já não é este texto.
  const [copiado, setCopiado] = useState<string | null>(null)
  const [falhou, setFalhou] = useState(false)
  const jaCopiou = copiado === texto
  useAnuncioNoIOS(jaCopiou ? textos.copiado : undefined)

  async function tentar(acao: () => Promise<unknown>) {
    setFalhou(false)
    try {
      await acao()
    } catch {
      setFalhou(true)
    }
  }

  const copiar = () =>
    tentar(async () => {
      setCopiado(null)
      // Sem mostrar o texto no aviso do Android nem mandar para os outros aparelhos da Apple.
      await setStringAsync(texto, { android: { isSensitive: true }, ios: { localOnly: true } })
      setCopiado(texto)
    })

  return (
    <Dialogo visivel titulo={textos.titulo} textoFechar={comum.fechar} aoFechar={aoFechar}>
      {falhou && <MensagemDeErro texto={textos.falhou} />}
      <Botao
        icone={Share2}
        rotulo={textos.compartilhar}
        aoTocar={() => void tentar(() => Share.share({ message: texto }))}
      />
      <View accessibilityLiveRegion="polite">
        <Botao
          tipo="secundario"
          icone={jaCopiou ? Check : Copy}
          rotulo={jaCopiou ? textos.copiado : textos.copiar}
          aoTocar={() => void copiar()}
        />
      </View>
      <ConteudoDoResumo resumo={resumo} />
    </Dialogo>
  )
}
