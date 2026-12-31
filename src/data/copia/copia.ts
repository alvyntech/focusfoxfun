import type { Conexao } from '../banco/conexao'
import { abrir, fechar } from './cifra'
import { conferirDados, lerDados, type AbrirMemoria, type DadosConferidos } from './dados'

/** O arquivo .focusfoxfun com tudo o que está no banco. */
export async function criarCopia(
  conexao: Conexao,
  senha: string,
  agora: Date,
): Promise<Uint8Array> {
  const texto = await lerDados(conexao, agora)
  return fechar(new TextEncoder().encode(texto), senha)
}

/**
 * Abre e confere a cópia inteira, sem tocar no que está guardado. Dá `CopiaInvalida` com o motivo quando
 * ela não serve. Para trocar os dados, passe o resultado a `trocarDados()`.
 */
export async function abrirCopia(
  arquivo: Uint8Array,
  senha: string,
  abrirMemoria: AbrirMemoria,
): Promise<DadosConferidos> {
  const conteudo = await abrir(arquivo, senha)
  return conferirDados(new TextDecoder().decode(conteudo), abrirMemoria)
}
