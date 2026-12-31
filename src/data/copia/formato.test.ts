import { createDecipheriv, scryptSync } from 'node:crypto'
import { expect, it } from 'vitest'

import { conexaoDeTeste } from '../banco/conexao-de-teste'
import { abrirCopia } from './copia'
import { escreverCabecalho, lerCabecalho } from './formato'

/**
 * Uma cópia fictícia no formato 1, com o banco na versão 1. Não mude nem gere de novo: é como as cópias
 * que as famílias já guardaram, e todo app novo precisa abri-la.
 */
const COPIA_DO_FORMATO_1 = Buffer.from(
  `
  UElQQUxJARAIAt+QVS8EtTp6mkWa96LuWDirzufEJk8BJqFpJgQAAASOJ1P28avZp6XhoHfH4+k/UumLzyvYAfy/VQpwalh0
  MoxjE8tGYfBGGo+ukyYJG2tvUOaVlaVH8KijPnK798wa/OQJwbGLB6668wGL/JMgOuTV3QTljSeKR4lk/71oXtGWOUi5mcCb
  x5WwKcTGjPSarRWpc/tBqViOdOrGHkCkOSyddCNOWkThw7BnrrCbRW7c2LWBcY5Ik7W1RC3WVJlXhxedvA3I3tm2BXyzb7gQ
  x+V16fjnlk9sQ/nrOJOCTsIRBzaUXnozbDjymz24n4B0InWutCa19MCxNNzGK9gGixoeRiqyyUwttb4EnIQFGupJsUz3gzti
  cdSwCfS3n0vpfFmFgR2Rg9BQW9LTfzcY9sHlCobA6vpFa2gdvnUReV5apEj8qAofTqA8iZ/Wa32vTpzp2HTHzYRePCjrA6Gk
  ZXkosjY7tyIO1lKWloh8fYwlFOY+x6/961SahpmnGB+LOZeGS3B3iVMcuWUIaiQjiCnWxIUFAJ5niWD3MpVDPJhLiLBUGHwT
  5yOWaRHvoTLkPqZZyLQcV4uvVSc/+2T4CSsyE4JE0gDoePvYzGp15K7eKOzZuKZ+Rqd8Mp7DxD28SkS9nofgJcDqyF9vNkGW
  tnQv9wovObmro55iMs2BSrPfCj9Cixu1iSA/MVLXDSDXBCfYuRn9ZvPEsz4n8Fp416munW3HugvbPa6KhXqrehgE1BRDBjWd
  YrSb8mzWW2uS+1evUPZGmST533SfMcFzH7s6F46iz6o7Gw6Zy30ev5jo4eknGP9Y+Je3fKJqr1NDMMi/CaeXs6YD0+Gdnzuw
  LABo8yYm11PANZ+p33EQoiVgF+KHvuDwN7DNSpxqtQ/S3AWmfKEp1lCDFTsMFQP85M4TcQy9Yw8vAmpu5EydgIdL2aPb+pGO
  q/iMzV43C85M22FQiYtOMWLJvNx8bhetxks7l9iLqpGNQUYxWe+rH0E0fx78um6Cfi8RlpAoSHvgzuz4WG09IAG02OP8UEm5
  /zE/EwKmUVF7GCTBq7beUurs7192U1fJ6ov5NCvonfkZSR9oRbGlxEg7ulHaRbdNoo63/yFTgAECjXKmArNDCaZFxH0Oe5/0
  lUcLWRvVT0jOVVT63ILMrKqQywJFUb+fETD2YLRW7xA9oScf8kk8etPG01IOVSZGwpuaIQvbFFtsWXSNGJFhkJeXvDweXeco
  KytuV864VQpvOs2OrmLFLACjBqIPcN6l+5k7RK484MFyqM86sKg8hO7JmGHLGBG5qyPIz4qmGwWUWjuntOiqkof4Fnp+rZ5y
  x50HNPBrQ17fnzea6pFhL/nOVXfqBE7CO+h5haiMxXnGfbMKLz7AwcI5vBZGvKFkmTQ4N7KFdoQfkSq4BDgAMmrARQic1mSA
  I/3vFLBN9qoh0WtUW1g8gqYSotCfODAqDsri/cZwuTT5YQ9y7VI2xqw7YxWkiulZmROQJDDhbV+kkVB/PAhWf2i/dNJIinJA
  lyfianjwIIK5TXOJTIvXz8FlafP7B9t7+v5/RRPO5IC6CgDHnvcpyoC7jDG42hBgIKg2RHk7ONVyl5NGiiwAMtn5V0sv2Bf6
`,
  'base64',
)
const SENHA = 'maçã no telhado'

it('uma cópia guardada no formato 1 ainda abre', async () => {
  const { criadaEm, resumo, tabelas } = await abrirCopia(
    new Uint8Array(COPIA_DO_FORMATO_1),
    SENHA,
    async () => conexaoDeTeste(),
  )
  expect(criadaEm).toBe('2026-03-10T15:00:00.000Z')
  expect(resumo).toEqual({
    ...{ apelido: 'Lia', faixa: '2_a_3' },
    ...{ registros: 1, perguntas: 1, sessoes: 1, microaulas: 1 },
  })
  expect(tabelas).toMatchObject({
    ajustes: [{ regiao: 'outro_lugar', idioma_do_documento: 'en-CA', som: 1 }],
    registro: [
      {
        ...{ tema: 'alimentacao', dia: '2026-03-09', hora: '12:30' },
        observacao: 'Provou a maçã e pediu “mais”.',
      },
    ],
    pergunta: [{ texto: 'Quem pode orientar a família?' }],
    brincadeira_feita: [{ brincadeira: 'bolhas' }],
    etapa_em_andamento: [{ situacao: 'pulada' }, { situacao: 'a_fazer' }, { situacao: 'a_fazer' }],
    ideia_de_hoje: [{ microaula: 'uma-microaula' }],
  })
})

// Lê o arquivo só com o que está escrito no ADR 0009, sem usar o código do app.
it('o arquivo segue o formato descrito, e o cabeçalho faz parte do que é conferido', () => {
  const arquivo = COPIA_DO_FORMATO_1
  expect(arquivo.toString('latin1', 0, 6)).toBe('PIPALI')
  expect([...arquivo.subarray(6, 10)]).toEqual([1, 16, 8, 2])
  expect(arquivo.readUInt32BE(38)).toBe(arquivo.length - 42 - 16)

  const chave = scryptSync(SENHA.normalize('NFKC'), arquivo.subarray(10, 26), 32, {
    ...{ N: 2 ** 16, r: 8, p: 2, maxmem: 2 ** 28 },
  })
  const decifrar = (cabecalho: Buffer) => {
    const cifra = createDecipheriv('aes-256-gcm', chave, arquivo.subarray(26, 38))
    cifra.setAAD(cabecalho)
    cifra.setAuthTag(arquivo.subarray(-16))
    return cifra.update(arquivo.subarray(42, -16), undefined, 'utf8') + cifra.final('utf8')
  }
  expect(JSON.parse(decifrar(arquivo.subarray(0, 42)))).toMatchObject({ versao: 1 })
  expect(() => decifrar(Buffer.alloc(42))).toThrow()
})

it('lê o cabeçalho que escreveu, mesmo de um pedaço de um arquivo maior', () => {
  const cabecalho = {
    custo: { log2N: 15, r: 8, p: 3 },
    sal: new Uint8Array(16).fill(7),
    vetor: new Uint8Array(12).fill(9),
    tamanho: 300,
  }
  const maior = new Uint8Array(5 + 42 + 300 + 16)
  maior.set(escreverCabecalho(cabecalho), 5)
  expect(lerCabecalho(maior.subarray(5))).toEqual(cabecalho)
})
