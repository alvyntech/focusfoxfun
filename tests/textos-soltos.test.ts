import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const eslint = new ESLint({ cwd: raiz })

async function acusa(jsx: string, arquivo = 'src/features/diario/Exemplo.tsx') {
  const codigo = `export const X = ({ t, n }) => ${jsx}\n`
  const [resultado] = await eslint.lintText(codigo, { filePath: `${raiz}${arquivo}` })
  const fatal = resultado!.messages.find((mensagem) => mensagem.fatal)
  if (fatal) throw new Error(fatal.message)
  return resultado!.messages.some(({ ruleId }) => ruleId === 'no-restricted-syntax')
}

describe('texto escrito direto na tela', { timeout: 60_000 }, () => {
  it.each([
    ['entre as marcas', '<Texto>Diário</Texto>'],
    ['em chaves', "<Texto>{'Diário'}</Texto>"],
    ['com um valor no meio', '<Texto>{`Passo ${n}`}</Texto>'],
    ['em uma escolha', "<Texto>{n ? 'Lida' : t.nova}</Texto>"],
    ['no rótulo', '<Botao rotulo="Salvar" />'],
    ['no rótulo, em uma escolha', "<Botao rotulo={n ? 'Salvando' : t.guardar} />"],
    ['para o leitor de tela', '<View accessibilityLabel={`Passo ${n}`} />'],
  ])('é recusado %s', async (_onde, jsx) => expect(await acusa(jsx)).toBe(true))

  it.each([
    ['vindo de useTextos()', '<Botao rotulo={t.guardar} />'],
    ['só pontuação', '<Texto>{t.a} · {t.b}</Texto>'],
    ['um valor de código', '<Texto variante="titulo" cor="destaque">{t.a}</Texto>'],
    ['juntando dois textos', '<Texto>{`${t.a} · ${t.b}`}</Texto>'],
  ])('não atinge %s', async (_caso, jsx) => expect(await acusa(jsx)).toBe(false))

  it('vale também nas rotas, e não na tela interna', async () => {
    const texto = '<Texto>Diário</Texto>'
    expect(await acusa(texto, 'app/exemplo.tsx')).toBe(true)
    expect(await acusa(texto, 'src/features/componentes/Exemplo.tsx')).toBe(false)
  })
})
