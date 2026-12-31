import { useIdioma } from '@/features/idioma/useIdioma'
import { TEXTOS_DO_PILOTO } from '@/locales/piloto/index.piloto'

export const useTextosDoPiloto = () => TEXTOS_DO_PILOTO[useIdioma().idioma]
