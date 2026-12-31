// O sistema de avisos do aparelho, de mentira. Troca o que o app usa do expo-notifications:
// vi.mock('@/data/lembrete/expo-notifications.piloto', () => import('<caminho>/tests/apoio/expo-notifications'))
type Conteudo = { body: string; sound: boolean; vibrate: number[] }
type Pedido = {
  identifier: string
  content: Conteudo
  trigger: { type: string; date: Date; channelId: string }
}
type Resposta = { notification: { request: { identifier: string } } }

export const avisos = {
  marcados: new Map<string, Pedido>(),
  permissao: 'nunca-perguntou' as 'nunca-perguntou' | 'sim' | 'nao',
  /** O que a pessoa responde quando o aparelho pergunta. */
  vaiResponder: 'sim' as 'sim' | 'nao',
  perguntas: 0,
  canais: new Map<string, { name: string; sound: null; enableVibrate: boolean }>(),
  ultimoToque: null as Resposta | null,
  naTela: 0,
  /** Quantos ainda dá para marcar antes de o sistema recusar. */
  cabem: Infinity,
}
const inicio = { ...avisos }
const escutas = new Set<(resposta: Resposta) => void>()
export const recomecarAvisos = () => {
  escutas.clear()
  Object.assign(avisos, inicio, { marcados: new Map(), canais: new Map() })
}

/** Como quando o adulto toca no aviso. Com o app fechado, só fica guardado. */
export function tocarNoAviso(identifier: string) {
  avisos.ultimoToque = { notification: { request: { identifier } } }
  escutas.forEach((escuta) => escuta(avisos.ultimoToque!))
}

export const AndroidImportance = { DEFAULT: 5 }
export const SchedulableTriggerInputTypes = { DATE: 'date' }
export const setNotificationHandler = () => undefined
export const setNotificationChannelAsync = async (
  id: string,
  canal: { name: string; sound: null; enableVibrate: boolean },
) => void avisos.canais.set(id, canal)
export const getPermissionsAsync = async () => ({ granted: avisos.permissao === 'sim' })
export async function requestPermissionsAsync() {
  // Depois de um não, o aparelho deixa de perguntar.
  if (avisos.permissao === 'nunca-perguntou') {
    avisos.perguntas += 1
    avisos.permissao = avisos.vaiResponder
  }
  return getPermissionsAsync()
}
export async function scheduleNotificationAsync(pedido: Pedido) {
  if (avisos.cabem-- <= 0) throw new Error('O sistema recusou')
  avisos.marcados.set(pedido.identifier, pedido)
}
export const getAllScheduledNotificationsAsync = async () => [...avisos.marcados.values()]
export const cancelAllScheduledNotificationsAsync = async () => avisos.marcados.clear()
export const dismissAllNotificationsAsync = async () => void (avisos.naTela = 0)
export const getLastNotificationResponse = () => avisos.ultimoToque
export const clearLastNotificationResponse = () => void (avisos.ultimoToque = null)
export function addNotificationResponseReceivedListener(escuta: (resposta: Resposta) => void) {
  escutas.add(escuta)
  return { remove: () => void escutas.delete(escuta) }
}
