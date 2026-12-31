import { conferirData, conferirHora, type Data, type Hora } from './data'
import { DadosInvalidos } from './dados-invalidos'
import { textoOuNulo } from './texto'

// Os códigos abaixo ficam no banco, na cópia e na exportação. Não mudam depois de publicados. O nome
// que aparece na tela vem de src/locales/.

export const TEMAS_DO_DIARIO = [
  'sono',
  'alimentacao',
  'banheiro',
  'momento_dificil',
  'momento_bom',
] as const
export type TemaDoDiario = (typeof TEMAS_DO_DIARIO)[number]

/** O que cada tema oferece para tocar: uma escolha por grupo, e todas opcionais. */
export const DETALHES: Record<TemaDoDiario, Readonly<Record<string, readonly string[]>>> = {
  sono: { como: ['pegou_no_sono', 'dormiu_a_noite_toda', 'acordou'] },
  alimentacao: {
    refeicao: ['cafe_da_manha', 'almoco', 'lanche', 'jantar'],
    como: ['olhou', 'tocou', 'provou', 'recusou'],
  },
  banheiro: { oQue: ['xixi', 'coco'], onde: ['fralda', 'penico', 'vaso', 'escape'] },
  momento_dificil: {
    duracao: ['menos_de_5_min', 'de_5_a_15_min', 'mais_de_15_min'],
    contexto: ['mudanca_de_plano', 'barulho', 'espera', 'outro'],
  },
  momento_bom: { contexto: ['brincadeira', 'comunicacao', 'rotina', 'outro'] },
}

/** Grupo e opção, como `{ refeicao: 'almoco' }`. O grupo sem escolha não aparece. */
export type Detalhes = Record<string, string>

export const TAMANHO_DA_OBSERVACAO = 480

/** O tema vem do botão tocado. O dia e a hora já vêm preenchidos, e o resto é opcional. */
export type DadosDoRegistro = {
  tema: TemaDoDiario
  dia: Data
  hora: Hora
  detalhes: Detalhes
  observacao: string | null
}

export type Registro = DadosDoRegistro & { id: string }

/** Os nomes de `DETALHES` em um idioma, como em `registro.detalhes`, de src/locales/. */
export type NomesDosDetalhes = Record<
  TemaDoDiario,
  Readonly<Record<string, Readonly<Record<string, string>>>>
>

/** O que foi escolhido, por extenso e sempre na mesma ordem, qualquer que tenha sido a dos toques. */
export const detalhesPorExtenso = (
  { tema, detalhes }: Pick<DadosDoRegistro, 'tema' | 'detalhes'>,
  nomes: NomesDosDetalhes,
): string[] =>
  Object.keys(DETALHES[tema]).flatMap((grupo) => {
    const opcao = detalhes[grupo]
    return opcao === undefined ? [] : [nomes[tema][grupo]![opcao]!]
  })

function prepararDetalhes(tema: TemaDoDiario, detalhes: Detalhes): Detalhes {
  for (const [grupo, opcao] of Object.entries(detalhes)) {
    const opcoes = Object.hasOwn(DETALHES[tema], grupo) ? DETALHES[tema][grupo] : undefined
    if (!opcoes?.includes(opcao)) throw new DadosInvalidos('detalhes')
  }
  return { ...detalhes }
}

export function prepararRegistro(dados: DadosDoRegistro): DadosDoRegistro {
  const { tema } = dados
  if (!TEMAS_DO_DIARIO.includes(tema)) throw new DadosInvalidos('tema')
  return {
    tema,
    dia: conferirData(dados.dia),
    hora: conferirHora(dados.hora),
    detalhes: prepararDetalhes(tema, dados.detalhes),
    observacao: textoOuNulo(dados.observacao, 'observacao', TAMANHO_DA_OBSERVACAO),
  }
}
