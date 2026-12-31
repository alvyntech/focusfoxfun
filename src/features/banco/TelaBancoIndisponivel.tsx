import { useState } from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { podeRecomecar, type FalhaAoAbrir } from '@/data/banco/abertura'
import type { DadosConferidos } from '@/data/copia/dados'
import { Botao } from '@/design-system/Botao'
import { Dialogo } from '@/design-system/Dialogo'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import type { Regiao } from '@/domain/ajustes'
import { PassosDaCopia } from '@/features/copia/PassosDaCopia'
import { useTextos } from '@/features/idioma/useTextos'
import { ContatosSemDiario } from '@/features/seguranca/ContatosSemDiario'
import { ComecarDeNovo } from './ComecarDeNovo'

interface Props {
  falha: FalhaAoAbrir
  /** O diário de antes já foi apagado, a pedido da família. O que não abriu foi o novo. */
  depoisDeApagar?: boolean
  /** Uma cópia já conferida, que entra assim que o diário novo abrir. */
  temCopiaEmEspera?: boolean
  tentando: boolean
  aoTentarDeNovo: () => void
  /** A região dos contatos de ajuda, quando ainda dá para ler. */
  lerRegiao?: () => Promise<Regiao>
  /**
   * Apaga o diário que não abre e começa outro, com a cópia ou vazio. Só é chamada depois das duas
   * confirmações. Se rejeitar, nada foi apagado.
   */
  aoRecomecar: (copia: DadosConferidos | null) => Promise<void>
}

export function TelaBancoIndisponivel({
  falha,
  depoisDeApagar = false,
  temCopiaEmEspera = false,
  tentando,
  aoTentarDeNovo,
  lerRegiao,
  aoRecomecar,
}: Props) {
  const cores = useCores()
  const { banco, comum, copia: textosDaCopia } = useTextos()
  const [dialogo, setDialogo] = useState<'copia' | 'recomecar' | null>(null)
  const [recomecando, setRecomecando] = useState(false)
  const { titulo, paragrafos } = (depoisDeApagar ? banco.falhasDepoisDeApagar : banco.falhas)[falha]
  // Se tudo já foi apagado, não há o que trocar: falta só o diário novo abrir.
  const temSaida = podeRecomecar(falha) && !depoisDeApagar

  // Fechado no meio, o diálogo levaria junto a mensagem de que não deu certo.
  const fechar = () => {
    if (!recomecando) setDialogo(null)
  }

  async function recomecar(copia: DadosConferidos | null) {
    setRecomecando(true)
    try {
      await aoRecomecar(copia)
    } finally {
      setRecomecando(false)
    }
  }

  return (
    <SafeAreaView style={[estilos.tela, { backgroundColor: cores.fundo }]}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Texto variante="titulo" cabecalho>
          {titulo}
        </Texto>
        {paragrafos.map((paragrafo) => (
          <Texto key={paragrafo} cor="textoSecundario">
            {paragrafo}
          </Texto>
        ))}
        {temCopiaEmEspera && <Texto>{banco.copiaEmEspera}</Texto>}
        <Botao
          rotulo={tentando ? banco.tentando : banco.tentarDeNovo}
          ocupado={tentando}
          aoTocar={aoTentarDeNovo}
        />
        <ContatosSemDiario lerRegiao={lerRegiao} />
        {temSaida && (
          <>
            <Texto variante="secao" cabecalho>
              {banco.seNaoAbrir}
            </Texto>
            <Texto cor="textoSecundario">{banco.saidas}</Texto>
            <Botao
              tipo="secundario"
              rotulo={textosDaCopia.abrirTrazer}
              desativado={tentando}
              aoTocar={() => setDialogo('copia')}
            />
            <Botao
              tipo="secundario"
              rotulo={banco.recomecar.titulo}
              desativado={tentando}
              aoTocar={() => setDialogo('recomecar')}
            />
          </>
        )}
      </ScrollView>
      {/* Diálogos, porque aqui não há rotas: elas só abrem com o diário aberto. */}
      <Dialogo
        visivel={temSaida && dialogo === 'copia'}
        titulo={textosDaCopia.abrirTrazer}
        textoFechar={comum.fechar}
        aoFechar={fechar}
      >
        <PassosDaCopia lerAtual={async () => 'nao-abre'} aoTrocar={recomecar} />
      </Dialogo>
      <Dialogo
        visivel={temSaida && dialogo === 'recomecar'}
        titulo={banco.recomecar.titulo}
        textoFechar={comum.fechar}
        aoFechar={fechar}
      >
        <ComecarDeNovo aoConfirmar={() => recomecar(null)} />
      </Dialogo>
    </SafeAreaView>
  )
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { flexGrow: 1, justifyContent: 'center', padding: ESPACO.gg, gap: ESPACO.m },
})
