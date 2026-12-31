// A folha com os textos de verdade e a largura real da Inter. Se o PDF tem uma página no aparelho, quem diz é
// o aparelho: aqui se confere que nada passa da folha, na conta e no desenho.
import { describe, expect, it } from 'vitest'

import { somarDias } from '@/domain/data'
import { finsDasSecoes, FOLHA, paginarResumo, type PaginaDoResumo } from '@/domain/pagina-do-resumo'
import { DETALHES, TEMAS_DO_DIARIO, type Registro } from '@/domain/registro'
import { montarResumo, textoDoResumo } from '@/domain/resumo'
import { htmlDaFolha } from '@/features/resumo/htmlDaFolha'
import { IDIOMAS } from '@/locales'
import { frCA } from '@/locales/fr-CA'
import { larguraNaFonte } from './apoio/medir'

const HOJE = '2027-01-05'
const TEXTOS = { ...IDIOMAS, 'fr-CA': frCA }
type Idioma = keyof typeof TEXTOS

const registros = (quantos: number, observacao: string): Registro[] =>
  Array.from({ length: quantos }, (_, i) => {
    const tema = TEMAS_DO_DIARIO[i % 5]!
    return {
      id: `r${i}`,
      tema,
      dia: somarDias(HOJE, -Math.floor((i * 14) / quantos)),
      hora: '12:30',
      detalhes: Object.fromEntries(
        Object.entries(DETALHES[tema]).map(([grupo, opcoes]) => [grupo, opcoes.at(-1)!]),
      ),
      observacao: observacao && `${i} ${observacao}`.slice(0, 480),
    }
  })
const perguntas = (quantas: number, texto: string) =>
  Array.from({ length: quantas }, (_, i) => ({ id: `p${i}`, texto: `${i} ${texto}`.slice(0, 300) }))

function montar(
  dados: { registros?: Registro[]; perguntas?: ReturnType<typeof perguntas>; apelido?: string },
  idioma: Idioma = 'pt-BR',
) {
  const resumo = montarResumo(
    {
      perfil: { apelido: dados.apelido ?? 'Lia', faixa: 'abaixo_de_2' },
      registros: dados.registros ?? [],
      perguntas: dados.perguntas ?? [],
    },
    HOJE,
    idioma,
    TEXTOS[idioma],
  )
  return { resumo, pagina: paginarResumo(resumo, TEXTOS[idioma].documento) }
}
const secao = (pagina: PaginaDoResumo, id: 'perguntas' | 'contagens' | 'registros') =>
  pagina.secoes.find((achada) => achada.id === id)!

const EXTREMOS = [
  ['comum', 'Dormiu bem e brincou com os blocos no chão da sala. '],
  ['com letras largas', 'MWM@ WM% — '],
  ['com letras estreitas', 'il. í; '],
  ['com acentos', 'ação útil não é só ÀÉÎÕÜ '],
  ['sem espaços', 'a'],
  ['em árabe', 'نام جيدا ولعب بالمكعبات على الأرض. '],
  ['em chinês', '他睡得很好，在地板上玩积木。'],
  ['com emoji', '👨‍👩‍👧 🌱 👋🏽 🇨🇦 '],
  ['em hindi', 'वह अच्छी तरह सोया और फर्श पर खेला। '],
  ['com sinais de uma frase inteira', 'ﷺ ﷽ '],
  ['com quebras de linha', 'uma\n\nduas\r\n\ttrês\u2028quatro '],
].map(([nome, texto]) => [nome!, texto!.repeat(480)] as const)

const desenhadas = (html: string) =>
  [
    ...html.matchAll(
      /<text x="([\d.]+)" y="([\d.]+)" font-size="([\d.]+)" font-weight="(\d+)">([^<]*)<\/text>/g,
    ),
  ].map(([, x, y, tamanho, peso, texto]) => ({
    x: Number(x),
    y: Number(y),
    tamanho: Number(tamanho),
    peso: peso!,
    texto: texto!
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&quot;', '"')
      .replaceAll('&#39;', "'")
      .replaceAll('&amp;', '&'),
  }))
const linhasDa = (pagina: PaginaDoResumo) => [
  pagina.titulo,
  ...pagina.subtitulo,
  ...pagina.secoes.flatMap(({ titulo, vazio, itens, mais }) => [
    titulo,
    ...vazio,
    ...itens.flatMap(({ linhas }) => ['•', ...linhas]),
    ...(mais ? [mais] : []),
  ]),
  ...(pagina.aviso ? [pagina.aviso] : []),
  pagina.origem,
]
const INTER = {
  400: (texto: string) => larguraNaFonte('Inter 400', texto),
  700: (texto: string) => larguraNaFonte('Inter 700', texto),
}
/** Só o que a fonte embutida tem. Para o resto, a conta reserva espaço, e quem desenha é o aparelho. */
const SO_LATINO = /^[\u0020-\u024f\u2010-\u203a]*$/

function conferirFolha(pagina: PaginaDoResumo) {
  const html = htmlDaFolha(pagina)
  const linhas = desenhadas(html)
  expect(linhas.map(({ texto }) => texto)).toEqual(linhasDa(pagina))

  const [, largura, altura] = /viewBox="0 0 (\d+) (\d+)"/.exec(html)!.map(Number)
  expect(largura).toBe(FOLHA.largura)
  // Mais baixo que o papel: um arredondamento do sistema não cria outra página.
  expect(altura).toBeLessThan(FOLHA.altura)
  for (const { x, y, tamanho, peso, texto } of linhas) {
    expect(y).toBeLessThanOrEqual(FOLHA.altura - FOLHA.margem)
    if (SO_LATINO.test(texto))
      expect(x + INTER[peso as '400' | '700'](texto) * tamanho, texto).toBeLessThanOrEqual(
        FOLHA.largura - FOLHA.margem,
      )
  }
  const semMarcador = linhas.filter(({ texto }) => texto !== '•')
  for (const [i, { y, tamanho }] of semMarcador.entries())
    if (i > 0) expect(y - semMarcador[i - 1]!.y).toBeGreaterThanOrEqual(tamanho)

  expect(finsDasSecoes(pagina).at(-1)).toBeLessThanOrEqual(
    FOLHA.altura - FOLHA.margem - FOLHA.rodape,
  )
}

describe.each(Object.keys(TEXTOS) as Idioma[])('em %s', (idioma) => {
  it.each(EXTREMOS)('com 300 registros e 40 perguntas de texto %s, uma folha', (_nome, texto) => {
    const { pagina, resumo } = montar(
      {
        apelido: texto.trim().slice(0, 18),
        registros: registros(300, texto),
        perguntas: perguntas(40, texto),
      },
      idioma,
    )
    conferirFolha(pagina)
    // As perguntas ficam na metade de cima, e a página é bem usada.
    expect(finsDasSecoes(pagina)[0]).toBeLessThanOrEqual(FOLHA.altura / 2)
    expect(secao(pagina, 'perguntas').itens.length).toBeGreaterThan(3)
    expect(secao(pagina, 'registros').itens.length).toBeGreaterThan(2)
    expect(finsDasSecoes(pagina).at(-1)).toBeGreaterThan(
      FOLHA.altura - FOLHA.margem - FOLHA.rodape - 3 * FOLHA.linha - FOLHA.entreSecoes,
    )

    expect(pagina.aviso).toBe(TEXTOS[idioma].documento.selecao)
    for (const id of ['perguntas', 'registros'] as const) {
      const { itens, fora, mais } = secao(pagina, id)
      expect(itens.length + fora).toBe(id === 'perguntas' ? 40 : 300)
      expect(mais).toBe(TEXTOS[idioma].documento.outrosItens(fora))
    }
    // O texto completo traz tudo, como foi escrito.
    const completo = textoDoResumo(resumo)
    for (const item of resumo.secoes.flatMap(({ itens }) => itens))
      expect(completo).toContain(`• ${item.texto}`)
  })

  it('um resumo comum cabe inteiro, sem aviso', () => {
    const { pagina } = montar(
      { registros: registros(12, 'Foi tudo bem.'), perguntas: perguntas(3, 'E agora?') },
      idioma,
    )
    conferirFolha(pagina)
    expect(pagina).toMatchObject({ aviso: null, fora: 0, emParte: 0 })
    expect(secao(pagina, 'registros').itens).toHaveLength(12)
  })

  it('vazio, diz o que falta', () => {
    const { pagina } = montar({}, idioma)
    conferirFolha(pagina)
    const { semPerguntas, semRegistros } = TEXTOS[idioma].documento
    expect(secao(pagina, 'perguntas').vazio).toEqual([semPerguntas])
    expect(secao(pagina, 'registros').vazio).toEqual([semRegistros])
  })
})

it('um apelido em árabe não inverte a ordem do cabeçalho', () => {
  expect(montar({ apelido: 'ليلى' }).pagina.subtitulo[0]).toMatch(/^\u200eليلى · Menos de 2 anos/)
  expect(montar({}).pagina.subtitulo[0]).toMatch(/^Lia · /)
})

describe('a prioridade', () => {
  it('é das perguntas, depois das contagens e depois dos registros mais recentes', () => {
    const { pagina } = montar({ registros: registros(200, 'Nota.'), perguntas: perguntas(2, 'E?') })
    expect(pagina.secoes.map(({ id }) => id)).toEqual(['perguntas', 'contagens', 'registros'])
    expect(secao(pagina, 'perguntas')).toMatchObject({ fora: 0 })
    expect(secao(pagina, 'contagens').itens[0]!.linhas.join(' ')).toBe(
      'Sono: 40 · Alimentação: 40 · Banheiro: 40 · Momento difícil: 40 · Momento bom: 40',
    )
    const ids = secao(pagina, 'registros').itens.map(({ id }) => id)
    expect(ids).toEqual(
      registros(200, '')
        .slice(0, ids.length)
        .map(({ id }) => id),
    )
    expect(ids.length).toBeGreaterThan(20)
  })

  it('as perguntas não passam da metade nem quando não há registros', () => {
    const { pagina } = montar({ perguntas: perguntas(60, 'Curta?') })
    expect(finsDasSecoes(pagina)[0]).toBeLessThanOrEqual(FOLHA.altura / 2)
    expect(secao(pagina, 'perguntas').fora).toBeGreaterThan(0)
  })

  it('um texto longo aparece inteiro se há espaço, e em parte, com aviso, se não há', () => {
    const nota = 'Texto de exemplo com muitas palavras. '.repeat(12).trim()
    const uma = montar({ registros: registros(1, nota) }).pagina
    expect(secao(uma, 'registros').itens[0]!.linhas.length).toBeGreaterThan(3)
    expect(uma.aviso).toBeNull()

    const varias = montar({ registros: registros(6, nota) }).pagina
    expect(varias).toMatchObject({ fora: 0 })
    expect(varias.emParte).toBeGreaterThan(0)
    expect(varias.aviso).not.toBeNull()
  })
})

describe('o arquivo', () => {
  it('o texto da família nunca vira código', () => {
    const ataque = `</text></svg><script>fetch("//x.y")</script><img src=x onerror='a()'>&lt;b&gt;`
    const { pagina } = montar({
      apelido: '<b>&"\'',
      registros: registros(3, ataque),
      perguntas: perguntas(2, ataque),
    })
    conferirFolha(pagina)
    const html = htmlDaFolha(pagina)
    expect(html).not.toMatch(/<(script|img|b)\b/i)
    const marcas = (texto: string) =>
      new Set([...texto.matchAll(/<\/?([a-z]+)/gi)].map(([, nome]) => nome))
    expect(marcas(html)).toEqual(marcas(htmlDaFolha(montar({}).pagina)))
    expect(html.match(/<\/svg>/g)).toHaveLength(1)
  })

  it('não busca nada fora dele, barra scripts e diz o idioma', () => {
    const html = htmlDaFolha(montar({}, 'en-CA').pagina)
    expect(html).toContain('<html lang="en-CA">')
    expect(html).not.toMatch(/https?:|<(script|link|img|iframe)\b|@import/i)
    const enderecos = [...html.matchAll(/url\((.{0,28})/g)].map(([, inicio]) => inicio)
    expect(enderecos).toEqual(Array(2).fill('data:font/woff2;base64,d09GM'))
    expect(html).toContain("default-src 'none'")
  })
})
