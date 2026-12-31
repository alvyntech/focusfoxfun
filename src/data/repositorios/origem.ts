import type { Data } from '@/domain/data'
import { emTransacao, type Conexao, type Valor } from '../banco/conexao'

/** De onde vêm os ids e a hora. Entra por parâmetro para os testes terem valores fixos. */
export interface Origem {
  novoId(): string
  agora(): Date
}

/** Os dois dias entram no período. */
export type Periodo = { de?: Data; ate?: Data }

/** Um comando que precisa achar uma linha. Se não achar, nada muda e quem chamou fica sabendo. */
export function escreverUma(conexao: Conexao, sql: string, valores: Valor[]): Promise<void> {
  return emTransacao(conexao, async () => {
    const { changes } = await conexao.runAsync(sql, valores)
    if (changes !== 1) throw new Error('Nada foi guardado: o item não existe mais')
  })
}

/** Junta as condições que têm valor. As colunas são escritas no código, e nunca vêm de fora. */
export function filtrar(condicoes: Record<string, Valor | undefined>) {
  const usadas = Object.entries(condicoes).filter(
    (par): par is [string, Valor] => par[1] !== undefined,
  )
  return {
    onde: usadas.length ? `WHERE ${usadas.map(([condicao]) => condicao).join(' AND ')}` : '',
    valores: usadas.map(([, valor]) => valor),
  }
}
