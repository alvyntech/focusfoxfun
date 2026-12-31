/** Os avisos semanais do piloto, agendados no próprio aparelho. Quem guarda a lista é o sistema. */
import type { Data } from '@/domain/data'
import { avisosDoPiloto, instanteDoAviso } from '@/domain/semana.piloto'
import * as Avisos from './expo-notifications.piloto'

const CANAL = 'mensagem-da-semana'

export type TextosDoAviso = {
  /** Tudo o que a notificação mostra. */
  aviso: string
  /** O nome do canal, nos ajustes do Android. */
  canal: string
}

// Com o app aberto, o aviso vai só para a lista do aparelho: pode ser a vez da criança.
export const deixarQuietoComOAppAberto = () =>
  Avisos.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })

/** Mostra a pergunta do sistema, se ele ainda deixar perguntar. Chame só depois de explicar o motivo. */
export async function pedirPermissao({ canal }: Pick<TextosDoAviso, 'canal'>): Promise<boolean> {
  await criarCanal(canal)
  const { granted } = await Avisos.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: false },
  })
  return granted
}

/** Falso também se a família tirou a permissão nos ajustes do aparelho ou se os avisos acabaram. */
export async function estaLigado(): Promise<boolean> {
  const { granted } = await Avisos.getPermissionsAsync()
  return granted && (await Avisos.getAllScheduledNotificationsAsync()).length > 0
}

/** Marca os avisos a partir de hoje. Se um falhar, nenhum fica. */
export async function ligar(hoje: Data, textos: TextosDoAviso): Promise<void> {
  await cancelarTodos()
  try {
    for (const fim of avisosDoPiloto(hoje)) await marcar(fim, textos)
  } catch (erro) {
    await cancelarTodos()
    throw erro
  }
}

/** Troca o texto dos avisos já marcados, sem mudar os dias. Para quando o idioma do app muda. */
export async function trocarTexto(textos: TextosDoAviso): Promise<void> {
  const marcados = await Avisos.getAllScheduledNotificationsAsync()
  const antigos = marcados.filter(({ content }) => content.body !== textos.aviso)
  if (antigos.length === 0) return
  await criarCanal(textos.canal)
  // O identificador é o fim da semana, e marcar com o mesmo identificador substitui.
  for (const { identifier } of antigos) await marcar(identifier, textos)
}

export const cancelarTodos = () => Avisos.cancelAllScheduledNotificationsAsync()
export const tirarDaTela = () => Avisos.dismissAllNotificationsAsync()
export const esquecerToque = () => Avisos.clearLastNotificationResponse()

/**
 * Chama `aoTocar` com o último dia da semana do aviso em que o adulto tocou, também quando foi o toque que
 * abriu o app. Cada toque conta uma vez.
 */
export function escutarToques(aoTocar: (fim: Data) => void): () => void {
  const receber = (resposta: { notification: { request: { identifier: string } } }) => {
    esquecerToque()
    aoTocar(resposta.notification.request.identifier)
  }
  const escuta = Avisos.addNotificationResponseReceivedListener(receber)
  const anterior = Avisos.getLastNotificationResponse()
  if (anterior) receber(anterior)
  return () => escuta.remove()
}

// Sem som nem vibração.
const criarCanal = (nome: string) =>
  Avisos.setNotificationChannelAsync(CANAL, {
    name: nome,
    importance: Avisos.AndroidImportance.DEFAULT,
    sound: null,
    enableVibrate: false,
    showBadge: false,
  })

const marcar = (fim: Data, { aviso }: TextosDoAviso) =>
  Avisos.scheduleNotificationAsync({
    identifier: fim,
    content: { body: aviso, sound: false, vibrate: [] },
    trigger: {
      type: Avisos.SchedulableTriggerInputTypes.DATE,
      date: instanteDoAviso(fim),
      channelId: CANAL,
    },
  })
