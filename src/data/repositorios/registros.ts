import { dataDe } from '@/domain/data'
import {
  prepararRegistro,
  type DadosDoRegistro,
  type Detalhes,
  type Registro,
  type TemaDoDiario,
} from '@/domain/registro'
import { emTransacao, type Conexao, type Valor } from '../banco/conexao'
import { escreverUma, filtrar, type Origem, type Periodo } from './origem'

export type FiltroDeRegistros = Periodo & { tema?: TemaDoDiario }

type Linha = Omit<Registro, 'detalhes'> & { detalhes: string }

const SELECIONAR = 'SELECT id, tema, dia, hora, detalhes, observacao FROM registro'

const daLinha = (linha: Linha): Registro => ({
  ...linha,
  detalhes: JSON.parse(linha.detalhes) as Detalhes,
})

/** Na ordem das colunas em `criar` e em `editar`. */
const valoresDe = (dados: DadosDoRegistro): Valor[] => [
  dados.tema,
  dados.dia,
  dados.hora,
  JSON.stringify(dados.detalhes),
  dados.observacao,
]

export function repositorioDeRegistros(conexao: Conexao, { novoId, agora }: Origem) {
  return {
    async porId(id: string): Promise<Registro | null> {
      const linha = await conexao.getFirstAsync<Linha>(`${SELECIONAR} WHERE id = ?`, [id])
      return linha && daLinha(linha)
    },

    /** Do mais novo para o mais antigo, pelo dia e pela hora informados. */
    async listar({ tema, de, ate }: FiltroDeRegistros = {}): Promise<Registro[]> {
      const { onde, valores } = filtrar({ 'tema = ?': tema, 'dia >= ?': de, 'dia <= ?': ate })
      const linhas = await conexao.getAllAsync<Linha>(
        `${SELECIONAR} ${onde} ORDER BY dia DESC, hora DESC, criado_em DESC, rowid DESC`,
        valores,
      )
      return linhas.map(daLinha)
    },

    async criar(novo: DadosDoRegistro): Promise<Registro> {
      const dados = prepararRegistro(novo)
      const id = novoId()
      const instante = agora()
      await escreverUma(
        conexao,
        `INSERT INTO registro
           (tema, dia, hora, detalhes, observacao, id, escrito_no_dia, criado_em)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [...valoresDe(dados), id, dataDe(instante), instante.toISOString()],
      )
      return { id, ...dados }
    },

    async editar(id: string, novos: DadosDoRegistro): Promise<Registro> {
      const dados = prepararRegistro(novos)
      await escreverUma(
        conexao,
        `UPDATE registro SET tema = ?, dia = ?, hora = ?, detalhes = ?, observacao = ?
         WHERE id = ?`,
        [...valoresDe(dados), id],
      )
      return { id, ...dados }
    },

    /** Sai do banco na hora. Não fica marcado como apagado, nem há como desfazer. */
    apagar: (id: string): Promise<void> =>
      emTransacao(conexao, async () => {
        await conexao.runAsync('DELETE FROM registro WHERE id = ?', [id])
      }),
  }
}
