import { dataDe, type Data } from '@/domain/data'
import { emTransacao, type Conexao } from '../banco/conexao'
import type { Origem } from './origem'

export function repositorioDeMicroaulas(conexao: Conexao, { agora }: Origem) {
  const hoje = () => dataDe(agora())

  const anotarLeitura = (microaula: string) =>
    conexao.runAsync(
      'INSERT INTO microaula_lida (microaula, dia) VALUES (?, ?) ON CONFLICT DO NOTHING',
      [microaula, hoje()],
    )

  return {
    /** “Só li”. Não cria nem tira a ideia de hoje. Ler outra vez em outro dia conta naquele dia. */
    marcarLida: (microaula: string): Promise<void> =>
      emTransacao(conexao, async () => {
        await anotarLeitura(microaula)
      }),

    /** “Vou tentar hoje”. Fica no lugar da ideia anterior e conta como leitura. */
    tentarHoje: (microaula: string): Promise<void> =>
      emTransacao(conexao, async () => {
        await anotarLeitura(microaula)
        await conexao.runAsync(
          `INSERT INTO ideia_de_hoje (unica, microaula, dia) VALUES (1, ?, ?)
           ON CONFLICT (unica) DO UPDATE SET microaula = excluded.microaula, dia = excluded.dia`,
          [microaula, hoje()],
        )
      }),

    /** O id da microaula, ou nulo. A de ontem sai do banco aqui, porque não há histórico de ideias. */
    ideiaDeHoje: (): Promise<string | null> =>
      emTransacao(conexao, async () => {
        await conexao.runAsync('DELETE FROM ideia_de_hoje WHERE dia <> ?', [hoje()])
        const linha = await conexao.getFirstAsync<{ microaula: string }>(
          'SELECT microaula FROM ideia_de_hoje',
          [],
        )
        return linha?.microaula ?? null
      }),

    /** “Fizemos” e “Tirar de hoje” fazem o mesmo, e nada fica guardado. */
    tirarIdeia: (): Promise<void> =>
      emTransacao(conexao, async () => {
        await conexao.runAsync('DELETE FROM ideia_de_hoje', [])
      }),

    /** Cada leitura, uma por dia, da mais antiga para a mais nova. */
    leituras: () =>
      conexao.getAllAsync<{ microaula: string; dia: Data }>(
        'SELECT microaula, dia FROM microaula_lida ORDER BY dia, rowid',
        [],
      ),
  }
}
