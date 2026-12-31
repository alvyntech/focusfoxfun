import { prepararPerfil, temJuntos, type Perfil } from '@/domain/perfil'
import { emTransacao, type Conexao } from '../banco/conexao'
import type { Origem } from './origem'
import { encerrarDentroDaTransacao } from './sessoes'

export function repositorioDoPerfil(conexao: Conexao, origem: Origem) {
  return {
    /** Nulo antes das boas-vindas. */
    ler: () => conexao.getFirstAsync<Perfil>('SELECT apelido, faixa FROM perfil', []),

    /**
     * Cria ou muda. Trocar a faixa não apaga nada. Se ela passar a ser abaixo de 2, a sessão aberta é
     * encerrada junto, como se o adulto tocasse em encerrar.
     */
    async guardar(dados: Perfil): Promise<Perfil> {
      const perfil = prepararPerfil(dados)
      await emTransacao(conexao, async () => {
        await conexao.runAsync(
          `INSERT INTO perfil (unica, apelido, faixa) VALUES (1, ?, ?)
           ON CONFLICT (unica) DO UPDATE SET apelido = excluded.apelido, faixa = excluded.faixa`,
          [perfil.apelido, perfil.faixa],
        )
        if (!temJuntos(perfil.faixa)) await encerrarDentroDaTransacao(conexao, origem)
      })
      return perfil
    },
  }
}
