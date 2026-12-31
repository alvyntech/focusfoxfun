import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'

import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { dataDe, horaDe } from '@/domain/data'
import { TEMAS_DO_DIARIO, type TemaDoDiario } from '@/domain/registro'
import { useRepositorios } from '@/features/banco/useRepositorios'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { avisarNoDiario } from './aviso'
import { BotoesDosTemas } from './BotoesDosTemas'
import { FormularioDoRegistro } from './FormularioDoRegistro'

/** `/novo-registro?tema=sono`. Sem um tema que exista, a tela pergunta qual. */
export function TelaNovoRegistro() {
  const { tema: daRota } = useLocalSearchParams<{ tema?: string }>()
  const router = useRouter()
  const { registros } = useRepositorios()
  const { diario, registro } = useTextos()
  const [escolhido, setEscolhido] = useState<TemaDoDiario>()
  const [agora] = useState(() => new Date())
  const tema = escolhido ?? TEMAS_DO_DIARIO.find((opcao) => opcao === daRota)

  if (!tema) {
    return (
      <TelaEmpilhada titulo={registro.titulo}>
        <Cartao>
          <Texto variante="secao" cabecalho>
            {diario.pergunta}
          </Texto>
          <BotoesDosTemas aoEscolher={setEscolhido} />
        </Cartao>
      </TelaEmpilhada>
    )
  }

  return (
    <FormularioDoRegistro
      titulo={registro.titulo}
      inicial={{ tema, dia: dataDe(agora), hora: horaDe(agora), detalhes: {}, observacao: null }}
      aoGuardar={async (dados) => {
        await registros.criar(dados)
        avisarNoDiario('guardado')
        router.dismissTo('/diario')
      }}
    />
  )
}
