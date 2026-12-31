import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { conexaoDeTeste } from '@/data/banco/conexao-de-teste'
import { migrar } from '@/data/banco/migrar'
import { PREFERENCIAS_PADRAO } from '@/domain/preferencias'

// A política diz o que o app guarda e por onde algo sai dele. Estes testes acusam a mudança que tornaria
// isso falso sem ninguém reler os textos de docs/privacidade/.
const raiz = fileURLToPath(new URL('..', import.meta.url))
const ler = (caminho: string) => readFileSync(join(raiz, caminho), 'utf8')

type Trechos = readonly [pt: string, en: string, fr: string]

/** A lista de “O que o app guarda”, em cada idioma. */
const POLITICAS = [
  ['politica-de-privacidade.md', '## O que o app guarda'],
  ['privacy-policy.en-CA.md', '## What the app keeps'],
  ['politique-de-confidentialite.fr-CA.md', '## Ce que l’appli conserve'],
].map(([arquivo, titulo]) => {
  const [, secao] = ler(`docs/privacidade/${arquivo}`).split(`${titulo}\n`)
  return secao!
    .split('\n## ')[0]!
    .split('\n')
    .filter((linha) => linha.startsWith('- '))
    .join('\n')
})

const CODIGO: Trechos = ['códigos sorteados', 'random codes', 'codes aléatoires']
const ORDEM: Trechos = ['números de ordem', 'order numbers', 'numéros d’ordre']
const DIA_DA_SESSAO: Trechos = [
  'o dia de cada sessão',
  'the date of each session',
  'la date de chaque séance',
]
const HORA_DA_SESSAO: Trechos = [
  'a hora em que ela começou',
  'the time it started',
  'l’heure à laquelle elle a commencé',
]

// Como a política chama cada coluna. Uma coluna nova só passa depois de entrar aqui e nos três textos.
const COLUNAS: Record<string, Trechos> = {
  'perfil.unica': ORDEM,
  'perfil.apelido': ['o apelido', 'the nickname', 'le surnom'],
  'perfil.faixa': ['a faixa etária', 'the age group', 'le groupe d’âge'],
  'ajustes.unica': ORDEM,
  'ajustes.regiao': [
    'a região dos contatos de ajuda',
    'the region for help contacts',
    'la région des contacts d’aide',
  ],
  'ajustes.idioma_do_documento': [
    'o idioma do resumo',
    'the summary language',
    'la langue du résumé',
  ],
  'ajustes.som': ['a escolha de som', 'the sound choice', 'le choix du son'],
  'registro.id': CODIGO,
  'registro.tema': [
    'o tema de cada registro',
    'the topic of each entry',
    'le thème de chaque note',
  ],
  'registro.dia': [
    'com o dia e a hora do que aconteceu',
    'with the date and time of what happened',
    'avec la date et l’heure de ce qui s’est passé',
  ],
  'registro.hora': [
    'e a hora do que aconteceu',
    'and time of what happened',
    'et l’heure de ce qui',
  ],
  'registro.detalhes': [
    'os detalhes que você tocou',
    'the details you tapped',
    'les détails que vous avez touchés',
  ],
  'registro.observacao': ['a sua observação', 'your note', 'votre observation'],
  'registro.escrito_no_dia': [
    'o dia em que cada registro foi escrito',
    'the day each entry was written',
    'le jour où chaque note a été écrite',
  ],
  'registro.criado_em': [
    'o instante em que ele foi criado',
    'the moment it was created',
    'l’instant de sa création',
  ],
  'pergunta.id': CODIGO,
  'pergunta.texto': [
    'o texto de cada pergunta',
    'the text of each family question',
    'le texte de chaque question',
  ],
  'pergunta.ordem': ORDEM,
  'sessao.id': CODIGO,
  'sessao.dia': DIA_DA_SESSAO,
  'sessao.comecou_em': HORA_DA_SESSAO,
  'brincadeira_feita.sessao_id': CODIGO,
  'brincadeira_feita.posicao': ORDEM,
  'brincadeira_feita.brincadeira': [
    'quais brincadeiras foram feitas',
    'which activities were done',
    'les activités faites',
  ],
  'sessao_em_andamento.unica': ORDEM,
  'sessao_em_andamento.dia': DIA_DA_SESSAO,
  'sessao_em_andamento.comecou_em': HORA_DA_SESSAO,
  'etapa_em_andamento.sessao': ORDEM,
  'etapa_em_andamento.posicao': ORDEM,
  'etapa_em_andamento.brincadeira': [
    'as três brincadeiras',
    'its three activities',
    'ses trois activités',
  ],
  'etapa_em_andamento.situacao': [
    'se cada uma foi feita ou pulada',
    'whether each one was done or skipped',
    'si chacune a été faite ou sautée',
  ],
  'microaula_lida.microaula': [
    'quais você leu',
    'which ones you read',
    'celles que vous avez lues',
  ],
  'microaula_lida.dia': ['em que dia', 'on which day', 'quel jour'],
  'ideia_de_hoje.unica': ORDEM,
  'ideia_de_hoje.microaula': ['a ideia de hoje', 'today’s idea', 'l’idée du jour'],
  'ideia_de_hoje.dia': ['o dia dela', 'its date', 'sa date'],
}

const PREFERENCIAS: Record<keyof typeof PREFERENCIAS_PADRAO, Trechos> = {
  idioma: ['o idioma do app', 'the app language', 'la langue de l’appli'],
  tema: ['a aparência clara ou escura', 'light or dark theme', 'l’apparence claire ou sombre'],
  movimento: ['as animações', 'animations', 'les animations'],
  textoMaior: ['o texto maior', 'larger text', 'le texte agrandi'],
}

describe('o que a política diz que o app guarda', () => {
  it('o mapa tem todas as colunas e preferências, e nenhuma que saiu', async () => {
    const conexao = conexaoDeTeste()
    await migrar(conexao)
    const linhas = await conexao.getAllAsync<{ coluna: string }>(
      `SELECT t.name || '.' || c.name AS coluna
       FROM pragma_table_list t JOIN pragma_table_info(t.name) c
       WHERE t.schema = 'main' AND t.type = 'table' AND t.name NOT LIKE 'sqlite_%'`,
      [],
    )
    expect(Object.keys(COLUNAS).sort()).toEqual(linhas.map(({ coluna }) => coluna).sort())
    expect(Object.keys(PREFERENCIAS).sort()).toEqual(Object.keys(PREFERENCIAS_PADRAO).sort())
  })

  it.each(Object.entries({ ...COLUNAS, ...PREFERENCIAS }))(
    '%s está nos três idiomas',
    (_campo, trechos) => {
      trechos.forEach((trecho, i) => expect(POLITICAS[i]).toContain(trecho))
    },
  )
})

describe('por onde algo sai do app', () => {
  const codigo = ['src', 'app'].flatMap((pasta) =>
    readdirSync(join(raiz, pasta), { recursive: true, encoding: 'utf8' })
      .filter((arquivo) => /\.tsx?$/.test(arquivo) && !arquivo.includes('.test.'))
      .map((arquivo) => `${pasta}/${arquivo}`),
  )
  const comTrecho = (trecho: RegExp) => codigo.filter((arquivo) => trecho.test(ler(arquivo))).sort()

  it('o app não usa a rede', () => {
    expect(
      comTrecho(
        /\bfetch\s*\(|expo\/fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|\b(download|upload)\w*(Async|Task)\b|downloadFile/,
      ),
    ).toEqual([])
  })

  // Uma saída nova pede uma linha em “Quando algo sai do app”, nos três idiomas, e depois entra aqui.
  it('só pelos caminhos que a política conta', () => {
    expect(comTrecho(/\bopenURL\b|openBrowser|composeAsync/)).toEqual([
      'src/features/seguranca/AcaoExterna.tsx',
    ])
    expect(
      comTrecho(/\bshareAsync\b|\bShare\.share\b|\bset(String|Image)Async\b|pickDirectoryAsync/),
    ).toEqual([
      'src/features/copia/arquivos.ts',
      'src/features/exportar/arquivo.ts',
      'src/features/resumo/TextoCompleto.tsx',
      'src/features/resumo/pdf.ts',
    ])
  })
})
