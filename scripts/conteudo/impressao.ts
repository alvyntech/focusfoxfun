import {
  IDIOMAS_DO_CONTEUDO,
  pendenciasDeRevisao,
  problemasDoPacote,
  textoParaRevisao,
  type Brincadeira,
  type Microaula,
  type TipoDeConteudo,
} from '../../src/domain/conteudo.ts'
import { calcularImpressao, lerCatalogo } from './trava.ts'

const [id, nomeDoIdioma] = process.argv.slice(2)
const idioma = IDIOMAS_DO_CONTEUDO.find((nome) => nome === nomeDoIdioma)

function sair(mensagem: string): never {
  console.error(mensagem)
  process.exit(1)
}

if (!id || !idioma) {
  sair(`Uso: npm run conteudo:impressao -- <id> <${IDIOMAS_DO_CONTEUDO.join('|')}>`)
}

const catalogo = lerCatalogo()
// Um arquivo malformado daria uma impressão digital sem sentido.
const problemas = problemasDoPacote(catalogo, 'desenvolvimento', calcularImpressao)
if (problemas.length > 0) sair(problemas.join('\n'))

const achados = (['brincadeiras', 'microaulas'] satisfies TipoDeConteudo[]).flatMap((tipo) =>
  (catalogo[idioma][tipo] as { itens: (Brincadeira | Microaula)[] }).itens
    .filter((item) => item.id === id)
    .map((item) => ({ tipo, item })),
)
const achado = achados[0]
if (!achado) sair(`Não há item “${id}” em ${idioma}.`)

const { tipo, item } = achado
const texto = textoParaRevisao(tipo, idioma, item)
const pendencias = pendenciasDeRevisao(tipo, idioma, item, calcularImpressao)
console.log(texto)
console.log(`\nImpressão digital: ${calcularImpressao(texto)}`)
console.log(`Situação: ${pendencias.length > 0 ? pendencias.join('; ') : 'revisado'}`)
