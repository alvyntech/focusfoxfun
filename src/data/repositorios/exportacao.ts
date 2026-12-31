import { dataDe, type Data } from '@/domain/data'
import type { DadosDaFamilia } from '@/domain/exportacao'
import type { Perfil } from '@/domain/perfil'
import type { DadosDoRegistro, Detalhes } from '@/domain/registro'
import type { Etapa } from '@/domain/sessao'
import { emTransacao, type Conexao } from '../banco/conexao'
import { repositorioDeAjustes } from './ajustes'
import type { Origem } from './origem'

type LinhaDoRegistro = Omit<DadosDoRegistro, 'detalhes'> & {
  detalhes: string
  escritoNoDia: Data
  criadoEm: string
}

export function repositorioDeExportacao(conexao: Conexao, { agora }: Origem) {
  const todas = <T>(sql: string) => conexao.getAllAsync<T>(sql, [])

  return {
    /** Só lê. Fica na fila das escritas para o arquivo ser de um momento só. */
    ler: (): Promise<DadosDaFamilia> =>
      emTransacao(conexao, async () => {
        const registros = await todas<LinhaDoRegistro>(
          `SELECT tema, dia, hora, detalhes, observacao, escrito_no_dia AS escritoNoDia,
             criado_em AS criadoEm
           FROM registro ORDER BY dia, hora, criado_em, rowid`,
        )
        const perguntas = await todas<{ texto: string }>(
          'SELECT texto FROM pergunta ORDER BY ordem',
        )
        const sessoes = await todas<{ id: string; dia: Data; comecouEm: string }>(
          'SELECT id, dia, comecou_em AS comecouEm FROM sessao ORDER BY dia, comecou_em, rowid',
        )
        const feitas = await todas<{ sessao: string; brincadeira: string }>(
          'SELECT sessao_id AS sessao, brincadeira FROM brincadeira_feita ORDER BY posicao',
        )
        const aberta = await conexao.getFirstAsync<{ dia: Data; comecouEm: string }>(
          'SELECT dia, comecou_em AS comecouEm FROM sessao_em_andamento',
          [],
        )
        const etapas = await todas<Etapa>(
          'SELECT brincadeira, situacao FROM etapa_em_andamento ORDER BY posicao',
        )

        return {
          perfil: await conexao.getFirstAsync<Perfil>('SELECT apelido, faixa FROM perfil', []),
          ajustes: await repositorioDeAjustes(conexao).ler(),
          registros: registros.map((linha) => ({
            ...linha,
            detalhes: JSON.parse(linha.detalhes) as Detalhes,
          })),
          perguntas: perguntas.map(({ texto }) => texto),
          sessoes: sessoes.map(({ id, ...sessao }) => ({
            ...sessao,
            brincadeiras: feitas
              .filter((feita) => feita.sessao === id)
              .map(({ brincadeira }) => brincadeira),
          })),
          sessaoEmAndamento: aberta && { ...aberta, etapas },
          leituras: await todas('SELECT microaula, dia FROM microaula_lida ORDER BY dia, rowid'),
          ideiaDeHoje: await conexao.getFirstAsync(
            'SELECT microaula, dia FROM ideia_de_hoje WHERE dia = ?',
            [dataDe(agora())],
          ),
        }
      }),
  }
}
