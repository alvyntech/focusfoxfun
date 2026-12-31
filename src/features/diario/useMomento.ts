import { dataDe, somarDias, type Data } from '@/domain/data'
import { formatarData, formatarHora } from '@/domain/formatar-data'
import type { Registro } from '@/domain/registro'
import { useIdioma } from '@/features/idioma/useIdioma'
import { useTextos } from '@/features/idioma/useTextos'

/** Quando foi, para ler em uma lista: “Hoje · 14:05”. O ano só aparece quando não é o atual. */
export function useMomento() {
  const { idioma } = useIdioma()
  const { comum } = useTextos()

  return ({ dia, hora }: Pick<Registro, 'dia' | 'hora'>, hoje: Data = dataDe(new Date())) => {
    const quando =
      dia === hoje
        ? comum.hoje
        : dia === somarDias(hoje, -1)
          ? comum.ontem
          : formatarData(dia, idioma, dia.slice(0, 4) === hoje.slice(0, 4) ? 'curta' : 'media')
    return `${quando} · ${formatarHora(hora, idioma)}`
  }
}
