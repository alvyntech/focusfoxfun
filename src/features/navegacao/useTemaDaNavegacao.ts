import { DefaultTheme } from 'expo-router'
import { setBackgroundColorAsync } from 'expo-system-ui'
import { useEffect } from 'react'
import { useColorScheme } from 'react-native'

import { CORES } from '@/design-system/tokens'

const comFundo = (dark: boolean, background: string) => ({
  ...DefaultTheme,
  dark,
  colors: { ...DefaultTheme.colors, background },
})

const TEMAS = {
  claro: comFundo(false, CORES.claro.fundo),
  escuro: comFundo(true, CORES.escuro.fundo),
}

/** Pinta a janela e o fundo da navegação com a cor do tema, para não sobrar branco por trás das telas. */
export function useTemaDaNavegacao() {
  const tema = useColorScheme() === 'dark' ? TEMAS.escuro : TEMAS.claro
  const fundo = tema.colors.background

  useEffect(() => {
    void setBackgroundColorAsync(fundo)
  }, [fundo])

  return tema
}
