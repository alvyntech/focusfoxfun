import { useRouter } from 'expo-router'
import Play from 'lucide-react-native/icons/play'
import Shuffle from 'lucide-react-native/icons/shuffle'
import { useRef, useState } from 'react'
import { AccessibilityInfo, StyleSheet, View } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Figura } from '@/design-system/ilustracoes/Figura'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useLetra } from '@/design-system/useLetra'
import { BRINCADEIRAS_POR_SESSAO, outraCombinacao } from '@/domain/sessao'
import { useRepositorios } from '@/features/banco/useRepositorios'
import { useBrincadeiras } from '@/features/idioma/useConteudo'
import { useTextos } from '@/features/idioma/useTextos'
import { usePerfil } from '@/features/perfil/usePerfil'
import { OpcaoDeBrincadeira } from './OpcaoDeBrincadeira'

type Props = {
  /** Já houve uma sessão hoje, contando o dia em que ela começou. */
  houveHoje: boolean
}

/** O adulto começa com as três propostas ou troca o que quiser, na ordem que preferir. */
export function Preparacao({ houveHoje }: Props) {
  const router = useRouter()
  const { juntos } = useTextos()
  const { grande } = useLetra()
  const { sessoes } = useRepositorios()
  const catalogo = useBrincadeiras(usePerfil().perfil.faixa)
  const idsDoCatalogo = catalogo.map(({ id }) => id)
  const [ids, setIds] = useState(() => outraCombinacao(idsDoCatalogo, []))
  /** A quarta que o adulto tentou escolher. */
  const [semVaga, setSemVaga] = useState<string | null>(null)
  const [naoComecou, setNaoComecou] = useState(false)
  const ocupado = useRef(false)

  // Ao trocar a faixa, uma das escolhidas pode deixar de existir.
  const escolhidas = ids.flatMap((id) => catalogo.find((item) => item.id === id) ?? [])
  const completas = escolhidas.length === BRINCADEIRAS_POR_SESSAO

  const escolher = (novas: string[]) => {
    setIds(novas)
    setSemVaga(null)
  }

  function trocarTodas() {
    const novas = outraCombinacao(idsDoCatalogo, ids)
    escolher(novas)
    // A contagem continua em três, e sem isto o leitor de tela não diria que algo mudou.
    const titulos = novas.flatMap((id) => catalogo.find((item) => item.id === id)?.titulo ?? [])
    AccessibilityInfo.announceForAccessibilityWithOptions(titulos.join('. '), { queue: true })
  }

  const tocarEm = (id: string) => {
    const atuais = escolhidas.map((item) => item.id)
    if (atuais.includes(id)) escolher(atuais.filter((atual) => atual !== id))
    else if (completas) setSemVaga(id)
    else escolher([...atuais, id])
  }

  async function comecar() {
    if (ocupado.current) return
    ocupado.current = true
    setNaoComecou(false)
    try {
      await sessoes.comecar(escolhidas.map(({ id }) => id))
      router.navigate('/sessao')
    } catch {
      setNaoComecou(true)
    } finally {
      ocupado.current = false
    }
  }

  return (
    <>
      <Texto cor="textoSecundario">{juntos.semCompromisso}</Texto>
      <Cartao>
        <Texto variante="secao" cabecalho>
          {juntos.trio}
        </Texto>
        {escolhidas.map(({ id, arte, titulo }) => (
          <View key={id} style={[estilos.escolhida, grande && estilos.emColuna]}>
            <Figura nome={arte} tamanho={40} />
            <Texto variante="rotulo" estilo={!grande && estilos.titulo}>
              {titulo}
            </Texto>
          </View>
        ))}
        <View accessibilityLiveRegion="polite">
          <Texto variante="apoio" cor="textoSecundario">
            {juntos.selecionadas(escolhidas.length)}
          </Texto>
        </View>
        {/* Um lembrete, e não um bloqueio: o botão continua igual. */}
        {houveHoje && <Texto>{juntos.segundaSessao}</Texto>}
        {naoComecou && <MensagemDeErro texto={juntos.naoComecou} />}
        <Botao
          rotulo={juntos.comecar}
          icone={Play}
          desativado={!completas}
          aoTocar={() => void comecar()}
        />
        <Botao tipo="texto" rotulo={juntos.outraCombinacao} icone={Shuffle} aoTocar={trocarTodas} />
      </Cartao>

      <Texto variante="secao" cabecalho>
        {juntos.escolha}
      </Texto>
      <Texto cor="textoSecundario">{juntos.comoEscolher}</Texto>
      <View style={estilos.catalogo}>
        {catalogo.map((brincadeira) => (
          <OpcaoDeBrincadeira
            key={brincadeira.id}
            brincadeira={brincadeira}
            posicao={escolhidas.indexOf(brincadeira) + 1}
            semVaga={semVaga === brincadeira.id}
            aoTocar={() => tocarEm(brincadeira.id)}
          />
        ))}
      </View>
    </>
  )
}

const estilos = StyleSheet.create({
  escolhida: { flexDirection: 'row', alignItems: 'center', gap: ESPACO.m },
  emColuna: { flexDirection: 'column', alignItems: 'flex-start' },
  titulo: { flex: 1 },
  catalogo: { gap: ESPACO.p },
})
