import { useRouter } from 'expo-router'

import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { useRecarregarDados } from '@/features/perfil/useRecarregarDados'
import { TrazerCopia, useAvisoDeRestaurada } from './TrazerCopia'

export function TelaTrazerCopia() {
  const { copia } = useTextos()
  const router = useRouter()
  const recarregar = useRecarregarDados()
  const avisar = useAvisoDeRestaurada()

  return (
    <TelaEmpilhada titulo={copia.trazer.titulo}>
      <TrazerCopia
        aoRestaurar={() => {
          router.dismissTo('/')
          recarregar()
          avisar()
        }}
      />
    </TelaEmpilhada>
  )
}
