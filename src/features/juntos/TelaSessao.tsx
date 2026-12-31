import { Stack, useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'

import type { Repositorios } from '@/data/repositorios'
import { brincadeiraDaIdeia, type Etapa } from '@/domain/sessao'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { BrincadeiraDaVez } from './BrincadeiraDaVez'
import { FimDaSessao } from './FimDaSessao'

const lerAberta = ({ sessoes }: Repositorios) => sessoes.emAndamento()

/**
 * A sessão aberta, de onde parou, e a despedida. Fica fora das abas e não leva ao diário. Sem sessão aberta
 * não há o que mostrar, e quem chega por link vai para a preparação.
 */
export function TelaSessao() {
  const { sessao } = useTextos()
  const { dados: aberta, falhou, reler, escrever } = useLeitura(lerAberta)
  const [fim, setFim] = useState<{ ideiaDe: string | undefined } | null>(null)

  const terminar = (etapas: Etapa[]) => setFim({ ideiaDe: brincadeiraDaIdeia(etapas) })

  const marcar = (posicao: number, situacao: 'feita' | 'pulada') =>
    escrever(async ({ sessoes }) => {
      const passo = await sessoes.marcar(posicao, situacao)
      // Antes da releitura, que já não acha a sessão.
      if (passo.tipo === 'terminou') {
        terminar(aberta!.etapas.map((etapa, i) => (i === posicao ? { ...etapa, situacao } : etapa)))
      }
    })

  const encerrar = () =>
    escrever(async ({ sessoes }) => {
      await sessoes.encerrar()
      terminar(aberta!.etapas)
    })

  return (
    <>
      {/* No iPhone, o gesto da borda fecharia a sessão sem querer, com a criança tocando na tela. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      {fim ? (
        <FimDaSessao ideiaDe={fim.ideiaDe} />
      ) : aberta ? (
        <BrincadeiraDaVez sessao={aberta} aoMarcar={marcar} aoEncerrar={encerrar} />
      ) : falhou ? (
        <TelaEmpilhada titulo={sessao.titulo}>
          <FalhaAoLer aoTentarDeNovo={() => void reler()} />
        </TelaEmpilhada>
      ) : (
        aberta === null && <IrParaAPreparacao />
      )}
    </>
  )
}

function IrParaAPreparacao() {
  const router = useRouter()
  // O `Redirect` poria outras abas por cima das que já estão abertas.
  useFocusEffect(useCallback(() => router.dismissTo('/juntos'), [router]))
  return null
}
