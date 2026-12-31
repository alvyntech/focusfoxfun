import { createDecipheriv, scryptSync } from 'node:crypto'
import { expect, it } from 'vitest'

import { conexaoDeTeste } from '../banco/conexao-de-teste'
import { abrirCopia } from './copia'
import { escreverCabecalho, lerCabecalho } from './formato'

/**
 * Uma cópia fictícia no formato 1, com o banco na versão 1. Só foi refeita em 31/12/2026, com o nome
 * novo do app, quando ninguém tinha cópia guardada. A partir daí, não mude nem gere de novo: é como as cópias
 * que as famílias já guardaram, e todo app novo precisa abri-la.
 */
const COPIA_DO_FORMATO_1 = Buffer.from(
  `
  Rk9YRlVOARAIAnHH2fOM4k74SAYrnkVWL2n0b8xT5lLBQ6d/+FIAAASOqPFeEGDhQODzrX7x5TyoUUVd0hlJ8b2fOOKJB19S
  K+vZDzPdEr3k49zhc+LdHyY+lGCsBrDEmMu9OCgbeAxm83lkQcnos5k++nNoUYpSeOvaYYahU0/stMJZfidTPjRPfpOxJPGs
  rpkCMY688QJv+AvPPpajluo6yuxSaJbQYAaABCsCbsPtu0k4Ritta+Mb5WwaM6oLh6EG6riIE543Aje+sI3C1yQgVeG8vypc
  kZBMK1G2VWdr2KSmnco7kxmoo2I69ohtThytYJvLXfHHFpkipk6P5WYbOTD7YaT9RL3ijyG6qFSQWmHp0PDXgYl8hyJZiPDn
  KOXYgULo9xr9b/wOmLsPHEoiQLMEcBAVG3tS4C2F+o7NXpl1RhA03fN2TGP/pJ+25v+ssfw6d5P/tibiUAyXzNb7xT5Kcs83
  rOedKs1JVRdbujvctcIoImfNzDl/ggsVQ1qrz4ysGdxhM8+WNA9Mgfmpqpj6gPq+uqkVtApbay1Yx8TxRBUg6j+8Gr66kznV
  KYluD9CFOWw7ChuAKscSWRaeev24D+1kXdQFWS3KZXudkDvB/wbxOTWpa2PuBPId4rEYZ/nDT0q2GVjIS2ncUAe+8aJPiNrx
  YhJJ84oyCG9rbvreCL8LhgoMz0i4thAvwjupYagyCp9fWawCUVcCr8Et0al0vmx5b0D2+VC/DWqvDR900vNNtQCKmBBz5RvV
  16Wa/AxxIxdomZ1FrlnlLJzKx+BpC7ciCuN/MQMILDIuIOD+43mBozoib59b1LNjbHfw5ngm+72KsWoIUxpNLxn2iaVRAwhj
  hWk7KKNBHTQhBWKJs+y3s3ERfqLcnnklShdpu2Lva8P3DCafyVpYbGw9Ex8Ox2+jARiyz/hTpB8SH9YI1nQ9qmafwb3JCy3n
  yiC51GdtHDPQBZMDIJzL8ayJ+4zmoJCVGp6EZND3MMPIwlQrqmz7gz5KYaVD2s0ugEOyoP21NfQ11PPGiKMqobFMxkzy2+5R
  66megzJ0uoj68EkzfaD071hrk4Pp5GCMEnNcLD+7wAehvmrQ5GsJ1SdkW9/Gh7WNCJgEdGq5otp7XHrZLCbxGroh8gaA/FTH
  AjIjvbQUEF4pqdK0UGGHe/hi7STFPMYZhhTTNOVqKyvTcL1JUqV6SQWRwMfeP712pIs5uMk6rVtJOyMKQic+oiqGN+jC29Px
  e1Yvv1VpODSnVoP68yAbMShBEFjwcHYwAKVvh2DSDXC9gL+OpFcg1MM/5yLw2OtOkfWUjtYH5GYzU6KKfk7uqChbVLEPVLDA
  gvXvXFvk4couSLc8IfP1znUBJ6ZEvycA8nSNiTmOan/9aXdA4neUd6Qn70xxbJSye7R9czYfuhb7IpqAQpW30W4NemJRbpDX
  MxhOidf0KieXTR4urdY8tdvm6+VGCAGBFakiXp3me8DsXnOJjRYHgFv2HB0Q1090N2f7Dm7+Caml/wphGNy62DddSfD+O8hE
  c3hvcopGlNjK97RbCVmoTdn2qGSCsBYvzsXXKqarC7Mw8Hr/wXz5g2lWsqkgVbXancN6AOFAus79H4+bNT/xBYF6aAnO9I9N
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
  expect(arquivo.toString('latin1', 0, 6)).toBe('FOXFUN')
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
