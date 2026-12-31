// Cores, textos, espaços e raios do app. Vêm de docs/prototype/src/estilo.css.
// Os testes ao lado conferem o contraste WCAG 2.2 AA de cada par nos dois temas.

const claro = {
  fundo: '#f7f8fc',
  cartao: '#ffffff',
  suave: '#f5f6fb',
  texto: '#252044',
  textoSecundario: '#62627b',
  /** Só separa e enfeita. Onde a borda mostra o que é tocável, use `contorno`. */
  linha: '#e6e6f0',
  /** Borda de campo e marca de opção: 3:1 com o fundo, que a `linha` não alcança. */
  contorno: '#82819d',
  acao: '#6237e9',
  acaoPressionada: '#5021d6',
  acaoPerigo: '#b22a3c',
  acaoPerigoPressionada: '#96202f',
  textoSobreAcao: '#ffffff',
  destaque: '#5c32da',
  destaqueSuave: '#f0ebff',
  positivo: '#067258',
  positivoSuave: '#e0f7ef',
  atencao: '#9c4b0c',
  atencaoSuave: '#fff2dc',
  perigo: '#bb3342',
  /** O degradê atrás do `Cenario`, da esquerda para a direita. */
  ceu: '#e4f8ff',
  ceuFim: '#c1efff',
  textoSobreCeu: '#435678',
  /** Cobre a tela atrás do diálogo. */
  veu: '#19133266',
}

export type Cores = typeof claro
export type Cor = keyof Cores

const escuro: Cores = {
  ...claro,
  fundo: '#131321',
  cartao: '#1e1e31',
  suave: '#28283f',
  texto: '#f4f3ff',
  textoSecundario: '#b5b4cf',
  linha: '#34334c',
  contorno: '#8988a8',
  destaque: '#bfabff',
  destaqueSuave: '#342958',
  positivo: '#80ead2',
  positivoSuave: '#153c36',
  atencao: '#ffc484',
  atencaoSuave: '#422e22',
  perigo: '#ff94a2',
  ceu: '#252844',
  ceuFim: '#224861',
  textoSobreCeu: '#d8dcf7',
}

export const CORES = { claro, escuro }

/** O resumo impresso é papel branco nos dois temas. */
export const PAPEL = { fundo: '#ffffff', texto: '#1a1a1a', linha: '#767676' }

export const ESPACO = { pp: 4, p: 8, m: 12, g: 16, gg: 24, xg: 32 }

// O botão de uma linha fica todo arredondado. Um raio maior cortaria os cantos do texto quando, com
// letra grande, ele ocupasse várias linhas.
export const RAIO = { campo: 12, cartao: 20, grande: 24, botao: 28 }

/** Alvos do adulto. Em dp no Android e pt no iOS: cobre os 48 dp e os 44 pt que os sistemas pedem. */
export const TOQUE_MINIMO = 48

/**
 * Alvos da criança: pelo menos 2 cm de lado (RF08).
 *
 * No Android, 1 dp é nominalmente 1/160 de polegada: 2 ÷ 2,54 × 160 = 126 dp. No iPhone e no iPad, o pt
 * depende da tela, e a mais densa tem uns 165 pt por polegada (iPhone 13 mini): 2 ÷ 2,54 × 165 = 130 pt.
 * O valor fica um pouco acima dos dois. Os 88 px do protótipo dariam 1,4 cm.
 *
 * É uma conta, não uma medida. A densidade que o Android informa é aproximada, e o ajuste “tamanho da
 * exibição” pode encolher tudo. Falta medir com régua em aparelhos: a tela interna tem o quadrado.
 */
export const ALVO_INFANTIL = 132

// Os pesos disponíveis são os que o expo-font embute, em app.json.
//
// Com letra grande, o Android 14 aumenta cada valor por uma curva: quanto maior o número, menos ele
// cresce. O lineHeight, maior que o fontSize, fica para trás e aperta as linhas. Por isso os títulos usam
// a altura natural da fonte, e os outros têm folga para a curva. O teste ao lado confere.
export const TEXTO = {
  marca: { fontFamily: 'Montserrat', fontWeight: '600', fontSize: 32 },
  titulo: { fontFamily: 'Inter', fontWeight: '700', fontSize: 28 },
  secao: { fontFamily: 'Inter', fontWeight: '700', fontSize: 20 },
  corpo: { fontFamily: 'Inter', fontWeight: '400', fontSize: 16, lineHeight: 24 },
  rotulo: { fontFamily: 'Inter', fontWeight: '600', fontSize: 15, lineHeight: 23 },
  apoio: { fontFamily: 'Inter', fontWeight: '400', fontSize: 14, lineHeight: 22 },
  /** Só para o nome das abas: neste tamanho, os cinco cabem lado a lado em uma tela de 320. */
  etiqueta: { fontFamily: 'Inter', fontWeight: '600', fontSize: 11 },
} as const

export type VarianteDeTexto = keyof typeof TEXTO

type EstiloDaLetra = {
  fontFamily: string
  fontWeight: '400' | '600' | '700'
  fontSize: number
  lineHeight?: number
}

/**
 * Quanto o “Texto maior” do app aumenta a letra, por cima do que o aparelho já pede: um quarto, até 4 sp.
 * Como no Android, o que já é grande cresce menos, para um título não partir as palavras.
 */
export const aumentoDoApp = (fontSize: number) => Math.min(1.25, (fontSize + 4) / fontSize)

/**
 * O estilo de um texto, com o aumento do app se `maior`. A escala do aparelho só decide a altura da linha:
 * na curva do Android, as folgas acima não bastam para letras deste tamanho, e as linhas se encostariam. Aí
 * vale a altura natural da fonte, como nos títulos.
 */
export function estiloDaLetra(
  variante: VarianteDeTexto,
  maior: boolean,
  escalaDoAparelho: number,
): EstiloDaLetra {
  if (!maior) return TEXTO[variante]
  const { lineHeight, ...texto }: EstiloDaLetra = TEXTO[variante]
  const aumento = aumentoDoApp(texto.fontSize)
  const maiorQueOPadrao = { ...texto, fontSize: texto.fontSize * aumento }
  return lineHeight && escalaDoAparelho <= 1
    ? { ...maiorQueOPadrao, lineHeight: lineHeight * aumento }
    : maiorQueOPadrao
}
