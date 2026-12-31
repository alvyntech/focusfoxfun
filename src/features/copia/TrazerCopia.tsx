import { Alert } from 'react-native'

import { resumirDados, trocarDados } from '@/data/copia/dados'
import { useBanco } from '@/features/banco/PortaDoBanco'
import { useTextos } from '@/features/idioma/useTextos'
import { PassosDaCopia } from './PassosDaCopia'

/** Traz uma cópia para o banco aberto. Serve em Ajustes e nas boas-vindas, onde ainda não há perfil. */
export function TrazerCopia({ aoRestaurar }: { aoRestaurar: () => void }) {
  const banco = useBanco()
  return (
    <PassosDaCopia
      lerAtual={() => resumirDados(banco)}
      aoTrocar={async (dados) => {
        await trocarDados(banco, dados)
        aoRestaurar()
      }}
    />
  )
}

/** Avisa pelo sistema, porque a tela que restaurou já saiu quando os dados novos aparecem. */
export function useAvisoDeRestaurada() {
  const { titulo, mensagem } = useTextos().copia.trazer.restaurada
  return () => Alert.alert(titulo, mensagem)
}
