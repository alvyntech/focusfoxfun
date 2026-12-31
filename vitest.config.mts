import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const caminho = (arquivo: string) => fileURLToPath(new URL(arquivo, import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '@': caminho('./src'),
      // O React Native de verdade só roda no aparelho.
      'react-native': caminho('./tests/apoio/react-native.ts'),
      '@react-native-community/datetimepicker': caminho('./tests/apoio/datetimepicker.ts'),
      'expo-audio': caminho('./tests/apoio/expo-audio.ts'),
      'expo-clipboard': caminho('./tests/apoio/expo-clipboard.ts'),
      'expo-file-system': caminho('./tests/apoio/expo-file-system.ts'),
      'expo-localization': caminho('./tests/apoio/expo-localization.ts'),
      'expo-print': caminho('./tests/apoio/expo-print.ts'),
      'expo-sharing': caminho('./tests/apoio/expo-sharing.ts'),
      'expo-sqlite': caminho('./tests/apoio/expo-sqlite.ts'),
      // A mesma interface e o mesmo OpenSSL, sem o módulo nativo.
      'react-native-quick-crypto': 'node:crypto',
      'react-native-safe-area-context': caminho('./tests/apoio/react-native-safe-area-context.ts'),
      'react-native-svg': caminho('./tests/apoio/react-native-svg.ts'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    // Os que montam o app inteiro passam dos 5 s do padrão quando a máquina está ocupada.
    testTimeout: 30_000,
    // Para os ícones também usarem o react-native-svg de teste.
    server: { deps: { inline: ['lucide-react-native'] } },
  },
})
