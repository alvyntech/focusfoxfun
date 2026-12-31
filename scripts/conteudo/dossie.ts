// Refaz docs/conteudo/dossie.md a partir do catálogo.
// Uso: npm run conteudo:dossie
import { realpathSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import {
  IDIOMAS_LIBERADOS,
  problemasDoPacote,
  textoParaRevisao,
  type Brincadeira,
  type Catalogo,
  type IdiomaLiberado,
  type Microaula,
  type TipoDeConteudo,
} from '../../src/domain/conteudo.ts'
import type { FaixaEtaria } from '../../src/domain/faixa-etaria.ts'
import { NOTAS, PERGUNTAS, PONTOS_GERAIS, type Nota } from './notas-da-revisao.ts'
import { calcularImpressao, lerCatalogo } from './trava.ts'

type Item = Brincadeira | Microaula
type Linha = readonly [parte: string, pt: string, en: string]

export const CAMINHO = fileURLToPath(new URL('../../docs/conteudo/dossie.md', import.meta.url))

const FAIXAS: Record<FaixaEtaria, string> = {
  abaixo_de_2: 'abaixo de 2',
  '2_a_3': '2 a 3',
  '4_a_5': '4 a 5',
}
const TIPOS = [
  ['brincadeiras', 'Brincadeiras · Activities'],
  ['microaulas', 'Microaulas · Mini lessons'],
] as const satisfies (readonly [TipoDeConteudo, string])[]
const PAPEIS = [
  ['profissional', 'Profissional · Professional'],
  ['pessoaAutista', 'Pessoa autista · Autistic reviewer'],
] as const

const celula = (texto: string) => texto.replaceAll('|', '\\|').replaceAll('\n', ' ')
const tabela = (cabecalho: readonly string[], linhas: readonly (readonly string[])[]) =>
  [cabecalho, cabecalho.map(() => '---'), ...linhas]
    .map((linha) => `| ${linha.map(celula).join(' | ')} |`)
    .join('\n')

const itensDe = (catalogo: Catalogo, idioma: IdiomaLiberado, tipo: TipoDeConteudo) =>
  (catalogo[idioma][tipo] as { itens: Item[] }).itens

function textos(pt: Item, en: Item): Linha[] {
  const titulo: Linha = ['Título · Title', pt.titulo, en.titulo]
  if ('passos' in pt && 'passos' in en) {
    return [
      titulo,
      ...pt.passos.map((passo, i): Linha => [`Passo · Step ${i + 1}`, passo, en.passos[i]!]),
      ['Ideia · Idea', pt.ideia, en.ideia],
    ]
  }
  const [a, b] = [pt as Brincadeira, en as Brincadeira]
  return [
    titulo,
    ['Para o adulto · For the grown-up', a.paraOAdulto, b.paraOAdulto],
    ['Convite · Invitation', a.convite, b.convite],
    ...a.palavrasDoQuadro.map((palavra, i): Linha => [
      `Palavra do quadro · Picture word ${i + 1}`,
      palavra,
      b.palavrasDoQuadro[i]!,
    ]),
    ['Ideia para depois · Idea for later', a.ideiaParaDepois, b.ideiaParaDepois],
  ]
}

function secaoDoItem(tipo: TipoDeConteudo, numero: number, pt: Item, en: Item): string {
  const notas = NOTAS[pt.id]
  if (!notas) throw new Error(`Falta “${pt.id}” em scripts/conteudo/notas-da-revisao.ts`)
  const porIdioma = [
    ['pt-BR', pt],
    ['en-CA', en],
  ] as const

  return [
    `### ${numero}. ${pt.titulo} · ${en.titulo}`,
    `\`${pt.id}\` · Desenho · Picture: \`${pt.arte}\` · Faixas · Ages: ${pt.faixas.map((faixa) => FAIXAS[faixa]).join(', ')}`,
    tabela(['Parte · Part', 'pt-BR', 'en-CA'], textos(pt, en)),
    ...(notas.naTela
      ? [`**Na tela.** ${notas.naTela[0]}`, `**On the screen.** ${notas.naTela[1]}`]
      : []),
    '**Pontos a discutir, não aplicados · Points to discuss, not applied**',
    tabela(['', 'pt-BR', 'en-CA'], notas.pontos.map(numerar)),
    '**Revisão · Review**',
    tabela(
      [
        'Idioma · Language',
        'Papel · Role',
        'Versão · Version',
        'Impede a aprovação · Blocks approval',
        'Sugestões · Suggestions',
        'Decisão · Decision',
        'Código · Code',
        'Data · Date',
      ],
      porIdioma.flatMap(([idioma, item]) =>
        PAPEIS.map(([papel, nome]) => [
          idioma,
          nome,
          String(item.versao),
          ...['', '', ''],
          item.revisoes[papel]?.por ?? '',
          item.revisoes[papel]?.data ?? '',
        ]),
      ),
    ),
    ...porIdioma.map(
      ([idioma, item]) =>
        `Impressão digital · Fingerprint ${idioma}: \`${calcularImpressao(textoParaRevisao(tipo, idioma, item))}\``,
    ),
  ].join('\n\n')
}

const numerar = ([pt, en]: Nota, i: number) => [String(i + 1), pt, en]

export function montarDossie(catalogo: Catalogo = lerCatalogo()): string {
  const problemas = problemasDoPacote(catalogo, 'desenvolvimento', calcularImpressao)
  if (problemas.length > 0) throw new Error(problemas.join('\n'))

  const secoes = TIPOS.map(([tipo, titulo]) => {
    const itens = itensDe(catalogo, 'pt-BR', tipo)
    // A trava já garantiu a mesma ordem nos dois idiomas.
    const emIngles = itensDe(catalogo, 'en-CA', tipo)
    return { tipo, titulo, itens: itens.map((pt, i) => [pt, emIngles[i]!] as const) }
  })
  const todos = secoes.flatMap(({ itens }) => itens.flat())
  const aprovacoes = todos.flatMap(({ revisoes }) =>
    PAPEIS.filter(([papel]) => revisoes[papel] !== null),
  ).length

  return `${[
    '# Dossiê de revisão · Review dossier',
    '<!-- Gerado por npm run conteudo:dossie. Não edite à mão: mude o catálogo ou scripts/conteudo/notas-da-revisao.ts. -->',
    `**Aprovações registradas · Approvals on record: ${aprovacoes} de · of ${todos.length * PAPEIS.length}.** ${
      aprovacoes === 0
        ? 'Tudo é rascunho, e ninguém revisou nada ainda. · Everything is a draft, and no one has reviewed anything yet.'
        : ''
    }`.trim(),
    `Os ${secoes.map(({ itens }) => itens.length).join(' + ')} itens do app, com o texto exato em ${IDIOMAS_LIBERADOS.join(' e ')}. O processo está no [guia de revisão](guia-de-revisao.md). Os pontos a discutir são notas internas de edição, e não de quem revisa. **Nenhum foi aplicado.** Discorde à vontade.`,
    `*Every item in the app, with its exact text in both languages. Points to discuss are our own editing notes, not a reviewer’s. None has been applied. Feel free to disagree. Please review only the language you were asked to.*`,
    '**Como responder.** Copie este arquivo para fora do repositório, que é público, e preencha as tabelas de revisão na cópia. A aprovação cita o item, o idioma e a versão. A impressão digital muda com qualquer letra, inclusive a de uma palavra do quadro: ela prova qual texto você leu.',
    '***How to answer.** Copy this file outside this public repository and fill in the review tables there. An approval names the item, the language and the version. The fingerprint changes with any letter, including one in a picture word: it proves which text you read.*',
    '## Perguntas para todos os itens · Questions for every item',
    tabela(['', 'pt-BR', 'en-CA'], PERGUNTAS.map(numerar)),
    '## Pontos gerais · General points',
    tabela(['', 'pt-BR', 'en-CA'], PONTOS_GERAIS.map(numerar)),
    ...secoes.flatMap(({ tipo, titulo, itens }) => [
      `## ${titulo}`,
      ...itens.map(([pt, en], i) => secaoDoItem(tipo, i + 1, pt, en)),
    ]),
  ].join('\n\n')}\n`
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(CAMINHO, montarDossie())
  console.log('docs/conteudo/dossie.md')
}
