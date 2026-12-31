import { useSyncExternalStore } from 'react'

let idiomas = [{ languageTag: 'pt-BR' }]
const escutas = new Set<() => void>()

/** Como quando a pessoa muda a lista de idiomas do aparelho, na ordem de preferência. */
export const mudarIdiomasDoAparelho = (...codigos: string[]) => {
  idiomas = codigos.map((languageTag) => ({ languageTag }))
  escutas.forEach((escuta) => escuta())
}

export const useLocales = () =>
  useSyncExternalStore(
    (escuta) => {
      escutas.add(escuta)
      return () => escutas.delete(escuta)
    },
    () => idiomas,
  )
