/** Em português e em inglês, para quem revisa cada idioma. */
export type Nota = readonly [pt: string, en: string]

type NotasDoItem = {
  /** Só as brincadeiras: o que o quadro faz ao toque, em `Brincar.tsx`. */
  naTela?: Nota
  /** Observações internas de edição, feitas antes de qualquer revisão. Nenhuma foi aplicada. */
  pontos: readonly Nota[]
}

export const PONTOS_GERAIS: readonly Nota[] = [
  [
    '“A criança” serve a avós e outros cuidadores. O inglês diz “your child” e supõe mãe ou pai.',
    'Portuguese says “the child”, which fits grandparents and other caregivers. English says “your child”, which assumes a parent.',
  ],
  [
    'O som começa desligado e só existe em “Nosso tambor” e “Um som, uma pausa”, em resposta ao toque. As outras brincadeiras são sempre silenciosas. Quem revisa precisa ouvir os sons no app: eles não cabem aqui.',
    'Sound starts off and only exists in “Our drum” and “A tune and a pause”, in response to a tap. The other activities are always silent. Reviewers need to hear the sounds in the app: they cannot be shown here.',
  ],
  [
    'Os roteiros usam “toque” para a tela e também para gestos longe dela. Nem sempre fica claro qual dos dois.',
    'The scripts mix tapping the screen with gestures away from it. It is not always clear which one is meant.',
  ],
  [
    'As microaulas aparecem nas três faixas, inclusive abaixo de 2 anos. Ninguém conferiu se todas servem a bebês.',
    'Mini lessons appear for all three age groups, including under 2. No one has checked that all of them suit babies.',
  ],
]

export const PERGUNTAS: readonly Nota[] = [
  [
    'Profissional: é seguro e cabe em todas as faixas indicadas?',
    'Professional: is it safe, and does it suit every age group listed?',
  ],
  [
    'Profissional: algo pode ser lido como teste, tratamento, orientação clínica ou promessa de resultado?',
    'Professional: could anything be read as a test, treatment, clinical advice or a promise of results?',
  ],
  [
    'Pessoa autista: algum trecho trata um traço autista como erro ou pressiona por fala, contato visual, imitação ou resposta?',
    'Autistic reviewer: does anything treat an autistic trait as a mistake, or push for speech, eye contact, imitation or a response?',
  ],
  [
    'Pessoa autista: algum toque, movimento ou surpresa pode incomodar? Está claro que dá para parar?',
    'Autistic reviewer: could any touch, movement or surprise be upsetting? Is it clear that you can stop?',
  ],
  [
    'As duas: soa natural? Os dois idiomas propõem a mesma coisa?',
    'Both: does it sound natural? Do the two languages propose the same thing?',
  ],
]

const doisLados: Nota = [
  'Cada toque leva o desenho ao outro lugar, e o seguinte o traz de volta. Não termina.',
  'Each tap moves the picture to the other spot, and the next one brings it back. It does not end.',
]
const duasCenas: Nota = [
  'Cada toque alterna as duas cenas. Não termina.',
  'Each tap switches between the two scenes. It does not end.',
]

export const NOTAS: Record<string, NotasDoItem> = {
  bolhas: {
    naTela: [
      'Três bolhas. Cada uma estoura com um toque e volta com outro. As três palavras não aparecem escritas: só o leitor de tela as diz, como “Bolha 2, Inteira”.',
      'Three bubbles. Each one pops with a tap and comes back with another. The three words are not shown: only the screen reader says them, as in “Bubble 2, Whole”.',
    ],
    pontos: [
      [
        '“Ploc” como estado de uma bolha estourada pode não dizer nada a quem só ouve. Talvez “Estourada”.',
        '“Pop” as the state of a popped bubble may not make sense to someone who only listens. Perhaps “Popped”.',
      ],
      [
        'O texto não diz que a bolha volta com outro toque.',
        'The text does not say that the bubble comes back with another tap.',
      ],
    ],
  },
  'uma-torre-a-dois': {
    naTela: [
      'Começa com três blocos no chão. Cada toque empilha um. Depois da torre pronta, o toque seguinte põe todos no chão de novo.',
      'It starts with three blocks on the floor. Each tap stacks one. Once the tower is done, the next tap puts them all back on the floor.',
    ],
    pontos: [
      [
        '“Ofereça a próxima” se refere a “vez”, mas o leitor pode procurar “próximo bloco”.',
        'In Portuguese, “the next one” refers to the turn, but could be read as the next block. English is clear.',
      ],
      [
        '“Coloque o primeiro bloco” não diz que os blocos estão na tela.',
        '“Place the first block” does not say that the blocks are on the screen.',
      ],
      [
        'O roteiro não avisa que a torre se desfaz no toque seguinte. Pode ser uma surpresa ruim.',
        'The script does not warn that the tower comes apart on the next tap. That could be an unpleasant surprise.',
      ],
      [
        '“Minha vez” pode soar como treino de alternar turnos.',
        '“My turn” could come across as turn-taking practice.',
      ],
    ],
  },
  'flor-que-se-abre': {
    naTela: duasCenas,
    pontos: [
      [
        'O adulto precisa fazer o gesto com a mão e tocar na tela. Falta dizer se é com a outra mão ou se quem toca é a criança.',
        'The adult has to do the hand gesture and tap the screen. The text does not say whether to use the other hand or let the child tap.',
      ],
      [
        'A flor abre de uma vez, enquanto o roteiro fala em abrir “bem devagar”.',
        'The flower opens all at once, while the script says “slowly”.',
      ],
    ],
  },
  'bola-vai-e-vem': {
    naTela: doisLados,
    pontos: [
      [
        'O português manda esperar um gesto antes de oferecer a volta. Pode soar como exigir uma resposta. O inglês só pede uma pausa.',
        'Portuguese says to wait for a gesture before offering the ball back, which could sound like requiring a response. English only asks for a pause.',
      ],
      [
        '“A criança pode inventar outra direção”: na tela, a bola só vai de um lado ao outro.',
        '“Your child might have a different direction in mind”: on the screen, the ball only goes from side to side.',
      ],
    ],
  },
  'cade-a-raposa': {
    naTela: [
      'Um toque troca a raposa por uma planta. O seguinte a traz de volta. Não termina.',
      'One tap replaces the fox with a plant. The next one brings it back. It does not end.',
    ],
    pontos: [
      [
        'O sumiço e a volta são de uma vez só. Pode incomodar?',
        'The fox disappears and comes back all at once. Could that be upsetting?',
      ],
      [
        'A raposa dá lugar a uma planta, e não se esconde atrás dela. A ideia de esconder fica clara?',
        'The plant takes the fox’s place, rather than hiding it. Is the idea of hiding clear?',
      ],
      [
        'O roteiro em inglês pergunta “where did it go?”, e o quadro diz “Where is it?”. Em português, os dois dizem “cadê?”.',
        'The English script asks “where did it go?”, but the picture area says “Where is it?”. In Portuguese, both use the same word.',
      ],
    ],
  },
  'nosso-tambor': {
    naTela: [
      'Começa em silêncio. Depois do primeiro toque, cada toque mostra ondas de um lado ou do outro do tambor, com a palavra da vez. Não volta ao silêncio. Com o som ligado, cada toque dá uma batida curta e baixa, com um tom para cada lado.',
      'It starts quiet. After the first tap, each tap shows waves on one side of the drum or the other, with its word. It does not go back to quiet. With sound on, each tap plays a short, soft beat, with one tone per side.',
    ],
    pontos: [
      [
        '“Copie o ritmo que a criança fizer”: o quadro responde igual a qualquer ritmo.',
        '“Copy the rhythm your child makes”: the picture responds the same way to any rhythm.',
      ],
      [
        '“Pá” e “Tum” funcionam em português. Em inglês, “Tap” também é o verbo do convite.',
        'In English, “Tap” is both a drum sound and the verb in the invitation, “Tap the drum”.',
      ],
    ],
  },
  'bola-ou-livro': {
    naTela: [
      'Duas figuras com o nome embaixo. A última tocada fica com um contorno. Nenhuma é a certa.',
      'Two pictures with their names below. The last one tapped gets an outline. Neither is the right one.',
    ],
    pontos: [
      [
        'O convite “Escolham uma figura” pede uma escolha, e o roteiro diz que tudo bem não haver uma.',
        'The invitation, “Choose a picture”, asks for a choice, while the script says no choice is fine.',
      ],
      [
        '“Perceba um olhar, som ou gesto” pode soar como observar para avaliar.',
        '“Notice a glance, sound or gesture” could sound like observing to assess.',
      ],
      [
        'Na ideia, o português diz “brinquem com ele”, e o inglês, “explore it together”.',
        'In the idea for later, Portuguese says “play with it” and English says “explore it together”.',
      ],
    ],
  },
  'sol-e-chuva': {
    naTela: duasCenas,
    pontos: [
      [
        'O roteiro só fala de gestos. Não diz que o toque muda o tempo na tela.',
        'The script only talks about gestures. It does not say that tapping changes the weather on the screen.',
      ],
      [
        '“Esperar para ver o que vem depois” é aberto. “See what they do next” põe a atenção no que a criança faz.',
        'Portuguese says “wait to see what comes next”. English says “see what they do next”, which puts the focus on what the child does.',
      ],
    ],
  },
  'pequeno-jardim': {
    naTela: [
      'O broto cresce em dois toques. Com a planta pronta, o toque seguinte volta ao broto.',
      'The sprout grows in two taps. Once it is a full plant, the next tap goes back to the sprout.',
    ],
    pontos: [
      [
        'O roteiro não avisa que a planta volta a ser broto.',
        'The script does not warn that the plant turns back into a sprout.',
      ],
      [
        '“Virem sementes” soa estranho. Talvez “Finjam que são sementes”.',
        'The Portuguese for “be tiny seeds” sounds odd. English is clear with “Pretend to be”.',
      ],
    ],
  },
  'voa-pipa': {
    naTela: doisLados,
    pontos: [
      [
        '“Siga as ideias da criança”: na tela, a pipa só sobe e desce.',
        '“Follow your child’s ideas”: on the screen, the kite only goes up and down.',
      ],
      [
        'Em inglês, o título “Fly a kite” e o convite “Fly the kite” são quase iguais. “Go fly a kite” também é um jeito de mandar alguém embora.',
        'The title “Fly a kite” and the invitation “Fly the kite” are almost the same. “Go fly a kite” is also a way of telling someone to go away.',
      ],
    ],
  },
  'um-som-uma-pausa': {
    naTela: [
      `${duasCenas[0]} Com o som ligado, a nota toca por menos de um segundo, e o toque da pausa a interrompe.`,
      `${duasCenas[1]} With sound on, the note plays for less than a second, and the tap for the pause cuts it off.`,
    ],
    pontos: [
      [
        'Com o som desligado, o quadro diz “Um som” sem tocar nada. O roteiro pede ao adulto para cantarolar, mas o convite, “Toquem na nota”, sugere que a nota soa.',
        'With sound off, the picture area says “A sound” but plays nothing. The script asks the adult to hum, but the invitation, “Tap the note”, suggests that the note makes a sound.',
      ],
      [
        'A pausa pode ser lida como espera por uma resposta da criança.',
        'The pause could be read as waiting for the child to respond.',
      ],
    ],
  },
  'antes-e-depois': {
    naTela: [
      'Duas figuras com uma seta entre elas. Cada toque inverte a ordem.',
      'Two pictures with an arrow between them. Each tap swaps the order.',
    ],
    pontos: [
      [
        '“Primeiro… depois…” lembra os quadros usados em algumas intervenções comportamentais. Isso pesa para quem revisa?',
        '“First… then…” recalls the boards used in some behavioural interventions. Does that matter to you?',
      ],
      [
        '“Duas coisas para fazer agora” e “qual vem depois” se contradizem um pouco.',
        '“Two things to do now” and “what comes next” pull in slightly different directions.',
      ],
      [
        'A figura do lanche é a mesma da refeição. Dá para entender que é um lanche?',
        'The snack picture is the one used for meals. Does it read as a snack?',
      ],
    ],
  },
  'siga-a-curiosidade': {
    pontos: [
      [
        'Chegar perto pode incomodar quem brinca sozinho. Falta dizer para se afastar se a criança não quiser companhia.',
        'Moving close may bother a child who is playing alone. The text does not say to step back if they do not want company.',
      ],
      [
        'A ideia em inglês diz “my child”, e os passos, “your child”.',
        'The idea says “my child”, while the steps say “your child”.',
      ],
    ],
  },
  'de-tempo-para-responder': {
    pontos: [
      [
        'O passo 2 fala em “a pergunta”, mas nenhum passo anterior tem uma.',
        'Step 2 mentions “the question”, but no earlier step has one.',
      ],
      [
        'O título em português espera uma resposta, enquanto o passo 3 aceita que ela não venha.',
        'The Portuguese title expects a response, while step 3 accepts that there may be none.',
      ],
      [
        '“Nenhum movimento são possíveis” soa truncado.',
        '“You may notice…” could sound like a request to observe and assess.',
      ],
      [
        'Os passos falam de algo que a criança gosta de fazer, e a ideia fala de uma conversa. Isso pode excluir bebês e quem não fala.',
        'The steps are about something the child likes doing, but the idea is about a conversation. That may leave out babies and children who do not speak.',
      ],
    ],
  },
  'um-livro-do-jeito-de-voces': {
    pontos: [
      [
        'O título em português é de vocês dois. “Read it your way” pode ser só do adulto.',
        'The Portuguese title means “the way you both like it”. “Read it your way” could mean only the adult.',
      ],
      [
        'O passo 1 supõe que a criança escolhe uma página. Falta dizer que tudo bem se ela não escolher.',
        'Step 1 assumes that the child chooses a page. It does not say that not choosing is fine.',
      ],
    ],
  },
  'duas-opcoes-de-verdade': {
    pontos: [
      [
        '“Confirme oferecendo o objeto” pode parecer uma checagem da resposta.',
        '“Offer that object to check” could feel like checking the answer.',
      ],
      [
        'Falta dizer o que fazer se a criança quiser as duas coisas ou outra.',
        'The text does not say what to do if the child wants both things or something else.',
      ],
    ],
  },
  'minha-vez-sua-vez': {
    pontos: [
      [
        '“Sua vez” seguido de uma pausa pode soar como cobrança ou treino de turnos. O passo 3 alivia, mas só no fim.',
        '“Your turn” followed by a pause could sound like pressure or turn-taking practice. Step 3 eases that, but only at the end.',
      ],
      ['Alternar vezes serve a bebês?', 'Does taking turns suit babies?'],
    ],
  },
  'copie-uma-ideia': {
    pontos: [
      [
        'Copiar um movimento pode ser sentido como imitação de deboche, ou chamar a atenção para um movimento que acalma a criança.',
        'Copying a movement could feel like being mocked, or draw attention to a movement that soothes the child.',
      ],
      [
        '“Sem pedir contato visual” está claro e respeitoso?',
        'Is “without asking for eye contact” clear and respectful?',
      ],
    ],
  },
  'uma-cancao-com-espaco': {
    pontos: [
      [
        'Interromper uma música conhecida pode frustrar. O texto não diz para voltar logo se a criança se incomodar.',
        'Interrupting a familiar song could be frustrating. The text does not say to carry on right away if the child is bothered.',
      ],
      [
        'É parecida com a brincadeira “Um som, uma pausa”. As duas são necessárias?',
        'It is close to the activity “A tune and a pause”. Are both needed?',
      ],
    ],
  },
  'conte-o-que-aconteceu': {
    pontos: [
      [
        'O título em português fala do passado e pode parecer um pedido para a criança contar. Os passos descrevem o que acontece agora.',
        'The Portuguese title, “Tell what happened”, is about the past and could sound like asking the child to report. The steps describe what is happening now.',
      ],
      [
        '“O que mais notou” pode ser “o que notou além disso” ou “o que mais chamou a atenção”. O inglês só diz o primeiro.',
        'The Portuguese in step 3 could mean “what else they noticed” or “what they noticed most”. English only says the first.',
      ],
    ],
  },
  'pausa-tambem-e-escolha': {
    pontos: [
      [
        'Virar o rosto nem sempre é querer parar: a criança pode estar atenta sem olhar. O texto deveria dizer isso?',
        'Turning away does not always mean wanting to stop: a child can be engaged without looking. Should the text say so?',
      ],
      [
        '“Deixe a próxima ideia partir da criança” pode deixar sem saída quem cuida de uma criança que não propõe.',
        '“Let your child suggest what comes next” may leave no way forward with a child who does not suggest things.',
      ],
    ],
  },
  'avise-antes-de-mudar': {
    pontos: [
      [
        '“Mostre o que vem depois” traz só um exemplo falado. Falta algo para quem entende melhor com objetos ou figuras.',
        '“Show what comes next” only gives a spoken example. Something is missing for children who understand objects or pictures better.',
      ],
      [
        '“Dê tempo para terminar” não ajuda quando não há tempo.',
        '“Give them time to finish” does not help when there is no time.',
      ],
    ],
  },
}
