import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { Alert } from 'react-native'

import type { Perfil } from '@/domain/perfil'
import { useRecomecar } from '@/features/banco/PortaDoBanco'
import { TelaBancoIndisponivel } from '@/features/banco/TelaBancoIndisponivel'
import { useRepositorios } from '@/features/banco/useRepositorios'
import { BoasVindasComCopia } from '@/features/copia/BoasVindasComCopia'
import { useTextos } from '@/features/idioma/useTextos'
import { ContextoDoPerfil } from './usePerfil'
import { ContextoDeRecarregar } from './useRecarregarDados'

type Leitura = { tipo: 'lida'; perfil: Perfil | null; tentativa: number } | { tipo: 'falha' }

/** Só mostra o app quando há um perfil. Sem nenhum, mostra as boas-vindas, também para quem vem por link. */
export function PortaDoPerfil({ children }: { children: ReactNode }) {
  const { perfil: guardado, ajustes } = useRepositorios()
  const recomecar = useRecomecar()
  const { banco: textos } = useTextos()
  const [leitura, setLeitura] = useState<Leitura | null>(null)
  const [tentativa, setTentativa] = useState(0)
  const [tentando, setTentando] = useState(false)

  useEffect(() => {
    let montado = true
    const terminar = (resultado: Leitura) => {
      if (!montado) return
      setLeitura(resultado)
      setTentando(false)
    }
    guardado.ler().then(
      (perfil) => terminar({ tipo: 'lida', perfil, tentativa }),
      () => terminar({ tipo: 'falha' }),
    )
    return () => {
      montado = false
    }
  }, [guardado, tentativa])

  async function guardarPerfil(dados: Perfil) {
    setLeitura({ tipo: 'lida', perfil: await guardado.guardar(dados), tentativa })
  }

  const recarregar = () => setTentativa((anterior) => anterior + 1)

  /** O arquivo abriu, mas o perfil não pode ser lido. Pode ter sido passageiro. */
  async function aindaNaoAbre(): Promise<boolean> {
    try {
      await guardado.ler()
    } catch {
      return true
    }
    recarregar()
    Alert.alert(textos.voltouAAbrir.titulo, textos.voltouAAbrir.mensagem)
    return false
  }

  if (leitura === null) return null

  // Uma falha não é “sem perfil”: as boas-vindas escreveriam por cima do que a família já escolheu.
  if (leitura.tipo === 'falha') {
    return (
      <TelaBancoIndisponivel
        falha="banco-ilegivel"
        tentando={tentando}
        aoTentarDeNovo={() => {
          setTentando(true)
          recarregar()
        }}
        lerRegiao={async () => (await ajustes.ler()).regiao}
        aoRecomecar={(copia) => recomecar(copia, aindaNaoAbre)}
      />
    )
  }

  const { perfil } = leitura
  if (perfil === null) {
    return (
      <BoasVindasComCopia
        aoTerminar={async ({ som, ...dados }) => {
          // O perfil vai por último: é ele que diz que as boas-vindas acabaram.
          await ajustes.mudar({ som })
          await guardarPerfil(dados)
        }}
        aoRestaurar={recarregar}
      />
    )
  }
  return (
    <ContextoDeRecarregar value={recarregar}>
      <ContextoDoPerfil value={{ perfil, guardarPerfil }}>
        {/* Depois de trazer uma cópia, as telas abertas são refeitas: nenhuma fica com os dados antigos. */}
        <Fragment key={leitura.tentativa}>{children}</Fragment>
      </ContextoDoPerfil>
    </ContextoDeRecarregar>
  )
}
