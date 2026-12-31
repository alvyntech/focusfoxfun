import type { Ajustes } from './ajustes'
import type { Data, Hora } from './data'
import type { Perfil } from './perfil'
import type { DadosDoRegistro } from './registro'
import type { Etapa } from './sessao'

/** Suba quando o arquivo exportado mudar de forma, inclusive ao ganhar um campo. */
export const VERSAO_DA_EXPORTACAO = 1

/**
 * Tudo o que o banco guarda da família, com os códigos. Os ids e as posições das linhas ficam de fora: são
 * do app, e a ordem das listas já diz o mesmo.
 */
export type DadosDaFamilia = {
  perfil: Perfil | null
  ajustes: Ajustes
  /** Do mais antigo para o mais novo, como as outras listas. */
  registros: (DadosDoRegistro & { escritoNoDia: Data; criadoEm: string })[]
  perguntas: string[]
  sessoes: { dia: Data; comecouEm: string; brincadeiras: string[] }[]
  sessaoEmAndamento: { dia: Data; comecouEm: string; etapas: Etapa[] } | null
  leituras: { microaula: string; dia: Data }[]
  /** Nula se for de outro dia: ela some à meia-noite e não tem histórico. */
  ideiaDeHoje: { microaula: string; dia: Data } | null
}

/** Sem o apelido: o nome de um arquivo aparece em notificações, conversas e pastas. */
export const nomeDaExportacao = (dia: Data, hora: Hora) =>
  `focusfoxfun-${dia}-${hora.replace(':', '')}.json`
