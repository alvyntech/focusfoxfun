import type { NomeDaFigura } from '@/design-system/ilustracoes/Figura'
import type { TemaDoDiario } from '@/domain/registro'

/** O desenho de cada tema, como no protótipo. É só enfeite: o nome vai sempre escrito ao lado. */
export const FIGURA_DO_TEMA: Record<TemaDoDiario, NomeDaFigura> = {
  sono: 'sono',
  alimentacao: 'refeicao',
  banheiro: 'banheiro',
  momento_dificil: 'chuva',
  momento_bom: 'sol',
}
