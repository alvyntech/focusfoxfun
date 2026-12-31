import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio'
import { use, useCallback, useEffect, useRef } from 'react'
import { AppState } from 'react-native'

import nota from '../../../../assets/sons/nota.wav'
import tamborOutraMao from '../../../../assets/sons/tambor_outra_mao.wav'
import tamborUmaMao from '../../../../assets/sons/tambor_uma_mao.wav'
import { SomLigado } from './SomLigado'

const ARQUIVOS = { tamborUmaMao, tamborOutraMao, nota }

export type NomeDoSom = keyof typeof ARQUIVOS

/**
 * Devolve a função que toca um som, para chamar só na resposta a um toque. `null` é silêncio e corta o som
 * de antes. Com o som desligado, ou se o aparelho não conseguir tocar, ela não faz nada: a brincadeira já
 * está completa no desenho. `temSom` evita preparar o aparelho para uma brincadeira que não toca nada.
 */
export function useSons(temSom: boolean): (som: NomeDoSom | null) => void {
  const ligado = use(SomLigado) && temSom
  const tocarAgora = useRef<((som: NomeDoSom | null) => void) | null>(null)

  useEffect(() => {
    if (!ligado) return
    let saiu = false
    let soltar = () => {}
    // Nada toca antes disto: sem o modo certo, o som sairia também com o aparelho no silencioso.
    void prepararAparelho().then(
      () => {
        if (saiu) return
        const tocadores = criarTocadores()
        tocarAgora.current = tocadores.tocar
        soltar = tocadores.soltar
      },
      () => {},
    )
    return () => {
      saiu = true
      tocarAgora.current = null
      soltar()
    }
  }, [ligado])

  return useCallback((som) => tocarAgora.current?.(som), [])
}

const prepararAparelho = () =>
  setAudioModeAsync({
    playsInSilentMode: false,
    interruptionMode: 'mixWithOthers',
    allowsRecording: false,
    shouldPlayInBackground: false,
    shouldRouteThroughEarpiece: false,
  })

function criarTocadores() {
  const criados = new Map<NomeDoSom, AudioPlayer>()
  let pedido = 0

  const parar = () => {
    // Desiste também do que ainda ia começar.
    pedido++
    criados.forEach((tocador) => tocador.pause())
  }

  async function comecar(som: NomeDoSom) {
    const tocador = criados.get(som) ?? createAudioPlayer(ARQUIVOS[som])
    criados.set(som, tocador)
    const este = ++pedido
    if (tocador.currentTime > 0) await tocador.seekTo(0)
    // Outro toque, uma pausa ou a saída da tela podem ter vindo nesse meio-tempo.
    if (este === pedido) tocador.play()
  }

  // Ao voltar para o app, a biblioteca retoma o que tocava. Parado por nós, o som não volta sozinho.
  const escuta = AppState.addEventListener('change', (situacao) => {
    if (situacao !== 'active') parar()
  })

  return {
    tocar(som: NomeDoSom | null) {
      // Uma batida não corta a anterior, que termina sozinha. A pausa corta.
      if (som === null) parar()
      else comecar(som).catch(() => {})
    },
    soltar() {
      pedido++
      escuta.remove()
      criados.forEach((tocador) => tocador.remove())
    },
  }
}
