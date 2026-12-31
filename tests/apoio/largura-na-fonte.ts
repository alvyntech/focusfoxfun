import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** A largura de um texto em uma linha só, para 1 de tamanho, lida do arquivo da fonte. */
export function larguraNaFonte(caminho: string) {
  const dados = readFileSync(
    fileURLToPath(
      new URL(`../../node_modules/@expo-google-fonts/inter/${caminho}`, import.meta.url),
    ),
  )
  const tabela = (nome: string) => {
    for (let i = 0; i < dados.readUInt16BE(4); i++) {
      const registro = 12 + i * 16
      if (dados.toString('latin1', registro, registro + 4) === nome)
        return dados.readUInt32BE(registro + 8)
    }
    throw new Error(`${caminho} não tem a tabela ${nome}`)
  }
  const [hhea, hmtx, cmap] = [tabela('hhea'), tabela('hmtx'), tabela('cmap')]
  const unidades = dados.readUInt16BE(tabela('head') + 18)
  const medidas = dados.readUInt16BE(hhea + 34)

  // Formato 4: cobre todas as letras do português.
  let letras = -1
  for (let i = 0; i < dados.readUInt16BE(cmap + 2); i++) {
    const inicio = cmap + dados.readUInt32BE(cmap + 4 + i * 8 + 4)
    if (dados.readUInt16BE(inicio) === 4) letras = inicio
  }
  if (letras < 0) throw new Error(`${caminho} não tem cmap no formato 4`)
  const dobro = dados.readUInt16BE(letras + 6)

  const desenho = (codigo: number) => {
    for (let i = 0; i < dobro; i += 2) {
      const fim = letras + 14 + i
      if (dados.readUInt16BE(fim) < codigo) continue
      const inicio = fim + dobro + 2
      const primeiro = dados.readUInt16BE(inicio)
      if (primeiro > codigo) return 0
      const soma = dados.readUInt16BE(inicio + dobro)
      const posicao = inicio + 2 * dobro
      const salto = dados.readUInt16BE(posicao)
      if (salto === 0) return (codigo + soma) & 0xffff
      const achado = dados.readUInt16BE(posicao + salto + 2 * (codigo - primeiro))
      return achado && (achado + soma) & 0xffff
    }
    return 0
  }

  return (texto: string) =>
    [...texto].reduce((soma, letra) => {
      const indice = Math.min(desenho(letra.codePointAt(0)!), medidas - 1)
      return soma + dados.readUInt16BE(hmtx + indice * 4) / unidades
    }, 0)
}
