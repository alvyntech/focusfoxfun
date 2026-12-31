import { View } from 'react-native'

import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import type { ResumoDosDados as Resumo } from '@/domain/copia'
import { useTextos } from '@/features/idioma/useTextos'

/** De quem são os dados e quanto há neles, para a família reconhecer os dois lados antes de trocar. */
export function ResumoDosDados({ resumo }: { resumo: Resumo }) {
  const { copia, perfil } = useTextos()
  const { registros, perguntas, sessoes, microaulas } = copia.trazer

  return (
    <View style={{ gap: ESPACO.pp }}>
      <Texto variante="rotulo">{resumo.apelido ?? perfil.semApelido}</Texto>
      <Texto>{perfil.faixas[resumo.faixa]}</Texto>
      <Texto>{registros(resumo.registros)}</Texto>
      <Texto>{perguntas(resumo.perguntas)}</Texto>
      <Texto>{sessoes(resumo.sessoes)}</Texto>
      <Texto>{microaulas(resumo.microaulas)}</Texto>
    </View>
  )
}
