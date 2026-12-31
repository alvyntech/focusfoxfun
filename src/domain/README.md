# Regras

Funções e tipos puros, com o teste ao lado (`resumo.ts` e `resumo.test.ts`).

Só importa de `src/domain/`. React, Expo, banco e qualquer biblioteca ficam de fora, e o lint barra. O que vier de fora, como a data de hoje, entra por parâmetro.

## Datas e horas

`data.ts` guarda e soma datas; `formatar-data.ts` as escreve para ler, nos três idiomas:

```ts
formatarData('2026-03-02', 'pt-BR') // 2 de mar. de 2026
formatarData('2026-03-02', 'pt-BR', 'curta') // 2 de mar.
formatarData('2026-03-02', 'pt-BR', 'comDiaDaSemana') // segunda-feira, 2 de março
formatarHora('14:05', 'en-CA') // 2:05 p.m.
```

- Nas telas, passe o `idioma` de `useIdioma()`. No resumo para a consulta, passe `idiomaDoDocumento(ajustes, idioma)`, de `idioma.ts`.
- Não use o `Intl` nem `toLocaleDateString`. No aparelho, o Hermes usa o do sistema, e o texto muda entre o iPhone e as versões do Android ([limites](https://github.com/facebook/hermes/blob/main/doc/IntlAPIs.md)).
- “Hoje” e “Ontem” são textos da interface: compare com `dataDe(new Date())` e use `comum.hoje` e `comum.ontem`.
- A hora tem espaços que não quebram a linha. Em um teste, compare com `formatarHora()`, e não com o texto digitado.
