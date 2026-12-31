const { getDefaultConfig } = require('expo/metro-config')
const { sep } = require('node:path')
const { exigirConteudoLiberado } = require('./scripts/conteudo/trava.ts')
const { escolherPacote } = require('./src/domain/conteudo.ts')

// Todo bundle passa por aqui: o build do EAS, o do Xcode, o do Gradle, o expo export e o eas update.
exigirConteudoLiberado(escolherPacote(process.env.PIPALI_PACOTE))

const config = getDefaultConfig(__dirname)

const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// O protótipo e os worktrees não fazem parte do app. A expressão começa na raiz do
// projeto para continuar valendo quando o próprio projeto está dentro de .claude/worktrees.
const foraDoApp = ['.claude', 'docs/prototype'].map(
  (pasta) => new RegExp(`^${escapar([__dirname, ...pasta.split('/'), ''].join(sep))}`),
)

config.resolver.blockList = [config.resolver.blockList, ...foraDoApp].flat()

module.exports = config
