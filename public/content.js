/* Les vraies questions des clients. Tout se modifie dans l'espace équipe ; la version enregistrée passe devant.
   Aucune photo de banque d'images : une carte sans photo de la maison porte un dessin aux couleurs de Thinissa.
   need = ce que la maison doit encore préciser : affiché seulement à l'équipe, dans « À compléter ». */
window.CATS=[
  {id:'manger',title:'Manger',line:'Cuisiné, livré ou sorti',icon:'plate',tone:'pink'},
  {id:'manque',title:'Il me manque',line:'Charbon, glaçons, courses',icon:'bag',tone:'sun'},
  {id:'mer',title:'La mer',line:'Plage, criques, marche',icon:'wave',tone:'blue'},
  {id:'jouer',title:'Jouer',line:'Karaoké, pétanque, piscine',icon:'mic',tone:'ink'},
  {id:'soir',title:'Ce soir',line:'Dîner, ambiance, film',icon:'moon',tone:'blue'},
  {id:'souci',title:'Un souci ?',line:'Courant, piscine, Wi-Fi',icon:'buoy',tone:'sand'}
];
window.BASKET=[['charbon','Charbon','fire'],['glacons','Glaçons','ice'],['eau','Eau','water'],['pain','Pain','bread'],['chaussures','Chaussures de plage','shoe'],['ballons','Ballon','ball']];
/* Ce que Rhouma voit et entend, sans avoir à lire : [image, mots en arabe]. */
window.SIGNS={charbon:['🔥','فحم'],glacons:['🧊','ثلج'],eau:['💧','ماء'],pain:['🥖','خبز'],chaussures:['👟','أحذية للبحر'],ballons:['⚽','كرة'],manque:['🛒','مشتريات'],panier:['🥗','سلاطة وتسطيرة وبطاطا'],crevettes:['🦐','قمبري ومقرونة'],poisson:['🐟','حوت'],bbq:['🍖','لحم مشوي وفحم'],kemia:['🍢','كمية'],pizza:['🍕','بيتزا'],'manara-livre':['🍲','ماكلة من المنارة'],manara:['🍽️','طاولة في المنارة'],'domaine-cap-zebib':['🍽️','طاولة في دومان كاب زبيب'],demna:['🍽️','طاولة في دومان دمنة'],plage:['🏖️','الطريق للبحر'],marche:['🚶','المشية وقت الغروب'],criques:['🏝️','الشواطئ الصغيرة'],kayak:['🛶','كاياك'],bateau:['🚤','خرجة في البحر'],plongee:['🤿','غوص'],'diner-piscine':['🍖','عشاء مشوي بجانب المسبح'],'diner-tunisien':['🍲','عشاء تونسي'],'diner-kemia':['🍢','كمية للعشاء'],'diner-film':['🍕','بيتزا وفيلم'],coupure:['⚡','الضو مقصوص'],piscine:['🏊','تنظيف المسبح'],urgence:['🚨','حالة مستعجلة، اتصل حالا'],autre:['💬','رسالة'],essai:['👋','تجربة']};
window.QUICK=[['Glaçons','ice','#manque'],['Kémia','plate','kemia'],['Karaoké','mic','karaoke'],['La plage','wave','plage'],['Barbecue','fire','bbq'],['Coupure','bolt','coupure'],['Wi-Fi','wifi','wifi']];
{
const c=(cat,grp,id,title,icon,type,o={})=>({cat,grp,id,title,icon,type,img:'',...o});
window.DEFAULT_CARDS=[
c('manger','On cuisine à la maison','panier','Les plats du coin, apportés','basket','order',{line:'Tastira, méchouia, frites de Cap Zebib',text:'Vous cuisinez le principal, Rhouma apporte le reste. Les frites de Cap Zebib sont locales, et elles sont top.',opts:['Tastira','Salade méchouia','Salade verte','Frites de Cap Zebib'],need:'Prix et délai des plats apportés'}),
c('manger','On cuisine à la maison','crevettes','Crevettes et pâtes maison','pot','order',{line:'Vous achetez les crevettes, elle fait les pâtes',text:'Une dame du village prépare les pâtes avec vos crevettes. Rhouma organise tout.',need:'Où acheter les crevettes, prix et délai des pâtes'}),
c('manger','On cuisine à la maison','poisson','Où acheter le poisson ?','fish','order',{line:'Chez le poissonnier, selon l’arrivage',text:'Allez-y le matin pour avoir le choix, ou laissez Rhouma y passer.',need:'Nom, adresse et horaires du poissonnier'}),
c('manger','On cuisine à la maison','bbq','Le kit barbecue','fire','order',{line:'Viande, accompagnements, charbon',text:'Tout arrive prêt à griller.',steps:['Allumez 30 minutes avant.','Grillez quand les braises sont blanches.','Restez à côté du feu, avec de l’eau à portée.'],need:'Prix du kit et emplacement du barbecue'}),
c('manger','On se fait livrer','kemia','Une kémia','plate','order',{line:'De quoi grignoter pour tout le monde',text:'Un resto du coin la prépare, Rhouma l’apporte.',need:'Prix et contenu de la kémia'}),
c('manger','On se fait livrer','pizza','Des pizzas','pizza','order',{line:'Quand personne ne veut cuisiner',text:'Écrivez lesquelles et pour quelle heure.',need:'Carte et prix des pizzas'}),
c('manger','On se fait livrer','manara-livre','El Manara, livré','pot','order',{line:'La cuisine traditionnelle, chez vous',text:'El Manara prépare, Rhouma apporte. Le mieux reste d’y aller.',need:'Menu et prix d’El Manara'}),
c('manger','On sort','manara','El Manara','plate','book',{line:'Traditionnel, à vivre sur place',text:'Le plat est bon livré. Il est meilleur avec le cadre.',need:'Photo, téléphone et horaires d’El Manara'}),
c('manger','On sort','domaine-cap-zebib','Domaine Cap Zebib','home','book',{line:'La maison aux rochers, à 5 minutes',text:'Au début de la piste, une maison très originale posée dans les rochers. Parfait pour changer de cadre le temps d’un dîner.',need:'Photo et contact du Domaine Cap Zebib'}),
c('manger','On sort','demna','Domaine Demna','plate','book',{line:'À 20 minutes, vaut le détour',text:'Prévoyez la soirée.',need:'Photo et contact du Domaine Demna'}),

c('mer','À pied','plage','Descendre à la plage','wave','info',{line:'Le chemin, et de quoi se chausser',steps:['Mettez des chaussures de plage : il y a des rochers.','Prenez de l’eau et un chapeau.','Demandez l’état de la mer avant de vous baigner.'],ask:'Par où descend-on à la plage ?',need:'Le chemin exact depuis la maison, avec une photo du départ'}),
c('mer','À pied','marche','La marche du coucher de soleil','sun','info',{line:'3 km aller-retour, facile',text:'1,5 km à l’aller, 1,5 km au retour, pour tout le monde. Partez une heure avant le coucher et rentrez avant la nuit.',ask:'D’où part la marche du coucher de soleil ?',need:'Le point de départ de la marche'}),
c('mer','À pied','criques','Les criques à côté','shell','info',{line:'Demandez la plus abritée du jour',text:'Selon le vent, la meilleure crique change. Rhouma vous dit laquelle choisir.',ask:'Quelle crique est la plus abritée aujourd’hui ?',need:'La liste des criques, avec photos'}),
c('mer','Sur l’eau','kayak','Le kayak','sail','book',{line:'Sur réservation, selon dispo',text:'Ils viennent à vous. À prévoir à l’avance, si la mer le permet.',need:'Prix et durée du kayak'}),
c('mer','Sur l’eau','bateau','En mer avec un pêcheur','sail','book',{line:'Selon sa dispo et la météo',text:'Son bateau, ses coins, ses histoires.',need:'Prix et durée de la sortie'}),
c('mer','Sur l’eau','plongee','La plongée','water','book',{line:'À moins de 10 minutes',text:'Pour débuter ou replonger. On peut vous y emmener.',need:'Nom et prix du centre de plongée'}),

c('jouer','On se pose','transat','Piscine et transat','pool','info',{line:'Le programme le plus dur du séjour',text:'Une serviette, un livre, de la crème solaire. Rien d’autre. Ne laissez jamais un enfant seul près de l’eau.'}),
c('jouer','Ce soir','karaoke','Le karaoké','mic','game',{line:'2 micros, 1 tablette, aucun talent requis',text:'L’idée vient d’un domaine que nous avons visité. Le coin est petit, le moment est grand.',game:'karaoke',need:'Où se trouve le karaoké et comment l’allumer'}),
c('jouer','Dehors','petanque','La pétanque','ball','info',{line:'Premier à 13',steps:['Lancez le cochonnet entre 6 et 10 mètres.','L’équipe la plus loin joue, jusqu’à reprendre le point.','Un point par boule mieux placée.'],need:'Où sont rangées les boules'}),
c('jouer','Dehors','spikeball','Le spikeball','ball','info',{line:'Deux contre deux, premier à 21',steps:['Trois touches au maximum par équipe.','La balle doit rebondir sur le filet.','Ratée ou deux rebonds : point pour les autres.'],need:'Où est rangé le spikeball'}),
c('jouer','Dedans','jeux','Les jeux de société','dice','info',{line:'Servez-vous',text:'Comptez les pièces avant de ranger : le prochain perdant vous remerciera.',need:'Où sont les jeux, et la liste'}),
c('jouer','Dedans','qui','Qui de nous ?','smile','game',{line:'Trois, deux, un, pointez quelqu’un',game:'who'}),
c('jouer','Dedans','mime','Mime express','smile','game',{line:'60 secondes, zéro parole',game:'mime'}),
c('jouer','Un souvenir','photo','La photo Thinissa','cam','game',{line:'Un joli cadre, et c’est signé',game:'studio'}),

c('soir','Un dîner, clés en main','diner-piscine','Barbecue au bord de l’eau','fire','dinner',{line:'On grille, on trempe les pieds',where:'Près de la piscine',menu:'Poisson du jour ou kit barbecue, salades, charbon et glaçons',query:'mediterranean chill',need:'Confirmer les espaces pour dîner dehors'}),
c('soir','Un dîner, clés en main','diner-tunisien','La grande tablée','pot','dinner',{line:'Tout au milieu, chacun se sert',where:'La grande table',menu:'Plats traditionnels d’El Manara, à partager',query:'musique tunisienne',need:'Confirmer la grande table et sa capacité'}),
c('soir','Un dîner, clés en main','diner-kemia','La kémia qui dure','plate','dinner',{line:'L’apéro qui devient le dîner',where:'Face au coucher de soleil',menu:'Kémia pour tous, boissons fraîches, glaçons',query:'sunset lounge deep house'}),
c('soir','Un dîner, clés en main','diner-film','Pizza et film','film','dinner',{line:'Le dîner le plus simple du séjour',where:'Le salon, ou dehors si le vent est calme',menu:'Pizzas livrées',query:'movie soundtracks'}),
c('soir','Juste l’ambiance','med-chill','Chill','music','ambiance',{line:'Guitares et brise',query:'mediterranean chill'}),
c('soir','Juste l’ambiance','sunset','Coucher de soleil','sun','ambiance',{line:'Deep house douce',query:'sunset lounge deep house'}),
c('soir','Juste l’ambiance','fete','La fête','music','ambiance',{line:'On monte le son, jusqu’à une heure raisonnable',query:'summer party hits'}),
c('soir','Juste l’ambiance','deux','À deux','moon','ambiance',{line:'Jazz et lumière basse',query:'romantic dinner jazz'}),

c('souci','','coupure','Il n’y a plus de courant','bolt','info',{line:'La maison a ses batteries',text:'Pas d’inquiétude : les batteries de la maison prennent le relais.',steps:['Éteignez ce qui consomme beaucoup : climatisation, four, chauffe-eau, sèche-cheveux.','Gardez quelques lumières et le réfrigérateur, porte fermée.','Ne touchez ni aux batteries ni au tableau électrique.'],ask:'Il y a une coupure de courant à la maison.',cta:'Prévenir Rhouma',need:'Autonomie des batteries et appareils alimentés pendant une coupure'}),
c('souci','','piscine','La piscine a besoin d’un coup de propre','pool','info',{line:'Deux minutes, ou on s’en occupe',steps:['Passez l’épuisette pour retirer feuilles et insectes.','Rincez-vous avant de plonger : l’eau reste claire plus longtemps.','Ne versez aucun produit, l’équipe s’en charge.'],text:'Ne laissez jamais un enfant seul près de l’eau.',ask:'Pouvez-vous faire nettoyer la piscine ?',cta:'Demander un nettoyage',need:'Où est rangée l’épuisette, et qui entretient la piscine'}),
c('souci','','wifi','Le Wi-Fi','wifi','wifi',{line:'Nom et mot de passe'}),
c('souci','','urgence','Une urgence','sos','info',{line:'SAMU 190, police 197, protection civile 198',text:'Appelez d’abord les secours, puis prévenez Rhouma.',steps:['SAMU : 190','Police : 197','Protection civile : 198'],ask:'Nous avons une urgence à la maison, appelez-nous.',cta:'Prévenir Rhouma'}),
c('souci','','regles','Les règles de la maison','book','info',{line:'Courtes, promis',text:'Demandez-les à Douaa en attendant qu’elles soient écrites ici.',need:'Horaires, bruit, piscine, animaux, tri'}),
c('souci','','autre','Autre chose','chat','message',{line:'Écrivez, on vous répond'}),
c('hote','','rhouma','Rhouma','chat','hote',{line:'Le concierge'})
];
}
/* Le mot d'accueil de Rym et Taher : une phrase par ligne. L'équipe peut l'écrire autrement dans « Séjour ». */
window.WELCOME=['Bonjour, et bienvenue chez nous.','Nous sommes très heureux de vous accueillir. Il y a dans cette maison beaucoup d’envie et d’engagement pour que vous soyez là aujourd’hui.','Douaa et Rhouma sont à votre disposition : n’hésitez jamais à échanger avec eux.','Nous espérons que la maison vous plaira. Ici commence votre expérience.'];
/* Les règles du programme. Rien de magique : des listes, dans l'ordre de préférence.
   day = journée selon le rythme choisi ; eat = repas selon les envies ; night = après le dîner selon la bande. */
window.PROG={
  day:{maison:['transat','petanque','plage','jeux','spikeball','marche'],proche:['plage','criques','kayak','petanque','transat','spikeball'],loin:['bateau','criques','kayak','plongee','plage','transat']},
  eat:{cuisine:['poisson','crevettes','bbq'],livre:['kemia','pizza','manara-livre'],sort:['domaine-cap-zebib','manara','demna']},
  night:{famille:['jeux','diner-film','karaoke','mime'],amis:['karaoke','qui','fete','mime'],duo:['sunset','deux','diner-film','med-chill']},
  kids:['diner-film','jeux','mime','karaoke'],noKids:['fete','plongee','deux','qui']
};
/* Rappels de la journée : [moment, début, fin en minutes, phrase, idées dans l'ordre]. « soleil » suit le coucher du soleil. */
window.NUDGES=[['matin',600,690,'Bien dormi ? La journée est à vous.',['plage','criques','kayak','poisson','petanque','transat']],['midi',735,810,'Ça sent bon l’heure de manger.',['kemia','panier','manara','pizza','manara-livre']],['aprem',930,990,'Petit défi de l’après-midi.',['petanque','spikeball','jeux','mime','photo']],['soleil',-80,-25,'Le ciel va faire son numéro.',['marche','photo','sunset']],['soir',1200,1275,'La soirée est encore jeune.',['karaoke','diner-film','qui','jeux','med-chill']]];
/* Écran de veille : [question, couleur, où mène « Oui »]. Les photos de la maison passent devant dès qu'il y en a. */
window.SCENES=[['Il nous manque des glaçons ?','blue','#manque'],['On dîne où ce soir ?','pink','#soir'],['On descend à la plage ?','blue','plage'],['Qui chante en premier ?','pink','karaoke'],['Poisson grillé, ça vous dit ?','ink','poisson'],['Une marche avant la nuit ?','pink','marche'],['Et si on sortait en mer ?','blue','kayak']];
/* Cadres photo : [identifiant, nom, style, couleur, grand texte, petit texte]. {groupe} et {date} se remplissent seuls. */
window.MISSIONS=[];
window.DEFAULT_FRAMES=[
['signe','Signature','signe','#ffffff','Thinissa','Cap Zebib, Tunisie'],
['blanc','Cadre blanc','blanc','#ffffff','Thinissa','{groupe}, {date}'],
['tag','Étiquettes','tag','#e0246f','Thinissa','@thinissa.capzbib'],
['arche','Arche','porte','#ffffff','Thinissa','Cap Zebib'],
['none','Sans cadre','none','#ffffff','','']
].map(([id,name,style,color,big,small],order)=>({id,name,style,color,big,small,order}));
window.GAMES={
 songs:[
 ['Pour les nuls',['Les Sardines, Patrick Sébastien','La Danse des canards, J.J. Lionel','We Will Rock You, Queen','Macarena, Los del Río','Barbie Girl, Aqua','Waka Waka, Shakira','Les Lacs du Connemara, Michel Sardou','Les Champs-Élysées, Joe Dassin']],
 ['Grand drame',['Je suis malade, Serge Lama','My Heart Will Go On, Céline Dion','Pour que tu m’aimes encore, Céline Dion','Ne me quitte pas, Jacques Brel','Someone Like You, Adele','I Will Always Love You, Whitney Houston','Paroles paroles, Dalida et Alain Delon']],
 ['Tounsi',['Ya Lili, Balti et Hamouda','Sidi Mansour, Saber Rebaï','Jari Ya Hammouda, Ahmed Hamza','Taht el Yasmina, Hédi Jouini','Lamouni elli gharou menni, Hédi Jouini']],
 ['Raï et fête',['Aïcha, Khaled','Didi, Khaled','C’est la vie, Khaled','Abdel Kader, Khaled, Rachid Taha et Faudel','Tonton du bled, 113','Alexandrie Alexandra, Claude François']],
 ['La boum',['Dancing Queen, ABBA','Wannabe, Spice Girls','I Want It That Way, Backstreet Boys','Baby One More Time, Britney Spears','Billie Jean, Michael Jackson','Partenaire particulier, Partenaire Particulier','Libérée, délivrée, Anaïs Delva']]
 ],
 twists:['Comme un présentateur météo très inquiet.','Micro interdit : prends une brosse à cheveux.','En chuchotant, comme si le bébé dormait.','Dos au public, avec un retournement dramatique au refrain.','Version opéra. Les bras comptent.','Comme si tu vendais du poisson au marché.','En regardant une seule personne dans les yeux, sans rire.','À genoux au dernier refrain, c’est obligatoire.'],
 jokers:['Playback total. Personne ne doit entendre ta voix, tout le monde doit voir ton talent.','Remplace un mot sur deux par « couscous ».','Tu ne chantes pas : tu diriges la salle comme un chef d’orchestre.','Lis les paroles avec une voix de GPS.','Tu danses, ton voisin de gauche chante.','Fais seulement les chœurs : « ouh ouh, yeah ».','Mime chaque phrase. Le public chante à ta place.'],
 verdicts:[['La mer s’est retirée','Les voisins ont fermé les volets, par respect.'],['Un certain courage','Trois notes justes. On les a comptées.'],['Cousin de star','On te réinvite, à condition de prévenir.'],['Légende du Cap','Un pêcheur a coupé le moteur pour écouter.']],
 who:['Qui de nous mettra le plus de temps à être prêt ?','Qui de nous a déjà pris 400 photos aujourd’hui ?','Qui de nous finira dans la piscine tout habillé ?','Qui de nous goûte « juste une » olive ?','Qui de nous dit « on part à 9 h » et part à 11 h ?','Qui de nous négocie même quand c’est gratuit ?','Qui de nous ronfle mais jure que non ?','Qui de nous survivrait le moins longtemps sans Wi-Fi ?','Qui de nous parle aux chats du village ?','Qui de nous pleure devant les films de vacances ?'],
 mime:['Un pêcheur qui ment sur la taille du poisson','Marcher sur du sable brûlant','Une mouette qui vole une frite','Perdre son œuf de brik','Un taxi collectif bien rempli','Mettre de la crème dans son dos, seul','Un selfie avec trop de monde','Ouvrir une figue de Barbarie','Danser le mezoued en claquettes','Un oursin sous le pied','Négocier un tapis','Gonfler un matelas à la bouche','Appeler quelqu’un sur la plage d’en face','Un chat qui a tout vu'],
 quiz:[['La harissa est inscrite au patrimoine immatériel de l’UNESCO.',true,'Oui, depuis 2022.'],['Un dinar tunisien vaut 100 centimes.',false,'Intox : il se divise en 1 000 millimes.'],['Des scènes de Star Wars ont été tournées en Tunisie.',true,'Oui, notamment dans le sud du pays.'],['Sidi Bou Saïd est célèbre pour ses portes rouges.',false,'Intox : blanc et bleu, partout.'],['La brik traditionnelle cache un œuf.',true,'Et il va couler sur votre chemise.'],['Sfax est la capitale de la Tunisie.',false,'Intox : c’est Tunis.'],['Selon la légende, Carthage a été fondée par la reine Didon.',true,'Aussi appelée Élyssa.'],['L’amphithéâtre d’El Jem est classé à l’UNESCO.',true,'Oui, depuis 1979.'],['Le point le plus au nord de l’Afrique se trouve en Égypte.',false,'Intox : il est en Tunisie, près de Bizerte.'],['Le couscous est au patrimoine de l’UNESCO.',true,'Oui, avec l’Algérie, le Maroc et la Mauritanie.']],
 chores:['fait la vaisselle, en chantant','prépare le thé pour tout le monde','raconte sa pire honte','choisit la musique pendant une heure','va chercher les glaçons','fait un compliment à chacun','perd sa place sur le canapé','porte les sacs de plage demain'],
 gestures:[['Panier rendu',10],['Gourde remplie, zéro bouteille',5],['Zéro reste ce soir',10],['Mégots et déchets rapportés de la plage',15]]
};
/* Espaces insécables devant la ponctuation française. */
{const fr=v=>typeof v==='string'?(/^https?:/.test(v)?v:v.replace(/« /g,'«\u00a0').replace(/ (»|[!?:;])/g,'\u00a0$1')):Array.isArray(v)?v.map(fr):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fr(x)])):v;
for(const k of ['WELCOME','NUDGES','CATS','DEFAULT_CARDS','SCENES','DEFAULT_FRAMES','GAMES'])window[k]=fr(window[k])}
