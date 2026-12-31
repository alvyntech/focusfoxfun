import { conferirHora, instanteDe, type Data, type Hora } from './data'
import type { Idioma } from './preferencias'

// Sem o Intl de propósito. O Hermes usa o do sistema, e a mesma data sairia diferente no iPhone e em cada
// versão do Android. Com as tabelas aqui, o resumo sai igual em todo aparelho e nos testes.
const NOMES: Record<Idioma, { dias: string[]; meses: string[]; mesesCurtos: string[] }> = {
  'pt-BR': {
    dias: 'domingo segunda-feira terça-feira quarta-feira quinta-feira sexta-feira sábado'.split(
      ' ',
    ),
    meses:
      'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(
        ' ',
      ),
    mesesCurtos: 'jan. fev. mar. abr. mai. jun. jul. ago. set. out. nov. dez.'.split(' '),
  },
  'en-CA': {
    dias: 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '),
    meses:
      'January February March April May June July August September October November December'.split(
        ' ',
      ),
    mesesCurtos: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),
  },
  'fr-CA': {
    dias: 'dimanche lundi mardi mercredi jeudi vendredi samedi'.split(' '),
    meses:
      'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(
        ' ',
      ),
    mesesCurtos: 'janv. févr. mars avr. mai juin juill. août sept. oct. nov. déc.'.split(' '),
  },
}

/**
 * - `curta`: 2 de mar.
 * - `media`: 2 de mar. de 2026
 * - `comDiaDaSemana`: segunda-feira, 2 de março
 */
export type FormatoDaData = 'curta' | 'media' | 'comDiaDaSemana'

/** Uma data para ler. No resumo para a consulta, passe o idioma do documento, e não o do app. */
export function formatarData(data: Data, idioma: Idioma, formato: FormatoDaData = 'media'): string {
  const instante = instanteDe(data)
  const { dias, meses, mesesCurtos } = NOMES[idioma]
  const comSemana = formato === 'comDiaDaSemana'
  const mes = (comSemana ? meses : mesesCurtos)[instante.getMonth()]!
  const semana = dias[instante.getDay()]!
  const ano = formato === 'media' ? data.slice(0, 4) : null
  const dia = instante.getDate()

  switch (idioma) {
    case 'pt-BR': {
      const texto = [dia === 1 ? '1º' : dia, mes, ...(ano ? [ano] : [])].join(' de ')
      return comSemana ? `${semana}, ${texto}` : texto
    }
    case 'en-CA': {
      const texto = `${mes} ${dia}${ano ? `, ${ano}` : ''}`
      return comSemana ? `${semana}, ${texto}` : texto
    }
    case 'fr-CA': {
      const texto = `${dia === 1 ? '1er' : dia} ${mes}${ano ? ` ${ano}` : ''}`
      return comSemana ? `${semana} ${texto}` : texto
    }
  }
}

/** 14:05, 2:05 p.m. ou 14 h 05. Os espaços não quebram a linha. */
export function formatarHora(hora: Hora, idioma: Idioma): string {
  const [horas, minutos] = conferirHora(hora).split(':') as [string, string]
  const numero = Number(horas)
  switch (idioma) {
    case 'pt-BR':
      return hora
    case 'en-CA':
      return `${numero % 12 || 12}:${minutos}\u00a0${numero < 12 ? 'a.m.' : 'p.m.'}`
    case 'fr-CA':
      return `${numero}\u00a0h\u00a0${minutos}`
  }
}
