import type { Repositorios } from '@/data/repositorios'
import { dataDe } from '@/domain/data'
import { idiomaDoDocumento } from '@/domain/idioma'
import { montarResumo, periodoDoResumo } from '@/domain/resumo'
import { useLeitura } from '@/features/banco/useLeitura'
import { useIdioma } from '@/features/idioma/useIdioma'
import { useHoje } from '@/features/inicio/useHoje'
import { usePerfil } from '@/features/perfil/usePerfil'
import { IDIOMAS } from '@/locales'

async function ler({ registros, perguntas, ajustes }: Repositorios) {
  const [doPeriodo, asPerguntas, osAjustes] = await Promise.all([
    registros.listar(periodoDoResumo(dataDe(new Date()))),
    perguntas.listar(),
    ajustes.ler(),
  ])
  return { registros: doPeriodo, perguntas: asPerguntas, ajustes: osAjustes }
}

/** O resumo dos últimos 14 dias, no idioma do documento. */
export function useResumo() {
  const { perfil } = usePerfil()
  const { idioma: doApp } = useIdioma()
  // Fora da leitura: à meia-noite, o período anda sem apagar da tela a pergunta que está sendo escrita.
  const hoje = useHoje()
  const { dados, ...leitura } = useLeitura(ler)
  if (!dados) return { ...leitura, lido: null }

  const { registros, perguntas, ajustes } = dados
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
