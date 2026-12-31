import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { exigirConteudoLiberado } from '../scripts/conteudo/trava'
import type { Microaula } from '../src/domain/conteudo'
import { catalogoAprovado } from './apoio/catalogo-aprovado'

const raiz = fileURLToPath(new URL('..', import.meta.url))

/** Carrega o metro.config.js em outro processo, como fazem o Expo, o Xcode e o Gradle. */
function carregarMetro(pacote: string | undefined, extra: Record<string, string> = {}) {
  const env: NodeJS.ProcessEnv = { ...process.env, ...extra }
  delete env.FOCUSFOXFUN_PACOTE
  if (pacote !== undefined) env.FOCUSFOXFUN_PACOTE = pacote
  return spawnSync(process.execPath, ['-e', "require('./metro.config.js')"], {
    cwd: raiz,
    env,
    encoding: 'utf8',
  })
}

it('o catálogo do repositório tem a estrutura certa', () => {
  expect(() => exigirConteudoLiberado('desenvolvimento')).not.toThrow()
})

it.each(['piloto', 'publico'] as const)('o pacote %s segue as aprovações do arquivo', (pacote) => {
  const catalogo = catalogoAprovado()
  expect(() => exigirConteudoLiberado(pacote, catalogo)).not.toThrow()

  const { itens } = catalogo['en-CA'].microaulas as { itens: Microaula[] }
  itens[0]!.passos[0] += '…'
  expect(() => exigirConteudoLiberado(pacote, catalogo)).toThrow('mudou depois da revisão')
})

describe('build', () => {
  it('o Metro carrega com o pacote de desenvolvimento', () => {
    expect(carregarMetro('desenvolvimento').status).toBe(0)
  })

  it('sem a variável, vale o pacote público, mesmo com NODE_ENV=development', () => {
    // O resultado acompanha o catálogo: o teste continua valendo quando ele for aprovado.
    const semVariavel = carregarMetro(undefined, { NODE_ENV: 'development' })
    const publico = carregarMetro('publico')
    expect(semVariavel.status).toBe(publico.status)
    expect(semVariavel.stderr.includes('pacote “publico”')).toBe(
      publico.stderr.includes('pacote “publico”'),
    )
  })

  it('um nome de pacote errado interrompe o Metro', () => {
    const { status, stderr } = carregarMetro('producao')
    expect(status).not.toBe(0)
    expect(stderr).toContain('Pacote desconhecido')
  })

  it('no EAS, só os perfis da equipe aceitam rascunho', () => {
    const eas = JSON.parse(readFileSync(`${raiz}/eas.json`, 'utf8')) as {
      build: Record<string, { developmentClient?: boolean; env?: { FOCUSFOXFUN_PACOTE?: string } }>
      submit: Record<string, { android?: { track?: string } }>
    }
    const perfis = Object.entries(eas.build).map(([nome, { developmentClient, env }]) => [
      ...[nome, env?.FOCUSFOXFUN_PACOTE, developmentClient === true],
    ])
    expect(perfis).toEqual([
      ['desenvolvimento', 'desenvolvimento', true],
      ['equipe', 'desenvolvimento', false],
      ['piloto', 'piloto', false],
      ['publico', 'publico', false],
    ])
    // O envio destes perfis nunca vai direto para a loja aberta.
    for (const perfil of ['equipe', 'piloto'])
      expect(eas.submit[perfil]?.android?.track).toBe('internal')
  })
})
