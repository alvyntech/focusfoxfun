import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { MIGRACOES } from '@/data/banco/migracoes'
import {
  abrirApp,
  abrirLink,
  consultar,
  escrever,
  executar,
  fecharApp,
  reinstalar,
  textoNaTela,
  tocar,
  voltarNoAndroid,
} from '../apoio/app'
import { mudarIdiomasDoAparelho } from '../apoio/expo-localization'
import { Platform } from '../apoio/react-native'

// Os dois caminhos de docs/prd-focusfoxfun.md e a atualização, pelos toques que a família daria. Só o que é
// fictício entra aqui.
const HOJE = '2026-03-10'
const APELIDO = 'Lia'
const NOTA = 'Riu quando a pipa subiu, às 10h. Voilà!'
const PERGUNTA = 'Quem pode nos orientar enquanto esperamos?'

beforeEach(async () => {
  await reinstalar()
  mudarIdiomasDoAparelho('pt-BR')
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 2, 10, 15, 30) })
})
afterAll(async () => {
  await reinstalar()
  vi.useRealTimers()
})

async function passarPelasBoasVindas(faixa: string) {
  await abrirApp()
  await tocar('Começar')
  await escrever('Apelido (opcional)', APELIDO)
  await tocar(faixa)
  await tocar('Continuar')
  await tocar('Abrir o app')
  expect(textoNaTela()).toContain('Olá, família!')
}

async function anotarUmMomentoBom() {
  await tocar('Momento bom')
  await tocar('Brincadeira')
  await escrever('Observação (opcional)', NOTA)
  await tocar('Salvar')
  // A anotação leva ao Diário.
  expect(textoNaTela()).toContain('Registro salvo.')
  expect(textoNaTela()).toContain(NOTA)
}

async function perguntar() {
  await tocar('Resumo')
  await escrever('Nova pergunta', PERGUNTA)
  await tocar('Adicionar')
  expect(textoNaTela()).not.toContain('Nenhuma pergunta ainda.')
}

const vezes = (texto: string) => textoNaTela().split(texto).length - 1

describe('adulto com bebê', () => {
  beforeEach(() => passarPelasBoasVindas('Menos de 2 anos'))

  it('lê uma microaula, escolhe “Só li”, anota um momento bom e leva uma pergunta', async () => {
    expect(textoNaTela()).toContain('Nesta idade, só o adulto usa o app.')
    expect(textoNaTela()).not.toMatch(/Juntos|Brincadeira|brincadeira|Sessão/)

    await tocar('Ler a microaula')
    for (const passo of [1, 2, 3]) {
      expect(textoNaTela()).toContain(`Passo ${passo} de 3`)
      await tocar('Continuar')
    }
    await tocar('Só li')
    expect(textoNaTela()).toContain('Olá, família!')
    expect(textoNaTela()).not.toContain('Ideia de hoje')
    expect(await consultar('SELECT * FROM microaula_lida')).toEqual([
      { microaula: 'siga-a-curiosidade', dia: HOJE },
    ])
    expect(await consultar('SELECT * FROM ideia_de_hoje')).toEqual([])

    await anotarUmMomentoBom()
    expect(await consultar('SELECT tema, dia, hora, detalhes, observacao FROM registro')).toEqual([
      {
        ...{ tema: 'momento_bom', dia: HOJE, hora: '15:30' },
        ...{ detalhes: '{"contexto":"brincadeira"}', observacao: NOTA },
      },
    ])

    await perguntar()
    // Na lista de perguntas e na prévia da folha.
    expect(vezes(PERGUNTA)).toBe(2)
    expect(textoNaTela()).toContain(NOTA)

    await fecharApp()
    await abrirApp({ link: 'focusfoxfun:///resumo' })
    expect(vezes(PERGUNTA)).toBe(2)
  })

  it.each(['juntos', 'sessao'])('um link para /%s volta ao início', async (rota) => {
    await abrirLink(`focusfoxfun:///${rota}`)
    expect(textoNaTela()).toContain('Olá, família!')
    await fecharApp()
    await abrirApp({ link: `focusfoxfun:///${rota}` })
    expect(textoNaTela()).toContain('Olá, família!')
    expect(textoNaTela()).not.toContain('Juntos')
  })
})

describe('adulto e criança de 3 anos', () => {
  beforeEach(() => passarPelasBoasVindas('2 a 3 anos'))

  /** Deixa “Uma torre a dois” em primeiro lugar. */
  async function comecarPelaTorre() {
    await tocar('Ver brincadeiras')
    await tocar('Bolhas no ar, 1 de 3')
    expect(textoNaTela()).toContain('Selecionadas: 2 de 3')
    await tocar('Cadê a raposa?')
    await tocar('Começar agora')
    expect(textoNaTela()).toContain('Brincadeira 1 de 3')
    expect(textoNaTela()).toContain('Uma torre a dois')
  }

  it('faz uma brincadeira, pula outra e encerra; depois revê o diário e troca o idioma do resumo', async () => {
    await comecarPelaTorre()
    // Durante a sessão não há abas nem diário.
    expect(textoNaTela()).not.toMatch(/Diário|Microaulas|Resumo/)

    await tocar('Próxima brincadeira')
    expect(textoNaTela()).toContain('Brincadeira 2 de 3')
    await tocar('Pular brincadeira')
    expect(textoNaTela()).toContain('Brincadeira 3 de 3')
    await tocar('Encerrar a sessão')
    expect(textoNaTela()).toContain('Agora, longe da tela')
    await tocar('Voltar ao início')
    expect(textoNaTela()).toContain('Olá, família!')

    expect(await consultar('SELECT dia FROM sessao')).toEqual([{ dia: HOJE }])
    expect(await consultar('SELECT posicao, brincadeira FROM brincadeira_feita')).toEqual([
      { posicao: 0, brincadeira: 'uma-torre-a-dois' },
    ])
    expect(await consultar('SELECT * FROM sessao_em_andamento')).toEqual([])

    await anotarUmMomentoBom()
    await perguntar()
    expect(textoNaTela()).toContain('Resumo para a consulta')
    await tocar('English (Canada)')

    // A folha muda de idioma. A tela e o que a família escreveu, não.
    const depois = textoNaTela()
    expect(depois).toContain('Appointment summary')
    expect(depois).toContain('Good moment: 1')
    expect(depois).not.toContain('Resumo para a consulta')
    expect(depois).toContain('Idioma do resumo')
    expect(depois).toContain(NOTA)
    expect(vezes(PERGUNTA)).toBe(2)
    // A sessão não vai para a consulta.
    expect(depois).not.toMatch(/torre|tower/i)
  })

  it('fechar o app no meio da sessão guarda a brincadeira da vez', async () => {
    await comecarPelaTorre()
    await tocar('Próxima brincadeira')
    await fecharApp()
    await abrirApp()
    expect(textoNaTela()).toContain('Sessão em andamento\nBrincadeira 2 de 3')
    await tocar('Continuar a sessão')
    expect(textoNaTela()).toContain('Brincadeira 2 de 3')
    expect(textoNaTela()).toContain('Flor que se abre')
  })

  if (Platform.OS === 'android') {
    it('o Voltar pausa a sessão em vez de sair dela', async () => {
      await comecarPelaTorre()
      expect(await voltarNoAndroid()).toBe(true)
      expect(textoNaTela()).toContain('Podemos esperar.')
      await tocar('Retomar')
      expect(textoNaTela()).toContain('Brincadeira 1 de 3')
    })

    it('o Voltar em outra aba leva ao início e, dali, sai do app', async () => {
      await tocar('Resumo')
      expect(await voltarNoAndroid()).toBe(true)
      expect(textoNaTela()).toContain('Olá, família!')
      expect(await voltarNoAndroid()).toBe(false)
    })
  }

  it.each([
    ['uma microaula que não existe', '/microaula/nao-existe', 'Microaulas'],
    ['um endereço que não existe', '/nao-existe', 'Olá, família!'],
  ])('um link para %s usa as abas que já estavam abertas', async (_nome, rota, titulo) => {
    await tocar('Diário')
    await abrirLink(`focusfoxfun://${rota}`)
    expect(textoNaTela()).toContain(titulo)
    if (Platform.OS === 'android') {
      // De uma aba, o Voltar leva ao início. Dali, sai do app.
      if (titulo === 'Microaulas') expect(await voltarNoAndroid()).toBe(true)
      expect(textoNaTela()).toContain('Olá, família!')
      expect(await voltarNoAndroid()).toBe(false)
    }

    await fecharApp()
    await abrirApp({ link: `focusfoxfun://${rota}` })
    expect(textoNaTela()).toContain(titulo)
    if (Platform.OS === 'android') {
      if (titulo === 'Microaulas') expect(await voltarNoAndroid()).toBe(true)
      expect(textoNaTela()).toContain('Olá, família!')
      expect(await voltarNoAndroid()).toBe(false)
    }
  })

  it('mudar para menos de 2 anos fecha o caminho de volta à sessão e mantém o diário', async () => {
    await anotarUmMomentoBom()
    await tocar('Início')
    await comecarPelaTorre()
    await abrirLink('focusfoxfun:///ajustes')
    await tocar('Mudar perfil')
    await tocar('Menos de 2 anos')
    await tocar('Salvar')
    await tocar('Voltar')
    expect(textoNaTela()).toContain('Olá, família!')
    expect(textoNaTela()).not.toMatch(/Juntos|Brincadeira \d/)
    await tocar('Diário')
    expect(textoNaTela()).toContain(NOTA)
  })
})

describe('atualizar o app com dados existentes', () => {
  /**
   * O que uma família fictícia tinha na primeira versão do banco. Não mude quando o banco mudar: é o que
   * estará nos aparelhos. “aviao-de-papel” é uma brincadeira que saiu do catálogo.
   */
  const NA_VERSAO_1 = `
    INSERT INTO perfil VALUES (1, 'Lia', '2_a_3');
    INSERT INTO ajustes VALUES (1, 'outro_lugar', 'en-CA', 0);
    INSERT INTO registro VALUES ('r1', 'sono', '2026-03-09', '07:30', '{"como":"acordou"}', 'Acordou cantando.',
      '2026-03-09', '2026-03-09T11:31:00.000Z');
    INSERT INTO pergunta VALUES ('p1', '${PERGUNTA}', 1);
    INSERT INTO sessao VALUES ('s1', '2026-03-08', '2026-03-08T22:00:00.000Z');
    INSERT INTO brincadeira_feita VALUES ('s1', 0, 'bolhas');
    INSERT INTO sessao_em_andamento VALUES (1, '2026-03-10', '2026-03-10T14:00:00.000Z');
    INSERT INTO etapa_em_andamento VALUES (1, 0, 'bolhas', 'feita'), (1, 1, 'aviao-de-papel', 'a_fazer'),
      (1, 2, 'uma-torre-a-dois', 'a_fazer');
    INSERT INTO microaula_lida VALUES ('siga-a-curiosidade', '2026-03-09');
    INSERT INTO ideia_de_hoje VALUES (1, 'de-tempo-para-responder', '2026-03-10');
  `
  const VERSAO_1 = MIGRACOES.slice(0, 1)

  /** Uma mudança futura de mentira, do tipo mais arriscado: refaz a tabela do diário. */
  const REFAZER_REGISTRO = `
    CREATE TABLE registro_novo (
      id TEXT PRIMARY KEY NOT NULL, tema TEXT NOT NULL, dia TEXT NOT NULL, hora TEXT NOT NULL,
      detalhes TEXT NOT NULL, observacao TEXT, escrito_no_dia TEXT NOT NULL, criado_em TEXT NOT NULL,
      campo_novo TEXT
    ) STRICT;
    INSERT INTO registro_novo SELECT *, NULL FROM registro;
    DROP TABLE registro;
    ALTER TABLE registro_novo RENAME TO registro;
  `

  it.each([
    ['esta versão', MIGRACOES],
    ['uma versão que muda o banco', [...MIGRACOES, REFAZER_REGISTRO]],
  ])('de um banco da versão 1 para %s, tudo continua', async (_nome, versao) => {
    await abrirApp({ versao: VERSAO_1 })
    await executar(NA_VERSAO_1)
    await fecharApp()

    await abrirApp({ versao })
    expect(await consultar('PRAGMA user_version')).toEqual([{ user_version: versao.length }])
    // Sem boas-vindas: o perfil continua.
    const inicio = textoNaTela()
    expect(inicio).toContain('Olá, família!')
    expect(inicio).toContain('Dê tempo para responder')
    expect(inicio).toContain('Ideia de hoje')
    expect(inicio).toContain('Sessão em andamento\nBrincadeira 2 de 3')

    // A brincadeira da vez saiu do catálogo. Dá para pular, e a seguinte abre.
    await tocar('Continuar a sessão')
    expect(textoNaTela()).toContain('Esta brincadeira não está disponível agora.')
    await tocar('Pular brincadeira')
    expect(textoNaTela()).toContain('Uma torre a dois')
    await tocar('Terminamos')
    await tocar('Voltar ao início')

    await tocar('Diário')
    expect(textoNaTela()).toContain('Acordou cantando.')
    await tocar('Resumo')
    expect(textoNaTela()).toContain('Appointment summary')
    expect(textoNaTela()).toContain(PERGUNTA)
    expect(textoNaTela()).toContain('Sleep: 1')

    await abrirLink('focusfoxfun:///ajustes')
    expect(textoNaTela()).toContain('Lia')
    expect(textoNaTela()).toContain('2 a 3 anos')
    expect(await consultar('SELECT regiao, som FROM ajustes')).toEqual([
      { regiao: 'outro_lugar', som: 0 },
    ])
    expect(await consultar('SELECT COUNT(*) AS sessoes FROM sessao')).toEqual([{ sessoes: 2 }])

    // E o app atualizado continua guardando.
    await tocar('Voltar')
    await tocar('Início')
    await anotarUmMomentoBom()
    expect(textoNaTela()).toContain('Acordou cantando.')
  })
})
