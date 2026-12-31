import type { Repositorios } from '@/data/repositorios'
import { dataDe } from '@/domain/data'
import { idiomaDoDocumento } from '@/domain/idioma'
import { montarResumo, periodoDoResumo } from '@/domain/resumo'
import { useLeitura } from '@/features/banco/useLeitura'
import { useIdioma } from '@/features/idioma/useIdioma'
import { usePerfil } from '@/features/perfil/usePerfil'
import { IDIOMAS } from '@/locales'

async function ler({ registros, perguntas, ajustes }: Repositorios) {
  // Lido junto com o resto: o dia pode ter virado com o app aberto.
  const hoje = dataDe(new Date())
  const [doPeriodo, asPerguntas, osAjustes] = await Promise.all([
    registros.listar(periodoDoResumo(hoje)),
    perguntas.listar(),
    ajustes.ler(),
  ])
  return { hoje, registros: doPeriodo, perguntas: asPerguntas, ajustes: osAjustes }
}

/** O resumo dos últimos 14 dias, no idioma do documento. */
export function useResumo() {
  const { perfil } = usePerfil()
  const { idioma: doApp } = useIdioma()
  const { dados, ...leitura } = useLeitura(ler)
  if (!dados) return { ...leitura, lido: null }

  const { hoje, registros, perguntas, ajustes } = dados
  const idioma = idiomaDoDocumento(ajustes, doApp)
  return {
    ...leitura,
    lido: {
      idioma,
      perguntas,
      periodo: periodoDoResumo(hoje),
      resumo: montarResumo({ perfil, registros, perguntas }, hoje, idioma, IDIOMAS[idioma]),
    },
  }
}
