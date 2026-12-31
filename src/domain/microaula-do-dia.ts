import { conferirData, type Data } from './data'

const UM_DIA = 24 * 60 * 60 * 1000

/**
 * O id da microaula que o início mostra: a primeira do catálogo que a família ainda não tinha lido antes de
 * hoje. Quando todas foram lidas, elas se revezam, uma por dia. Não escolhe por nada que a família escreveu.
 *
 * `lidasAntes` não traz as de hoje: assim, ler a do dia não põe outra no lugar.
 */
export function microaulaDoDia(
  ids: readonly string[],
  lidasAntes: ReadonlySet<string>,
  hoje: Data,
): string | undefined {
  const nova = ids.find((id) => !lidasAntes.has(id))
  // A data vira um número de dias. O UTC aqui só faz a conta: a data já é a do aparelho.
  return nova ?? ids[(Date.parse(`${conferirData(hoje)}T00:00:00Z`) / UM_DIA) % ids.length]
}
