import type { ReactNode } from 'react'

import { IrPara } from '@/features/navegacao/IrPara'
import { useTemJuntos } from './useTemJuntos'

/**
 * Em volta de toda tela de Juntos. Abaixo de 2 anos, ela nem é montada, e quem chegou por link, pelo
 * histórico ou por uma sessão aberta vai para o início.
 */
export function SoComJuntos({ children }: { children: ReactNode }) {
  return useTemJuntos() ? children : <IrPara rota="/" />
}
