import { Directory, File, Paths } from 'expo-file-system'
import { shareAsync } from 'expo-sharing'
import { Platform } from 'react-native'

/** Só a exportação usa esta pasta temporária. O sistema não a leva para o backup. */
const pasta = () => new Directory(Paths.cache, 'exportacao')

/**
 * No Android, a folha de compartilhamento devolve o controle quando a pessoa volta ao FocusFoxFun, e o outro app
 * ainda pode estar lendo o arquivo. O sistema também não conta se ela desistiu.
 */
const PRAZO_NO_ANDROID = 60_000

let limpeza: ReturnType<typeof setTimeout> | undefined

/**
 * Tira do aparelho os arquivos legíveis que o app gerou. Roda depois de cada um, antes do próximo e quando o
 * app abre, porque ele pode ter sido fechado antes do prazo. Se falhar, a próxima vez tenta de novo.
 */
export function apagarExportados(): void {
  clearTimeout(limpeza)
  try {
    if (pasta().exists) pasta().delete()
  } catch {
    // O arquivo já foi entregue ou nem saiu. Um erro aqui não muda o que a pessoa precisa saber.
  }
}

/** Abre a folha de compartilhamento do sistema. É o adulto quem escolhe o destino, e o app não sabe qual foi. */
export async function compartilharExportacao(conteudo: string, nome: string): Promise<void> {
  apagarExportados()
  try {
    pasta().create({ intermediates: true })
    const arquivo = new File(pasta(), nome)
    await arquivo.write(conteudo)
    await shareAsync(arquivo.uri, { mimeType: 'application/json', UTI: 'public.json' })
  } catch (erro) {
    apagarExportados()
    throw erro
  }
  if (Platform.OS === 'android') limpeza = setTimeout(apagarExportados, PRAZO_NO_ANDROID)
  else apagarExportados()
}
