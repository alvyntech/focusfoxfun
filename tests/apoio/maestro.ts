// Percorre um roteiro de .maestro/ no app montado por app.tsx, para acusar um texto que mudou ou um passo que
// não existe mais. Entende só os comandos que os roteiros usam e recusa os outros. Não substitui o Maestro:
// aqui não há layout, teclado, rolagem nem sistema.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { TestInstance } from 'test-renderer'
import { parseAllDocuments } from 'yaml'

import { abrirApp, escreverEm, fecharApp, naTela, reinstalar, textoNaTela, tocarEm } from './app'
import { Platform } from './react-native'
import { textoDe } from './renderizar'

type Variaveis = Record<string, string>
type Passo = string | Record<string, unknown>
type Seletor = string | { id: string }

export const lerRoteiro = (arquivo: string) => {
  const [cabecalho, passos, ...sobra] = parseAllDocuments(readFileSync(arquivo, 'utf8')).map(
    (documento) => {
      if (documento.errors[0]) throw documento.errors[0]
      return documento.toJS() as unknown
    },
  )
  if (sobra.length > 0 || !Array.isArray(passos)) throw new Error(`${arquivo} não é um roteiro`)
  return { cabecalho: cabecalho as { appId: string }, passos: passos as Passo[] }
}

/** O que o Maestro compara com o texto do passo: o que está escrito e o nome para o leitor de tela. */
type Elemento = { no: TestInstance; textos: string[] }

const { hasOwn } = Object
const filhosDe = (no: TestInstance) => no.children.filter((filho) => typeof filho !== 'string')
const juntarTextos = (no: TestInstance): string[] =>
  no.type === 'Text' ? [textoDe(no)] : filhosDe(no).flatMap(juntarTextos)

/**
 * No iPhone, um botão é um elemento só: tem o nome dele ou, sem nome, os textos de dentro juntos. No Android,
 * os textos de dentro continuam à parte.
 */
function elementos(): Elemento[] {
  const doIphone = Platform.OS === 'ios'
  const ehUmSo = ({ type, props }: TestInstance) =>
    props.accessible === true || (type === 'Pressable' && props.accessible !== false)
  const dentroDeUm = (no: TestInstance): boolean =>
    no.parent !== null && (ehUmSo(no.parent) || dentroDeUm(no.parent))

  return naTela().flatMap((no) => {
    if (doIphone && dentroDeUm(no)) return []
    const { accessibilityLabel: rotulo, placeholder, value } = no.props
    const escritos = [rotulo, placeholder, value].filter((texto) => typeof texto === 'string')
    if (no.type === 'Text') escritos.push(textoDe(no))
    else if (doIphone && ehUmSo(no) && rotulo === undefined) {
      escritos.push(juntarTextos(no).join(' '))
    }
    return escritos.length > 0 || hasOwn(no.props, 'testID') ? [{ no, textos: escritos }] : []
  })
}

function procurar(seletor: Seletor): TestInstance[] {
  if (typeof seletor === 'string') {
    // Como no Maestro: a expressão vale para o texto inteiro, sem diferenciar maiúsculas.
    const expressao = new RegExp(`^(?:${seletor})$`, 'is')
    return elementos()
      .filter(({ textos }) => textos.some((texto) => expressao.test(texto)))
      .map(({ no }) => no)
  }
  if (Object.keys(seletor).join() !== 'id') throw new Error('Só há seletor por texto e por id')
  return elementos()
    .filter(({ no }) => no.props.testID === seletor.id)
    .map(({ no }) => no)
}

const acimaDe = (no: TestInstance, serve: (no: TestInstance) => boolean): TestInstance | null =>
  serve(no) ? no : no.parent && acimaDe(no.parent, serve)
const rolagemDe = (no: TestInstance) =>
  acimaDe(no, ({ type }) => type === 'ScrollView' || type === 'FlatList')
const tocavelDe = (no: TestInstance) =>
  acimaDe(no, ({ type }) => type === 'Pressable' || type === 'TextInput')

type Situacao = {
  campo: TestInstance | null
  /** Até onde a tela rolou. Tocar no que está dentro de uma rolagem pede rolar até lá antes. */
  rolou: { rolagem: TestInstance; ate: TestInstance } | null
}

export async function percorrer(
  arquivo: string,
  variaveis: Variaveis = {},
  // Uma só para o roteiro e as partes que ele chama.
  agora: Situacao = { campo: null, rolou: null },
) {
  const achar = (seletor: Seletor) => {
    const achados = procurar(seletor)
    if (achados.length === 0) throw new Error('não está na tela')
    return achados
  }

  const comandos: Record<string, (valor: never) => Promise<void> | void> = {
    async launchApp(opcoes: { clearState?: boolean; clearKeychain?: boolean } | null) {
      await (opcoes?.clearState ? reinstalar() : fecharApp())
      await abrirApp()
      agora.rolou = null
    },
    assertVisible: (seletor: Seletor) => void achar(seletor),
    assertNotVisible(seletor: Seletor) {
      if (procurar(seletor).length > 0) throw new Error('está na tela')
    },
    extendedWaitUntil(espera: { visible?: Seletor; notVisible?: Seletor; timeout: number }) {
      if (espera.visible !== undefined) comandos.assertVisible!(espera.visible as never)
      else comandos.assertNotVisible!(espera.notVisible as never)
    },
    scrollUntilVisible({
      element,
      direction = 'DOWN',
    }: {
      element: Seletor
      direction?: string
      centerElement?: boolean
    }) {
      const ordem = naTela()
      const achados = achar(element).filter(rolagemDe)
      const partida = agora.rolou ? Math.max(ordem.indexOf(agora.rolou.ate), 0) : 0
      const ate = achados.find((no) =>
        direction === 'UP' ? ordem.indexOf(no) <= partida : ordem.indexOf(no) >= partida,
      )
      if (!ate) throw new Error('fica para o outro lado')
      agora.rolou = { rolagem: rolagemDe(ate)!, ate }
    },
    async tapOn(seletor: Seletor) {
      const alvos = new Set(achar(seletor).map((no) => tocavelDe(no) ?? no))
      if (alvos.size > 1) throw new Error(`há ${alvos.size} na tela`)
      const [alvo] = alvos as Set<TestInstance>
      const rolagem = rolagemDe(alvo!)
      if (rolagem && (agora.rolou?.rolagem !== rolagem || !contem(alvo!, agora.rolou.ate))) {
        throw new Error('pode estar fora da tela: role até lá antes')
      }
      agora.campo = alvo!.type === 'TextInput' ? alvo! : null
      if (alvo!.type === 'Pressable') await tocarEm(alvo!)
    },
    async inputText(texto: string) {
      if (!agora.campo) throw new Error('nenhum campo tem o foco')
      await escreverEm(agora.campo, texto)
    },
    runFlow: ({ file, env }: { file: string; env?: Variaveis }) =>
      percorrer(join(dirname(arquivo), file), env, agora),
  }

  const trocar = (valor: unknown): unknown => {
    if (typeof valor === 'string') {
      return valor.replace(/\$\{(\w+)\}/g, (_, nome: string) => {
        if (!hasOwn(variaveis, nome)) throw new Error(`Falta ${nome} em ${arquivo}`)
        return variaveis[nome]!
      })
    }
    if (valor === null || typeof valor !== 'object') return valor
    return Object.fromEntries(Object.entries(valor).map(([nome, item]) => [nome, trocar(item)]))
  }

  for (const [indice, passo] of lerRoteiro(arquivo).passos.entries()) {
    const [[nome, valor]] = Object.entries(
      typeof passo === 'string' ? { [passo]: null } : passo,
    ) as [[string, unknown]]
    if (!hasOwn(comandos, nome)) throw new Error(`${arquivo}: não conheço ${nome}`)
    const trocado = trocar(valor)
    try {
      await comandos[nome]!(trocado as never)
    } catch (erro) {
      if (nome === 'runFlow') throw erro
      const { message } = erro as Error
      throw new Error(
        `${arquivo}, passo ${indice + 1}, ${nome} ${JSON.stringify(trocado)}: ${message}\n\n${textoNaTela()}`,
        { cause: erro },
      )
    }
  }
}

const contem = (no: TestInstance, outro: TestInstance): boolean =>
  no === outro || (outro.parent !== null && contem(no, outro.parent))
