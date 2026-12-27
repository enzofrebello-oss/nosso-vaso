// Pergunta do dia: a mesma nos dois celulares. Os tipos se revezam pra não enjoar.
// ou: "pergunta|opção|opção"   quem: a resposta é um dos dois   adv: {o} vira o nome do outro   abre: escreve
(()=>{const L=t=>t.trim().split('\n');
const P={ou:L(`
Hoje de noite, o que tu escolhe?|Filme debaixo da coberta|Sair pra comer besteira
O que é pior?|Ficar um dia sem celular|Ficar um dia sem doce
A gente ganhou uma viagem. Pra onde?|Praia com sol|Lugar frio com chocolate quente
Pra sempre só um. Qual fica?|Pizza|Hambúrguer
Tu prefere ganhar...|Um bilhete escrito à mão|Um presente surpresa
Que superpoder tu quer?|Teletransporte|Ler pensamento
O que tu prefere receber agora?|Um abraço de cinco minutos|Uma massagem
A gente vai adotar. Qual vem?|Gato|Cachorro
Num parque de diversão, a gente vai em qual primeiro?|Montanha-russa|Roda-gigante
Que tipo de filme hoje?|Terror pra ficar agarrado|Comédia pra rir alto
Se só desse pra ter um, qual tu escolhe?|Mensagem de bom dia|Mensagem de boa noite
Sábado perfeito começa como?|Dormindo até meio-dia|Saindo cedo pra aproveitar
O que salva um dia ruim?|Comida boa|Conversar até passar
A gente vai cozinhar. Tu quer ser quem?|Quem cozinha|Quem fica provando tudo
Tu topa qual loucura?|Pular de paraquedas|Mergulhar com tubarão
Pra ouvir no caminho, a gente põe o quê?|A tua playlist|A minha playlist
Sorvete é no...|Copinho|Casquinha
Se a gente fosse pra festa à fantasia?|Fantasia combinando|Cada um com a sua
Brigou. O que resolve mais rápido?|Um abraço sem falar nada|Conversar na hora
Tu prefere viajar no tempo pra onde?|Pro dia que a gente se conheceu|Pra daqui a dez anos
Chuva lá fora. E aí?|Tomar banho de chuva|Não sair da cama
Qual é a melhor parte de um encontro?|Se arrumar antes|Ficar lembrando depois
Escolhe um poder inútil.|Falar com pombo|Nunca mais queimar a língua
Foto nossa boa é...|Arrumada e bonita|Borrada e rindo
A gente num reality show. Qual?|De cozinha|De sobrevivência
Pra comemorar o aniversário, tu quer...|Festa com todo mundo|Só nós dois
Pipoca é...|Doce|Salgada
Num jogo, tu prefere ser...|Minha dupla|Meu adversário
Tu aguenta mais tempo sem...|Música|Vídeo
Presente feito à mão ou comprado?|Feito à mão|Comprado`),
quem:L(`
Quem dorme primeiro no meio do filme?
Quem ia sobreviver mais num apocalipse zumbi?
Quem come a última fatia sem avisar?
Quem chora mais fácil?
Quem demora mais pra se arrumar?
Quem tem a risada mais engraçada?
Quem se perde até com o mapa aberto?
Quem dá o melhor abraço?
Quem ia falar com o garçom se o pedido viesse errado?
Quem fica com mais ciúme e finge que não?
Quem ia gastar tudo se ganhasse na loteria?
Quem é mais teimoso?
Quem manda mais áudio longo?
Quem gostou do outro primeiro?
Quem ia gritar mais numa casa do terror?
Quem é mais fofo quando tá com sono?
Quem esquece mais as coisas?
Quem pede desculpa primeiro?
Quem ia ganhar numa guerra de travesseiro?
Quem canta pior e canta mesmo assim?
Quem rouba mais comida do prato do outro?
Quem ia se dar melhor morando no meio do mato?
Quem tira mais foto?
Quem fica com mais fome e mais mau humor?
Quem ia aprender uma dança primeiro?`),
adv:L(`
O que {o} pediria numa lanchonete agora?
Qual é a coisa que mais irrita {o}?
Se {o} pudesse estar em qualquer lugar agora, onde seria?
Que música {o} escutou mais esse mês?
Qual matéria da escola {o} apagaria do mundo?
O que {o} faria primeiro se ganhasse um milhão?
Qual é o maior medo de {o}?
Que bicho {o} seria?
O que {o} salvaria primeiro se a casa pegasse fogo?
Qual comida {o} não come nem pagando?
Que filme {o} veria dez vezes sem reclamar?
O que faz {o} rir em dois segundos?
Qual é a palavra que {o} mais fala?
Que nome {o} daria pra um gato?
Que profissão maluca combina com {o}?
O que {o} tá precisando ouvir hoje?
Qual é a primeira coisa que {o} faz quando acorda?
Qual personagem é a cara de {o}?
O que {o} mais gosta em ti?
De zero a dez, quanto {o} tá com sono agora?`),
abre:L(`
Conta uma coisa boba que eu faço e tu acha fofa.
Qual foi o rolê mais engraçado que a gente já fez?
Inventa um nome de dupla sertaneja pra gente.
Escreve o começo de um filme sobre nós dois.
O que passou na tua cabeça na primeira vez que me viu?
Me convence, em uma frase, a sair contigo hoje.
Se a gente tivesse um restaurante, qual seria o nome e o prato principal?
Manda três coisas que te lembram de mim.
Qual foi a última vez que tu quis me mandar mensagem e não mandou?
Cria um feriado só nosso. Que dia é e o que a gente faz?
Me conta um mico teu que eu ainda não sei.
Se eu sumisse por um dia, do que tu ia sentir falta primeiro?
Dá uma nota pro meu abraço e explica.
Escreve um convite pro nosso próximo encontro.
Qual foi o momento em que tu pensou "ferrou, tô gostando"?
Descreve o nosso primeiro beijo em cinco palavras.
Que regra a gente devia criar pro namoro?
Me elogia sem usar a palavra bonito nem linda.
O que a gente vai estar fazendo daqui a exatamente um ano?
Qual foi a coisa mais legal que alguém fez por ti e quase ninguém sabe?
Planeja o nosso dia perfeito com cinquenta reais.
Que apelido novo tu me daria hoje?
Conta um sonho estranho que tu já teve.
Qual foi a melhor coisa pequena que aconteceu hoje?
O que tu quer que eu faça mais vezes?
Se eu viesse com manual de instruções, qual seria o primeiro aviso?
Escreve uma mensagem pra gente ler daqui a dez anos.
Que lugar a gente ainda não foi e precisa ir?
Me conta alguma coisa que tu nunca contou pra ninguém. Pode ser boba.
Qual foi a vez que eu mais te fiz rir?`)};
const VEZ=['ou','abre','quem','adv','ou','abre'],NOME={ou:'Isso ou aquilo',quem:'Quem de nós',adv:'Adivinha',abre:'Conta aí'};
window.TODAS=P;window.perguntaDo=(d,outro)=>{const[a,m,x]=d.split('-').map(Number),n=Math.round(Date.UTC(a,m-1,x)/864e5),i=n%VEZ.length,t=VEZ[i],por=VEZ.filter(v=>v===t).length,k=Math.floor(n/VEZ.length)*por+VEZ.slice(0,i).filter(v=>v===t).length,[p,...ops]=P[t][k%P[t].length].split('|');return{t,nome:NOME[t],p:p.replaceAll('{o}',outro),ops}}})();
