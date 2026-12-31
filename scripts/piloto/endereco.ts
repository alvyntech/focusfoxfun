export const VARIAVEL_DO_ENDERECO = 'EXPO_PUBLIC_EMAIL_DO_PILOTO'

/** Interrompe o build do piloto sem um endereço para a mensagem semanal. */
export function exigirEnderecoDoPiloto(endereco: string | undefined): void {
  // Sem `?` nem `&`, que mudariam o link mailto, e sem espaço sobrando.
  if (endereco && /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(endereco)) return
  throw new Error(
    [
      endereco
        ? `“${endereco}” não serve como endereço de e-mail do piloto.`
        : 'O pacote do piloto precisa do endereço que recebe a mensagem semanal.',
      `Defina ${VARIAVEL_DO_ENDERECO}. Veja docs/adr/0002-notificacao-local-sem-fcm.md.`,
    ].join('\n'),
  )
}
