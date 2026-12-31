import { dataDe, type Data } from '@/domain/data'
import { DadosInvalidos } from '@/domain/dados-invalidos'
import { temJuntos, type Perfil } from '@/domain/perfil'
import {
  prepararBrincadeiras,
  type Etapa,
  type Sessao,
  type SessaoEmAndamento,
} from '@/domain/sessao'
import { emTransacao, type Conexao } from '../banco/conexao'
import { filtrar, type Origem, type Periodo } from './origem'

/** O que aconteceu depois de fazer ou pular uma brincadeira. */
export type PassoDaSessao =
  | { tipo: 'continua'; sessao: SessaoEmAndamento }
  /** `guardada` é nula quando nenhuma brincadeira foi feita: aí não houve sessão. */
  | { tipo: 'terminou'; guardada: Sessao | null }

async function lerEmAndamento(conexao: Conexao): Promise<SessaoEmAndamento | null> {
  const linhas = await conexao.getAllAsync<Etapa & { dia: Data }>(
    `SELECT s.dia, e.brincadeira, e.situacao
     FROM sessao_em_andamento s JOIN etapa_em_andamento e ON e.sessao = s.unica
     ORDER BY e.posicao`,
    [],
  )
  if (!linhas[0]) return null
  const etapas = linhas.map(({ brincadeira, situacao }) => ({ brincadeira, situacao }))
  return {
    dia: linhas[0].dia,
    etapas,
    daVez: etapas.findIndex(({ situacao }) => situacao === 'a_fazer'),
  }
}

/**
 * Leva ao histórico só o que foi feito e fecha a sessão aberta. É o único caminho até a tabela
 * `sessao`. Chame dentro de `emTransacao`.
 */
export async function encerrarDentroDaTransacao(
  conexao: Conexao,
  { novoId }: Origem,
): Promise<Sessao | null> {
  const aberta = await lerEmAndamento(conexao)
  if (!aberta) return null

  const feitas = aberta.etapas.flatMap(({ brincadeira, situacao }, posicao) =>
    situacao === 'feita' ? [{ brincadeira, posicao }] : [],
  )
  let guardada: Sessao | null = null
  if (feitas.length > 0) {
    const id = novoId()
    guardada = { id, dia: aberta.dia, brincadeiras: feitas.map(({ brincadeira }) => brincadeira) }
    await conexao.runAsync(
      `INSERT INTO sessao (id, dia, comecou_em)
       SELECT ?, dia, comecou_em FROM sessao_em_andamento`,
      [id],
    )
    for (const { brincadeira, posicao } of feitas) {
      await conexao.runAsync(
        'INSERT INTO brincadeira_feita (sessao_id, posicao, brincadeira) VALUES (?, ?, ?)',
        [id, posicao, brincadeira],
      )
    }
  }
  // As etapas saem junto, pela ligação entre as tabelas.
  await conexao.runAsync('DELETE FROM sessao_em_andamento', [])
  return guardada
}

export function repositorioDeSessoes(conexao: Conexao, origem: Origem) {
  return {
    /** Para retomar de onde parou. Não entra no histórico nem nas contagens até terminar. */
    emAndamento: () => lerEmAndamento(conexao),

    /**
     * Abre uma sessão com três brincadeiras diferentes. Recusa se a faixa não tiver Juntos, por
     * qualquer caminho que a tela tenha chegado aqui. Uma sessão que ficou aberta é encerrada antes.
     */
    comecar: (ids: readonly string[]): Promise<SessaoEmAndamento> =>
      emTransacao(conexao, async () => {
        const brincadeiras = prepararBrincadeiras(ids)
        const perfil = await conexao.getFirstAsync<Pick<Perfil, 'faixa'>>(
          'SELECT faixa FROM perfil',
          [],
        )
        if (!perfil || !temJuntos(perfil.faixa)) throw new DadosInvalidos('faixa')
        await encerrarDentroDaTransacao(conexao, origem)

        const instante = origem.agora()
        await conexao.runAsync(
          'INSERT INTO sessao_em_andamento (unica, dia, comecou_em) VALUES (1, ?, ?)',
          [dataDe(instante), instante.toISOString()],
        )
        for (const [posicao, brincadeira] of brincadeiras.entries()) {
          await conexao.runAsync(
            `INSERT INTO etapa_em_andamento (sessao, posicao, brincadeira, situacao)
             VALUES (1, ?, ?, 'a_fazer')`,
            [posicao, brincadeira],
          )
        }
        return (await lerEmAndamento(conexao))!
      }),

    /**
     * Marca a brincadeira da vez e passa para a próxima, ou termina depois da terceira. `posicao` é a
     * que estava na tela: um segundo toque rápido no mesmo botão não pula a brincadeira seguinte.
     */
    marcar: (posicao: number, situacao: 'feita' | 'pulada'): Promise<PassoDaSessao> =>
      emTransacao(conexao, async (): Promise<PassoDaSessao> => {
        const antes = await lerEmAndamento(conexao)
        if (!antes) throw new Error('Não há sessão em andamento')
        if (posicao !== antes.daVez) return { tipo: 'continua', sessao: antes }

        await conexao.runAsync('UPDATE etapa_em_andamento SET situacao = ? WHERE posicao = ?', [
          situacao,
          posicao,
        ])
        const sessao = (await lerEmAndamento(conexao))!
        if (sessao.daVez !== -1) return { tipo: 'continua', sessao }
        return { tipo: 'terminou', guardada: await encerrarDentroDaTransacao(conexao, origem) }
      }),

    /** Parar a qualquer momento. Nulo se nenhuma brincadeira foi feita ou se não havia sessão. */
    encerrar: (): Promise<Sessao | null> =>
      emTransacao(conexao, () => encerrarDentroDaTransacao(conexao, origem)),

    /** O histórico, da mais nova para a mais antiga. Abaixo de 2 anos, só as exportações o mostram. */
    async listar({ de, ate }: Periodo = {}): Promise<Sessao[]> {
      const { onde, valores } = filtrar({ 's.dia >= ?': de, 's.dia <= ?': ate })
      const linhas = await conexao.getAllAsync<{ id: string; dia: Data; brincadeira: string }>(
        `SELECT s.id, s.dia, b.brincadeira
         FROM sessao s JOIN brincadeira_feita b ON b.sessao_id = s.id ${onde}
         ORDER BY s.dia DESC, s.comecou_em DESC, s.rowid DESC, b.posicao`,
        valores,
      )
      const sessoes = new Map<string, Sessao>()
      for (const { id, dia, brincadeira } of linhas) {
        const sessao = sessoes.get(id)
        if (sessao) sessao.brincadeiras.push(brincadeira)
        else sessoes.set(id, { id, dia, brincadeiras: [brincadeira] })
      }
      return [...sessoes.values()]
    },

    /** Se já houve uma sessão hoje, para o aviso antes da segunda. */
    houveHoje: async (): Promise<boolean> =>
      (await conexao.getFirstAsync('SELECT 1 FROM sessao WHERE dia = ?', [
        dataDe(origem.agora()),
      ])) !== null,
  }
}
