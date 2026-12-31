// Troca o expo-file-system nos testes (veja vitest.config.mts). O app apaga PDFs antigos ao abrir, e assim um
// teste que abre o app inteiro não precisa simular arquivos. Quem os usa no teste faz o próprio vi.mock.
export class Directory {
  readonly exists = false
}
export class File {
  constructor() {
    throw new Error('Só funciona no aparelho. Use vi.mock neste teste.')
  }
}
export const Paths = {}
