// A extensão no import é para o Node, que lê este arquivo direto na trava do build.
import { FAIXAS_ETARIAS, type FaixaEtaria } from './faixa-etaria.ts'

export const IDIOMAS_DO_CONTEUDO = ['pt-BR', 'en-CA', 'fr-CA'] as const
export type IdiomaDoConteudo = (typeof IDIOMAS_DO_CONTEUDO)[number]

/** Os idiomas que entram no app. O francês espera a revisão nativa. */
export const IDIOMAS_LIBERADOS = ['pt-BR', 'en-CA'] as const satisfies IdiomaDoConteudo[]
export type IdiomaLiberado = (typeof IDIOMAS_LIBERADOS)[number]

export const PACOTES = ['desenvolvimento', 'piloto', 'publico'] as const
export type Pacote = (typeof PACOTES)[number]

export const ARTES = [
  'bolhas',
  'blocos',
  'flor',
  'bola',
  'raposa',
  'tambor',
  'livro',
  'sol',
  'planta',
  'pipa',
  'musica',
  'refeicao',
  'chuva',
] as const
export type Arte = (typeof ARTES)[number]

export type Aprovacao = {
  /** Código de quem aprovou, como P1 ou A1. O repositório é público. */
  por: string
  /** AAAA-MM-DD */
  data: string
  /** Impressão digital do texto aprovado. */
  impressao: string
}

type ItemDeConteudo = {
  id: string
  versao: number
  arte: Arte
  faixas: FaixaEtaria[]
  titulo: string
  revisoes: { profissional: Aprovacao | null; pessoaAutista: Aprovacao | null }
}

export type Brincadeira = ItemDeConteudo & {
  paraOAdulto: string
  convite: string
  ideiaParaDepois: string
  /** O que aparece ou é lido a cada toque, na ordem das cenas. Veja `Brincar.tsx`. */
  palavrasDoQuadro: string[]
}

export type Microaula = ItemDeConteudo & {
  passos: [string, string, string]
  ideia: string
}

export type TipoDeConteudo = 'brincadeiras' | 'microaulas'

/** Os arquivos como vieram do disco, ainda sem conferir. */
export type Catalogo = Record<IdiomaDoConteudo, Record<TipoDeConteudo, unknown>>

/** SHA-256 em hexadecimal. Entra por parâmetro porque o domínio não importa bibliotecas. */
export type CalcularImpressao = (texto: string) => string

export const MINIMO_DE_ITENS: Record<TipoDeConteudo, number> = { brincadeiras: 6, microaulas: 5 }

/**
 * O que cada faixa precisa para o app funcionar: uma sessão inteira em Juntos, que não existe abaixo de
 * 2 anos, e uma microaula. Os números repetem `BRINCADEIRAS_POR_SESSAO` e `temJuntos()`, e um teste confere.
 */
export const MINIMO_POR_FAIXA: Record<TipoDeConteudo, Record<FaixaEtaria, number>> = {
  brincadeiras: { abaixo_de_2: 0, '2_a_3': 3, '4_a_5': 3 },
  microaulas: { abaixo_de_2: 1, '2_a_3': 1, '4_a_5': 1 },
}

const CAMPOS: Record<TipoDeConteudo, string[]> = {
  brincadeiras: ['titulo', 'paraOAdulto', 'convite', 'ideiaParaDepois', 'palavrasDoQuadro'],
  microaulas: ['titulo', 'passos', 'ideia'],
}
const CAMPOS_COMUNS = ['id', 'versao', 'arte', 'faixas', 'revisoes']
const PAPEIS = { profissional: 'profissional', pessoaAutista: 'por pessoa autista' } as const

type Objeto = Record<string, unknown>

export function daFaixa<Item extends { faixas: FaixaEtaria[] }>(
  itens: readonly Item[],
  faixa: FaixaEtaria,
): Item[] {
  return itens.filter((item) => item.faixas.includes(faixa))
}

/** Sem a variável vale o pacote mais rígido: esquecer de defini-la nunca libera um rascunho. */
export function escolherPacote(valor: string | undefined): Pacote {
  if (!valor) return 'publico'
  const pacote = PACOTES.find((nome) => nome === valor)
  if (!pacote) throw new Error(`Pacote desconhecido: “${valor}”. Use ${PACOTES.join(', ')}.`)
  return pacote
}

/**
 * O que a aprovação cobre: tudo o que o item tem, menos as próprias revisões. Mudar o formato
 * daqui reabre a revisão do catálogo inteiro.
 */
export function textoParaRevisao(
  tipo: TipoDeConteudo,
  idioma: IdiomaDoConteudo,
  item: Brincadeira | Microaula,
): string {
  const { id, versao, arte, faixas } = item
  const campos = item as unknown as Objeto
  return JSON.stringify(
    {
      tipo,
      idioma,
      id,
      versao,
      arte,
      faixas: FAIXAS_ETARIAS.filter((faixa) => faixas.includes(faixa)),
      ...Object.fromEntries(CAMPOS[tipo].map((campo) => [campo, campos[campo]])),
    },
    null,
    2,
  )
}

/** Vazio quando o item está revisado. */
export function pendenciasDeRevisao(
  tipo: TipoDeConteudo,
  idioma: IdiomaDoConteudo,
  item: Brincadeira | Microaula,
  calcularImpressao: CalcularImpressao,
): string[] {
  const impressao = calcularImpressao(textoParaRevisao(tipo, idioma, item))
  const { profissional, pessoaAutista } = item.revisoes
  const pendencias = Object.entries({ profissional, pessoaAutista }).flatMap(
    ([chave, aprovacao]) => {
      const papel = PAPEIS[chave as keyof typeof PAPEIS]
      if (!aprovacao) return [`falta a revisão ${papel}`]
      if (aprovacao.impressao !== impressao) return [`mudou depois da revisão ${papel}`]
      return []
    },
  )
  if (profissional && profissional.por === pessoaAutista?.por) {
    pendencias.push('as duas revisões são da mesma pessoa')
  }
  return pendencias
}

/**
 * Todos os motivos para o pacote não sair. A estrutura vale para os três idiomas e para qualquer
 * pacote. As aprovações e os mínimos, do pacote e de cada faixa, só para o piloto e o público, nos
 * idiomas liberados.
 */
export function problemasDoPacote(
  catalogo: Catalogo,
  pacote: Pacote,
  calcularImpressao: CalcularImpressao,
): string[] {
  const estrutura = problemasDeEstrutura(catalogo)
  if (estrutura.length > 0 || pacote === 'desenvolvimento') return estrutura

  return IDIOMAS_LIBERADOS.flatMap((idioma) =>
    TIPOS.flatMap((tipo) => {
      const itens = itensDe(catalogo, idioma, tipo) as (Brincadeira | Microaula)[]
      const minimo = MINIMO_DE_ITENS[tipo]
      return [
        ...(itens.length < minimo
          ? [`${tipo}.${idioma}: tem ${itens.length}, e o mínimo é ${minimo}`]
          : []),
        ...FAIXAS_ETARIAS.flatMap((faixa) => {
          const quantos = daFaixa(itens, faixa).length
          const minimoDaFaixa = MINIMO_POR_FAIXA[tipo][faixa]
          return quantos < minimoDaFaixa
            ? [
                `${tipo}.${idioma}: na faixa ${faixa}, tem ${quantos}, e o mínimo é ${minimoDaFaixa}`,
              ]
            : []
        }),
        ...itens.flatMap((item) => {
          const pendencias = pendenciasDeRevisao(tipo, idioma, item, calcularImpressao)
          return pendencias.length > 0
            ? [`${tipo}.${idioma}, ${item.id}: ${pendencias.join('; ')}`]
            : []
        }),
      ]
    }),
  )
}

const TIPOS: TipoDeConteudo[] = ['brincadeiras', 'microaulas']

function problemasDeEstrutura(catalogo: Catalogo): string[] {
  const problemas = IDIOMAS_DO_CONTEUDO.flatMap((idioma) =>
    TIPOS.flatMap((tipo) =>
      problemasDoArquivo(tipo, idioma, catalogo[idioma][tipo]).map(
        (problema) => `${tipo}.${idioma}${problema}`,
      ),
    ),
  )
  if (problemas.length > 0) return problemas

  const ids = TIPOS.flatMap((tipo) => itensDe(catalogo, 'pt-BR', tipo).map(({ id }) => id))
  const repetidos = ids.filter((id, posicao) => ids.indexOf(id) !== posicao)
  return [
    ...repetidos.map((id) => `o identificador “${id}” aparece mais de uma vez`),
    ...IDIOMAS_DO_CONTEUDO.flatMap((idioma) =>
      TIPOS.filter(
        (tipo) => semTexto(catalogo, idioma, tipo) !== semTexto(catalogo, 'pt-BR', tipo),
      ).map(
        (tipo) =>
          `${tipo}.${idioma}: os itens, a ordem, as faixas, as artes ou o número de palavras do quadro não são os mesmos de pt-BR`,
      ),
    ),
  ]
}

function itensDe(catalogo: Catalogo, idioma: IdiomaDoConteudo, tipo: TipoDeConteudo): Objeto[] {
  return (catalogo[idioma][tipo] as { itens: Objeto[] }).itens
}

/** O que precisa ser igual em todos os idiomas. */
function semTexto(catalogo: Catalogo, idioma: IdiomaDoConteudo, tipo: TipoDeConteudo): string {
  return JSON.stringify(
    itensDe(catalogo, idioma, tipo).map(({ id, arte, faixas, palavrasDoQuadro }) => [
      id,
      arte,
      [...(faixas as string[])].sort(),
      (palavrasDoQuadro as string[] | undefined)?.length,
    ]),
  )
}

function problemasDoArquivo(
  tipo: TipoDeConteudo,
  idioma: IdiomaDoConteudo,
  arquivo: unknown,
): string[] {
  if (!ehObjeto(arquivo) || !Array.isArray(arquivo.itens)) return [': falta a lista “itens”']
  const itens: unknown[] = arquivo.itens
  return [
    ...(arquivo.idioma === idioma ? [] : [`: o campo “idioma” precisa ser ${idioma}`]),
    ...itens.flatMap((item, posicao) => {
      if (!ehObjeto(item)) return [`, item ${posicao + 1}: não é um objeto`]
      const nome = typeof item.id === 'string' ? item.id : `item ${posicao + 1}`
      return problemasDoItem(tipo, item).map((problema) => `, ${nome}: ${problema}`)
    }),
  ]
}

function problemasDoItem(tipo: TipoDeConteudo, item: Objeto): string[] {
  const { id, versao, arte, faixas, revisoes } = item
  const conhecidos = [...CAMPOS_COMUNS, ...CAMPOS[tipo]]
  const problemas = Object.keys(item)
    // Um campo a mais seria um texto fora da impressão digital, que ninguém revisou.
    .filter((campo) => !conhecidos.includes(campo))
    .map((campo) => `campo desconhecido “${campo}”`)

  if (typeof id !== 'string' || !/^[a-z]+(-[a-z]+)*$/.test(id)) {
    problemas.push('“id” precisa ter só letras minúsculas sem acento e hífens')
  }
  if (!Number.isInteger(versao) || (versao as number) < 1) {
    problemas.push('“versao” precisa ser um número inteiro a partir de 1')
  }
  if (!ARTES.some((nome) => nome === arte)) problemas.push('“arte” desconhecida')
  if (!saoFaixas(faixas)) {
    problemas.push('“faixas” precisa ter ao menos uma faixa conhecida, sem repetir')
  } else if (tipo === 'brincadeiras' && faixas.includes('abaixo_de_2')) {
    problemas.push('Juntos não existe abaixo de 2 anos')
  }
  for (const campo of CAMPOS[tipo]) {
    const valor = item[campo]
    if (campo === 'passos') {
      if (!Array.isArray(valor) || valor.length !== 3 || !valor.every(ehTexto)) {
        problemas.push('“passos” precisa ter três textos')
      }
    } else if (campo === 'palavrasDoQuadro') {
      if (!Array.isArray(valor) || valor.length === 0 || !valor.every(ehTexto)) {
        problemas.push('“palavrasDoQuadro” precisa ter ao menos um texto')
      }
    } else if (!ehTexto(valor)) {
      problemas.push(`“${campo}” está vazio ou tem espaço sobrando`)
    }
  }
  return [...problemas, ...problemasDasRevisoes(revisoes)]
}

function problemasDasRevisoes(revisoes: unknown): string[] {
  const papeis = Object.keys(PAPEIS)
  if (!ehObjeto(revisoes) || !temSoOsCampos(revisoes, papeis)) {
    return [`“revisoes” precisa ter ${papeis.join(' e ')}`]
  }
  return papeis
    .filter((papel) => revisoes[papel] !== null && !ehAprovacao(revisoes[papel]))
    .map(
      (papel) =>
        `“revisoes.${papel}” precisa ser null ou ter por, data (AAAA-MM-DD) e impressao (SHA-256)`,
    )
}

function ehAprovacao(valor: unknown): boolean {
  return (
    ehObjeto(valor) &&
    temSoOsCampos(valor, ['por', 'data', 'impressao']) &&
    ehTexto(valor.por) &&
    ehData(valor.data) &&
    typeof valor.impressao === 'string' &&
    /^[0-9a-f]{64}$/.test(valor.impressao)
  )
}

function ehData(valor: unknown): boolean {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const data = new Date(`${valor}T00:00:00Z`)
  // 2027-02-30 viraria 2 de março.
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor)
}

function saoFaixas(valor: unknown): valor is FaixaEtaria[] {
  return (
    Array.isArray(valor) &&
    valor.length > 0 &&
    new Set(valor).size === valor.length &&
    valor.every((faixa) => FAIXAS_ETARIAS.includes(faixa))
  )
}

function ehTexto(valor: unknown): valor is string {
  return typeof valor === 'string' && valor !== '' && valor === valor.trim()
}

function ehObjeto(valor: unknown): valor is Objeto {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

function temSoOsCampos(objeto: Objeto, campos: string[]): boolean {
  const chaves = Object.keys(objeto)
  return chaves.length === campos.length && campos.every((campo) => chaves.includes(campo))
}
