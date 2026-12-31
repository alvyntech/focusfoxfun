import type { LucideIcon } from 'lucide-react-native'
import ArrowLeft from 'lucide-react-native/icons/arrow-left'
import ArrowRight from 'lucide-react-native/icons/arrow-right'
import Info from 'lucide-react-native/icons/info'
import Smartphone from 'lucide-react-native/icons/smartphone'
import { useEffect, useRef, useState } from 'react'
import { BackHandler, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Botao } from '@/design-system/Botao'
import { BotaoDeIcone } from '@/design-system/BotaoDeIcone'
import { Cartao } from '@/design-system/Cartao'
import { Icone } from '@/design-system/Icone'
import { Cenario } from '@/design-system/ilustracoes/Cenario'
import { Ceu } from '@/design-system/ilustracoes/Ceu'
import { Marca } from '@/design-system/Marca'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { ESPACO, TOQUE_MINIMO } from '@/design-system/tokens'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { useCores } from '@/design-system/useCores'
import type { FaixaEtaria } from '@/domain/faixa-etaria'
import { temJuntos, type Perfil } from '@/domain/perfil'
import { ControlesDeConforto } from '@/features/conforto/ControlesDeConforto'
import { CartaoDoIdioma } from '@/features/idioma/CartaoDoIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { RolagemComTeclado } from '@/features/navegacao/RolagemComTeclado'
import { CamposDoPerfil } from '@/features/perfil/CamposDoPerfil'

type Props = {
  /** Guarda as escolhas. Se rejeitar, a tela avisa e mantém tudo. */
  aoTerminar: (escolhas: Perfil & { som: boolean }) => Promise<void>
  /** Para quem trocou de aparelho ou reinstalou o app. */
  aoTrazerCopia: () => void
}

const PASSOS = ['inicio', 'quem', 'conforto'] as const

/** Os três passos antes de o app abrir. Não é uma rota: aqui ainda não há navegação. */
export function TelaBoasVindas({ aoTerminar, aoTrazerCopia }: Props) {
  const cores = useCores()
  const { boasVindas, comum, copia, navegacao } = useTextos()
  const [posicao, setPosicao] = useState(0)
  const [apelido, setApelido] = useState('')
  const [faixa, setFaixa] = useState<FaixaEtaria | null>(null)
  const [faltaFaixa, setFaltaFaixa] = useState(false)
  const [som, setSom] = useState(false)
  const [situacao, setSituacao] = useState<'parada' | 'guardando' | 'falhou'>('parada')
  const ocupado = useRef(false)
  const passo = PASSOS[posicao]!
  const textos = boasVindas[passo]
  const progresso = boasVindas.passo(posicao + 1, PASSOS.length)
  const guardando = situacao === 'guardando'
  const comJuntos = faixa !== null && temJuntos(faixa)

  // A tela troca inteira sem o leitor saber. Ele ouve onde está e o novo título.
  useAnuncioNoIOS(`${progresso}. ${textos.titulo}`)

  const voltar = () => {
    if (!ocupado.current) setPosicao((atual) => Math.max(atual - 1, 0))
  }

  useEffect(() => {
    // No primeiro passo, o Voltar do Android sai do app, como em qualquer tela inicial.
    if (posicao === 0) return
    const escuta = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!ocupado.current) setPosicao(posicao - 1)
      return true
    })
    return () => escuta.remove()
  }, [posicao])

  async function terminar() {
    if (ocupado.current || faixa === null) return
    ocupado.current = true
    setSituacao('guardando')
    try {
      await aoTerminar({ apelido, faixa, som: som && comJuntos })
    } catch {
      ocupado.current = false
      setSituacao('falhou')
    }
  }

  return (
    <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
      <RolagemComTeclado
        // Cada passo começa do alto.
        key={passo}
        aoVoltar={posicao > 0 ? voltar : undefined}
        topo={
          <View style={estilos.topo}>
            {posicao > 0 && (
              <BotaoDeIcone rotulo={navegacao.voltar} icone={ArrowLeft} aoTocar={voltar} />
            )}
            <View accessibilityLiveRegion="polite" style={estilos.progresso}>
              <Texto variante="apoio" cor="textoSecundario">
                {progresso}
              </Texto>
            </View>
          </View>
        }
      >
        {passo === 'inicio' && (
          <>
            <Ceu>
              <Cenario />
            </Ceu>
            <View>
              <Marca nome={navegacao.marca} variante="secao" />
              <Texto variante="apoio" cor="textoSecundario">
                {navegacao.lema}
              </Texto>
            </View>
          </>
        )}
        <Texto variante="titulo" cabecalho>
          {textos.titulo}
        </Texto>
        <Texto cor="textoSecundario">{textos.descricao}</Texto>

        {passo === 'inicio' && (
          <>
            <Aviso icone={Info} texto={boasVindas.oQueNaoFaz} />
            <Aviso icone={Smartphone} texto={boasVindas.semConta} />
            <Botao
              rotulo={boasVindas.inicio.comecar}
              icone={ArrowRight}
              aoTocar={() => setPosicao(1)}
            />
            <Botao tipo="secundario" rotulo={copia.jaTenho} aoTocar={aoTrazerCopia} />
            <CartaoDoIdioma />
          </>
        )}

        {passo === 'quem' && (
          <>
            <CamposDoPerfil
              apelido={apelido}
              aoMudarApelido={setApelido}
              faixa={faixa}
              aoMudarFaixa={(nova) => {
                setFaixa(nova)
                setFaltaFaixa(false)
              }}
              faltaFaixa={faltaFaixa}
            />
            <Botao
              rotulo={comum.continuar}
              icone={ArrowRight}
              // Em vez de um botão desativado, que não diz o que falta.
              aoTocar={() => (faixa === null ? setFaltaFaixa(true) : setPosicao(2))}
            />
          </>
        )}

        {passo === 'conforto' && (
          <>
            <Cartao>
              <ControlesDeConforto temJuntos={comJuntos} som={som} aoMudarSom={setSom} />
            </Cartao>
            {situacao === 'falhou' && <MensagemDeErro texto={comum.naoGuardou} />}
            <Botao
              rotulo={guardando ? comum.guardando : boasVindas.conforto.abrir}
              ocupado={guardando}
              aoTocar={() => void terminar()}
            />
          </>
        )}
      </RolagemComTeclado>
    </SafeAreaView>
  )
}

const Aviso = ({ icone, texto }: { icone: LucideIcon; texto: string }) => (
  <View style={estilos.aviso}>
    <Icone desenho={icone} cor="destaque" />
    <Texto variante="apoio" estilo={estilos.textoDoAviso}>
      {texto}
    </Texto>
  </View>
)

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  topo: {
    minHeight: TOQUE_MINIMO + 2 * ESPACO.pp,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ESPACO.p,
    paddingVertical: ESPACO.pp,
  },
  progresso: { flex: 1, paddingHorizontal: ESPACO.p },
  aviso: { flexDirection: 'row', gap: ESPACO.m },
  textoDoAviso: { flex: 1 },
})
