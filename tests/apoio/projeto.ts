import { cpSync, mkdtempSync, readdirSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const raiz = fileURLToPath(new URL('../..', import.meta.url))
const NAO_COPIAR = ['.git', '.claude', '.expo', 'node_modules', 'android', 'ios', 'dist']

/** Uma cópia do projeto em uma pasta temporária, para gerar arquivos sem mexer nele. Apague no fim. */
export function copiarProjeto(): string {
  const copia = mkdtempSync(join(tmpdir(), 'focusfoxfun-'))
  for (const item of readdirSync(raiz)) {
    if (!NAO_COPIAR.includes(item)) cpSync(join(raiz, item), join(copia, item), { recursive: true })
  }
  symlinkSync(join(raiz, 'node_modules'), join(copia, 'node_modules'))
  return copia
}
