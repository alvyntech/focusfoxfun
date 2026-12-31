// Gera os sons das brincadeiras por conta: nenhum vem de fora, então não há licença a cumprir.
// São curtos e baixos, começam sem estalo e somem sozinhos.
// Uso: npm run sons
import { Buffer } from 'node:buffer'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const PASTA = new URL('../assets/sons/', import.meta.url)
const TAXA = 22_050
const VOLUME = 0.3

/**
 * Um tom que cai de `de` até `ate` hertz e se apaga. `sobe` é o tempo, em segundos, até o volume cheio, e
 * `apaga`, o ritmo em que some.
 */
function tom({ dura, de, ate = de, sobe, apaga, harmonico }) {
  const total = Math.round(dura * TAXA)
  let fase = 0
  return Float64Array.from({ length: total }, (_, i) => {
    const t = i / TAXA
    fase += (2 * Math.PI * (ate + (de - ate) * Math.exp(-t * 18))) / TAXA
    const entrada = Math.min(1, t / sobe)
    const saida = Math.exp(-t * apaga) * Math.min(1, (total - 1 - i) / (0.05 * TAXA))
    return ((Math.sin(fase) + harmonico * Math.sin(2 * fase)) / (1 + harmonico)) * entrada * saida
  })
}

/** WAV de um canal, 16 bits. */
function wav(amostras) {
  const pico = amostras.reduce((maior, valor) => Math.max(maior, Math.abs(valor)), 0)
  const dados = Buffer.alloc(amostras.length * 2)
  amostras.forEach((valor, i) =>
    dados.writeInt16LE(Math.round((valor / pico) * VOLUME * 32767), i * 2),
  )
  const cabecalho = Buffer.alloc(44)
  cabecalho.write('RIFF', 0)
  cabecalho.writeUInt32LE(36 + dados.length, 4)
  cabecalho.write('WAVEfmt ', 8)
  cabecalho.writeUInt32LE(16, 16)
  cabecalho.writeUInt16LE(1, 20)
  cabecalho.writeUInt16LE(1, 22)
  cabecalho.writeUInt32LE(TAXA, 24)
  cabecalho.writeUInt32LE(TAXA * 2, 28)
  cabecalho.writeUInt16LE(2, 32)
  cabecalho.writeUInt16LE(16, 34)
  cabecalho.write('data', 36)
  cabecalho.writeUInt32LE(dados.length, 40)
  return Buffer.concat([cabecalho, dados])
}

// O tambor não desce mais que isto porque o alto-falante de um celular quase não toca graves.
/** O conteúdo de cada arquivo de assets/sons/. */
export const gerarSons = () => ({
  'tambor_uma_mao.wav': wav(
    tom({ dura: 0.4, de: 320, ate: 210, sobe: 0.008, apaga: 11, harmonico: 0.4 }),
  ),
  'tambor_outra_mao.wav': wav(
    tom({ dura: 0.4, de: 390, ate: 260, sobe: 0.008, apaga: 11, harmonico: 0.4 }),
  ),
  'nota.wav': wav(tom({ dura: 0.9, de: 392, sobe: 0.03, apaga: 4, harmonico: 0.15 })),
})

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(PASTA, { recursive: true })
  for (const [nome, conteudo] of Object.entries(gerarSons())) {
    writeFileSync(new URL(nome, PASTA), conteudo)
  }
}
