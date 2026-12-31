import { daFaixa, type Brincadeira, type IdiomaLiberado, type Microaula } from '@/domain/conteudo'
import type { FaixaEtaria } from '@/domain/faixa-etaria'
import brincadeirasEnCA from './brincadeiras.en-CA.json'
import brincadeirasPtBR from './brincadeiras.pt-BR.json'
import microaulasEnCA from './microaulas.en-CA.json'
import microaulasPtBR from './microaulas.pt-BR.json'

// Só os idiomas liberados são importados: o que não está aqui não vai para o aparelho.
// A trava do build confere a estrutura dos arquivos, o que torna seguro afirmar o tipo.
const brincadeiras = {
  'pt-BR': brincadeirasPtBR.itens as Brincadeira[],
  'en-CA': brincadeirasEnCA.itens as Brincadeira[],
} satisfies Record<IdiomaLiberado, Brincadeira[]>

const microaulas = {
  'pt-BR': microaulasPtBR.itens as unknown as Microaula[],
  'en-CA': microaulasEnCA.itens as unknown as Microaula[],
} satisfies Record<IdiomaLiberado, Microaula[]>

/** Na ordem do catálogo. Vazia abaixo de 2 anos, em que Juntos não existe. */
export function listarBrincadeiras(faixa: FaixaEtaria, idioma: IdiomaLiberado): Brincadeira[] {
  return daFaixa(brincadeiras[idioma], faixa)
}

/** Na ordem do catálogo. */
export function listarMicroaulas(faixa: FaixaEtaria, idioma: IdiomaLiberado): Microaula[] {
  return daFaixa(microaulas[idioma], faixa)
}
