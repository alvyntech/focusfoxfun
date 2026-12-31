import { DadosInvalidos } from './dados-invalidos'

/**
 * Um texto só com espaços conta como não informado. O tamanho é contado como no `maxLength` do campo,
 * para a tela e o banco concordarem.
 */
export function textoOuNulo(
  texto: string | null | undefined,
  campo: string,
  maximo: number,
): string | null {
  const limpo = texto?.trim() || null
  if (limpo !== null && limpo.length > maximo) throw new DadosInvalidos(campo)
  return limpo
}

export function textoObrigatorio(texto: string, campo: string, maximo: number): string {
  const limpo = textoOuNulo(texto, campo, maximo)
  if (limpo === null) throw new DadosInvalidos(campo)
  return limpo
}
