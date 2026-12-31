# Funcionalidades

Uma pasta por funcionalidade, com as telas, os componentes e os hooks só dela. A rota em `app/` apenas exporta a tela:

```tsx
export { TelaInicial as default } from '@/features/inicio/TelaInicial'
```

Importe direto do arquivo, sem `index.ts` que junte tudo. Assim duas pessoas podem trabalhar em funcionalidades diferentes sem mexer nos mesmos arquivos.

## Navegação

Os endereços valem por toque e por link, como `pipali://diario`. Uma rota nova entra também na lista de `tests/rotas.test.tsx`.

| Endereço | Tela |
|---|---|
| `/`, `/juntos`, `/microaulas`, `/diario`, `/resumo` | As abas, em `app/(abas)/`. Usam a moldura `TelaDeAba`, que traz o menu |
| `/ajustes`, `/seguranca` | Abrem por cima das abas. Usam a moldura `TelaEmpilhada`, que traz o voltar |
| `/novo-registro?tema=sono` | Um registro novo no diário. Sem um tema válido, a tela pergunta qual |
| `/registro/[id]` | Editar ou apagar um registro |
| `/sessao` | A sessão de Juntos. Fica fora de `(abas)` para as abas sumirem enquanto ela dura |

As duas molduras rolam e abrem espaço para o teclado, por meio de `RolagemComTeclado`. Um campo pode ficar direto na tela. Uma lista longa vai em `lista`, na `TelaDeAba`, com as propriedades de `ROLAGEM`: dentro da rolagem comum, todos os itens ficariam montados.

Em outra aba, o Voltar do Android leva ao Início antes de sair do app. Um endereço que não existe abre o Início.

O início abre com a microaula (tela B). É o desempate do PRD, e [a decisão](../../docs/validacao/decisao-tela-inicial.md) será revista quando houver testes com famílias.

## Boas-vindas e perfil

O layout raiz tem três camadas, nesta ordem: preferências, `PortaDoBanco` e `PortaDoPerfil`. Sem perfil guardado, a última mostra as boas-vindas no lugar das rotas, também para quem chega por link.

```tsx
const { perfil, guardarPerfil } = usePerfil() // perfil: { apelido, faixa }
```

`usePerfil()`, de `perfil/usePerfil.ts`, traz o perfil sem ler o banco, e uma mudança vale na hora em todas as telas abertas. Mude sempre por `guardarPerfil()`: pelo repositório, as telas não ficariam sabendo. Nos testes, ponha a tela dentro de `ComPerfil`, de `tests/apoio/perfil.tsx`.

As boas-vindas não são uma rota, e nelas não há `useRouter`, `useLeitura` nem `usePerfil`.

**Para trazer uma cópia ([#48](https://github.com/alvyntech/pipali/issues/48)):** o botão entra no primeiro passo de `boas-vindas/TelaBoasVindas.tsx`, depois de “Começar”, no lugar marcado por um comentário. Abra um `Dialogo`. Depois de restaurar, `PortaDoPerfil` precisa ler o perfil de novo, como já faz em “Tentar de novo”, somando 1 a `tentativa`.

`conforto/ControlesDeConforto.tsx` são os controles de som, animações e tema do último passo. Ajustes pode usar os mesmos.

## Preferências

`usePreferencias()`, de `preferencias/PreferenciasProvider.tsx`, lê e muda o idioma, o tema, o movimento e o texto maior. Vale na hora e antes de o banco abrir. Para o idioma, use `useIdioma()` e `useTextos()`, de `idioma/`. Nos testes de telas, troque o arquivo do aparelho pelo de `tests/apoio/preferencias.ts`.

## Ler e guardar no banco

`useLeitura()`, de `banco/useLeitura.ts`, lê e relê sozinho quando a tela ganha foco e quando o app volta ao primeiro plano. As abas não desmontam: ler só em `useEffect` deixaria dados antigos ao voltar.

```tsx
const lerPerguntas = ({ perguntas }: Repositorios) => perguntas.listar()

export function Perguntas() {
  const { dados, falhou, reler, escrever } = useLeitura(lerPerguntas)

  async function adicionar() {
    try {
      await escrever(({ perguntas }) => perguntas.criar(texto))
    } catch {
      setNaoGuardou(true)
    }
  }

  return (
    <>
      {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
      {dados?.map(/* … */)}
      <Botao rotulo={resumo.perguntas.adicionar} aoTocar={() => void adicionar()} />
    </>
  )
}
```

- A função de leitura fica fora do componente. Se depender de um filtro, use `useCallback`: uma função nova a cada desenho leria sem parar. Leituras que aparecem juntas cabem em uma função só, com `Promise.all`.
- `dados` é `undefined` até a primeira leitura, e `carregando` diz isso. Dura pouco: na maioria das telas, basta não mostrar “nada por aqui” antes da hora. Ao mudar o filtro, os dados do anterior somem.
- `escrever()` guarda e depois relê. Rejeita se não guardar: mostre `comum.naoGuardou` e mantenha o que a pessoa escreveu. Se só a releitura falhar, aparece `falhou`, e não se tenta guardar de novo.
- `escrever()` não segura o segundo toque. Deixe o botão `ocupado` enquanto guarda.
- Nos testes, `tests/apoio/foco.ts` troca o `useFocusEffect`, e `mudarFoco()` simula sair da aba e voltar.

## Resumo

`resumo/useResumo.ts` lê os registros do período, as perguntas e os ajustes, e monta o resumo com `montarResumo()`, de `src/domain/resumo.ts`. O documento está no idioma escolhido para ele, que pode não ser o do app, e o que a família escreveu fica no original. Sessões e brincadeiras não entram ([ADR 0003](../../docs/adr/0003-registrar-sem-interpretar.md)).

A página é uma folha Carta, calculada por `paginarResumo()`, de `src/domain/pagina-do-resumo.ts`. A prévia (`FolhaDaPrevia`) e o PDF (`htmlDaFolha`) desenham as mesmas linhas, sem quebrar de novo. A largura de cada letra é um teto, em `src/domain/linhas.ts`, e por isso o texto não passa da folha com a letra de nenhum aparelho.

- `letras.json` tem as letras da Inter que o PDF usa. Depois de atualizar a fonte, rode `npm run letras`. Árabe, chinês, emoji e outros saem com as fontes do aparelho.
- `pdf.ts` gera, abre a folha de compartilhamento e apaga o arquivo. No iPhone, assim que ela fecha. No Android, um minuto depois, porque o outro app ainda pode estar lendo. O que sobrar sai quando o app abre. Uma rotina que apague tudo também deve chamar `apagarPdfs()`.
