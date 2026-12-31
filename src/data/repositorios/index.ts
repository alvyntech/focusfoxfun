import type { Conexao } from '../banco/conexao'
import { repositorioDeAjustes } from './ajustes'
import { repositorioDeExportacao } from './exportacao'
import { repositorioDeMicroaulas } from './microaulas'
import type { Origem } from './origem'
import { repositorioDoPerfil } from './perfil'
import { repositorioDePerguntas } from './perguntas'
import { repositorioDeRegistros } from './registros'
import { repositorioDeSessoes } from './sessoes'
import { repositorioDeUso } from './uso'

export type Repositorios = ReturnType<typeof criarRepositorios>

export function criarRepositorios(conexao: Conexao, origem: Origem) {
  return {
    perfil: repositorioDoPerfil(conexao, origem),
    ajustes: repositorioDeAjustes(conexao),
    registros: repositorioDeRegistros(conexao, origem),
    perguntas: repositorioDePerguntas(conexao, origem),
    sessoes: repositorioDeSessoes(conexao, origem),
    microaulas: repositorioDeMicroaulas(conexao, origem),
    uso: repositorioDeUso(conexao),
    exportacao: repositorioDeExportacao(conexao, origem),
  }
}
