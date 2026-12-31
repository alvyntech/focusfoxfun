import type { Ajustes } from './ajustes'
import { IDIOMAS_LIBERADOS, type IdiomaLiberado } from './conteudo'
import type { Idioma } from './preferencias'

const liberado = (idioma: string | null) => IDIOMAS_LIBERADOS.find((opcao) => opcao === idioma)

const lingua = (codigo: string) => codigo.split(/[-_]/)[0]!.toLowerCase()

/**
 * O idioma da interface e do conteúdo. Vale a escolha do adulto. Sem ela, vale o primeiro idioma do
 * aparelho que o app tem, de qualquer país: um aparelho em português de Portugal abre em pt-BR. Se não
 * houver nenhum, en-CA. Um idioma guardado que ainda não foi liberado conta como nenhuma escolha.
 */
export function idiomaDoApp(
  escolhido: Idioma | null,
  doAparelho: readonly string[],
): IdiomaLiberado {
  const primeiro = doAparelho
    .map((codigo) => IDIOMAS_LIBERADOS.find((opcao) => lingua(opcao) === lingua(codigo)))
    .find(Boolean)
  return liberado(escolhido) ?? primeiro ?? 'en-CA'
}

/** O idioma do resumo para a consulta. Segue o do app até o adulto escolher outro. */
export const idiomaDoDocumento = (
  { idiomaDoDocumento: escolhido }: Pick<Ajustes, 'idiomaDoDocumento'>,
  doApp: IdiomaLiberado,
): IdiomaLiberado => liberado(escolhido) ?? doApp
