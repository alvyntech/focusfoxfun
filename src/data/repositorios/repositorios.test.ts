import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { AJUSTES_PADRAO } from '@/domain/ajustes'
import type { DadosDoRegistro } from '@/domain/registro'
import { criarRepositorios, type Repositorios } from '.'
import type { Conexao } from '../banco/conexao'
import { conexaoDeTeste } from '../banco/conexao-de-teste'
import { migrar } from '../banco/migrar'

let conexao: Conexao
let r: Repositorios
let hora: Date

const lia = { apelido: 'Lia', faixa: '2_a_3' } as const
const trio = ['bolhas-no-ar', 'uma-torre-a-dois', 'flor-que-se-abre']

// Em Ontário, a noite já é o dia seguinte em UTC. É onde um dia calculado errado aparece.
const fusoDeAntes = process.env.TZ
beforeAll(() => {
  process.env.TZ = 'America/Toronto'
})
afterAll(() => {
  if (fusoDeAntes === undefined) delete process.env.TZ
  else process.env.TZ = fusoDeAntes
})

const emToronto = (dia: string, horario: string) => new Date(`${dia}T${horario}:00-04:00`)

beforeEach(async () => {
  conexao = conexaoDeTeste()
  await migrar(conexao)
  let ultimoId = 0
  hora = emToronto('2026-06-10', '21:00')
  r = criarRepositorios(conexao, { novoId: () => `id-${++ultimoId}`, agora: () => hora })
  await r.perfil.guardar(lia)
})

const contar = async (tabela: string) =>
  (await conexao.getFirstAsync<{ n: number }>(`SELECT count(*) AS n FROM ${tabela}`, []))!.n

const almoco: DadosDoRegistro = {
  tema: 'alimentacao',
  dia: '2026-06-10',
  hora: '12:30',
  detalhes: { refeicao: 'almoco', como: 'provou' },
  observacao: 'Experimentou manga.',
}

async function fazerTrio() {
  await r.sessoes.comecar(trio)
  for (const posicao of [0, 1]) await r.sessoes.marcar(posicao, 'feita')
  return r.sessoes.marcar(2, 'feita')
}

describe('perfil', () => {
  it('não há perfil antes das boas-vindas', async () => {
    await conexao.runAsync('DELETE FROM perfil', [])
    expect(await r.perfil.ler()).toBeNull()
  })

  it('o apelido é opcional, e guardar de novo troca em vez de criar outro', async () => {
    await r.perfil.guardar({ apelido: '  ', faixa: '4_a_5' })
    expect(await r.perfil.ler()).toEqual({ apelido: null, faixa: '4_a_5' })
    expect(await contar('perfil')).toBe(1)
  })

  it('recusa uma faixa que não existe e um apelido longo demais', async () => {
    await expect(r.perfil.guardar({ ...lia, faixa: '6' as '4_a_5' })).rejects.toThrow('faixa')
    await expect(r.perfil.guardar({ ...lia, apelido: 'a'.repeat(19) })).rejects.toThrow('apelido')
    expect(await r.perfil.ler()).toEqual(lia)
  })

  it('trocar a faixa não apaga nada', async () => {
    await r.registros.criar(almoco)
    await r.perguntas.criar('O que vale anotar?')
    await r.microaulas.tentarHoje('siga-a-curiosidade')
    await r.ajustes.mudar({ som: true })
    await fazerTrio()
    const retrato = async () => [
      await r.registros.listar(),
      await r.perguntas.listar(),
      await r.sessoes.listar(),
      await r.microaulas.leituras(),
      await r.microaulas.ideiaDeHoje(),
      await r.ajustes.ler(),
    ]
    const antes = await retrato()

    for (const faixa of ['abaixo_de_2', '4_a_5', '2_a_3'] as const) {
      await r.perfil.guardar({ ...lia, faixa })
      expect(await retrato()).toEqual(antes)
    }
  })
})

describe('ajustes', () => {
  it('começam com o som desligado e em Ontário', async () => {
    expect(await r.ajustes.ler()).toEqual(AJUSTES_PADRAO)
    expect(AJUSTES_PADRAO).toEqual({ regiao: 'ontario', idiomaDoDocumento: null, som: false })
  })

  it('mudar um não mexe nos outros', async () => {
    await r.ajustes.mudar({ regiao: 'outro_lugar' })
    await r.ajustes.mudar({ idiomaDoDocumento: 'en-CA' })
    await r.ajustes.mudar({ som: true })
    expect(await r.ajustes.ler()).toEqual({
      regiao: 'outro_lugar',
      idiomaDoDocumento: 'en-CA',
      som: true,
    })
    await expect(r.ajustes.mudar({ regiao: 'brasil' as 'ontario' })).rejects.toThrow('regiao')
  })
})

describe('diário', () => {
  it('guarda, edita e apaga', async () => {
    const registro = await r.registros.criar(almoco)
    expect(await r.registros.porId(registro.id)).toEqual({ id: registro.id, ...almoco })

    const mudado = { ...almoco, hora: '13:00', detalhes: {}, observacao: null }
    await r.registros.editar(registro.id, mudado)
    expect(await r.registros.listar()).toEqual([{ id: registro.id, ...mudado }])

    await r.registros.apagar(registro.id)
    expect(await contar('registro')).toBe(0)
    await expect(r.registros.editar(registro.id, mudado)).rejects.toThrow('não existe mais')
  })

  it('lista do mais novo para o mais antigo e filtra por tema e período', async () => {
    const criar = (dia: string, horario: string, tema: 'sono' | 'momento_bom' = 'sono') =>
      r.registros.criar({ tema, dia, hora: horario, detalhes: {}, observacao: null })
    const b = await criar('2026-06-09', '20:00')
    const c = await criar('2026-05-28', '07:00', 'momento_bom')
    const a = await criar('2026-06-10', '07:30', 'momento_bom')
    const d = await criar('2026-05-27', '23:59')
    const ids = async (filtro?: Parameters<typeof r.registros.listar>[0]) =>
      (await r.registros.listar(filtro)).map(({ id }) => id)

    expect(await ids()).toEqual([a.id, b.id, c.id, d.id])
    expect(await ids({ tema: 'momento_bom' })).toEqual([a.id, c.id])
    expect(await ids({ de: '2026-05-28', ate: '2026-06-09' })).toEqual([b.id, c.id])
    expect(await ids({ tema: 'sono', de: '2026-05-28' })).toEqual([b.id])
  })

  it('o que não pode ser guardado não chega ao banco', async () => {
    await expect(r.registros.criar({ ...almoco, dia: '2026-02-30' })).rejects.toThrow('dia')
    expect(await contar('registro')).toBe(0)
  })
})

describe('perguntas', () => {
  it('ficam na ordem em que entraram, com edição e exclusão', async () => {
    const primeira = await r.perguntas.criar('Quem pode nos orientar?')
    const segunda = await r.perguntas.criar('O que vale anotar?')
    await r.perguntas.editar(primeira.id, 'Quem orienta a família?')
    await r.perguntas.apagar(segunda.id)
    const terceira = await r.perguntas.criar(' Quanto tempo demora? ')
    expect(await r.perguntas.listar()).toEqual([
      { id: primeira.id, texto: 'Quem orienta a família?' },
      { id: terceira.id, texto: 'Quanto tempo demora?' },
    ])
    await expect(r.perguntas.criar('  ')).rejects.toThrow('pergunta')
  })
})

describe('sessões', () => {
  it('volta de onde parou', async () => {
    await r.sessoes.comecar(trio)
    await r.sessoes.marcar(0, 'pulada')
    expect(await r.sessoes.emAndamento()).toEqual({
      dia: '2026-06-10',
      daVez: 1,
      etapas: [
        { brincadeira: trio[0], situacao: 'pulada' },
        { brincadeira: trio[1], situacao: 'a_fazer' },
        { brincadeira: trio[2], situacao: 'a_fazer' },
      ],
    })
    expect(await r.sessoes.listar()).toEqual([])
    expect(await r.sessoes.houveHoje()).toBe(false)
  })

  it('termina depois da terceira e guarda só as feitas', async () => {
    await r.sessoes.comecar(trio)
    await r.sessoes.marcar(0, 'feita')
    await r.sessoes.marcar(1, 'pulada')
    const passo = await r.sessoes.marcar(2, 'feita')
    const guardada = { dia: '2026-06-10', brincadeiras: [trio[0], trio[2]] }
    expect(passo).toMatchObject({ tipo: 'terminou', guardada })
    expect(await r.sessoes.listar()).toMatchObject([guardada])
    expect(await r.sessoes.emAndamento()).toBeNull()
    expect(await r.sessoes.houveHoje()).toBe(true)
    hora = emToronto('2026-06-11', '09:00')
    expect(await r.sessoes.houveHoje()).toBe(false)
  })

  it('pular as três também termina, e nada é guardado', async () => {
    await r.sessoes.comecar(trio)
    await r.sessoes.marcar(0, 'pulada')
    await r.sessoes.marcar(1, 'pulada')
    expect(await r.sessoes.marcar(2, 'pulada')).toEqual({ tipo: 'terminou', guardada: null })
    expect(await contar('sessao')).toBe(0)
    expect(await contar('etapa_em_andamento')).toBe(0)
  })

  it('parar no meio guarda só se alguma foi feita', async () => {
    await r.sessoes.comecar(trio)
    expect(await r.sessoes.encerrar()).toBeNull()
    expect(await contar('sessao')).toBe(0)

    await r.sessoes.comecar(trio)
    await r.sessoes.marcar(0, 'feita')
    expect(await r.sessoes.encerrar()).toMatchObject({ brincadeiras: [trio[0]] })
    expect(await r.sessoes.encerrar()).toBeNull()
  })

  it('pertence ao dia em que começou, no fuso do aparelho', async () => {
    hora = emToronto('2026-06-10', '23:58')
    await r.sessoes.comecar(trio)
    hora = emToronto('2026-06-11', '00:06')
    await r.sessoes.marcar(0, 'feita')
    expect(await r.sessoes.encerrar()).toMatchObject({ dia: '2026-06-10' })
    expect(await r.sessoes.houveHoje()).toBe(false)
  })

  it('dois toques rápidos no mesmo botão não pulam a brincadeira seguinte', async () => {
    await r.sessoes.comecar(trio)
    await Promise.all([r.sessoes.marcar(0, 'feita'), r.sessoes.marcar(0, 'feita')])
    expect(await r.sessoes.emAndamento()).toMatchObject({ daVez: 1 })
  })

  it('começar outra encerra a que ficou aberta', async () => {
    await r.sessoes.comecar(trio)
    await r.sessoes.marcar(0, 'feita')
    await r.sessoes.comecar([...trio].reverse())
    expect(await r.sessoes.listar()).toMatchObject([{ brincadeiras: [trio[0]] }])
    expect(await r.sessoes.emAndamento()).toMatchObject({ daVez: 0 })
  })

  it.each([[[]], [trio.slice(1)], [[trio[0]!, trio[0]!, trio[1]!]], [['', trio[0]!, trio[1]!]]])(
    'recusa um grupo que não seja de três brincadeiras diferentes: %j',
    async (ids) => {
      await expect(r.sessoes.comecar(ids)).rejects.toThrow('brincadeiras')
    },
  )

  it('abaixo de 2 anos, não começa nem retoma', async () => {
    await r.sessoes.comecar(trio)
    await r.sessoes.marcar(0, 'feita')
    await r.perfil.guardar({ ...lia, faixa: 'abaixo_de_2' })
    expect(await r.sessoes.emAndamento()).toBeNull()
    expect(await r.sessoes.listar()).toHaveLength(1)
    await expect(r.sessoes.comecar(trio)).rejects.toThrow('faixa')
  })

  it('lista por período, da mais nova para a mais antiga', async () => {
    for (const dia of ['2026-06-08', '2026-06-10', '2026-06-09']) {
      hora = emToronto(dia, '10:00')
      await fazerTrio()
    }
    const dias = async (periodo = {}) => (await r.sessoes.listar(periodo)).map(({ dia }) => dia)
    expect(await dias()).toEqual(['2026-06-10', '2026-06-09', '2026-06-08'])
    expect(await dias({ de: '2026-06-09' })).toEqual(['2026-06-10', '2026-06-09'])
  })
})

describe('microaulas', () => {
  it('“só li” anota a leitura e não cria uma ideia', async () => {
    await r.microaulas.marcarLida('siga-a-curiosidade')
    await r.microaulas.marcarLida('siga-a-curiosidade')
    expect(await r.microaulas.ideiaDeHoje()).toBeNull()
    expect(await r.microaulas.leituras()).toEqual([
      { microaula: 'siga-a-curiosidade', dia: '2026-06-10' },
    ])
  })

  it('“vou tentar hoje” substitui a ideia, que some à meia-noite', async () => {
    await r.microaulas.tentarHoje('uma')
    await r.microaulas.tentarHoje('outra')
    expect(await contar('ideia_de_hoje')).toBe(1)
    hora = emToronto('2026-06-10', '23:59')
    expect(await r.microaulas.ideiaDeHoje()).toBe('outra')
    hora = emToronto('2026-06-11', '00:00')
    expect(await r.microaulas.ideiaDeHoje()).toBeNull()
    expect(await contar('ideia_de_hoje')).toBe(0)
    expect(await r.microaulas.leituras()).toHaveLength(2)
  })

  it('tirar a ideia não deixa histórico', async () => {
    await r.microaulas.tentarHoje('uma')
    await r.microaulas.tirarIdeia()
    expect(await contar('ideia_de_hoje')).toBe(0)
  })
})

it('os dias de uso vêm de registro escrito, sessão e microaula, sem repetir', async () => {
  // Escrito no dia 8, sobre o dia 1: conta o dia 8.
  hora = emToronto('2026-06-08', '22:00')
  await r.registros.criar({ ...almoco, dia: '2026-06-01' })
  await r.microaulas.marcarLida('uma')
  hora = emToronto('2026-06-10', '10:00')
  await fazerTrio()
  hora = emToronto('2026-06-12', '10:00')
  await r.microaulas.marcarLida('uma')
  hora = emToronto('2026-06-13', '10:00')
  await r.sessoes.comecar(trio)
  await r.sessoes.encerrar()

  expect(await r.uso.dias('2026-06-01', '2026-06-30')).toEqual([
    '2026-06-08',
    '2026-06-10',
    '2026-06-12',
  ])
  expect(await r.uso.dias('2026-06-09', '2026-06-10')).toEqual(['2026-06-10'])
})

describe('exportação', () => {
  it('leva todas as sessões, também abaixo de 2 anos, com as listas em ordem', async () => {
    await r.perfil.guardar(lia)
    for (const dia of ['2024-01-05', '2026-06-09']) {
      hora = emToronto(dia, '10:00')
      await fazerTrio()
      await r.registros.criar({ ...almoco, dia })
    }
    await r.perguntas.criar('Primeira?')
    await r.perguntas.criar('Segunda?')
    await r.perfil.guardar({ ...lia, faixa: 'abaixo_de_2' })

    const tudo = await r.exportacao.ler()
    expect(tudo.sessoes.map(({ dia, brincadeiras }) => [dia, brincadeiras])).toEqual([
      ['2024-01-05', trio],
      ['2026-06-09', trio],
    ])
    expect(tudo.registros.map(({ dia }) => dia)).toEqual(['2024-01-05', '2026-06-09'])
    expect(tudo.registros[0]).toMatchObject({ ...almoco, dia: '2024-01-05' })
    expect(tudo.perguntas).toEqual(['Primeira?', 'Segunda?'])
  })

  it('leva a sessão aberta e a ideia de hoje, e não a de ontem', async () => {
    await r.perfil.guardar(lia)
    hora = emToronto('2026-06-09', '10:00')
    await r.sessoes.comecar(trio)
    await r.sessoes.marcar(0, 'pulada')
    await r.microaulas.tentarHoje('siga-a-curiosidade')
    const hoje = await r.exportacao.ler()
    expect(hoje.sessaoEmAndamento?.etapas.map(({ situacao }) => situacao)).toEqual([
      ...['pulada', 'a_fazer', 'a_fazer'],
    ])
    expect(hoje.ideiaDeHoje).toEqual({ microaula: 'siga-a-curiosidade', dia: '2026-06-09' })

    hora = emToronto('2026-06-10', '10:00')
    expect((await r.exportacao.ler()).ideiaDeHoje).toBeNull()
  })

  it('antes das boas-vindas, não há perfil, e os ajustes são os de fábrica', async () => {
    await conexao.runAsync('DELETE FROM perfil', [])
    expect(await r.exportacao.ler()).toMatchObject({
      ...{ perfil: null, ajustes: { regiao: 'ontario', som: false }, registros: [], sessoes: [] },
    })
  })
})
