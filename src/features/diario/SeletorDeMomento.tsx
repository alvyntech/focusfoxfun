import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import CalendarDays from 'lucide-react-native/icons/calendar-days'
import Clock from 'lucide-react-native/icons/clock'
import { useState } from 'react'
import { Platform, StyleSheet, useColorScheme, View } from 'react-native'

import { Botao } from '@/design-system/Botao'
import { Dialogo } from '@/design-system/Dialogo'
import { Texto } from '@/design-system/Texto'
import { ESPACO } from '@/design-system/tokens'
import { useCores } from '@/design-system/useCores'
import { dataDe, horaDe, instanteDe, type Data, type Hora } from '@/domain/data'
import { formatarData, formatarHora } from '@/domain/formatar-data'
import { useIdioma } from '@/features/idioma/useIdioma'
import { useTextos } from '@/features/idioma/useTextos'

type Props = {
  modo: 'date' | 'time'
  dia: Data
  hora: Hora
  /** O último dia do calendário. A hora não tem limite aqui: quem usa confere. */
  hoje: Data
  aoMudar: (mudanca: { dia: Data } | { hora: Hora }) => void
}

/** Um botão que abre o calendário ou o relógio do sistema: um diálogo no Android, uma folha no iPhone. */
export function SeletorDeMomento({ modo, dia, hora, hoje, aoMudar }: Props) {
  const cores = useCores()
  const escuro = useColorScheme() === 'dark'
  const { idioma } = useIdioma()
  const { registro, comum } = useTextos()
  // No iPhone, o valor só muda ao confirmar: trocar de mês no calendário já mudaria a data.
  const [rascunho, setRascunho] = useState<Date | null>(null)

  const ehDia = modo === 'date'
  const nome = ehDia ? registro.dia : registro.hora
  const titulo = ehDia ? registro.escolherDia : registro.escolherHora
  const valor = ehDia
    ? dia === hoje
      ? comum.hoje
      : formatarData(dia, idioma)
    : formatarHora(hora, idioma)
  const maximumDate = ehDia ? instanteDe(hoje) : undefined

  const usar = (escolhido: Date) =>
    aoMudar(ehDia ? { dia: dataDe(escolhido) } : { hora: horaDe(escolhido) })

  function abrir() {
    const atual = instanteDe(dia)
    if (!ehDia) {
      const [horas, minutos] = hora.split(':').map(Number) as [number, number]
      atual.setHours(horas, minutos)
    }
    if (Platform.OS !== 'android') return setRascunho(atual)
    DateTimePickerAndroid.open({
      mode: modo,
      value: atual,
      maximumDate,
      positiveButton: { label: registro.usar },
      negativeButton: { label: comum.cancelar },
      onValueChange: (_, escolhido) => usar(escolhido),
    })
  }

  return (
    <View style={estilos.campo}>
      <Texto variante="rotulo">{nome}</Texto>
      <Botao
        tipo="secundario"
        icone={ehDia ? CalendarDays : Clock}
        rotulo={valor}
        nomeAcessivel={`${valor}. ${nome}`}
        dica={registro.dicaDoMomento}
        aoTocar={abrir}
      />
      {rascunho && (
        <Dialogo
          visivel
          titulo={titulo}
          textoFechar={comum.fechar}
          aoFechar={() => setRascunho(null)}
        >
          <DateTimePicker
            mode={modo}
            display={ehDia ? 'inline' : 'spinner'}
            locale={idioma}
            value={rascunho}
            maximumDate={maximumDate}
            accentColor={cores.destaque}
            themeVariant={escuro ? 'dark' : 'light'}
            onValueChange={(_, escolhido) => setRascunho(escolhido)}
          />
          <Botao
            rotulo={registro.usar}
            aoTocar={() => {
              setRascunho(null)
              usar(rascunho)
            }}
          />
        </Dialogo>
      )}
    </View>
  )
}

const estilos = StyleSheet.create({
  // Lado a lado quando cabem, e um embaixo do outro com letra grande.
  campo: { flexGrow: 1, gap: ESPACO.p, maxWidth: '100%' },
})
