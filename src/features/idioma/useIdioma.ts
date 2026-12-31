import { useLocales } from 'expo-localization'

import type { IdiomaLiberado } from '@/domain/conteudo'
import { idiomaDoApp } from '@/domain/idioma'
import { usePreferencias } from '@/features/preferencias/PreferenciasProvider'

/** O idioma atual do app, e como trocá-lo. Não mexe na região nem no idioma do documento. */
export function useIdioma() {
  const { preferencias, mudarPreferencias } = usePreferencias()
  const doAparelho = useLocales().map(({ languageTag }) => languageTag)

  return {
    idioma: idiomaDoApp(preferencias.idioma, doAparelho),
    /** Vale na hora. Devolve `false` se não deu para guardar para a próxima abertura. */
    trocarIdioma: (idioma: IdiomaLiberado) => mudarPreferencias({ idioma }),
  }
}
