// Troca o expo-audio nos testes (veja vitest.config.mts) e anota o que se ouviria.
export const audio = {
  /** O que tocou, na ordem, e cada corte de um som que ainda tocava. */
  ouvido: [] as string[],
  modo: null as object | null,
  naoPrepara: false,
  tocadores: 0,
}
export const silenciar = () =>
  Object.assign(audio, { ouvido: [], modo: null, naoPrepara: false, tocadores: 0 })

export async function setAudioModeAsync(modo: object) {
  if (audio.naoPrepara) throw new Error('Sem áudio')
  audio.modo = modo
}

export function createAudioPlayer(arquivo: string) {
  const nome = /([a-z_]+)\.wav/.exec(arquivo)![1]!
  audio.tocadores++
  let tocando = false
  return {
    currentTime: 0,
    async seekTo(segundos: number) {
      this.currentTime = segundos
    },
    play() {
      if (this.currentTime > 0) throw new Error('Tocaria do meio')
      tocando = true
      this.currentTime = 0.1
      audio.ouvido.push(nome)
    },
    pause() {
      if (tocando) audio.ouvido.push('corte')
      tocando = false
    },
    remove() {
      audio.tocadores--
    },
  }
}
