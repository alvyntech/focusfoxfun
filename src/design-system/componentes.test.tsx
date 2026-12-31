import { act, useEffect, useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { mudarMovimentoDoAparelho, Platform, sistema } from '../../tests/apoio/react-native'
import {
  achar,
  estaMarcada,
  estiloDe,
  nomeDe,
  renderizar,
  textoDe,
  tocar,
  todos,
} from '../../tests/apoio/renderizar'
import { Alternador } from './Alternador'
import { Botao } from './Botao'
import { Campo } from './Campo'
import { Dialogo } from './Dialogo'
import { ListaDeOpcoes } from './ListaDeOpcoes'
import { CORES } from './tokens'
import { useReduzirMovimento } from './useReduzirMovimento'

beforeEach(() => {
  sistema.modo = 'light'
  sistema.reduzirMovimento = false
  sistema.anuncios = []
  sistema.largura = 360
  Platform.OS = 'ios'
})

describe('Botao', () => {
  it('avisa o toque', async () => {
    const aoTocar = vi.fn()
    await tocar(
      await renderizar(<Botao rotulo="Salvar" aoTocar={aoTocar} />),
      'Pressable',
      'Salvar',
    )
    expect(aoTocar).toHaveBeenCalledOnce()
  })

  it('desativado, não responde e diz isso ao leitor de tela', async () => {
    Platform.OS = 'android'
    const tela = await renderizar(<Botao desativado rotulo="Salvar" aoTocar={() => {}} />)
    const { disabled, accessibilityState } = achar(tela, 'Pressable', 'Salvar').props
    expect(disabled).toBe(true)
    expect(accessibilityState).toEqual({ disabled: true, busy: false })
  })

  it('ocupado, não responde e diz que está trabalhando', async () => {
    Platform.OS = 'android'
    const tela = await renderizar(<Botao ocupado rotulo="Salvando…" aoTocar={() => {}} />)
    const { disabled, accessibilityState } = achar(tela, 'Pressable', 'Salvando…').props
    expect(disabled).toBe(true)
    expect(accessibilityState).toEqual({ disabled: true, busy: true })
  })

  it('no iPhone, não manda o estado que o React Native diria em inglês', async () => {
    const tela = await renderizar(<Botao ocupado rotulo="Salvando…" aoTocar={() => {}} />)
    const { accessibilityState } = achar(tela, 'Pressable', 'Salvando…').props
    expect(accessibilityState).toEqual({ disabled: true, busy: undefined })
  })

  it('segue o tema do aparelho', async () => {
    const corDoRotulo = async () => {
      const tela = await renderizar(<Botao tipo="texto" rotulo="Ver" aoTocar={() => {}} />)
      return estiloDe(todos(tela, 'Text')[0]!).color
    }
    expect(await corDoRotulo()).toBe(CORES.claro.destaque)
    sistema.modo = 'dark'
    expect(await corDoRotulo()).toBe(CORES.escuro.destaque)
  })
})

describe('Campo', () => {
  it('leva rótulo, erro e ajuda ao leitor de tela', async () => {
    const tela = await renderizar(
      <Campo rotulo="Horas" valor="27" aoMudar={() => {}} erro="Use até 24." ajuda="Opcional." />,
    )
    const { accessibilityLabel, accessibilityHint } = todos(tela, 'TextInput')[0]!.props
    expect(accessibilityLabel).toBe('Horas')
    expect(accessibilityHint).toBe('Use até 24. Opcional.')
  })

  // O nome não pode ir como accessibilityLabel: ele entraria no lugar do que a pessoa escreveu.
  it('no Android, o nome vem do texto acima do campo', async () => {
    Platform.OS = 'android'
    const tela = await renderizar(
      <>
        <Campo rotulo="Senha" valor="" aoMudar={() => {}} />
        <Campo rotulo="Horas" valor="27" aoMudar={() => {}} />
      </>,
    )
    const campos = todos(tela, 'TextInput')
    expect(campos.map(({ props }) => props.accessibilityLabel)).toEqual([undefined, undefined])
    expect(campos.map(nomeDe)).toEqual(['Senha', 'Horas'])
  })

  it('mostra o erro por escrito, não só na borda', async () => {
    const tela = await renderizar(
      <Campo rotulo="Horas" valor="27" aoMudar={() => {}} erro="Use até 24." />,
    )
    expect(estiloDe(todos(tela, 'TextInput')[0]!).borderColor).toBe(CORES.claro.perigo)
    expect(() => achar(tela, 'Text', 'Use até 24.')).not.toThrow()
  })

  it('anuncia o erro quando ele surge ou muda, uma vez só em cada sistema', async () => {
    function Horas() {
      const [valor, setValor] = useState('1')
      const erro = valor === '' ? 'Diga quantas.' : Number(valor) > 24 ? 'Use até 24.' : undefined
      return <Campo rotulo="Horas" valor={valor} aoMudar={setValor} erro={erro} />
    }
    const digitar = async (...valores: string[]) => {
      const tela = await renderizar(<Horas />)
      for (const valor of valores) {
        const { onChangeText } = todos(tela, 'TextInput')[0]!.props
        await act(async () => (onChangeText as (valor: string) => void)(valor))
      }
      return tela
    }

    await digitar('2')
    expect(sistema.anuncios).toEqual([])
    await digitar('27', '270', '')
    expect(sistema.anuncios).toEqual(['Use até 24.', 'Diga quantas.'])

    Platform.OS = 'android'
    const tela = await digitar('27')
    expect(sistema.anuncios).toHaveLength(2)
    const avisos = todos(tela, 'View').filter((no) => no.props.accessibilityLiveRegion === 'polite')
    expect(avisos.map(textoDe)).toEqual(['Use até 24.'])
  })

  it('a borda muda com o foco', async () => {
    const tela = await renderizar(<Campo rotulo="Horas" valor="" aoMudar={() => {}} />)
    const campo = todos(tela, 'TextInput')[0]!
    expect(estiloDe(campo).borderColor).toBe(CORES.claro.contorno)
    await act(async () => (campo.props.onFocus as () => void)())
    expect(estiloDe(todos(tela, 'TextInput')[0]!).borderColor).toBe(CORES.claro.destaque)
  })
})

describe('ListaDeOpcoes', () => {
  const opcoes = [
    { valor: 'sim', rotulo: 'Sim' },
    { valor: 'nao', rotulo: 'Não' },
  ] as const

  it('com uma escolha, troca a opção', async () => {
    const aoEscolher = vi.fn()
    const tela = await renderizar(
      <ListaDeOpcoes rotulo="Aconteceu?" opcoes={opcoes} escolhida="sim" aoEscolher={aoEscolher} />,
    )
    expect(todos(tela, 'Pressable').map(estaMarcada)).toEqual([true, false])
    await tocar(tela, 'Pressable', 'Não')
    expect(aoEscolher).toHaveBeenCalledWith('nao')
  })

  it('com várias, marca e desmarca', async () => {
    const aoEscolher = vi.fn()
    const tela = await renderizar(
      <ListaDeOpcoes
        varias
        rotulo="Quais?"
        opcoes={opcoes}
        escolhidas={['sim']}
        aoEscolher={aoEscolher}
      />,
    )
    expect(todos(tela, 'Pressable').map(estaMarcada)).toEqual([true, false])
    await tocar(tela, 'Pressable', 'Não')
    expect(aoEscolher).toHaveBeenLastCalledWith(['sim', 'nao'])
    await tocar(tela, 'Pressable', 'Sim')
    expect(aoEscolher).toHaveBeenLastCalledWith([])
  })
})

// No iPhone, o React Native diz “radio button”, “checkbox” e “checked” em inglês. Os papéis e estados do
// próprio VoiceOver saem no idioma do aparelho.
it.each([
  ['android', false, 'radio', { checked: true }],
  ['android', true, 'checkbox', { checked: true }],
  ['ios', false, 'button', { selected: true }],
  ['ios', true, 'switch', { checked: true }],
] as const)(
  'no %s, com várias: %s, a opção marcada é %s',
  async (sistemaAtual, varias, papel, estado) => {
    Platform.OS = sistemaAtual
    const lista = {
      rotulo: 'Quais?',
      opcoes: [{ valor: 'sim', rotulo: 'Sim' }],
      aoEscolher: () => {},
    }
    const tela = await renderizar(
      varias ? (
        <ListaDeOpcoes {...lista} varias escolhidas={['sim']} />
      ) : (
        <ListaDeOpcoes {...lista} escolhida="sim" />
      ),
    )
    const { accessibilityRole, accessibilityState } = achar(tela, 'Pressable', 'Sim').props
    expect([accessibilityRole, accessibilityState]).toEqual([papel, estado])
  },
)

describe('Alternador', () => {
  const montar = (props: Partial<Parameters<typeof Alternador>[0]>, aoMudar = () => {}) =>
    renderizar(<Alternador rotulo="Som" ligado={false} aoMudar={aoMudar} {...props} />)

  it('troca o valor e diz o estado ao leitor de tela', async () => {
    const aoMudar = vi.fn()
    const tela = await montar({}, aoMudar)
    expect(achar(tela, 'Pressable', 'Som').props).toMatchObject({
      accessibilityRole: 'switch',
      accessibilityState: { checked: false },
    })
    await tocar(tela, 'Pressable', 'Som')
    expect(aoMudar).toHaveBeenLastCalledWith(true)
    await tocar(await montar({ ligado: true }, aoMudar), 'Pressable', 'Som')
    expect(aoMudar).toHaveBeenLastCalledWith(false)
  })

  it('o estado aparece na posição da bolinha, não só na cor', async () => {
    const posicao = async (ligado: boolean) =>
      estiloDe(todos(await montar({ ligado }), 'View').at(-2)!).alignItems
    expect([await posicao(false), await posicao(true)]).toEqual(['flex-start', 'flex-end'])
  })

  it('desativado, não responde e explica o motivo', async () => {
    const { props } = achar(
      await montar({ desativado: true, ajuda: 'O aparelho reduz o movimento.' }),
      'Pressable',
      'Som',
    )
    expect(props).toMatchObject({
      disabled: true,
      accessibilityHint: 'O aparelho reduz o movimento.',
      accessibilityState: { disabled: true },
    })
  })
})

describe('Dialogo', () => {
  const montar = (visivel: boolean, aoFechar = () => {}) =>
    renderizar(
      <Dialogo visivel={visivel} titulo="Novo registro" textoFechar="Fechar" aoFechar={aoFechar}>
        {null}
      </Dialogo>,
    )

  it('só aparece quando visível', async () => {
    expect(todos(await montar(false), 'Modal')).toEqual([])
    expect(todos(await montar(true), 'Modal')).toHaveLength(1)
  })

  it('fecha pelo botão, pelo toque fora e pelo Voltar do Android', async () => {
    const aoFechar = vi.fn()
    const tela = await montar(true, aoFechar)
    await tocar(tela, 'Pressable', 'Fechar')
    await tocar(tela, 'Pressable', '')
    await act(async () => (todos(tela, 'Modal')[0]!.props.onRequestClose as () => void)())
    expect(aoFechar).toHaveBeenCalledTimes(3)
  })

  it('não se move com “reduzir movimento”', async () => {
    expect(todos(await montar(true), 'Modal')[0]!.props.animationType).toBe('fade')
    sistema.reduzirMovimento = true
    expect(todos(await montar(true), 'Modal')[0]!.props.animationType).toBe('none')
  })

  it('sobe pela borda no celular e fica no meio em tela larga', async () => {
    const posicao = async () =>
      estiloDe(todos(await montar(true), 'KeyboardAvoidingView')[0]!).justifyContent
    expect(await posicao()).toBe('flex-end')
    sistema.largura = 800
    expect(await posicao()).toBe('center')
  })
})

it('“reduzir movimento” vale até o aparelho responder e muda com o app aberto', async () => {
  const lidos: boolean[] = []
  function Leitura() {
    const reduzir = useReduzirMovimento()
    useEffect(() => void lidos.push(reduzir), [reduzir])
    return null
  }
  await renderizar(<Leitura />)
  expect(lidos).toEqual([true, false])
  await act(async () => mudarMovimentoDoAparelho(true))
  expect(lidos).toEqual([true, false, true])
})
