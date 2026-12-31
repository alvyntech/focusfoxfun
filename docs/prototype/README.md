# Pipali · Enquanto Espero

Protótipo de design da fase 1 do PRD de 25/12/2026. Abra **onboarding.html** para começar sem dados ou **index.html** para explorar com o exemplo fictício de Lia. Ambos funcionam como arquivos locais. Não requer instalação nem conta. Use dados fictícios. A aba guarda as mudanças em memória, recarregar descarta tudo. Na entrada de exemplo os registros fictícios são recriados. As exportações são arquivos legíveis, sem criptografia.

## Como explorar

- Em **mobile.html**, alterne entre 320, 390 e 430 px. No celular real, abra o HTML principal em tela cheia.
- Em **nomes.html**, compare as nove propostas com o mesmo ícone, inclusive nas boas-vindas. BR inclui Enquanto Espero, Brincanto e Prelúdio. CA inclui Kitekin, Pocket Meadow e Petit Tandem. As internacionais são Pipali, Nuvilo e Tandola. Pipali foi escolhido para o teste por lembrar o convite “pipa ali”. Sem verificação de marca, domínio ou loja.
- **Ajustes → Comparar telas iniciais** permite escolher A, B e C ou usar as setas do teclado. A começa com brincadeiras, B com a microaula e C com o diário. Avalie qual das três facilita uma ação sem ajuda.
- **Perfil** aceita apelido opcional e faixa etária. Para menores de 2 anos o início oferece microaulas e diário. O resumo está dentro do diário. Não há convite para a criança usar a tela. Experimente trocar a faixa e voltar pelo histórico.
- **Juntos** oferece 12 atividades em grupos de três. O tempo é apenas uma estimativa. A pessoa adulta lê o convite e pode parar ou pular. A saída propõe uma atividade opcional longe da tela, sem reprodução automática, prêmio ou contagem de tempo. O retorno voluntário da família sobre a sessão fica fora do relatório.
- **Microaulas** traz dez propostas, cada uma com três passos e uma ideia opcional. “Vou tentar hoje” substitui a ideia do dia na tela inicial. “Só li” não cria tarefa.
- **Diário** aceita salvar só com dois toques, abrir um tema e salvar. Detalhes são opcionais. Toque no registro para editar ou apagar. Em **Resumo**, escreva uma pergunta por linha e escolha o idioma do documento. As notas pessoais não são traduzidas. O A4 mostra o dia de hoje e os 13 anteriores. Se não couber, o texto completo fica disponível. Caracteres fora do repertório da fonte PDF padrão ativam a impressão do navegador. Veja **materiais/exemplo-consulta.pdf**.
- **Ajustes** inclui luz, som, tamanho de texto, movimento, exportação JSON e exclusão em duas etapas. O som nasce desligado. O movimento respeita também a preferência do sistema. **Segurança** separa regiões geográficas do idioma.

## Fontes da tela de segurança

Consulta em 25/12/2026. Os textos e contatos estão disponíveis offline. Os links externos só abrem quando solicitados. Conferir novamente antes de distribuir.

- Ontário orienta famílias com dúvidas sobre [desenvolvimento infantil](https://www.ontario.ca/page/early-child-development). Consulte [emergências e 911](https://www.ontario.ca/page/emergency-rooms) e o [Health811 para questões sem urgência](https://www.ontario.ca/page/your-health?lang=en).
- No Brasil, consulte a página do [SAMU 192, Ministério da Saúde](https://www.gov.br/saude/pt-br/campanhas-da-saude/2025/samu-192).

## Design e entrega

A pipa conecta duas partes pelo encaixe da marca Alvyn Tech. A linha e o laço remetem à participação do adulto. As raposas dão continuidade à história do primeiro convite até a despedida. Os desenhos são vetoriais, com movimento breve e sem ciclos infinitos. Foram consultados a marca da Alvyn Tech, o ícone Rota, os estudos de nomes, o conceito anterior e os aprendizados de Kairos. **marca/** contém os originais, versões Android, miniatura simplificada, PNGs de 16 a 1024 e fundo opaco para a loja. As licenças de fontes e Lucide acompanham os arquivos em **assets/**.

O demonstrador HTML antecipa francês canadense e escolha independente de idioma no resumo. O conteúdo em **conteudo/** é ilustrativo. As revisões profissional e por pessoas autistas estão pendentes. Não usar para triagem, análise ou orientação clínica. A implementação nativa Expo, SQLite, revisão de privacidade, assinatura, lembretes, catálogo ampliado e distribuição institucional ficam fora desta demonstração. Não há PWA, serviços remotos ou telemetria.

## Verificação e manutenção

- Rode `node build.mjs` para reconstruir o HTML a partir de **src/** e dos JSONs. Para regenerar a marca, rode `node src/exportar-icone.mjs` com rsvg-convert disponível.
- `node testes/fluxos.cjs` usa jsdom 29 e gera o PDF fictício. Verifica os três idiomas, 12 brincadeiras, 10 microaulas, diário, exportações, limpeza, ajustes e restrição de idade.
- `node testes/navegador.cjs` produz uma página local de teste. No Chrome foram verificados 21 estados em dez dimensões, inclusive modais e texto ampliado. As telas claras e escuras e as boas-vindas também passaram por inspeção visual.
- Os alvos infantis têm no mínimo 88 px CSS. Medir os 2 cm físicos em aparelhos reais, validar tecnologias assistivas, áudio e testar com famílias antes de concluir a implementação. A revisão em navegador não cobre essas etapas.
