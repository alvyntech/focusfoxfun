// Troca o @react-native-community/datetimepicker nos testes (veja vitest.config.mts).
import { peca } from './peca'

export type Abertura = {
  mode: 'date' | 'time'
  value: Date
  maximumDate?: Date
  onValueChange: (evento: unknown, data: Date) => void
}

/** O que o app pediu ao diálogo do Android, do mais antigo ao mais recente. */
export const aberturas: Abertura[] = []

export const DateTimePickerAndroid = {
  open: (abertura: Abertura) => void aberturas.push(abertura),
}
export default peca('DateTimePicker')
