import { prepararPergunta, type Pergunta } from '@/domain/pergunta'
import { emTransacao, type Conexao } from '../banco/conexao'
import { escreverUma, type Origem } from './origem'

export function repositorioDePerguntas(conexao: Conexao, { novoId }: Origem) {
  return {
    /** Na ordem em que a família acrescentou. */
    listar: () =>
      conexao.getAllAsync<Pergunta>('SELECT id, texto FROM pergunta ORDER BY ordem', []),

    /** Entra no fim da lista. */
    async criar(texto: string): Promise<Pergunta> {
      const pergunta = { id: novoId(), texto: prepararPergunta(texto) }
      await escreverUma(
        conexao,
        `INSERT INTO pergunta (id, texto, ordem)
         VALUES (?, ?, (SELECT coalesce(max(ordem), 0) + 1 FROM pergunta))`,
        [pergunta.id, pergunta.texto],
      )
      return pergunta
    },

    async editar(id: string, texto: string): Promise<Pergunta> {
      const pergunta = { id, texto: prepararPergunta(texto) }
      await escreverUma(conexao, 'UPDATE pergunta SET texto = ? WHERE id = ?', [pergunta.texto, id])
      return pergunta
    },

    apagar: (id: string): Promise<void> =>
      emTransacao(conexao, async () => {
        await conexao.runAsync('DELETE FROM pergunta WHERE id = ?', [id])
      }),
  }
}
