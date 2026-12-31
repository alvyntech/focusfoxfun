import { File } from 'expo-file-system'
import { defaultDatabaseDirectory } from 'expo-sqlite'

import { preferenciasDe, PREFERENCIAS_PADRAO, type Preferencias } from '@/domain/preferencias'

// Fora do banco cifrado, porque valem antes de ele abrir. Na mesma pasta, para o backup do sistema não
// levar e o apagar tudo (#35) alcançar. Aqui não entra nada do perfil nem do diário.
const arquivo = () =>
  new File(`file://${defaultDatabaseDirectory}`, 'focusfoxfun.preferencias.json')

/** Lê na hora, para o primeiro desenho já sair certo. Sem um arquivo que dê para ler, fica no padrão. */
export function lerPreferencias(): Preferencias {
  try {
    return preferenciasDe(JSON.parse(arquivo().textSync()))
  } catch {
    return PREFERENCIAS_PADRAO
  }
}

/** `false` se não deu para guardar. */
export function guardarPreferencias(preferencias: Preferencias): boolean {
  try {
    const destino = arquivo()
    if (!destino.exists) destino.create({ intermediates: true })
    destino.writeSync(JSON.stringify(preferencias))
    return true
  } catch {
    return false
  }
}
