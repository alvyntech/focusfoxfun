// À parte de expo-file-system.ts porque o vi.mock troca o arquivo, e não o nome do pacote.
export const openDatabaseAsync = (): never => {
  throw new Error('Só funciona no aparelho. Use vi.mock neste teste.')
}
