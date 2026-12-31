import FileDown from 'lucide-react-native/icons/file-down'
import { useRef, useState } from 'react'
import { Alert, View } from 'react-native'

import { abrirCopia } from '@/data/copia/copia'
import type { DadosConferidos } from '@/data/copia/dados'
import { lerCabecalho } from '@/data/copia/formato'
import { abrirMemoria } from '@/data/copia/memoria'
import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useAnuncioNoIOS } from '@/design-system/useAnuncioNoIOS'
import { CopiaInvalida, type FalhaDaCopia, type ResumoDosDados as Resumo } from '@/domain/copia'
import { dataDe } from '@/domain/data'
import { formatarData } from '@/domain/formatar-data'
import { useIdioma } from '@/features/idioma/useIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { escolherArquivo } from './arquivos'
import { CampoDeSenha } from './CampoDeSenha'
import { ResumoDosDados } from './ResumoDosDados'

/** O que está no aparelho. Nulo se ainda não há nada, e `nao-abre` se há um diário que o app não lê. */
type Atual = Resumo | 'nao-abre' | null

type Etapa =
  | { tipo: 'arquivo' }
  | { tipo: 'senha'; arquivo: Uint8Array }
  | { tipo: 'conferir'; dados: DadosConferidos; atual: Atual }

type Props = {
  lerAtual: () => Promise<Atual>
  /** Põe a cópia no lugar do que está no aparelho. Se rejeitar, nada mudou. */
  aoTrocar: (dados: DadosConferidos) => Promise<void>
}

/**
 * Traz uma cópia em três passos: escolher o arquivo, escrever a senha e conferir. O que está neste
 * aparelho só muda no último toque. Não usa o banco, porque a tela de falha também mostra estes passos.
 */
export function PassosDaCopia({ lerAtual, aoTrocar }: Props) {
  const { copia: textos, comum } = useTextos()
  const { idioma } = useIdioma()
  const { trazer, falhas } = textos
  const [etapa, setEtapa] = useState<Etapa>({ tipo: 'arquivo' })
  const [senha, setSenha] = useState('')
  const [visivel, setVisivel] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState<FalhaDaCopia | 'nao-leu' | 'nao-trocou' | null>(null)
  // Uma segunda pergunta do sistema, respondida depois, traria a cópia por cima do que veio em seguida.
  const trocou = useRef(false)
  const emCurso = useRef(false)
  // A tela troca sem o leitor saber. Ele ouve o que ela pede agora.
  useAnuncioNoIOS(
    { arquivo: undefined, senha: trazer.senha, conferir: trazer.conferir }[etapa.tipo],
  )

  async function tentar(semMotivo: 'nao-leu' | 'nao-trocou', acao: () => Promise<void>) {
    if (emCurso.current) return
    emCurso.current = true
    setErro(null)
    setOcupado(true)
    try {
      await acao()
    } catch (motivo) {
      setErro(motivo instanceof CopiaInvalida ? motivo.falha : semMotivo)
    }
    emCurso.current = false
    setOcupado(false)
  }

  const escolher = () =>
    tentar('nao-leu', async () => {
      const arquivo = await escolherArquivo()
      if (!arquivo) return
      // Avisa já que o arquivo não serve, antes de pedir a senha.
      lerCabecalho(arquivo)
      setSenha('')
      setEtapa({ tipo: 'senha', arquivo })
    })

  const abrir = (arquivo: Uint8Array) =>
    tentar('nao-leu', async () => {
      const dados = await abrirCopia(arquivo, senha, abrirMemoria)
      setEtapa({ tipo: 'conferir', dados, atual: await lerAtual() })
      setSenha('')
    })

  const trocar = (dados: DadosConferidos) =>
    tentar('nao-trocou', async () => {
      if (trocou.current) return
      await aoTrocar(dados)
      trocou.current = true
    })

  const confirmarTroca = (dados: DadosConferidos, naoAbre: boolean) =>
    Alert.alert(
      trazer.confirmar.titulo,
      naoAbre ? trazer.confirmar.semAbrir : trazer.confirmar.mensagem,
      [
        { text: comum.cancelar, style: 'cancel' },
        {
          text: trazer.confirmar.trocar,
          style: 'destructive',
          onPress: () => void trocar(dados),
        },
      ],
      { cancelable: true },
    )

  const recomecar = () => {
    setErro(null)
    setSenha('')
    setEtapa({ tipo: 'arquivo' })
  }

  const mensagemDeErro = erro && <MensagemDeErro texto={falhas[erro]} />

  if (etapa.tipo === 'arquivo') {
    return (
      <View style={{ gap: ESPACO.g }}>
        <Texto>{trazer.descricao}</Texto>
        {mensagemDeErro}
        <Botao
          rotulo={trazer.escolher}
          icone={FileDown}
          ocupado={ocupado}
          aoTocar={() => void escolher()}
        />
      </View>
    )
  }

  if (etapa.tipo === 'senha') {
    return (
      <View style={{ gap: ESPACO.g }}>
        <CampoDeSenha
          rotulo={trazer.senha}
          valor={senha}
          aoMudar={(valor) => {
            setSenha(valor)
            setErro(null)
          }}
          visivel={visivel}
          ajuda={trazer.ajudaDaSenha}
        />
        <Botao
          tipo="texto"
          rotulo={visivel ? textos.esconderSenha : textos.mostrarSenha}
          aoTocar={() => setVisivel(!visivel)}
        />
        {mensagemDeErro}
        <Botao
          rotulo={ocupado ? trazer.abrindo : trazer.abrir}
          ocupado={ocupado}
          desativado={senha === ''}
          aoTocar={() => void abrir(etapa.arquivo)}
        />
        <Botao
          tipo="secundario"
          rotulo={trazer.escolherOutro}
          desativado={ocupado}
          aoTocar={recomecar}
        />
      </View>
    )
  }

  const { dados, atual } = etapa
  const naoAbre = atual === 'nao-abre'
  return (
    <View style={{ gap: ESPACO.g }}>
      <Cartao>
        <View accessibilityLiveRegion="polite">
          <Texto variante="secao" cabecalho>
            {trazer.conferir}
          </Texto>
        </View>
        <ResumoDosDados resumo={dados.resumo} />
        <Texto variante="apoio" cor="textoSecundario">
          {trazer.feitaEm(formatarData(dataDe(new Date(dados.criadaEm)), idioma))}
        </Texto>
      </Cartao>
      {atual && (
        <Cartao>
          <Texto variante="secao" cabecalho>
            {trazer.nesteAparelho}
          </Texto>
          {naoAbre ? <Texto>{trazer.naoAbre}</Texto> : <ResumoDosDados resumo={atual} />}
          <Texto>{naoAbre ? trazer.vaiSairSemAbrir : trazer.vaiSair}</Texto>
        </Cartao>
      )}
      {!naoAbre && (
        <Texto variante="apoio" cor="textoSecundario">
          {trazer.preferencias}
        </Texto>
      )}
      {mensagemDeErro}
      <Botao
        tipo={atual ? 'perigo' : 'primario'}
        rotulo={ocupado ? trazer.trocando : atual ? trazer.trocar : trazer.restaurar}
        ocupado={ocupado}
        aoTocar={() => (atual ? confirmarTroca(dados, naoAbre) : void trocar(dados))}
      />
      <Botao
        tipo="secundario"
        rotulo={atual && !naoAbre ? trazer.manter : trazer.escolherOutro}
        desativado={ocupado}
        aoTocar={recomecar}
      />
    </View>
  )
}
