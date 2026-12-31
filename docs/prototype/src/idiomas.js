const langs=['pt-BR','en-CA','fr-CA'], languages=['Português (Brasil)','English (Canada)','Français (Canada)']
const dict=Object.fromEntries(`
hoje Início|Home|Accueil
juntos Juntos|Together|Ensemble
aulas Microaulas|Mini lessons|Mini-leçons
diario Diário|Journal|Journal
resumo Resumo|Summary|Résumé
ajustes Ajustes|Settings|Réglages
apoio Segurança|Safety|Sécurité
inicio Boas-vindas|Welcome|Bienvenue
profile Perfil|Profile|Profil
menu Menu|Menu|Menu
demo Protótipo|Prototype|Prototype
only Sem conta • Dados fictícios|No account • Sample data|Sans compte • Données fictives
back Voltar|Back|Retour
close Fechar|Close|Fermer
cancel Cancelar|Cancel|Annuler
next Continuar|Continue|Continuer
save Salvar|Save|Enregistrer
done Concluir|Done|Terminer
open Abrir|Open|Ouvrir
edit Editar|Edit|Modifier
erase Apagar|Delete|Supprimer
undo Desfazer|Undo|Annuler
today Hoje|Today|Aujourd’hui
yesterday Ontem|Yesterday|Hier
all Todos|All|Tout
lang Idioma|Language|Langue
sound Som|Sound|Son
on Ativado|On|Activé
off Desligado|Off|Désactivé
anim Animações|Animations|Animations
reduce O dispositivo está com movimento reduzido.|Your device is set to reduce motion.|La réduction des animations est activée sur votre appareil.
big Texto maior|Larger text|Texte agrandi
theme Tema|Theme|Thème
auto Do dispositivo|Device default|De l’appareil
light Claro|Light|Clair
dark Escuro|Dark|Sombre
settings Painel sensorial|Sensory settings|Préférences sensorielles
family Família|Family|Famille
child Criança|Child|Enfant
nick Apelido (opcional)|Nickname (optional)|Surnom (facultatif)
nickHint Sem nome completo, foto ou diagnóstico.|No full name, photo or diagnosis needed.|Pas de nom complet, de photo ni de diagnostic.
age Faixa etária|Age group|Groupe d’âge
under Menos de 2 anos|Under 2|Moins de 2 ans
small 2 a 3 anos|2–3 years|2 à 3 ans
older 4 a 5 anos|4–5 years|4 à 5 ans
underNote Nesta idade, só o adulto usa o app. As microaulas e o diário continuam disponíveis.|At this age, the app is for adults only. Mini lessons and the journal are still available.|À cet âge, l’appli s’adresse aux adultes seulement. Les mini-leçons et le journal restent accessibles.
about Enquanto Espero|While We Wait|En attendant
hello Olá, família!|Hello, family!|Bonjour à vous !
hero Vamos brincar juntos?|Let’s play together!|On joue ensemble ?
intro Três brincadeiras curtas para fazer em dupla, no ritmo de vocês.|Three short activities to share, at your own pace.|Trois petits jeux à deux, à votre rythme.
group 3 brincadeiras|3 activities|3 jeux
time Cerca de 8 min|About 8 min|Environ 8 min
start Começar agora|Start now|Commencer
change Trocar brincadeiras|Change activities|Changer les jeux
forAdult Para o adulto|For grown-ups|Pour l’adulte
daily Microaula do dia|Today’s mini lesson|Mini-leçon du jour
watch Abrir microaula|Open mini lesson|Ouvrir la mini-leçon
outline 3 minutos de leitura e uma ideia para experimentar longe da tela.|A 3-minute read and something to try away from the screen.|Trois minutes de lecture et une idée à essayer sans écran.
quick Diário rápido|Quick journal|Journal express
journalLink Ver diário|View journal|Voir le journal
record O que você quer registrar?|What would you like to record?|Que voulez-vous noter ?
prepare Para a próxima consulta|For your next appointment|Pour le prochain rendez-vous
recent Registros dos últimos 14 dias e perguntas da família.|The past 14 days of entries and your family’s questions.|Les notes des 14 derniers jours et les questions de la famille.
summaryLink Ver resumo|View summary|Voir le résumé
try Para tentar hoje|Try this today|À essayer aujourd’hui
idea Ideia de hoje|Today’s idea|L’idée du jour
did Fizemos|We tried it|On a essayé
removeIdea Tirar de hoje|Remove for today|Retirer pour aujourd’hui
noTask Sem compromisso. Vocês podem parar quando quiserem.|No pressure. You can stop whenever you like.|Sans pression. Vous pouvez arrêter à tout moment.
pickGroup Escolha três brincadeiras|Choose three activities|Choisissez trois jeux
pickHelp Toque em uma escolha para liberar a vaga. A ordem dos toques define a sequência.|Tap a choice to remove it. The order you pick is the order you’ll play.|Touchez un choix pour le retirer. L’ordre de sélection donne l’ordre des jeux.
pickAll Escolher brincadeiras|Choose activities|Choisir les jeux
selected Selecionadas|Selected|Sélection
mix Outra combinação|Another mix|Un autre trio
pause Fazer uma pausa|Take a break|Faire une pause
paused Podemos esperar.|We can wait.|On peut attendre.
resume Retomar|Resume|Reprendre
finish Encerrar a sessão|End this session|Terminer la séance
skip Pular brincadeira|Skip activity|Passer ce jeu
advance Próxima brincadeira|Next activity|Jeu suivant
end Terminamos|All done|On a fini
parents Para o adulto|For the grown-up|Pour l’adulte
act Brincadeira|Activity|Jeu
away Agora, longe da tela|Time to put the screen away|Place au jeu sans écran
offIdea Uma ideia para depois|An idea for later|Une idée pour plus tard
offNote A sessão acabou. Pode guardar o aparelho. A ideia abaixo é opcional.|This session is over. You can put the device away. Here’s an optional idea.|La séance est terminée. Vous pouvez ranger l’appareil. Voici une idée facultative.
endInfo Vocês podem parar por aqui ou levar a brincadeira para fora da tela.|You can stop here or carry on away from the screen.|Vous pouvez arrêter ici ou continuer sans écran.
return Voltar ao início|Back home|Retour à l’accueil
another Vocês já fizeram uma sessão hoje. Tudo bem deixar para outro dia.|You’ve had a session today. It’s fine to leave this for another day.|Vous avez déjà fait une séance aujourd’hui. Vous pouvez la remettre à un autre jour.
clear Limpar seleção|Clear selection|Effacer la sélection
ball Bola|Ball|Balle
book Livro|Book|Livre
rain Chuva|Rain|Pluie
sun Sol|Sun|Soleil
more Mais bolhas|More bubbles|D’autres bulles
hide Esconder|Hide|Cacher
peek Achou!|Peekaboo!|Coucou !
build Empilhar|Stack|Empiler
drop Derrubar juntos|Knock it down|Faire tomber la tour
up Lá em cima|Up high|En haut
down Aqui embaixo|Down low|En bas
meal Lanche|Snack|Collation
swap Trocar|Switch|Inverser
action Experimentar|Try it|Essayer
step Passo|Step|Étape
read Uma ideia por vez. Escolha o que combina com o dia de vocês.|One idea at a time. Pick what fits your day.|Une idée à la fois. Choisissez ce qui vous convient aujourd’hui.
readOnly Só li|Just read|J’ai lu
will Vou tentar hoje|I’ll try today|Je vais essayer aujourd’hui
ideaGone A ideia saiu da tela inicial.|The idea is off your home screen.|L’idée n’est plus sur l’écran d’accueil.
viewed Lida|Read|Lue
optional Opcional|Optional|Facultatif
trial A ideia ficou na tela inicial.|The idea is on your home screen.|L’idée est sur l’écran d’accueil.
exampleText Conteúdo de exemplo, ainda sem revisão profissional e de pessoas autistas.|Sample content, pending review by professionals and autistic people.|Exemple de contenu en attente d’une révision par des spécialistes et des personnes autistes.
logtitle Anotar no diário|Add an entry|Ajouter une note
timefield Hora|Time|Heure
date Data|Date|Date
note Observação (opcional)|Note (optional)|Note (facultative)
placeholder O que aconteceu?|What happened?|Que s’est-il passé ?
logged Registro guardado.|Entry saved.|Note enregistrée.
removed Registro apagado.|Entry deleted.|Note supprimée.
recordNote Escolha o que quiser. Apenas a data e a hora são necessárias.|Choose what to share. Only the date and time are required.|Choisissez les détails. Seules la date et l’heure sont requises.
logEmpty Nenhum registro por aqui.|No entries here yet.|Aucune note ici.
logHelp Registre um momento acima ou experimente outro filtro.|Add a moment above or try a different filter.|Notez un moment ci-dessus ou essayez un autre filtre.
history Últimos registros|Recent entries|Notes récentes
safetyTitle Quando procurar um profissional|When to seek professional help|Quand consulter
safetyCopy Se tiver dúvidas sobre a saúde ou o desenvolvimento da criança, fale com a equipe de saúde ou o pediatra. Não espere pelo fim da fila para tirar uma dúvida.|If you have questions about your child’s health or development, talk to a health care provider or paediatrician. You can ask while you wait for a service.|Pour toute question sur la santé ou le développement de votre enfant, parlez à votre équipe de soins ou au pédiatre, même en attendant un service.
emergency Em uma emergência médica|In a medical emergency|En cas d’urgence médicale
ont Ontário, Canadá|Ontario, Canada|Ontario, Canada
other Outro lugar|Somewhere else|Ailleurs
region Contatos de ajuda|Help contacts|Contacts d’aide
call Ligue|Call|Appelez le
elsewhere Use o número de emergência do lugar onde você está. Para dúvidas sem urgência, procure o serviço de saúde local.|Use the emergency number for where you are. For non-urgent questions, contact your local health service.|Utilisez le numéro d’urgence de l’endroit où vous êtes. Pour les questions non urgentes, communiquez avec le service de santé local.
nonurgent Para dúvidas de saúde sem urgência em Ontário, ligue para o Health811, no 811.|For non-urgent health questions in Ontario, call Health811 at 811.|Pour des questions de santé non urgentes en Ontario, appelez Santé811 au 811.
sources Fontes oficiais|Official sources|Sources officielles
sourcesHint Consulta em 25/12/2026. Os links abrem na internet.|Checked December 25, 2026. Links open online.|Consultées le 25 décembre 2026. Les liens ouvrent un site Web.
development Desenvolvimento infantil|Early child development|Développement de l’enfant
info O app não monitora registros, não faz triagem nem diagnóstico e não substitui terapia ou atendimento médico.|This app does not monitor entries, screen or diagnose. It does not replace therapy or medical care.|L’appli ne surveille pas les notes, ne fait pas de dépistage ni de diagnostic et ne remplace pas la thérapie ou les soins médicaux.
welcome Um tempo só de vocês.|Time for the two of you.|Un moment à vous.
wcopy Ideias de brincadeiras e um diário para a família enquanto vocês aguardam uma avaliação ou terapia.|Play ideas and a family journal while you wait for an assessment or therapy.|Des idées de jeux et un journal familial en attendant une évaluation ou une thérapie.
create Personalizar|Personalize|Personnaliser
sample Explorar exemplo|Explore the demo|Explorer la démo
meet Quem está com você?|Who’s with you?|Qui est avec vous ?
why A idade define quais experiências aparecem. O apelido fica só nesta aba.|Age determines which activities appear. The nickname stays in this tab.|L’âge détermine les jeux proposés. Le surnom reste dans cet onglet.
comfort Do jeito de vocês.|Make it yours.|À votre façon.
comfortCopy O som começa desligado. Você pode mudar tudo depois em Ajustes.|Sound starts off. Change these preferences in Settings at any time.|Le son est désactivé au départ. Vous pouvez tout modifier dans Réglages.
enter Abrir o app|Open the app|Ouvrir l’appli
safeDemo Protótipo sem conta. Use dados fictícios.|Demo without an account. Use fictional data.|Démo sans compte. Utilisez des données fictives.
privacy Privacidade e dados|Privacy and data|Confidentialité et données
memory As mudanças ficam em memória até você recarregar ou fechar esta aba. Nada é enviado. A exportação gera um arquivo legível. Guarde-o com cuidado.|Changes stay in memory until you reload or close this tab. Nothing is sent. Exports are readable files. Store them with care.|Les modifications restent en mémoire jusqu’à la fermeture ou au rechargement de l’onglet. Rien n’est envoyé. Les fichiers exportés sont lisibles. Gardez-les en lieu sûr.
allData Exportar tudo em JSON|Export all data as JSON|Tout exporter en JSON
wipe Apagar tudo|Delete everything|Tout supprimer
confirm Apagar os dados desta aba?|Delete the data in this tab?|Supprimer les données de cet onglet ?
confirmText O perfil, os registros, as perguntas e as brincadeiras desta aba serão apagados. Os arquivos baixados não mudam.|This clears the profile, entries, questions and activities in this tab. Downloaded files stay as they are.|Le profil, les notes, les questions et les jeux de cet onglet seront effacés. Les fichiers téléchargés ne changent pas.
last Confirmar exclusão|Confirm deletion|Confirmer la suppression
final Apagar agora|Delete now|Supprimer maintenant
warning Não é possível desfazer.|This cannot be undone.|Cette action est irréversible.
introAgain Rever boas-vindas|Replay welcome|Revoir l’accueil
design Comparar telas iniciais|Compare home layouts|Comparer les accueils
period Últimos 14 dias|Last 14 days|14 derniers jours
report Resumo para a consulta|Appointment summary|Résumé pour le rendez-vous
question Perguntas da família|Family questions|Questions de la famille
ask Elas ficam aqui até você apagar.|They stay here until you delete them.|Elles restent ici jusqu’à ce que vous les supprimiez.
newQuestion Nova pergunta|New question|Nouvelle question
addQuestion Adicionar|Add|Ajouter
eraseQuestion Apagar pergunta|Delete question|Supprimer la question
questionGone Pergunta apagada.|Question deleted.|Question supprimée.
askExample O que gostaria de perguntar ao pediatra?|What would you like to ask your paediatrician?|Que voulez-vous demander au pédiatre ?
qHint As perguntas e notas ficam no idioma em que foram escritas.|Questions and notes stay in their original language.|Les questions et les notes gardent leur langue d’origine.
reportlang Idioma do resumo|Summary language|Langue du résumé
preview Prévia|Preview|Aperçu
pdf Baixar PDF|Download PDF|Télécharger le PDF
zoom Ampliar|Enlarge|Agrandir
text Baixar texto completo|Download full text|Télécharger le texte complet
print Imprimir|Print|Imprimer
printPDF Escolha Salvar como PDF na impressão para manter todos os caracteres.|Choose Save as PDF when printing to keep all characters.|Choisissez Enregistrer en PDF à l’impression pour conserver les caractères.
cut O resumo traz uma seleção. O texto completo inclui todos os itens.|This page shows a selection. The full text includes all items.|Cette page présente une sélection. Le texte intégral comprend tous les éléments.
moreItems outros itens no texto completo.|more items in the full text.|autres éléments dans le texte intégral.
source Anotações da família. Sem avaliação clínica.|Family notes. No clinical assessment.|Notes de la famille. Sans évaluation clinique.
noq Nenhuma pergunta registrada.|No questions added.|Aucune question ajoutée.
counts Registros por tema|Entries by topic|Notes par thème
logList Observações em ordem de data|Dated entries|Notes par date
historyOnly As contagens mostram apenas o que a família registrou.|Counts reflect only what the family recorded.|Les nombres indiquent seulement ce que la famille a noté.
member Perfil atualizado.|Profile updated.|Profil mis à jour.
`.trim().split('\n').map(r=>[r.split(' ')[0],r.slice(r.indexOf(' ')+1).split('|')]))
const t=(key,l=lang)=>dict[key]?.[l]??key
const choices=(s,l=lang)=>s.split('|')[l].split('/')
const topics=[
 ['sleep','Sono|Sleep|Sommeil','#eeeaff',['Pegou no sono/Dormiu a noite toda/Acordou|Fell asleep/Slept through the night/Woke up|Endormissement/Nuit complète/Réveil']],
 ['meal','Alimentação|Eating|Repas','#fff0d9',['Café da manhã/Almoço/Lanche/Jantar|Breakfast/Lunch/Snack/Dinner|Déjeuner/Dîner/Collation/Souper','Olhou/Tocou/Provou/Recusou|Looked/Touched/Tasted/Declined|A regardé/A touché/A goûté/A refusé']],
 ['potty','Banheiro|Toileting|Toilette','#e3f5ff',['Xixi/Cocô|Pee/Poop|Pipi/Caca','Fralda/Penico/Vaso/Escape|Diaper/Potty/Toilet/Accident|Couche/Petit pot/Toilette/Accident']],
 ['rain','Momento difícil|Tough moment|Moment difficile','#eeeaf9',['Menos de 5 min/5 a 15 min/Mais de 15 min|Under 5 min/5 to 15 min/Over 15 min|Moins de 5 min/5 à 15 min/Plus de 15 min','Mudança de plano/Barulho/Espera/Outro|Change of plans/Noise/Waiting/Other|Changement/Bruit/Attente/Autre']],
 ['joy','Momento bom|Good moment|Beau moment','#fff5d8',['Brincadeira/Comunicação/Rotina/Outro|Play/Communication/Routine/Other|Jeu/Communication/Routine/Autre']]
]
const topic=(i,l=lang)=>topics[i][1].split('|')[l]

