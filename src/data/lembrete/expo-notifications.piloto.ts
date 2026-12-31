/**
 * As únicas partes do expo-notifications que o app usa. O índice da biblioteca também registra uma escuta
 * de token de push, e o piloto não tem push nem Firebase (docs/adr/0002-notificacao-local-sem-fcm.md).
 */
export { cancelAllScheduledNotificationsAsync } from 'expo-notifications/build/cancelAllScheduledNotificationsAsync'
export { dismissAllNotificationsAsync } from 'expo-notifications/build/dismissAllNotificationsAsync'
export { getAllScheduledNotificationsAsync } from 'expo-notifications/build/getAllScheduledNotificationsAsync'
export { AndroidImportance } from 'expo-notifications/build/NotificationChannelManager.types'
export {
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-notifications/build/NotificationPermissions'
export { SchedulableTriggerInputTypes } from 'expo-notifications/build/Notifications.types'
export {
  addNotificationResponseReceivedListener,
  clearLastNotificationResponse,
  getLastNotificationResponse,
} from 'expo-notifications/build/NotificationsEmitter'
export { setNotificationHandler } from 'expo-notifications/build/NotificationsHandler'
export { scheduleNotificationAsync } from 'expo-notifications/build/scheduleNotificationAsync'
export { setNotificationChannelAsync } from 'expo-notifications/build/setNotificationChannelAsync'
