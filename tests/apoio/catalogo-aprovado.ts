import { calcularImpressao, lerCatalogo } from '../../scripts/conteudo/trava'
import {
  textoParaRevisao,
  type Brincadeira,
  type Catalogo,
  type Microaula,
} from '../../src/domain/conteudo'

/** O catálogo do repositório com aprovações fictícias. Não grave em `src/conteudo/`. */
export function catalogoAprovado(): Catalogo {
  const catalogo = lerCatalogo()
  for (const idioma of ['pt-BR', 'en-CA'] as const) {
    for (const tipo of ['brincadeiras', 'microaulas'] as const) {
      const { itens } = catalogo[idioma][tipo] as { itens: (Brincadeira | Microaula)[] }
      for (const item of itens) {
        const impressao = calcularImpressao(textoParaRevisao(tipo, idioma, item))
        item.revisoes = {
          profissional: { por: 'ficticio-p', data: '2000-01-01', impressao },
          pessoaAutista: { por: 'ficticio-a', data: '2000-01-01', impressao },
        }
      }
    }
  }
  return catalogo
}
