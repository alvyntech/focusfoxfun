import { useLocalSearchParams, useRouter } from 'expo-router'
import ArrowRight from 'lucide-react-native/icons/arrow-right'
import Heart from 'lucide-react-native/icons/heart'
import { useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Figura } from '@/design-system/ilustracoes/Figura'
import { Livro } from '@/design-system/ilustracoes/Livro'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import type { Microaula } from '@/domain/conteudo'
import { useRepositorios } from '@/features/banco/useRepositorios'
import { useMicroaulas } from '@/features/idioma/useConteudo'
import { useTextos } from '@/features/idioma/useTextos'
import { IrPara } from '@/features/navegacao/IrPara'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { usePerfil } from '@/features/perfil/usePerfil'

/** Uma microaula, só para o adulto. O endereço traz o id. */
export function TelaMicroaula() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const microaula = useMicroaulas(usePerfil().perfil.faixa).find((item) => item.id === id)

  // Um link pode trazer um id que saiu do catálogo ou que é de outra faixa.
  if (!microaula) return <IrPara rota="/microaulas" />
  return <Leitura key={microaula.id} microaula={microaula} />
}

/** Os três passos, um por vez, e depois a ideia, que é opcional. */
function Leitura({ microaula }: { microaula: Microaula }) {
  const router = useRouter()
  const repositorios = useRepositorios()
  const { comum, microaulas: textos } = useTextos()
  const [posicao, setPosicao] = useState(0)
  const [situacao, setSituacao] = useState<'parada' | 'guardando' | 'falhou'>('parada')
  const ocupado = useRef(false)

  const { titulo, arte, passos, ideia } = microaula
  const passo = passos[posicao]
  const etapa = passo ? textos.passo(posicao + 1, passos.length) : textos.opcional
  const guardando = situacao === 'guardando'

  // O texto troca sem o leitor de tela saber.
  useAnuncioNoIOS(passo ? `${etapa}. ${passo}` : `${textos.paraTentar}. ${etapa}. ${ideia}`)

  const irPara = (nova: number) => {
    setSituacao('parada')
    setPosicao(nova)
  }

  const fechar = () => (router.canGoBack() ? router.back() : router.replace('/microaulas'))

  async function terminar(guardar: () => Promise<void>, sair: () => void) {
    if (ocupado.current) return
    ocupado.current = true
    setSituacao('guardando')
    try {
      await guardar()
    } catch {
      ocupado.current = false
      setSituacao('falhou')
      return
    }
    sair()
  }

  const tentarHoje = () =>
    terminar(
      () => repositorios.microaulas.tentarHoje(microaula.id),
      // Volta às abas que já estavam abertas, em vez de abrir outras por cima.
      () => router.dismissTo('/'),
    )
  const soLi = () => terminar(() => repositorios.microaulas.marcarLida(microaula.id), fechar)

  return (
    // Cada passo começa do alto.
    <TelaEmpilhada key={posicao} titulo={titulo}>
      <Cartao>
        <View style={estilos.desenho}>
          {passo ? <Figura nome={arte} tamanho={96} /> : <Livro largura={130} />}
        </View>
        <View accessibilityLiveRegion="polite" style={estilos.passo}>
          <Texto variante="apoio" cor="textoSecundario">
            {etapa}
          </Texto>
          {!passo && (
            <Texto variante="secao" cabecalho>
              {textos.paraTentar}
            </Texto>
          )}
          <Texto>{passo ?? ideia}</Texto>
        </View>
      </Cartao>

      {passo ? (
        <Botao rotulo={comum.continuar} icone={ArrowRight} aoTocar={() => irPara(posicao + 1)} />
      ) : (
        <>
          <Texto variante="apoio" cor="textoSecundario">
            {textos.ondeFica}
          </Texto>
          {situacao === 'falhou' && <MensagemDeErro texto={textos.naoGuardou} />}
          <Botao
            rotulo={textos.tentarHoje}
            icone={Heart}
            ocupado={guardando}
            aoTocar={() => void tentarHoje()}
          />
          <Botao
            tipo="secundario"
            rotulo={textos.soLi}
            ocupado={guardando}
            aoTocar={() => void soLi()}
          />
        </>
      )}
      {posicao > 0 && (
        <Botao
          tipo="texto"
          rotulo={textos.anterior}
          ocupado={guardando}
          aoTocar={() => irPara(posicao - 1)}
        />
      )}
    </TelaEmpilhada>
  )
}

const estilos = StyleSheet.create({
  desenho: { alignItems: 'center' },
  passo: { gap: ESPACO.p },
})
