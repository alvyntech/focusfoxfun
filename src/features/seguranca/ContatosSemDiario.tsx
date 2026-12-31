import { useEffect, useEffectEvent, useState } from 'react'
import { Linking } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { Dialogo } from '@/design-system/Dialogo'
import { Texto } from '@/design-system/Texto'
import type { Regiao } from '@/domain/ajustes'
import { useTextos } from '@/features/idioma/useTextos'
import { ContatosDeAjuda } from './ContatosDeAjuda'

const levaASeguranca = (url: string | null | undefined) =>
  /^focusfoxfun:\/{2,3}seguranca\/?([?#]|$)/i.test(url ?? '')

// O sistema repete o link que abriu o app a cada pergunta. Quem já fechou os contatos não os vê voltar
// quando a tela da falha é refeita.
let linkJaAtendido: string | null | undefined

/**
 * O caminho até os contatos quando o diário não abre. É um diálogo porque as rotas só existem com o diário
 * aberto, e por isso o link da tela Segurança também é atendido aqui.
 */
export function ContatosSemDiario({ lerRegiao }: { lerRegiao?: () => Promise<Regiao> }) {
  const { comum, seguranca } = useTextos()
  const [aberto, setAberto] = useState(false)
  const [regiao, setRegiao] = useState<Regiao | null>(null)

  useEffect(() => {
    let montado = true
    Linking.getInitialURL().then(
      (url) => {
        if (!montado || url === linkJaAtendido) return
        linkJaAtendido = url
        if (levaASeguranca(url)) setAberto(true)
      },
      () => {},
    )
    const escuta = Linking.addEventListener('url', ({ url }) => {
      if (levaASeguranca(url)) setAberto(true)
    })
    return () => {
      montado = false
      escuta.remove()
    }
  }, [])

  // O que o adulto escolher vale mais que uma leitura que termine depois.
  const lerUmaVez = useEffectEvent(() => {
    if (regiao === null)
      lerRegiao?.()
        .then((lida) => setRegiao((atual) => atual ?? lida))
        .catch(() => {})
  })
  useEffect(() => {
    if (aberto) lerUmaVez()
  }, [aberto])

  return (
    <>
      <Botao tipo="secundario" rotulo={seguranca.regiao.pergunta} aoTocar={() => setAberto(true)} />
      <Dialogo
        visivel={aberto}
        titulo={seguranca.titulo}
        textoFechar={comum.fechar}
        aoFechar={() => setAberto(false)}
      >
        <ContatosDeAjuda
          regiao={regiao}
          aoEscolher={setRegiao}
          avisos={<Texto variante="apoio">{seguranca.regiao.semDiario}</Texto>}
        />
      </Dialogo>
    </>
  )
}
