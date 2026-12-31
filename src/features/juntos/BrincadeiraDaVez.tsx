import CircleStop from 'lucide-react-native/icons/circle-stop'
import Pause from 'lucide-react-native/icons/pause'
import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Botao } from '@/design-system/Botao'
import { BotaoDeIcone } from '@/design-system/BotaoDeIcone'
import { Cartao } from '@/design-system/Cartao'
import { Dialogo } from '@/design-system/Dialogo'
import { Ceu } from '@/design-system/ilustracoes/Ceu'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { useCores } from '@/design-system/useCores'
import { useLetra } from '@/design-system/useLetra'
import { BRINCADEIRAS_POR_SESSAO, type SessaoEmAndamento } from '@/domain/sessao'
import { useBrincadeiras } from '@/features/idioma/useConteudo'
import { useTextos } from '@/features/idioma/useTextos'
import { usePerfil } from '@/features/perfil/usePerfil'
import { Brincar } from './brincadeiras/Brincar'
import { useVoltarDoAndroid } from './useVoltarDoAndroid'

type Props = {
  sessao: SessaoEmAndamento
  /** As duas rejeitam se não der para guardar. */
  aoMarcar: (posicao: number, situacao: 'feita' | 'pulada') => Promise<void>
  aoEncerrar: () => Promise<void>
}

/** Uma brincadeira da sessão. Pausar, encerrar e pular ficam presos nas bordas, fora do que rola. */
export function BrincadeiraDaVez({ sessao: aberta, aoMarcar, aoEncerrar }: Props) {
  const cores = useCores()
  const router = useRouter()
  const { sessao, comum } = useTextos()
  const { width } = useWindowDimensions()
  const { grande, escala } = useLetra()
  // “Brincadeira” e “Terminamos” se partiriam ao lado dos outros botões. Em telas estreitas, isso vem antes
  // da letra grande.
  const empilhar = grande || width / escala < 290
  const { daVez, etapas } = aberta
  const { brincadeira: id } = etapas[daVez]!
  // Uma atualização do app ou a troca de faixa pode ter tirado a brincadeira do catálogo.
  const brincadeira = useBrincadeiras(usePerfil().perfil.faixa).find((item) => item.id === id)
  const [pausada, setPausada] = useState(false)
  const [naoGuardou, setNaoGuardou] = useState(false)
  const ocupado = useRef(false)

  const etapa = sessao.etapa(daVez + 1, BRINCADEIRAS_POR_SESSAO)
  const convite = brincadeira?.convite ?? sessao.indisponivel
  // A tela troca inteira sem o leitor saber. Ele ouve onde está e o novo convite.
  useAnuncioNoIOS(`${etapa}. ${convite}`)
  useVoltarDoAndroid(() => setPausada(true))

  async function guardar(acao: () => Promise<void>) {
    if (ocupado.current) return
    ocupado.current = true
    setPausada(false)
    setNaoGuardou(false)
    try {
      await acao()
    } catch {
      setNaoGuardou(true)
    } finally {
      ocupado.current = false
    }
  }

  const encerrar = () => void guardar(aoEncerrar)
  const marcar = (situacao: 'feita' | 'pulada') => void guardar(() => aoMarcar(daVez, situacao))

  const textoDaEtapa = (
    <View accessibilityLiveRegion="polite" style={!empilhar && estilos.etapa}>
      <Texto variante="rotulo">{etapa}</Texto>
    </View>
  )
  const seguir = brincadeira && (
    <Botao
      rotulo={daVez === BRINCADEIRAS_POR_SESSAO - 1 ? sessao.terminamos : sessao.proxima}
      aoTocar={() => marcar('feita')}
    />
  )

  return (
    <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
      <View
        // O gesto de voltar do VoiceOver faz o mesmo que o Voltar do Android.
        onAccessibilityEscape={() => setPausada(true)}
        collapsable={false}
        style={estilos.tela}
      >
        <View style={[estilos.topo, empilhar && estilos.topoEmpilhado]}>
          {!empilhar && textoDaEtapa}
          <BotaoDeIcone rotulo={sessao.pausar} icone={Pause} aoTocar={() => setPausada(true)} />
          <View style={estilos.encerrar}>
            <Botao
              tipo="texto"
              icone={CircleStop}
              rotulo={sessao.encerrarCurto}
              nomeAcessivel={sessao.encerrar}
              aoTocar={encerrar}
            />
          </View>
        </View>

        {/* Cada brincadeira começa do alto. */}
        <ScrollView key={daVez} contentContainerStyle={estilos.conteudo}>
          {empilhar && textoDaEtapa}
          {naoGuardou && (
            <>
              <MensagemDeErro texto={sessao.naoGuardou} />
              <Botao
                tipo="secundario"
                rotulo={sessao.fim.voltar}
                aoTocar={() => router.dismissTo('/')}
              />
            </>
          )}
          <Texto variante={empilhar ? 'secao' : 'titulo'} cabecalho estilo={estilos.convite}>
            {convite}
          </Texto>
          {brincadeira && (
            <>
              <Ceu>
                <View style={estilos.quadro}>
                  <Brincar brincadeira={brincadeira} />
                </View>
              </Ceu>
              <Cartao>
                <Texto variante="apoio" cor="textoSecundario">
                  {sessao.paraOAdulto}
                </Texto>
                <Texto variante="secao" cabecalho>
                  {brincadeira.titulo}
                </Texto>
                <Texto>{brincadeira.paraOAdulto}</Texto>
              </Cartao>
            </>
          )}
          {empilhar && seguir}
        </ScrollView>

        <View style={[estilos.rodape, { borderColor: cores.linha }]}>
          <View style={estilos.metade}>
            <Botao tipo="texto" rotulo={sessao.pular} aoTocar={() => marcar('pulada')} />
          </View>
          {!empilhar && <View style={estilos.metade}>{seguir}</View>}
        </View>
      </View>

      <Dialogo
        visivel={pausada}
        titulo={sessao.pausada}
        textoFechar={comum.fechar}
        aoFechar={() => setPausada(false)}
      >
        <Botao rotulo={sessao.retomar} aoTocar={() => setPausada(false)} />
        <Botao tipo="texto" rotulo={sessao.encerrar} aoTocar={encerrar} />
      </Dialogo>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: ESPACO.p,
    paddingVertical: ESPACO.pp,
  },
  topoEmpilhado: { justifyContent: 'space-between' },
  etapa: { flex: 1, paddingLeft: ESPACO.p },
  encerrar: { flexShrink: 1 },
  conteudo: { padding: ESPACO.g, paddingTop: ESPACO.p, gap: ESPACO.g },
  convite: { textAlign: 'center' },
  quadro: {
    minHeight: 248,
    padding: ESPACO.p,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ESPACO.p,
    paddingHorizontal: ESPACO.g,
    paddingVertical: ESPACO.p,
    borderTopWidth: 1,
  },
  metade: { flex: 1 },
})
