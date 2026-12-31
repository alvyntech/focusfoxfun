// Troca o expo-sharing nos testes (veja vitest.config.mts).

/** A folha do sistema, de mentira. Recebe o endereço do arquivo e termina quando ela fecha. */
export const folha = { abrir: async (_uri: string, _opcoes?: object): Promise<void> => {} }

export const shareAsync = (uri: string, opcoes?: object) => folha.abrir(uri, opcoes)
