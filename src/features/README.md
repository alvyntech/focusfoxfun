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
| `/ajustes`, `/seguranca`, `/guardar-copia`, `/trazer-copia`, `/apagar-tudo` | Abrem por cima das abas. Usam a moldura `TelaEmpilhada`, que traz o voltar |
| `/sessao` | A sessão de Juntos. Fica fora de `(abas)` para as abas sumirem enquanto ela dura |

As duas molduras rolam e abrem espaço para o teclado, por meio de `RolagemComTeclado`. Um campo pode ficar direto na tela.

Em outra aba, o Voltar do Android leva ao Início antes de sair do app. Um endereço que não existe abre o Início.

O início abre com a microaula (tela B). É o desempate do PRD, e [a decisão](../../docs/validacao/decisao-tela-inicial.md) será revista quando houver testes com famílias.

## Boas-vindas e perfil

O layout raiz tem três camadas, nesta ordem: preferências, `PortaDoBanco` e `PortaDoPerfil`. Sem perfil guardado, a última mostra as boas-vindas no lugar das rotas, também para quem chega por link.

```tsx
const { perfil, guardarPerfil } = usePerfil() // perfil: { apelido, faixa }
```

`usePerfil()`, de `perfil/usePerfil.ts`, traz o perfil sem ler o banco, e uma mudança vale na hora em todas as telas abertas. Mude sempre por `guardarPerfil()`: pelo repositório, as telas não ficariam sabendo. Nos testes, ponha a tela dentro de `ComPerfil`, de `tests/apoio/perfil.tsx`.

As boas-vindas não são uma rota, e nelas não há `useRouter`, `useLeitura` nem `usePerfil`.

`conforto/ControlesDeConforto.tsx` são os controles de som, animações e tema do último passo. Ajustes pode usar os mesmos.

## Cópia cifrada

Em `copia/`. As boas-vindas e Ajustes levam a ela, e `CartaoDaCopia` é a entrada em Ajustes. `PassosDaCopia` traz uma cópia em três passos: arquivo, senha e conferência. O que está no aparelho só muda no último toque.

Depois de trocar tudo o que está no banco, chame `useRecarregarDados()`, de `perfil/useRecarregarDados.ts`. Ele lê o perfil de novo e refaz as telas abertas. Uma cópia não traz o idioma, o tema nem o movimento: o motivo está no [ADR 0009](../../docs/adr/0009-formato-da-copia-cifrada.md).

## Apagar tudo e recomeçar

`useApagarTudo()`, de `banco/PortaDoBanco.tsx`, apaga o banco, a chave, as preferências e os arquivos temporários, e o app volta às boas-vindas. Pergunte antes de chamar. `CartaoDeApagar` é a entrada em Ajustes e só abre a tela.

Quando o diário não abre e tentar de novo não resolve, `TelaBancoIndisponivel` oferece **Trazer uma cópia** e **Começar de novo**. As duas confirmam duas vezes, e o app tenta abrir mais uma vez antes de apagar.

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
