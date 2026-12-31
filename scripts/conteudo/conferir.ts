import { escolherPacote } from '../../src/domain/conteudo.ts'
import { exigirConteudoLiberado } from './trava.ts'

try {
  const pacote = escolherPacote(process.argv[2] ?? process.env.FOCUSFOXFUN_PACOTE)
  exigirConteudoLiberado(pacote)
  console.log(`O conteúdo pode sair no pacote “${pacote}”.`)
} catch (erro) {
  console.error((erro as Error).message)
  process.exitCode = 1
}
