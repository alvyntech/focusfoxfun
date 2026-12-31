import type { Regiao } from './ajustes'
import type { Data } from './data'

export type NomeDoContato =
  'emergencia' | 'saudeSemUrgencia' | 'desenvolvimento' | 'crise' | 'saudeMental'

export type Contato = {
  /** O título e a explicação ficam em src/locales/, em `seguranca.contatos`. */
  nome: NomeDoContato
  /** Como a fonte escreve e como o aparelho liga. Sem ele, o contato é só uma página. */
  telefone?: { escrito: string; discar: string }
  /** A página oficial em que o contato foi conferido, no endereço `url`, no dia `conferidaEm`. */
  fonte: { nome: string; url: string; conferidaEm: Data }
}

const ONTARIO = 'Government of Ontario'
const CONFERIDA_EM: Data = '2026-12-31'

/**
 * Os contatos de cada região, na ordem da tela. Vão dentro do app, para aparecer sem internet.
 *
 * Só entra o que alguém leu na página oficial. Confira todos de novo antes de cada distribuição e mude a
 * data só dos que conferir. A escolha é do adulto: nada aqui depende do idioma nem do diário.
 */
export const CONTATOS: Record<Regiao, readonly Contato[]> = {
  ontario: [
    {
      nome: 'emergencia',
      telefone: { escrito: '911', discar: '911' },
      fonte: {
        nome: ONTARIO,
        url: 'https://www.ontario.ca/page/emergency-rooms',
        conferidaEm: CONFERIDA_EM,
      },
    },
    {
      nome: 'saudeSemUrgencia',
      telefone: { escrito: '811', discar: '811' },
      fonte: {
        nome: ONTARIO,
        url: 'https://www.ontario.ca/page/your-health',
        conferidaEm: CONFERIDA_EM,
      },
    },
    {
      nome: 'desenvolvimento',
      fonte: {
        nome: ONTARIO,
        url: 'https://www.ontario.ca/page/early-child-development',
        conferidaEm: CONFERIDA_EM,
      },
    },
    {
      nome: 'crise',
      telefone: { escrito: '9-8-8', discar: '988' },
      fonte: {
        nome: '9-8-8: Suicide Crisis Helpline',
        url: 'https://988.ca/get-help/what-to-expect',
        conferidaEm: CONFERIDA_EM,
      },
    },
    {
      nome: 'saudeMental',
      telefone: { escrito: '1-866-531-2600', discar: '+18665312600' },
      fonte: {
        nome: ONTARIO,
        url: 'https://www.ontario.ca/page/find-mental-health-support',
        conferidaEm: CONFERIDA_EM,
      },
    },
  ],
  // Sem número nenhum: qualquer um estaria errado em algum lugar.
  outro_lugar: [],
}
