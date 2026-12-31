import { useFocusEffect } from 'expo-router'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'

import type { Repositorios } from '@/data/repositorios'
import { useRepositorios } from './useRepositorios'

type Ler<Dados> = (repositorios: Repositorios) => Promise<Dados>

type Estado<Dados> = {
  /** A leitura que trouxe estes dados. Os de um filtro ou de um item anterior não valem para o atual. */
  de: Ler<Dados>
  /** Em um objeto, para um resultado nulo não parecer que falta ler. */
  lidos: { dados: Dados } | null
  falhou: boolean
}

/**
 * Lê do banco e relê sozinho quando a tela ganha foco e quando o app volta ao primeiro plano. As abas não
 * desmontam, e outra tela pode ter mudado os dados.
 *
 * `ler` precisa ser sempre a mesma função: escreva fora do componente ou use `useCallback`. Uma função nova
 * é outra leitura, e criar uma a cada desenho da tela não terminaria nunca. Só funciona dentro de uma rota.
 */
export function useLeitura<Dados>(ler: Ler<Dados>) {
  const repositorios = useRepositorios()
  const [guardado, setEstado] = useState<Estado<Dados>>({ de: ler, lidos: null, falhou: false })
  const estado = guardado.de === ler ? guardado : { de: ler, lidos: null, falhou: false }
  const ultima = useRef(0)

  const reler = useCallback(async () => {
    const leitura = ++ultima.current
    // Uma leitura mais antiga que termine depois não pode trazer de volta o que já mudou.
    const valeAinda = () => leitura === ultima.current
    const lidosDe = (atual: Estado<Dados>) => (atual.de === ler ? atual.lidos : null)
    setEstado((atual) => ({ de: ler, lidos: lidosDe(atual), falhou: false }))
    try {
      const dados = await ler(repositorios)
      if (valeAinda()) setEstado({ de: ler, lidos: { dados }, falhou: false })
    } catch {
      if (valeAinda()) {
        setEstado((atual) => ({ de: ler, lidos: lidosDe(atual), falhou: true }))
      }
    }
  }, [ler, repositorios])

  // O filtro pode mudar enquanto uma escrita termina. Reler o de antes descartaria a leitura do atual.
  const relerAtual = useRef(reler)
  useLayoutEffect(() => {
    relerAtual.current = reler
  }, [reler])

  useFocusEffect(
    useCallback(() => {
      void reler()
      const escuta = AppState.addEventListener('change', (situacao) => {
        if (situacao === 'active') void reler()
      })
      return () => escuta.remove()
    }, [reler]),
  )

  /**
   * Guarda e relê. Devolve o que a escrita devolver e rejeita só se ela falhar. Se guardar mas não der para
   * reler, o erro aparece em `falhou`: não peça para tentar guardar de novo, porque duplicaria.
   */
  const escrever = useCallback(
    async <Resultado>(acao: (repositorios: Repositorios) => Promise<Resultado>) => {
      const resultado = await acao(repositorios)
      await relerAtual.current()
      return resultado
    },
    [repositorios],
  )

  return {
    /** `undefined` até a primeira leitura terminar. Se uma releitura falhar, continua o que já havia. */
    dados: estado.lidos?.dados,
    /** Ainda não há nada para mostrar. Uma releitura não volta a este estado. */
    carregando: estado.lidos === null && !estado.falhou,
    /** A última leitura falhou. Mostre `FalhaAoLer`. */
    falhou: estado.falhou,
    /** Nunca rejeita. */
    reler,
    escrever,
  }
}
