import type { Textos } from '..'
import { ajustes } from './ajustes'
import { apagar } from './apagar'
import { banco } from './banco'
import { boasVindas } from './boasVindas'
import { comum } from './comum'
import { copia } from './copia'
import { diario } from './diario'
import { documento } from './documento'
import { exportar } from './exportar'
import { inicio } from './inicio'
import { juntos } from './juntos'
import { microaulas } from './microaulas'
import { navegacao } from './navegacao'
import { perfil } from './perfil'
import { privacidade } from './privacidade'
import { registro } from './registro'
import { resumo } from './resumo'
import { seguranca } from './seguranca'
import { sessao } from './sessao'

// Preparado, mas fora do app: falta a revisão nativa. Por isso src/locales/index.ts não o importa.
// Uma linha por funcionalidade, em ordem alfabética.
export const frCA: Textos = {
  ajustes,
  apagar,
  banco,
  boasVindas,
  comum,
  copia,
  diario,
  documento,
  exportar,
  inicio,
  juntos,
  microaulas,
  navegacao,
  perfil,
  privacidade,
  registro,
  resumo,
  seguranca,
  sessao,
}
