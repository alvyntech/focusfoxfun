const { getDefaultConfig } = require('expo/metro-config')
const { sep } = require('node:path')
const { exigirConteudoLiberado } = require('./scripts/conteudo/trava.ts')
const { exigirEnderecoDoPiloto } = require('./scripts/piloto/endereco.ts')
const { escolherPacote } = require('./src/domain/conteudo.ts')

// Todo bundle passa por aqui: o build do EAS, o do Xcode, o do Gradle, o expo export e o eas update.
const pacote = escolherPacote(process.env.FOCUSFOXFUN_PACOTE)
if (pacote === 'piloto') exigirEnderecoDoPiloto(process.env.EXPO_PUBLIC_EMAIL_DO_PILOTO)
exigirConteudoLiberado(pacote)

const config = getDefaultConfig(__dirname)

const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// O protótipo e os worktrees não fazem parte do app. A expressão começa na raiz do
// projeto para continuar valendo quando o próprio projeto está dentro de .claude/worktrees.
const foraDoApp = ['.claude', 'docs/prototype'].map(
  (pasta) => new RegExp(`^${escapar([__dirname, ...pasta.split('/'), ''].join(sep))}`),
)

config.resolver.blockList = [config.resolver.blockList, ...foraDoApp].flat()

// O que é só do piloto termina em `.piloto.ts` ou `.piloto.tsx` e, no pacote dele, vale no lugar do arquivo
// de mesmo nome sem o sufixo. Nos outros pacotes, o Metro nem vê esses arquivos: importar um é erro de build.
if (pacote === 'piloto') {
  config.resolver.sourceExts = ['piloto.ts', 'piloto.tsx', ...config.resolver.sourceExts]
} else {
  // O nome de uma rota é o endereço dela e não pode levar o sufixo.
  const rota = `^${escapar([__dirname, 'app', 'mensagem-da-semana.tsx'].join(sep))}$`
  config.resolver.blockList.push(/\.piloto\.tsx?$/, new RegExp(rota))
}

module.exports = config
