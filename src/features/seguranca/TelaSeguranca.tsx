import { useState } from 'react'

import type { Repositorios } from '@/data/repositorios'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import type { Regiao } from '@/domain/ajustes'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { ContatosDeAjuda } from './ContatosDeAjuda'

const lerRegiao = async ({ ajustes }: Repositorios) => (await ajustes.ler()).regiao

/** Tudo o que está aqui vem no app. Do banco sai só a região, e nada do diário. */
export function TelaSeguranca() {
  const { seguranca } = useTextos()
  const { dados, falhou, reler, escrever } = useLeitura(lerRegiao)
  const [escolhida, setEscolhida] = useState<Regiao | null>(null)
  const [naoGuardou, setNaoGuardou] = useState(false)
  // Vale na hora, mesmo sem conseguir ler ou guardar: quem precisa do contato não pode esperar pelo banco.
  const regiao = escolhida ?? dados ?? null

  async function escolher(nova: Regiao) {
    setEscolhida(nova)
    setNaoGuardou(false)
    try {
      await escrever(({ ajustes }) => ajustes.mudar({ regiao: nova }))
    } catch {
      setNaoGuardou(true)
    }
  }

  return (
    <TelaEmpilhada titulo={seguranca.titulo}>
      <ContatosDeAjuda
        regiao={regiao}
        aoEscolher={(nova) => void escolher(nova)}
        avisos={
          <>
            {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
            {naoGuardou && <MensagemDeErro texto={seguranca.regiao.naoGuardou} />}
          </>
        }
      />
    </TelaEmpilhada>
  )
}
