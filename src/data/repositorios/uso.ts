import type { Data } from '@/domain/data'
import type { Conexao } from '../banco/conexao'

export function repositorioDeUso(conexao: Conexao) {
  return {
    /**
     * Os dias de uso do período, com os dois extremos: escreveu um registro, fez uma sessão ou leu uma
     * microaula. Sai do que já está guardado. Vale o dia em que o registro foi escrito, e não o dia de
     * que ele fala.
     */
    async dias(de: Data, ate: Data): Promise<Data[]> {
      const linhas = await conexao.getAllAsync<{ dia: Data }>(
        `SELECT dia FROM (
           SELECT escrito_no_dia AS dia FROM registro
           UNION SELECT dia FROM sessao
           UNION SELECT dia FROM microaula_lida
         ) WHERE dia BETWEEN ? AND ? ORDER BY dia`,
        [de, ate],
      )
      return linhas.map(({ dia }) => dia)
    },
  }
}
