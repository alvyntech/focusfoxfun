import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

import { CAMINHO, montarDossie } from '../scripts/conteudo/dossie'
import { NOTAS } from '../scripts/conteudo/notas-da-revisao'
import { lerCatalogo } from '../scripts/conteudo/trava'
import type { Brincadeira, Microaula } from '../src/domain/conteudo'

const itens = (['pt-BR', 'en-CA'] as const).flatMap((idioma) => {
  const { brincadeiras, microaulas } = lerCatalogo()[idioma] as {
    brincadeiras: { itens: Brincadeira[] }
    microaulas: { itens: Microaula[] }
  }
  return [...brincadeiras.itens, ...microaulas.itens].map((item) => ({ idioma, item }))
})

it('o dossiê guardado é o do catálogo de hoje. Se falhar, rode npm run conteudo:dossie', () => {
  expect(readFileSync(CAMINHO, 'utf8')).toBe(montarDossie())
})

it('traz todo texto que a família vê, nos dois idiomas, com as palavras do quadro', () => {
  const dossie = montarDossie()
  for (const { idioma, item } of itens) {
    const { id: _id, versao: _versao, arte: _arte, faixas: _faixas, revisoes, ...textos } = item
    void revisoes
    for (const texto of Object.values(textos).flat()) {
      expect(dossie, `${item.id}, ${idioma}`).toContain(`| ${texto} |`)
    }
  }
})

it('não há nota de um item que saiu, e toda brincadeira diz o que acontece na tela', () => {
  const ids = new Set(itens.map(({ item }) => item.id))
  expect(Object.keys(NOTAS).sort()).toEqual([...ids].sort())
  for (const { item } of itens) {
    expect(NOTAS[item.id]!.naTela !== undefined, item.id).toBe('palavrasDoQuadro' in item)
  }
})

it('só mostra uma aprovação que está no arquivo', () => {
  const catalogo = lerCatalogo()
  const antes = montarDossie(catalogo)
  const { itens: brincadeiras } = catalogo['pt-BR'].brincadeiras as { itens: Brincadeira[] }
  brincadeiras[0]!.revisoes.profissional = {
    por: 'FICTICIO',
    data: '2000-01-01',
    impressao: '0'.repeat(64),
  }
  expect(antes).not.toContain('FICTICIO')
  expect(montarDossie(catalogo)).toContain('| FICTICIO | 2000-01-01 |')
})
