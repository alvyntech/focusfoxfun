import { usePreferencias } from '@/features/preferencias/PreferenciasProvider'
import { textosDe, type Textos } from '@/locales'

/** Os textos da interface no idioma atual. Leia dentro do componente. */
export function useTextos(): Textos {
  const { idioma } = usePreferencias().preferencias
  return textosDe(idioma ?? Intl.DateTimeFormat().resolvedOptions().locale)
}
