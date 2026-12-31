import type { ComponentProps } from 'react'

import { Campo } from '@/design-system/Campo'

type Props = {
  ref?: ComponentProps<typeof Campo>['ref']
  rotulo: string
  valor: string
  aoMudar: (valor: string) => void
  visivel: boolean
  ajuda?: string
  erro?: string
}

/** Sem correção nem maiúscula automática: elas mudariam a senha sem a pessoa notar. */
export function CampoDeSenha({ visivel, ...campo }: Props) {
  return (
    <Campo
      {...campo}
      teclado={{
        autoCapitalize: 'none',
        autoComplete: 'off',
        autoCorrect: false,
        secureTextEntry: !visivel,
      }}
    />
  )
}
