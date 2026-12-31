import { IDIOMAS, type Textos } from '@/locales'
import { useIdioma } from './useIdioma'

/** Os textos da interface no idioma atual. Leia dentro do componente. */
export const useTextos = (): Textos => IDIOMAS[useIdioma().idioma]
