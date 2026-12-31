// Troca o React Native nos testes de componentes (veja vitest.config.mts). Cada peça vira um elemento
// com o mesmo nome e as mesmas props, o bastante para conferir estilos e papéis sem simulador.
// Não mede layout: a palavra final é do aparelho. Acrescente aqui a peça que uma tela nova usar.
import { peca } from './peca'

export const View = peca('View')
export const Text = peca('Text')
export const ScrollView = peca('ScrollView')
export const Pressable = peca('Pressable')

export const StyleSheet = { create: <T>(estilos: T) => estilos }

export const sistema = { modo: 'light' as 'light' | 'dark' }
export const useColorScheme = () => sistema.modo
