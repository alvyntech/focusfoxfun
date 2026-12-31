import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { calcularImpressao, exigirConteudoLiberado, lerCatalogo } from '../scripts/conteudo/trava'
import {
  textoParaRevisao,
  type Brincadeira,
  type Catalogo,
  type Microaula,
} from '../src/domain/conteudo'

const raiz = fileURLToPath(new URL('..', import.meta.url))

/** O catálogo do repositório com aprovações fictícias, só na memória. */
function catalogoAprovado(): Catalogo {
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

/** Carrega o metro.config.js em outro processo, como fazem o Expo, o Xcode e o Gradle. */
function carregarMetro(pacote: string | undefined, extra: Record<string, string> = {}) {
  const env: NodeJS.ProcessEnv = { ...process.env, ...extra }
  delete env.PIPALI_PACOTE
  if (pacote !== undefined) env.PIPALI_PACOTE = pacote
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

  it('no EAS, só o build de desenvolvimento aceita rascunho', () => {
    const eas = JSON.parse(readFileSync(`${raiz}/eas.json`, 'utf8')) as {
      build: Record<string, { developmentClient?: boolean; env?: { PIPALI_PACOTE?: string } }>
    }
    const pacotes = Object.values(eas.build).map(({ developmentClient, env }) => [
      developmentClient === true,
      env?.PIPALI_PACOTE,
    ])
    expect(pacotes).toEqual([
      [true, 'desenvolvimento'],
      [false, 'piloto'],
      [false, 'publico'],
    ])
  })
})
