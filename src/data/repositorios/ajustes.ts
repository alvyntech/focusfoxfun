import { AJUSTES_PADRAO, prepararAjustes, type Ajustes } from '@/domain/ajustes'
import { emTransacao, type Conexao } from '../banco/conexao'

export function repositorioDeAjustes(conexao: Conexao) {
  async function ler(): Promise<Ajustes> {
    const linha = await conexao.getFirstAsync<Omit<Ajustes, 'som'> & { som: number }>(
      'SELECT regiao, idioma_do_documento AS idiomaDoDocumento, som FROM ajustes',
      [],
    )
    return linha ? { ...linha, som: linha.som === 1 } : AJUSTES_PADRAO
  }

  return {
    /** O padrão, enquanto o adulto não mudar nada. */
    ler,

    /** Muda só o que recebe. */
    mudar: (mudanca: Partial<Ajustes>): Promise<Ajustes> =>
      emTransacao(conexao, async () => {
        const ajustes = prepararAjustes({ ...(await ler()), ...mudanca })
        await conexao.runAsync(
          `INSERT INTO ajustes (unica, regiao, idioma_do_documento, som) VALUES (1, ?, ?, ?)
           ON CONFLICT (unica) DO UPDATE SET regiao = excluded.regiao,
             idioma_do_documento = excluded.idioma_do_documento, som = excluded.som`,
          [ajustes.regiao, ajustes.idiomaDoDocumento, ajustes.som ? 1 : 0],
        )
        return ajustes
      }),
  }
}
