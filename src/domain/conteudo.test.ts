import { describe, expect, it } from 'vitest'
import {
  daFaixa,
  escolherPacote,
  IDIOMAS_DO_CONTEUDO,
  MINIMO_POR_FAIXA,
  pendenciasDeRevisao,
  problemasDoPacote,
  textoParaRevisao,
  type Brincadeira,
  type Catalogo,
  type IdiomaDoConteudo,
  type Microaula,
  type TipoDeConteudo,
} from './conteudo'
import { FAIXAS_ETARIAS } from './faixa-etaria'
import { temJuntos } from './perfil'
import { BRINCADEIRAS_POR_SESSAO } from './sessao'

type Item = Brincadeira | Microaula
type Arquivo = { idioma: string; itens: Item[] }

// Uma soma simples basta: a lógica só compara. O SHA-256 de verdade é testado na trava.
const imprimir = (texto: string) =>
  [...texto]
    .reduce((soma, letra) => (soma * 31 + letra.charCodeAt(0)) % 0xffffffff, 7)
    .toString(16)
    .padStart(64, '0')

const LETRAS = 'abcdef'

const brincadeira = (posicao: number): Brincadeira => ({
  id: `brincadeira-${LETRAS[posicao]}`,
  versao: 1,
  arte: 'bolhas',
  faixas: ['2_a_3', '4_a_5'],
  titulo: 'Título fictício',
  paraOAdulto: 'Texto para o adulto.',
  convite: 'Convite',
  ideiaParaDepois: 'Ideia.',
  palavrasDoQuadro: ['Uma cena', 'Outra cena'],
  revisoes: { profissional: null, pessoaAutista: null },
})

const microaula = (posicao: number): Microaula => ({
  id: `microaula-${LETRAS[posicao]}`,
  versao: 1,
  arte: 'flor',
  faixas: ['abaixo_de_2', '2_a_3', '4_a_5'],
  titulo: 'Título fictício',
  passos: ['Um.', 'Dois.', 'Três.'],
  ideia: 'Ideia.',
  revisoes: { profissional: null, pessoaAutista: null },
})

function aprovar(tipo: TipoDeConteudo, idioma: IdiomaDoConteudo, item: Item) {
  const impressao = imprimir(textoParaRevisao(tipo, idioma, item))
  item.revisoes = {
    profissional: { por: 'P0', data: '2000-01-01', impressao },
    pessoaAutista: { por: 'A0', data: '2000-01-02', impressao },
  }
}

/** Catálogo fictício, no mínimo de itens, aprovado em pt-BR e en-CA. O francês fica em rascunho. */
function catalogoAprovado(): Catalogo {
  const catalogo = Object.fromEntries(
    IDIOMAS_DO_CONTEUDO.map((idioma) => [
      idioma,
      {
        brincadeiras: { idioma, itens: [0, 1, 2, 3, 4, 5].map(brincadeira) },
        microaulas: { idioma, itens: [0, 1, 2, 3, 4].map(microaula) },
      },
    ]),
  ) as Catalogo
  for (const idioma of ['pt-BR', 'en-CA'] as const) {
    for (const tipo of ['brincadeiras', 'microaulas'] as const) {
      for (const item of arquivo(catalogo, idioma, tipo).itens) aprovar(tipo, idioma, item)
    }
  }
  return catalogo
}

const arquivo = (catalogo: Catalogo, idioma: IdiomaDoConteudo, tipo: TipoDeConteudo) =>
  catalogo[idioma][tipo] as Arquivo

const primeira = (catalogo: Catalogo, idioma: IdiomaDoConteudo = 'pt-BR') =>
  arquivo(catalogo, idioma, 'brincadeiras').itens[0] as Brincadeira

const problemas = (catalogo: Catalogo, pacote: 'desenvolvimento' | 'piloto' | 'publico') =>
  problemasDoPacote(catalogo, pacote, imprimir)

describe.each(['piloto', 'publico'] as const)('pacote %s', (pacote) => {
  it('aceita o mínimo de itens com as duas aprovações, com o francês em rascunho', () => {
    expect(problemas(catalogoAprovado(), pacote)).toEqual([])
  })

  it('barra um rascunho', () => {
    const catalogo = catalogoAprovado()
    primeira(catalogo).revisoes = { profissional: null, pessoaAutista: null }
    expect(problemas(catalogo, pacote)).toEqual([
      'brincadeiras.pt-BR, brincadeira-a: falta a revisão profissional; falta a revisão por pessoa autista',
    ])
  })

  it.each(['profissional', 'pessoaAutista'] as const)('barra quando só falta %s', (papel) => {
    const catalogo = catalogoAprovado()
    primeira(catalogo).revisoes[papel] = null
    expect(problemas(catalogo, pacote)).toHaveLength(1)
  })

  it('barra a tradução sem revisão, mesmo com o original aprovado', () => {
    const catalogo = catalogoAprovado()
    primeira(catalogo, 'en-CA').revisoes = { profissional: null, pessoaAutista: null }
    expect(problemas(catalogo, pacote)).toEqual([
      'brincadeiras.en-CA, brincadeira-a: falta a revisão profissional; falta a revisão por pessoa autista',
    ])
  })

  it('não aceita a aprovação de um idioma copiada para outro', () => {
    const catalogo = catalogoAprovado()
    primeira(catalogo, 'en-CA').revisoes = primeira(catalogo).revisoes
    expect(problemas(catalogo, pacote)).toEqual([
      'brincadeiras.en-CA, brincadeira-a: mudou depois da revisão profissional; mudou depois da revisão por pessoa autista',
    ])
  })

  it('barra o texto alterado depois da aprovação', () => {
    const catalogo = catalogoAprovado()
    primeira(catalogo).convite += '!'
    expect(problemas(catalogo, pacote)).toEqual([
      'brincadeiras.pt-BR, brincadeira-a: mudou depois da revisão profissional; mudou depois da revisão por pessoa autista',
    ])
  })

  it('barra as duas aprovações da mesma pessoa', () => {
    const catalogo = catalogoAprovado()
    primeira(catalogo).revisoes.profissional!.por = 'A0'
    expect(problemas(catalogo, pacote)).toEqual([
      'brincadeiras.pt-BR, brincadeira-a: as duas revisões são da mesma pessoa',
    ])
  })

  it.each([
    ['brincadeiras', 'tem 5, e o mínimo é 6'],
    ['microaulas', 'tem 4, e o mínimo é 5'],
  ] as const)('barra %s abaixo do mínimo', (tipo, motivo) => {
    const catalogo = catalogoAprovado()
    for (const idioma of IDIOMAS_DO_CONTEUDO) arquivo(catalogo, idioma, tipo).itens.pop()
    expect(problemas(catalogo, pacote)).toEqual([
      `${tipo}.pt-BR: ${motivo}`,
      `${tipo}.en-CA: ${motivo}`,
    ])
  })
})

// A Q11 deixa a revisão separar os itens por faixa, e cada faixa precisa continuar funcionando.
describe('o mínimo por faixa', () => {
  /** Deixa os primeiros `quantos` itens em todas as faixas, e os outros só para 4 a 5 anos. */
  function separar(tipo: TipoDeConteudo, quantos: number) {
    const catalogo = catalogoAprovado()
    for (const idioma of IDIOMAS_DO_CONTEUDO) {
      for (const item of arquivo(catalogo, idioma, tipo).itens.slice(quantos)) {
        item.faixas = ['4_a_5']
        if (idioma !== 'fr-CA') aprovar(tipo, idioma, item)
      }
    }
    return catalogo
  }

  it.each(['piloto', 'publico'] as const)('o pacote %s precisa de uma sessão inteira', (pacote) => {
    expect(problemas(separar('brincadeiras', 3), pacote)).toEqual([])
    expect(problemas(separar('brincadeiras', 2), pacote)).toEqual([
      'brincadeiras.pt-BR: na faixa 2_a_3, tem 2, e o mínimo é 3',
      'brincadeiras.en-CA: na faixa 2_a_3, tem 2, e o mínimo é 3',
    ])
  })

  it.each(['piloto', 'publico'] as const)('o pacote %s precisa de uma microaula', (pacote) => {
    expect(problemas(separar('microaulas', 1), pacote)).toEqual([])
    expect(problemas(separar('microaulas', 0), pacote)).toEqual([
      'microaulas.pt-BR: na faixa abaixo_de_2, tem 0, e o mínimo é 1',
      'microaulas.pt-BR: na faixa 2_a_3, tem 0, e o mínimo é 1',
      'microaulas.en-CA: na faixa abaixo_de_2, tem 0, e o mínimo é 1',
      'microaulas.en-CA: na faixa 2_a_3, tem 0, e o mínimo é 1',
    ])
  })

  it('acompanha o tamanho da sessão e as faixas que têm Juntos', () => {
    for (const faixa of FAIXAS_ETARIAS)
      expect(MINIMO_POR_FAIXA.brincadeiras[faixa]).toBe(
        temJuntos(faixa) ? BRINCADEIRAS_POR_SESSAO : 0,
      )
  })

  it('o pacote de desenvolvimento aceita uma faixa incompleta', () => {
    expect(problemas(separar('brincadeiras', 0), 'desenvolvimento')).toEqual([])
  })
})

describe('pacote desenvolvimento', () => {
  it('aceita rascunho e texto alterado', () => {
    const catalogo = catalogoAprovado()
    primeira(catalogo).revisoes.profissional = null
    primeira(catalogo).titulo = 'Outro título'
    expect(problemas(catalogo, 'desenvolvimento')).toEqual([])
  })

  it.each<[string, Record<string, unknown>]>([
    ['identificador numérico', { id: '0' }],
    ['versão ausente', { versao: undefined }],
    ['arte desconhecida', { arte: 'bubbles' }],
    ['faixa desconhecida', { faixas: ['6_a_7'] }],
    ['nenhuma faixa', { faixas: [] }],
    ['brincadeira abaixo de 2 anos', { faixas: ['abaixo_de_2'] }],
    ['texto vazio', { convite: '' }],
    ['quadro sem palavras', { palavrasDoQuadro: [] }],
    ['palavra vazia no quadro', { palavrasDoQuadro: ['Uma cena', ''] }],
    ['campo fora da impressão digital', { dica: 'Texto que ninguém revisou.' }],
    ['revisões ausentes', { revisoes: undefined }],
    ['aprovação sem data', { revisoes: { profissional: { por: 'P0' }, pessoaAutista: null } }],
    [
      'data que não existe',
      {
        revisoes: {
          profissional: { por: 'P0', data: '2027-02-30', impressao: '0'.repeat(64) },
          pessoaAutista: null,
        },
      },
    ],
  ])('barra %s', (_, mudanca) => {
    const catalogo = catalogoAprovado()
    // Nos três idiomas, para sobrar só o problema do próprio campo.
    for (const idioma of IDIOMAS_DO_CONTEUDO) Object.assign(primeira(catalogo, idioma), mudanca)
    expect(problemas(catalogo, 'desenvolvimento')).toHaveLength(IDIOMAS_DO_CONTEUDO.length)
  })

  it('barra um idioma com outros itens, outras faixas ou outro número de palavras no quadro', () => {
    const semItem = catalogoAprovado()
    arquivo(semItem, 'fr-CA', 'microaulas').itens.pop()
    expect(problemas(semItem, 'desenvolvimento')).toHaveLength(1)

    const outraFaixa = catalogoAprovado()
    primeira(outraFaixa, 'en-CA').faixas = ['4_a_5']
    expect(problemas(outraFaixa, 'desenvolvimento')).toHaveLength(1)

    const semPalavra = catalogoAprovado()
    primeira(semPalavra, 'en-CA').palavrasDoQuadro = ['Uma cena']
    expect(problemas(semPalavra, 'desenvolvimento')).toHaveLength(1)
  })

  it('barra um arquivo com o idioma trocado ou o identificador repetido', () => {
    const trocado = catalogoAprovado()
    arquivo(trocado, 'en-CA', 'brincadeiras').idioma = 'pt-BR'
    expect(problemas(trocado, 'desenvolvimento')).toHaveLength(1)

    const repetido = catalogoAprovado()
    for (const idioma of IDIOMAS_DO_CONTEUDO) primeira(repetido, idioma).id = 'microaula-a'
    expect(problemas(repetido, 'desenvolvimento')).toHaveLength(1)
  })
})

it.each<[string, Partial<Brincadeira>]>([
  ['a versão', { versao: 2 }],
  ['a faixa', { faixas: ['4_a_5'] }],
  ['a arte', { arte: 'pipa' }],
  ['o título', { titulo: 'Outro' }],
  ['o texto para o adulto', { paraOAdulto: 'Outro.' }],
  ['a ideia para depois', { ideiaParaDepois: 'Outra.' }],
  ['uma palavra do quadro', { palavrasDoQuadro: ['Uma cena', 'Nova cena'] }],
  ['a ordem das palavras do quadro', { palavrasDoQuadro: ['Outra cena', 'Uma cena'] }],
])('mudar %s reabre a revisão', (_, mudanca) => {
  const item = brincadeira(0)
  aprovar('brincadeiras', 'pt-BR', item)
  expect(pendenciasDeRevisao('brincadeiras', 'pt-BR', item, imprimir)).toEqual([])
  Object.assign(item, mudanca)
  expect(pendenciasDeRevisao('brincadeiras', 'pt-BR', item, imprimir)).toHaveLength(2)
})

it('mudar um passo ou a ideia da microaula reabre a revisão', () => {
  for (const mudanca of [{ passos: ['Um.', 'Dois.', 'Outro.'] }, { ideia: 'Outra.' }]) {
    const item = microaula(0)
    aprovar('microaulas', 'pt-BR', item)
    Object.assign(item, mudanca)
    expect(pendenciasDeRevisao('microaulas', 'pt-BR', item, imprimir)).toHaveLength(2)
  }
})

it('sem a variável vale o pacote público, e um nome errado não passa', () => {
  expect(escolherPacote(undefined)).toBe('publico')
  expect(escolherPacote('')).toBe('publico')
  expect(escolherPacote('piloto')).toBe('piloto')
  expect(() => escolherPacote('dev')).toThrow('Pacote desconhecido')
})

it('filtra pela faixa e mantém a ordem', () => {
  const itens = [brincadeira(0), { ...brincadeira(1), faixas: ['4_a_5' as const] }, brincadeira(2)]
  expect(daFaixa(itens, '2_a_3').map(({ id }) => id)).toEqual(['brincadeira-a', 'brincadeira-c'])
})
