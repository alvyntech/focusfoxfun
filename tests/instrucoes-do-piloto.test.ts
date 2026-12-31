import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

import { IDIOMAS } from '@/locales'
import { TEXTOS_DO_PILOTO } from '@/locales/piloto/index.piloto'
import { raiz } from './apoio/projeto'

// A família procura na tela o que as instruções dizem, letra por letra.
it.each([
  ['pt-BR', 'instalar.pt-BR.md'],
  ['en-CA', 'install.en-CA.md'],
] as const)('em %s, as instruções usam os nomes que o app mostra', (idioma, arquivo) => {
  const instrucoes = readFileSync(join(raiz, 'docs/piloto', arquivo), 'utf8')
  const { ajustes, apagar, copia } = IDIOMAS[idioma]
  const { lembrete, mensagem } = TEXTOS_DO_PILOTO[idioma]
  for (const nome of [
    ...[ajustes.titulo, copia.abrirGuardar, apagar.titulo],
    ...[lembrete.titulo, lembrete.ligar, lembrete.verMensagem, mensagem.abrir],
  ])
    expect(instrucoes).toContain(`**${nome}**`)
  expect(instrucoes).toContain(lembrete.aviso)
})
