import * as avisos from './avisos.piloto'

/** Para “Apagar tudo”: nem os avisos marcados nem um que já esteja na tela do aparelho continuam. */
export async function cancelarLembrete(): Promise<void> {
  await avisos.cancelarTodos()
  await avisos.tirarDaTela()
  avisos.esquecerToque()
}
