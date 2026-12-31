// Troca src/data/preferencias/arquivo.ts nos testes de telas:
// vi.mock('@/data/preferencias/arquivo', () => import('<caminho>/tests/apoio/preferencias'))
import { PREFERENCIAS_PADRAO, type Preferencias } from '@/domain/preferencias'

/** O arquivo do aparelho, de mentira. Comece cada teste com `escolher()`. */
export const disco = { guardadas: PREFERENCIAS_PADRAO, cheio: false }

/** O português é o padrão dos testes, para não depender do idioma da máquina. */
export const escolher = (escolhas: Partial<Preferencias> = {}) =>
  Object.assign(disco, {
    guardadas: { ...PREFERENCIAS_PADRAO, idioma: 'pt-BR', ...escolhas },
    cheio: false,
  })
escolher()

export const lerPreferencias = () => disco.guardadas
export const guardarPreferencias = (novas: Preferencias) => {
  if (disco.cheio) return false
  disco.guardadas = novas
  return true
}
