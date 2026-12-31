import { temJuntos } from '@/domain/perfil'
import { usePerfil } from './usePerfil'

/** Falso abaixo de 2 anos: aí nada convida para Juntos. Para uma tela inteira, use `SoComJuntos`. */
export const useTemJuntos = () => temJuntos(usePerfil().perfil.faixa)
