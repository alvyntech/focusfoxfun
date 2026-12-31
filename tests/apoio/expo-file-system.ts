// Troca o expo-file-system nos testes (veja vitest.config.mts), com só o que a pasta temporária usa.

/** Os arquivos temporários, de mentira: endereço e conteúdo. */
export const temporarios = new Map<string, string>()

export const Paths = { cache: 'file:///cache' }

export class Directory {
  readonly uri: string
  constructor(...partes: string[]) {
    this.uri = partes.join('/')
  }
  get exists() {
    return [...temporarios.keys()].some((uri) => uri.startsWith(`${this.uri}/`))
  }
  create() {}
  delete() {
    for (const uri of temporarios.keys()) {
      if (uri.startsWith(`${this.uri}/`)) temporarios.delete(uri)
    }
  }
}

export class File {
  readonly uri: string
  constructor(pasta: { uri: string }, nome: string) {
    this.uri = `${pasta.uri}/${nome}`
  }
  async write(conteudo: string) {
    temporarios.set(this.uri, conteudo)
  }
}
