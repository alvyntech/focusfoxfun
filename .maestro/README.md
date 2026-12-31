# Roteiros

Os dois caminhos do [PRD](../docs/prd-focusfoxfun.md) e a atualização do app, para o [Maestro](https://docs.maestro.dev) percorrer em um emulador Android e em um simulador de iPhone. Só com dados fictícios.

**Situação em 31/12/2026: nenhum roteiro rodou em aparelho, emulador ou simulador, e o workflow nunca rodou.** O que foi conferido: a sintaxe, com `maestro check-syntax` 2.14.0, e cada passo contra as telas do app, sem aparelho.

| Arquivo | O que percorre |
|---|---|
| `adulto-com-bebe.yaml` | Menos de 2 anos: nada convida a criança, uma microaula com “Só li”, um Momento bom e uma pergunta |
| `crianca-de-3-anos.yaml` | Uma sessão que começa por “Uma torre a dois”: faz uma, pula outra e encerra. Depois, diário e resumo em inglês |
| `atualizacao-antes.yaml` | Na versão anterior, cria um registro, uma pergunta e uma sessão aberta |
| `atualizacao-depois.yaml` | Na versão nova, instalada por cima, confere que tudo continua |
| `partes/` | Trechos que os roteiros chamam |
| `rodar.sh` | Os três roteiros em ordem, com as instalações |

## Rodar no computador

Use um build **Release** com `FOCUSFOXFUN_PACOTE=desenvolvimento`. O de depuração pede o Metro e abre no menu do expo-dev-client, e sem a variável a [trava de conteúdo](../docs/adr/0008-trava-de-conteudo.md) para o build. Esse app tem rascunhos: não o distribua.

Os roteiros apagam os dados do FocusFoxFun no emulador ou simulador. Nunca use um aparelho com um diário de verdade.

```bash
FOCUSFOXFUN_PACOTE=desenvolvimento npx expo run:android --variant release   # ou: npx expo run:ios --configuration Release
maestro test .maestro/adulto-com-bebe.yaml
```

O Maestro manda estatísticas de uso por padrão. Para desligar, defina `MAESTRO_CLI_NO_ANALYTICS=1`.

## Rodar no GitHub Actions

Em **Actions → Roteiros em aparelho → Run workflow** ([roteiros.yml](../.github/workflows/roteiros.yml)). Ele pede o commit da versão anterior, que precisa ter esta pasta: a versão anterior cria os dados com os roteiros dela, porque os textos podem ter mudado.

## Mudar um roteiro

`npm test` percorre cada roteiro nas telas de verdade, com o Expo Router e um SQLite, como iPhone e como Android ([tests/caminhos](../tests/caminhos/)). Falha se um texto mudou, se há dois iguais para tocar ou se falta rolar até o alvo. Não vê o que só um aparelho mostra: teclado, layout, tempo e permissões.

- O texto de um passo é uma expressão regular que vale para o texto inteiro. Escape `(`, `)` e `?`.
- No iPhone, um botão é um elemento só: a linha de um registro junta tema, hora e nota. Por isso `.*nota.*`. As abas têm a posição no nome: `Resumo(, aba .*)?`.
- Campos usam `id`, o `testID` do componente `Campo`. No iPhone, o campo tem o mesmo nome do texto acima dele.
- Um comando que `tests/apoio/maestro.ts` não conhece é recusado. Acrescente-o ali.
