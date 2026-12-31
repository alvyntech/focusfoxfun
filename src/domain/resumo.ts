import { conferirData, somarDias, type Data } from './data'
import { formatarData, formatarHora } from './formatar-data'
import type { FaixaEtaria } from './faixa-etaria'
import type { Perfil } from './perfil'
import type { Pergunta } from './pergunta'
import type { Idioma } from './preferencias'
import {
  detalhesPorExtenso,
  TEMAS_DO_DIARIO,
  type NomesDosDetalhes,
  type Registro,
  type TemaDoDiario,
} from './registro'

// O resumo é montado uma vez, em `montarResumo`, e tudo o que a consulta recebe sai dele. Aqui só se
// organiza e se conta o que a família escreveu, sem comparar, classificar nem concluir (ADR 0003). Sessões
// e brincadeiras não entram: poderiam ser lidas como desempenho da criança.

/** Hoje e os 13 dias anteriores. */
export const DIAS_DO_RESUMO = 14

export type Periodo = { de: Data; ate: Data }

export const periodoDoResumo = (hoje: Data): Periodo => ({
  de: somarDias(hoje, 1 - DIAS_DO_RESUMO),
  ate: conferirData(hoje, 'hoje'),
})

/** A ordem do documento. */
export const SECOES_DO_RESUMO = ['perguntas', 'contagens', 'registros'] as const
export type SecaoDoResumoId = (typeof SECOES_DO_RESUMO)[number]

export type DadosDoResumo = {
  perfil: Perfil
  registros: readonly Registro[]
  perguntas: readonly Pergunta[]
}

export type ItemDoResumo = { id: string; texto: string }

export type SecaoDoResumo = {
  id: SecaoDoResumoId
  titulo: string
  itens: ItemDoResumo[]
  /** O que a seção diz quando não tem itens. */
  vazio: string
}

export type Resumo = {
  idioma: Idioma
  titulo: string
  subtitulo: string
  secoes: SecaoDoResumo[]
  origem: string
}

/** O que o resumo usa dos textos de src/locales/, no idioma do documento. */
export type TextosDoResumo = {
  documento: {
    titulo: string
    perguntas: string
    semPerguntas: string
    contagens: string
    contagem: (tema: string, quantos: number) => string
    registros: string
    semRegistros: string
    origem: string
    outrosItens: (quantos: number) => string
    selecao: string
  }
  registro: { temas: Record<TemaDoDiario, string>; detalhes: NomesDosDetalhes }
  perfil: { faixas: Record<FaixaEtaria, string> }
}

const juntar = (partes: readonly (string | null)[]) => partes.filter(Boolean).join(' · ')

/** Do mais novo para o mais antigo. No mesmo minuto, fica a ordem em que chegaram. */
const maisNovoPrimeiro = (a: Registro, b: Registro) => {
  const [deA, deB] = [`${a.dia}T${a.hora}`, `${b.dia}T${b.hora}`]
  return deA < deB ? 1 : deA > deB ? -1 : 0
}

/** `idioma` e `textos` são os do documento. O que a família escreveu entra como está, sem tradução. */
export function montarResumo(
  { perfil, registros, perguntas }: DadosDoResumo,
  hoje: Data,
  idioma: Idioma,
  { documento, registro: textos, perfil: { faixas } }: TextosDoResumo,
): Resumo {
  const { de, ate } = periodoDoResumo(hoje)
  const doPeriodo = registros.filter(({ dia }) => dia >= de && dia <= ate).sort(maisNovoPrimeiro)

  return {
    idioma,
    titulo: documento.titulo,
    subtitulo: juntar([
      perfil.apelido,
      faixas[perfil.faixa],
      `${formatarData(de, idioma)} – ${formatarData(ate, idioma)}`,
    ]),
    secoes: [
      {
        id: 'perguntas',
        titulo: documento.perguntas,
        itens: perguntas.map(({ id, texto }) => ({ id, texto })),
        vazio: documento.semPerguntas,
      },
      {
        id: 'contagens',
        titulo: documento.contagens,
        itens: TEMAS_DO_DIARIO.map((tema) => ({
          id: tema,
          texto: documento.contagem(
            textos.temas[tema],
            doPeriodo.filter((registro) => registro.tema === tema).length,
          ),
        })),
        vazio: documento.semRegistros,
      },
      {
        id: 'registros',
        titulo: documento.registros,
        itens: doPeriodo.map((registro) => ({
          id: registro.id,
          texto: juntar([
            formatarData(registro.dia, idioma, 'curta'),
            formatarHora(registro.hora, idioma),
            textos.temas[registro.tema],
            ...detalhesPorExtenso(registro, textos.detalhes),
            registro.observacao,
          ]),
        })),
        vazio: documento.semRegistros,
      },
    ],
    origem: documento.origem,
  }
}

/** Tudo o que o resumo tem, inclusive o que a página deixou de fora, com as notas como foram escritas. */
export const textoDoResumo = ({ titulo, subtitulo, secoes, origem }: Resumo): string =>
  [
    `${titulo}\n${subtitulo}`,
    ...secoes.map((secao) =>
      [
        secao.titulo,
        ...(secao.itens.length > 0 ? secao.itens.map(({ texto }) => `• ${texto}`) : [secao.vazio]),
      ].join('\n'),
    ),
    origem,
  ].join('\n\n')
