import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { IDIOMAS_LIBERADOS } from '@/domain/conteudo'
import { IDIOMAS as IDIOMAS_CONHECIDOS } from '@/domain/preferencias'
import { DETALHES, TEMAS_DO_DIARIO } from '@/domain/registro'
import { IDIOMAS } from '.'
import { frCA } from './fr-CA'

const TODOS = { ...IDIOMAS, 'fr-CA': frCA }
const PORTUGUES = TODOS['pt-BR']

/** O mesmo texto nos dois idiomas, conferido um a um. O resto igual ao português é falta de tradução. */
const IGUAIS_DE_PROPOSITO = ['navegacao.marca', 'navegacao.lema', 'navegacao.menu']

type Folha = { caminho: string; valor: unknown }

function folhas(valor: unknown, caminho = ''): Folha[] {
  if (typeof valor !== 'object' || valor === null) return [{ caminho, valor }]
  return Object.entries(valor).flatMap(([chave, filho]) =>
    folhas(filho, caminho ? `${caminho}.${chave}` : chave),
  )
}

const tipos = (textos: object) =>
  folhas(textos)
    .map(({ caminho, valor }) => `${caminho}: ${typeof valor}`)
    .sort()

const vazios = (textos: object) =>
  folhas(textos)
    .filter(
      ({ valor }) => typeof valor !== 'function' && !(typeof valor === 'string' && valor.trim()),
    )
    .map(({ caminho }) => caminho)

const semTraducao = (textos: object, base: object) => {
  const doPortugues = new Map(folhas(base).map(({ caminho, valor }) => [caminho, valor]))
  return folhas(textos)
    .filter(({ caminho, valor }) => typeof valor === 'string' && doPortugues.get(caminho) === valor)
    .map(({ caminho }) => caminho)
}

/** Chama cada texto com número ou nome no meio e vê quais valores aparecem no resultado. */
function valoresUsados(textos: object) {
  return Object.fromEntries(
    folhas(textos).flatMap(({ caminho, valor }) => {
      if (typeof valor !== 'function') return []
      const marcas = ['«0»', '«1»', '«2»', '«3»']
      const texto = String((valor as (...marcas: string[]) => unknown)(...marcas))
      return [[caminho, marcas.filter((marca) => texto.includes(marca))]]
    }),
  )
}

describe.each(Object.entries(TODOS))('%s', (idioma, textos) => {
  it('tem as mesmas chaves que o português', () => {
    expect(tipos(textos)).toEqual(tipos(PORTUGUES))
  })

  it('não tem texto vazio', () => expect(vazios(textos)).toEqual([]))

  it('usa os mesmos valores no meio dos textos', () => {
    expect(valoresUsados(textos)).toEqual(valoresUsados(PORTUGUES))
  })

  it('traz todos os arquivos da pasta', () => {
    const arquivos = readdirSync(fileURLToPath(new URL(idioma, import.meta.url)))
      .filter((nome) => nome !== 'index.ts')
      .map((nome) => nome.replace(/\.ts$/, ''))
    expect(Object.keys(textos).sort()).toEqual(arquivos.sort())
  })

  it('tem um nome para cada tema e detalhe do diário', () => {
    const { temas, detalhes } = textos.registro
    expect(Object.keys(temas)).toEqual([...TEMAS_DO_DIARIO])
    const codigos = Object.entries(DETALHES).flatMap(([tema, grupos]) =>
      Object.entries(grupos).flatMap(([grupo, opcoes]) =>
        opcoes.map((opcao) => `${tema}.${grupo}.${opcao}`),
      ),
    )
    expect(folhas(detalhes).map(({ caminho }) => caminho)).toEqual(codigos)
  })
})

it.each(['en-CA', 'fr-CA'] as const)('nada ficou em português em %s', (idioma) => {
  const esquecidos = semTraducao(TODOS[idioma], PORTUGUES).filter(
    (caminho) => !IGUAIS_DE_PROPOSITO.includes(caminho),
  )
  expect(esquecidos).toEqual([])
})

it('o app só oferece os idiomas liberados, e o francês não entra no pacote', () => {
  expect(Object.keys(IDIOMAS)).toEqual([...IDIOMAS_LIBERADOS])
  expect(Object.keys(TODOS).sort()).toEqual([...IDIOMAS_CONHECIDOS].sort())
  const indice = readFileSync(fileURLToPath(new URL('index.ts', import.meta.url)), 'utf8')
  expect(indice).not.toMatch(/from '\.\/fr-CA/)
})

it('a conferência acusa chave que falta, texto vazio, sem tradução e valor esquecido', () => {
  const base = { a: { titulo: 'Diário', dias: (n: number) => `${n} dias` } }
  expect(tipos({ a: { titulo: 'Journal' } })).not.toEqual(tipos(base))
  expect(vazios({ a: { titulo: ' ', dias: undefined } })).toEqual(['a.titulo', 'a.dias'])
  expect(semTraducao(base, base)).toEqual(['a.titulo'])
  expect(valoresUsados({ a: { dias: () => 'some days' } })).not.toEqual(valoresUsados(base))
})
