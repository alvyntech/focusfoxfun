import { useLocalSearchParams, useRouter } from 'expo-router'
import Trash2 from 'lucide-react-native/icons/trash-2'
import { useCallback, useState } from 'react'

import type { Repositorios } from '@/data/repositorios'
import { Botao } from '@/design-system/Botao'
import { Texto } from '@/design-system/Texto'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useRepositorios } from '@/features/banco/useRepositorios'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { avisarNoDiario, type Aviso } from './aviso'
import { DialogoDeApagar } from './DialogoDeApagar'
import { FormularioDoRegistro } from './FormularioDoRegistro'
import { useMomento } from './useMomento'

/** Editar ou apagar um registro. */
export function TelaRegistro() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  // Escreve sem reler: a tela sai logo depois, e o Diário e o Resumo releem ao aparecer.
  const { registros } = useRepositorios()
  const { registro: textos } = useTextos()
  const momento = useMomento()
  const [confirmando, setConfirmando] = useState(false)
  const {
    dados: registro,
    falhou,
    reler,
  } = useLeitura(useCallback(({ registros }: Repositorios) => registros.porId(id), [id]))

  const sair = (aviso: Aviso) => {
    avisarNoDiario(aviso)
    router.dismissTo('/diario')
  }

  if (!registro) {
    return (
      <TelaEmpilhada titulo={textos.editar}>
        {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
        {registro === null && !falhou && <Texto>{textos.ausente}</Texto>}
      </TelaEmpilhada>
    )
  }

  return (
    <FormularioDoRegistro
      // Outro registro na mesma tela começa com os campos dele.
      key={registro.id}
      titulo={textos.editar}
      inicial={registro}
      aoGuardar={async (dados) => {
        await registros.editar(id, dados)
        sair('atualizado')
      }}
    >
      <Botao
        tipo="texto"
        icone={Trash2}
        rotulo={textos.apagar}
        aoTocar={() => setConfirmando(true)}
      />
      {confirmando && (
        <DialogoDeApagar
          titulo={textos.confirmar}
          oQue={`${textos.temas[registro.tema]} · ${momento(registro)}`}
          explicacao={textos.semVolta}
          aoFechar={() => setConfirmando(false)}
          aoApagar={async () => {
            await registros.apagar(id)
            setConfirmando(false)
            sair('apagado')
          }}
        />
      )}
    </FormularioDoRegistro>
  )
}
