import { vi } from 'vitest'

import { Platform } from '../apoio/react-native'

// O expo-router escolhe os arquivos de cada sistema ao ser carregado. Por isso, um arquivo para cada um.
Platform.OS = 'android'
// Cada teste abre o app inteiro e dá dezenas de toques.
vi.setConfig({ testTimeout: 30_000 })
await import('./caminhos')
await import('./roteiros')
