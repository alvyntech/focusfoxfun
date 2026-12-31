import { DadosInvalidos } from './dados-invalidos'

/** Um dia do calendário, em AAAA-MM-DD. Não tem hora nem fuso. */
export type Data = string

/** Hora do relógio, em HH:MM, de 00:00 a 23:59. */
export type Hora = string

const FORMATO = /^(\d{4})-(\d{2})-(\d{2})$/
const FORMATO_DA_HORA = /^([01]\d|2[0-3]):[0-5]\d$/

// As contas usam UTC só para não depender do fuso nem do horário de verão do aparelho.
function emUtc(data: Data): Date | null {
  const partes = FORMATO.exec(data)
  if (!partes) return null
  const utc = new Date(Date.UTC(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3])))
  // 30 de fevereiro vira 2 de março, e a volta não bate.
  return utc.toISOString().slice(0, 10) === data ? utc : null
}

export function conferirData(data: Data, campo = 'dia'): Data {
  if (!emUtc(data)) throw new DadosInvalidos(campo)
  return data
}

export function conferirHora(hora: Hora): Hora {
  if (!FORMATO_DA_HORA.test(hora)) throw new DadosInvalidos('hora')
  return hora
}

const doisDigitos = (numero: number) => String(numero).padStart(2, '0')

/** O dia do calendário em que este instante cai no fuso do aparelho. */
export function dataDe(instante: Date): Data {
  const ano = String(instante.getFullYear()).padStart(4, '0')
  return conferirData(
    `${ano}-${doisDigitos(instante.getMonth() + 1)}-${doisDigitos(instante.getDate())}`,
  )
}

/** A hora do relógio neste instante, no fuso do aparelho. */
export const horaDe = (instante: Date): Hora =>
  `${doisDigitos(instante.getHours())}:${doisDigitos(instante.getMinutes())}`

/** Meio-dia desta data no fuso do aparelho, longe da virada do dia e do horário de verão. */
export function instanteDe(data: Data): Date {
  const [ano, mes, dia] = conferirData(data).split('-').map(Number) as [number, number, number]
  return new Date(ano, mes - 1, dia, 12)
}

/** Com um número negativo, volta no calendário. */
export function somarDias(data: Data, dias: number): Data {
  const utc = emUtc(conferirData(data))!
  utc.setUTCDate(utc.getUTCDate() + dias)
  return utc.toISOString().slice(0, 10)
}

/**
 * Se este dia e esta hora ainda não chegaram, pelo relógio do aparelho. Compara o que está escrito, sem
 * passar por UTC: na volta do horário de verão, a mesma hora acontece duas vezes, e as duas valem.
 */
export const aindaNaoChegou = (dia: Data, hora: Hora, agora: Date): boolean =>
  `${conferirData(dia)}T${conferirHora(hora)}` > `${dataDe(agora)}T${horaDe(agora)}`
