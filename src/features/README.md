# Funcionalidades

Uma pasta por funcionalidade, com as telas, os componentes e os hooks só dela. A rota em `app/` apenas exporta a tela:

```tsx
export { TelaInicial as default } from '@/features/inicio/TelaInicial'
```

Importe direto do arquivo, sem `index.ts` que junte tudo. Assim duas pessoas podem trabalhar em funcionalidades diferentes sem mexer nos mesmos arquivos.

## Navegação

Os endereços valem por toque e por link, como `focusfoxfun://diario`. Uma rota nova entra também na lista de `tests/rotas.test.tsx`.

| Endereço | Tela |
|---|---|
| `/`, `/juntos`, `/microaulas`, `/diario`, `/resumo` | As abas, em `app/(abas)/`. Usam a moldura `TelaDeAba`, que traz o menu |
| `/ajustes`, `/seguranca`, `/exportar`, `/guardar-copia`, `/trazer-copia`, `/apagar-tudo` | Abrem por cima das abas. Usam a moldura `TelaEmpilhada`, que traz o voltar |
| `/novo-registro?tema=sono` | Um registro novo no diário. Sem um tema válido, a tela pergunta qual |
| `/registro/[id]` | Editar ou apagar um registro |
| `/microaula/[id]` | A leitura de uma microaula. Abre por cima das abas, e um id fora do catálogo leva à lista |
| `/mensagem-da-semana?ate=2027-01-16` | A mensagem semanal. Só existe no pacote do piloto |
| `/sessao` | A sessão de Juntos. Fica fora de `(abas)` para as abas sumirem enquanto ela dura |

As duas molduras rolam e abrem espaço para o teclado, por meio de `RolagemComTeclado`. Um campo pode ficar direto na tela. Uma lista longa vai em `lista`, na `TelaDeAba`, com as propriedades de `ROLAGEM`: dentro da rolagem comum, todos os itens ficariam montados.

Em outra aba, o Voltar do Android leva ao Início antes de sair do app. Um endereço que não existe abre o Início.

O início abre com a microaula (tela B). É o desempate do PRD, e [a decisão](../../docs/validacao/decisao-tela-inicial.md) será revista quando houver testes com famílias. O botão da microaula cabe sem rolar em 320 × 568, e um teste mede isso com `tests/apoio/medir.ts`. Por isso, o que aparece só às vezes, como a sessão em andamento e a ideia de hoje, vem depois dela.

## Boas-vindas e perfil

O layout raiz tem três camadas, nesta ordem: preferências, `PortaDoBanco` e `PortaDoPerfil`. Sem perfil guardado, a última mostra as boas-vindas no lugar das rotas, também para quem chega por link.

```tsx
const { perfil, guardarPerfil } = usePerfil() // perfil: { apelido, faixa }
```

`usePerfil()`, de `perfil/usePerfil.ts`, traz o perfil sem ler o banco, e uma mudança vale na hora em todas as telas abertas. Mude sempre por `guardarPerfil()`: pelo repositório, as telas não ficariam sabendo. Nos testes, ponha a tela dentro de `ComPerfil`, de `tests/apoio/perfil.tsx`.

As boas-vindas não são uma rota, e nelas não há `useRouter`, `useLeitura` nem `usePerfil`.

`conforto/ControlesDeConforto.tsx` são os controles de som, animações, texto maior e tema, no último passo e em Ajustes.

## Cópia cifrada

Em `copia/`. As boas-vindas e Ajustes levam a ela, e `CartaoDaCopia` é a entrada em Ajustes. `PassosDaCopia` traz uma cópia em três passos: arquivo, senha e conferência. O que está no aparelho só muda no último toque.

Depois de trocar tudo o que está no banco, chame `useRecarregarDados()`, de `perfil/useRecarregarDados.ts`. Ele lê o perfil de novo e refaz as telas abertas. Uma cópia não traz o idioma, o tema nem o movimento: o motivo está no [ADR 0009](../../docs/adr/0009-formato-da-copia-cifrada.md).

## Apagar tudo e recomeçar

`useApagarTudo()`, de `banco/PortaDoBanco.tsx`, apaga o banco, a chave, as preferências e os arquivos temporários, e o app volta às boas-vindas. Pergunte antes de chamar. `CartaoDeApagar` é a entrada em Ajustes e só abre a tela.

Quando o diário não abre e tentar de novo não resolve, `TelaBancoIndisponivel` oferece **Trazer uma cópia** e **Começar de novo**. As duas confirmam duas vezes, e o app tenta abrir mais uma vez antes de apagar.

## Juntos

`/juntos` é a preparação, e só dali uma sessão começa. `/sessao` mostra a que está aberta, de onde parou. Sem nenhuma aberta, leva à preparação. A sessão tem moldura própria: nada nela leva a outra parte do app, e o Voltar do Android abre a pausa. No fim, a única saída é o início.

O que a criança toca está em `juntos/brincadeiras/`. `Brincar.tsx` liga o `id` de cada brincadeira do catálogo a uma de quatro interações:

| Interação | Brincadeiras |
|---|---|
| `Mudar`: cada toque mostra a próxima cena | torre, flor, raposa, tambor, sol e chuva, jardim, som e pausa, antes e depois |
| `Mover`: cada toque leva o desenho ao outro lugar | bola, pipa |
| `Estourar`: cada bolha estoura e volta | bolhas |
| `Escolher`: duas figuras, nenhuma certa | bola ou livro |

Todas usam `Alvo`, que garante o tamanho do alvo infantil. A resposta ao toque é a mudança do desenho, e a animação só reforça: com movimento reduzido, nada se perde. O tambor e a nota mostram o som em desenho, e a brincadeira fica completa em silêncio. Brincadeira nova no catálogo pede uma entrada em `Brincar.tsx`, e o teste ao lado cobra.

O som começa desligado e só existe em “Nosso tambor” e “Um som, uma pausa”, em que ele é a própria brincadeira. Só responde a um toque, segue o silencioso do aparelho e para quando o app sai da frente. Nada chama, premia ou toca sozinho. Quem toca é `useSons()`, de `juntos/som/`, a partir do campo `som` de uma cena de `Mudar`. Os arquivos saem de `npm run sons`: nenhum vem de fora.

Abaixo de 2 anos, Juntos não existe. A tela inteira fica dentro de `<SoComJuntos>`, de `perfil/`, que leva ao início por qualquer caminho. Um botão ou cartão que convide para Juntos consulta `useTemJuntos()`, da mesma pasta. Os caminhos estão em `tests/abaixo-de-dois.test.tsx`: um caminho novo entra lá.

Para tirar uma tela da frente, use `router.dismissTo()` ou `<IrPara rota="…" />`, de `navegacao/`. `replace()` e `Redirect` poriam outras abas por cima das que já estão abertas.

## Preferências

`usePreferencias()`, de `preferencias/PreferenciasProvider.tsx`, lê e muda o idioma, o tema, o movimento e o texto maior. Vale na hora e antes de o banco abrir. Para o idioma, use `useIdioma()` e `useTextos()`, de `idioma/`. Nos testes de telas, troque o arquivo do aparelho pelo de `tests/apoio/preferencias.ts`.

## Segurança

Os telefones, as páginas e as datas ficam em [`src/domain/contatos.ts`](../domain/contatos.ts), um conjunto por região, e vão dentro do app. Confira cada um na página oficial antes de cada distribuição. A região é uma escolha do adulto: não siga o idioma nem o diário.

`<AcaoExterna>`, de `seguranca/`, liga ou abre uma página. Se o aparelho não abrir, mostra o número ou o endereço para copiar.

Os contatos abrem também quando o diário não abre. Nesse caso não há rotas: `<ContatosSemDiario>` os mostra em um diálogo na tela da falha, pelo botão ou pelo link `focusfoxfun://seguranca`. Por isso `<ContatosDeAjuda>` não pode usar banco nem navegação.

## Exportar

`/exportar` gera um JSON com tudo, no idioma do app, e abre a folha de compartilhamento. O arquivo pode ser lido por qualquer pessoa e não serve para restaurar. Ele tem `versao`: suba `VERSAO_DA_EXPORTACAO` quando a forma mudar.

`apagarExportados()`, de `exportar/arquivo.ts`, tira o arquivo temporário. Roda depois de compartilhar, antes do próximo e quando o app abre.

## Só no piloto

Em `piloto/`. O que termina em `.piloto.ts` ou `.piloto.tsx` só entra no pacote do piloto. O resto do app importa `piloto/pecas`, que no pacote do piloto vira `pecas.piloto.tsx` e nos outros não mostra nada. Importar um arquivo `.piloto` de outro lugar quebra o build público, de propósito. Os textos ficam em `src/locales/piloto/`.

`npm start` usa o pacote de desenvolvimento e não mostra o lembrete. Quem o cobre são os testes, e o aviso de verdade só aparece em um build do piloto ([ADR 0002](../../docs/adr/0002-notificacao-local-sem-fcm.md)).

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
- O que só vale hoje usa `useHoje()`, de `inicio/useHoje.ts`, dentro do `useCallback` da leitura. Ele muda à meia-noite e quando o app volta ao primeiro plano, e os dados de ontem somem na hora.
- Nos testes, `tests/apoio/foco.ts` troca o `useFocusEffect`, e `mudarFoco()` simula sair da aba e voltar.

## Resumo

`resumo/useResumo.ts` lê os registros do período, as perguntas e os ajustes, e monta o resumo com `montarResumo()`, de `src/domain/resumo.ts`. O documento está no idioma escolhido para ele, que pode não ser o do app, e o que a família escreveu fica no original. Sessões e brincadeiras não entram ([ADR 0003](../../docs/adr/0003-registrar-sem-interpretar.md)).

A página é uma folha Carta, calculada por `paginarResumo()`, de `src/domain/pagina-do-resumo.ts`. A prévia (`FolhaDaPrevia`) e o PDF (`htmlDaFolha`) desenham as mesmas linhas, sem quebrar de novo. A largura de cada letra é um teto, em `src/domain/linhas.ts`, e por isso o texto não passa da folha com a letra de nenhum aparelho.

- `letras.json` tem as letras da Inter que o PDF usa. Depois de atualizar a fonte, rode `npm run letras`. Árabe, chinês, emoji e outros saem com as fontes do aparelho.
- `pdf.ts` gera, abre a folha de compartilhamento e apaga o arquivo. No iPhone, assim que ela fecha. No Android, um minuto depois, porque o outro app ainda pode estar lendo. O que sobrar sai quando o app abre. “Apagar tudo” esvazia a pasta temporária inteira e já inclui o PDF.
