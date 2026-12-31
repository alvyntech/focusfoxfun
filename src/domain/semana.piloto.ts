import { conferirData, somarDias, type Data } from './data'

/** O piloto dura quatro semanas, e os avisos acabam com ele, mesmo se ninguém os desligar. */
const SEMANAS_DO_PILOTO = 4
const HORA_DO_AVISO = 19

/** Os sete dias que terminam em `ate`, contando os dois extremos. */
export type Semana = { de: Data; ate: Data }

/** O último dia de cada semana do piloto, a contar do dia em que o lembrete foi ligado. */
export const avisosDoPiloto = (inicio: Data): Data[] =>
  Array.from({ length: SEMANAS_DO_PILOTO }, (_, semana) => somarDias(inicio, 7 * semana + 6))

/** À noite do último dia da semana, no relógio do aparelho. */
export function instanteDoAviso(fim: Data): Date {
  const [ano, mes, dia] = conferirData(fim).split('-').map(Number) as [number, number, number]
  return new Date(ano, mes - 1, dia, HORA_DO_AVISO)
}

/** A semana de um aviso. Sem um dia válido, ou com um que não chegou, vale a que termina hoje. */
export function semanaAte(fim: string | undefined, hoje: Data): Semana {
  const ate = fim !== undefined && ehData(fim) && fim <= hoje ? fim : hoje
  return { de: somarDias(ate, -6), ate }
}

function ehData(texto: string): boolean {
  try {
    return conferirData(texto) === texto
  } catch {
    return false
  }
}

/** O link que abre o programa de e-mail com tudo preenchido. Quem envia é a pessoa. */
export const linkDoEmail = (endereco: string, assunto: string, corpo: string): string =>
  `mailto:${endereco}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo.replaceAll('\n', '\r\n'))}`
