import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import {
  IDIOMAS_DO_CONTEUDO,
  problemasDoPacote,
  type Catalogo,
  type IdiomaDoConteudo,
  type Pacote,
  type TipoDeConteudo,
} from '../../src/domain/conteudo.ts'

const PASTA = new URL('../../src/conteudo/', import.meta.url)

export function lerCatalogo(pasta: URL = PASTA): Catalogo {
  const ler = (tipo: TipoDeConteudo, idioma: IdiomaDoConteudo): unknown =>
    JSON.parse(readFileSync(new URL(`${tipo}.${idioma}.json`, pasta), 'utf8'))
  return Object.fromEntries(
    IDIOMAS_DO_CONTEUDO.map((idioma) => [
      idioma,
      { brincadeiras: ler('brincadeiras', idioma), microaulas: ler('microaulas', idioma) },
    ]),
  ) as Catalogo
}

export const calcularImpressao = (texto: string) =>
  createHash('sha256').update(texto, 'utf8').digest('hex')

/** Interrompe o build se o conteúdo não puder sair no pacote. */
export function exigirConteudoLiberado(pacote: Pacote, catalogo: Catalogo = lerCatalogo()): void {
  const problemas = problemasDoPacote(catalogo, pacote, calcularImpressao)
  if (problemas.length === 0) return
  throw new Error(
    [
      `O conteúdo não pode sair no pacote “${pacote}”:`,
      ...problemas.map((problema) => `- ${problema}`),
      '',
      'Regras em src/conteudo/README.md. Para desenvolver com rascunhos, use npm start ou',
      'npm run bundle, ou defina FOCUSFOXFUN_PACOTE=desenvolvimento.',
    ].join('\n'),
  )
}
