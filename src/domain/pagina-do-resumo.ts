import { quebrarEmLinhas } from './linhas'
import type { Idioma } from './preferencias'
import type { ItemDoResumo, Resumo, SecaoDoResumo, SecaoDoResumoId, TextosDoResumo } from './resumo'

/**
 * As medidas da folha, em pontos. A prévia e o PDF usam estes valores e não quebram as linhas de novo: é o
 * que garante uma página só, com o mesmo conteúdo nos dois.
 *
 * O papel é Carta, e não o A4 do protótipo: a v1 só sai no Canadá, onde as impressoras usam Carta. Um A4 é
 * 18 mm mais alto e, impresso ali, perderia as pontas ou encolheria.
 */
export const FOLHA = {
  largura: 612,
  altura: 792,
  margem: 40,
  /** O título, até duas linhas de subtítulo e o respiro até a primeira seção. */
  cabecalho: 72,
  /** A altura da linha do título da folha e a do título de cada seção. */
  linhaDoTitulo: 28,
  linhaDaSecao: 18,
  tituloDaSecao: 24,
  linha: 15,
  entreSecoes: 12,
  /** O espaço do marcador antes de cada item. */
  recuo: 12,
  /** O respiro, a linha do aviso e a da origem. */
  rodape: 40,
  letra: { titulo: 20, subtitulo: 11, secao: 13, corpo: 11, rodape: 9.5 },
} as const

/** Vem antes da primeira linha de cada item. */
export const MARCADOR = '•'

/** Quando os textos inteiros não cabem, cada um começa com até estas linhas, e o que sobrar volta para eles. */
const LIMITES: Record<'perguntas' | 'registros', readonly number[]> = {
  perguntas: [3, 2],
  registros: [3],
}

const LARGURA_UTIL = FOLHA.largura - 2 * FOLHA.margem
const LARGURA_DO_ITEM = (LARGURA_UTIL - FOLHA.recuo) / FOLHA.letra.corpo

export type ItemDaPagina = {
  id: string
  linhas: string[]
  /** O texto foi cortado, e a última linha termina em reticências. */
  emParte: boolean
}

export type SecaoDaPagina = {
  id: SecaoDoResumoId
  titulo: string
  itens: ItemDaPagina[]
  /** Só tem linhas quando a seção não tem itens. */
  vazio: string[]
  /** Quantos itens desta seção ficaram fora da página. */
  fora: number
  /** O texto que diz isso no fim da seção. */
  mais: string | null
}

export type PaginaDoResumo = {
  idioma: Idioma
  titulo: string
  subtitulo: string[]
  secoes: SecaoDaPagina[]
  /** Quantos itens ficaram fora, somando as seções. */
  fora: number
  /** Quantos itens aparecem só em parte. */
  emParte: number
  /** Nulo quando a página traz o resumo inteiro. */
  aviso: string | null
  origem: string
}

type TextosDaPagina = Pick<TextosDoResumo['documento'], 'outrosItens' | 'selecao'>

/** Os alfabetos escritos da direita para a esquerda, como o árabe e o hebraico. */
const COMECA_PELA_DIREITA = /^[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/
/** Uma marca invisível. Sem ela, um apelido em árabe inverteria a ordem do resto da linha. */
const DA_ESQUERDA = '\u200e'

const soma = (numeros: readonly number[]) => numeros.reduce((total, n) => total + n, 0)

function prepararItem({ id, texto }: ItemDoResumo, limite: number): ItemDaPagina {
  const { linhas, cortado } = quebrarEmLinhas(texto, LARGURA_DO_ITEM, limite)
  return { id, linhas, emParte: cortado }
}

/** Os primeiros itens que cabem, sem pular nenhum no meio. */
function osQueCabem(itens: readonly ItemDoResumo[], espaco: number, limite: number) {
  const escolhidos: ItemDaPagina[] = []
  let linhas = 0
  for (const [i, item] of itens.entries()) {
    const pronto = prepararItem(item, limite)
    linhas += pronto.linhas.length
    // Enquanto houver outro depois, guarda a linha que diz quantos ficaram fora.
    if (linhas + (i < itens.length - 1 ? 1 : 0) > espaco) break
    escolhidos.push(pronto)
  }
  return escolhidos
}

/** Devolve as linhas que sobraram aos textos cortados, uma por vez para cada, na ordem da página. */
function aproveitarSobra(itens: readonly ItemDoResumo[], naPagina: ItemDaPagina[], espaco: number) {
  let sobra =
    espaco -
    soma(naPagina.map(({ linhas }) => linhas.length)) -
    (naPagina.length < itens.length ? 1 : 0)
  while (sobra > 0 && naPagina.some(({ emParte }) => emParte)) {
    for (const [i, item] of naPagina.entries()) {
      if (sobra === 0 || !item.emParte) continue
      naPagina[i] = prepararItem(itens[i]!, item.linhas.length + 1)
      sobra--
    }
  }
}

function escolherItens(
  itens: readonly ItemDoResumo[],
  espaco: number,
  limites: readonly number[],
): ItemDaPagina[] {
  let escolhidos: ItemDaPagina[] = []
  for (const limite of [Infinity, ...limites]) {
    escolhidos = osQueCabem(itens, espaco, limite)
    if (escolhidos.length === itens.length) break
  }
  aproveitarSobra(itens, escolhidos, espaco)
  return escolhidos
}

const linhasDaSecao = ({ itens, vazio, mais }: SecaoDaPagina) =>
  soma(itens.map(({ linhas }) => linhas.length)) + vazio.length + (mais ? 1 : 0)

/**
 * A página que a prévia mostra e o PDF imprime. As perguntas vêm primeiro, em até metade da página. Depois
 * vêm as contagens, sempre inteiras, e os registros mais recentes ficam com o resto. O mesmo resumo dá sempre
 * a mesma página, em qualquer aparelho, porque a conta não mede a letra na tela.
 */
export function paginarResumo(resumo: Resumo, textos: TextosDaPagina): PaginaDoResumo {
  const altura = FOLHA.altura - 2 * FOLHA.margem - FOLHA.cabecalho - FOLHA.rodape
  const espaco = Math.floor(
    (altura - resumo.secoes.length * (FOLHA.tituloDaSecao + FOLHA.entreSecoes)) / FOLHA.linha,
  )

  const montar = (secao: SecaoDoResumo, itens: ItemDaPagina[], fora: number): SecaoDaPagina => ({
    id: secao.id,
    titulo: secao.titulo,
    itens,
    vazio: secao.itens.length > 0 ? [] : quebrarEmLinhas(secao.vazio, LARGURA_DO_ITEM).linhas,
    fora,
    mais: fora > 0 ? textos.outrosItens(fora) : null,
  })
  let sobra = espaco
  const secoes = resumo.secoes.map((secao) => {
    let pronta: SecaoDaPagina
    if (secao.id === 'contagens') {
      // Em uma linha corrida, para sobrar espaço para os registros.
      const texto = secao.itens.map((item) => item.texto).join(' · ')
      pronta = montar(secao, [prepararItem({ id: secao.id, texto }, Infinity)], 0)
    } else {
      const limite = secao.id === 'perguntas' ? Math.floor(espaco / 2) : sobra
      const itens = escolherItens(secao.itens, limite, LIMITES[secao.id])
      pronta = montar(secao, itens, secao.itens.length - itens.length)
    }
    sobra -= linhasDaSecao(pronta)
    return pronta
  })

  const fora = soma(secoes.map((secao) => secao.fora))
  const emParte = secoes.flatMap(({ itens }) => itens).filter((item) => item.emParte).length
  return {
    idioma: resumo.idioma,
    titulo: resumo.titulo,
    subtitulo: quebrarEmLinhas(
      resumo.subtitulo,
      LARGURA_UTIL / FOLHA.letra.subtitulo,
      2,
    ).linhas.map((linha) => (COMECA_PELA_DIREITA.test(linha) ? DA_ESQUERDA + linha : linha)),
    secoes,
    fora,
    emParte,
    aviso: fora + emParte > 0 ? textos.selecao : null,
    origem: resumo.origem,
  }
}

/** Onde cada seção termina, a partir do alto da folha. */
export function finsDasSecoes({ secoes }: PaginaDoResumo): number[] {
  let topo: number = FOLHA.margem + FOLHA.cabecalho
  return secoes.map((secao) => {
    const fim = topo + FOLHA.tituloDaSecao + linhasDaSecao(secao) * FOLHA.linha
    topo = fim + FOLHA.entreSecoes
    return fim
  })
}
