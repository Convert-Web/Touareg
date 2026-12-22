/* =====================================================================
   LE TOUAREG · Réglages du restaurant + carte
   C'est le seul fichier à modifier au quotidien (prix, horaires, plats).
   ===================================================================== */

window.TOUAREG = {

  /* ---------- Réglages ---------- */
  reglages: {
    nom: 'Le Touareg',
    adresse: '11 B place Diderot',
    codePostal: '77130',
    ville: 'Montereau-Fault-Yonne',
    telephone: '06 73 82 78 21',
    telephoneIntl: '+33673827821',
    whatsapp: '33673827821',          // numéro qui reçoit les commandes (format international, sans +)
    email: ['jamel.tp', 'hotmail.com'],   // écrit en deux morceaux contre les robots de spam
    uberEats: 'https://www.ubereats.com/fr/store/le-touareg/Fxfsm_SqW_-STqValFyyPA',
    googleMaps: 'https://www.google.com/maps/search/?api=1&query=Le+Touareg+11+B+place+Diderot+77130+Montereau-Fault-Yonne',
    noteUber: { note: '4,2', avis: '190+' },
    titresRestaurant: ['UpDéjeuner', 'Bimpli', 'Pluxee', 'Swile', 'Ticket Restaurant®'],

    /* Horaires : 0 = dimanche … 6 = samedi. Plusieurs créneaux possibles : [['11:00','14:30'],['18:00','22:45']] */
    horaires: {
      0: [['11:00', '22:45']],
      1: [['11:00', '22:45']],
      2: [['11:00', '22:45']],
      3: [['11:00', '22:45']],
      4: [['11:00', '22:45']],
      5: [['11:00', '22:45']],
      6: [['11:00', '22:45']],
    },
    delaiPreparation: 20,             // minutes, pour le premier créneau de retrait proposé

    /* Les prix ci-dessous sont ceux d'Uber Eats. Ils sont tous égaux au prix comptoir × 1,3.
       Mettre 1.3 ici pour afficher les prix comptoir sur le site (ex. 7,80 € → 6,00 €). */
    diviseurPrix: 1,
    apercu: true,                     // APERÇU avant signature : bandeau + commande par téléphone seulement. À la signature : false.

    /* Mesure d'audience GoatCounter (gratuite, sans cookie). Créer un compte sur goatcounter.com,
       puis mettre ici le code choisi (ex. 'letouareg' pour letouareg.goatcounter.com).
       Vide = aucune mesure. Elle ne démarre qu'après accord du visiteur dans la bannière. */
    analytics: { goatcounter: '' },
  },

  /* Boissons proposées dans les menus */
  boissonsMenu: ['Coca-Cola', 'Pepsi', 'Lipton Ice Tea'],
  /* Viandes proposées en boutons (menu Uber Eats du restaurant, déc. 2026). Un plat les utilise avec listeViandes: 'tacos' */
  listesViandes: { tacos: ['Viande hachée', 'Chicken', 'Steak haché', 'Tenders', 'Nuggets', 'Cordon bleu', 'Merguez'] },

  /* ---------- Catégories (ordre d'affichage) ----------
     photo : la photo à toucher pour aller au rayon      ton : couleur de sa case
     seul  : suite de « Non, … » quand on demande si le client veut le menu            */
  categories: [
    { id: 'sandwichs',   nom: 'Sandwichs',     ton: 'rouge', photo: 'p:kebab',              accroche: 'Le n° 1 de la maison.', menu: true, seul: 'juste le sandwich' },
    { id: 'tacos',       nom: 'Tacos',         ton: 'jaune', photo: 'p:tacos-xl',           accroche: 'Le L, une viande. Le XL, deux.', menu: true, seul: 'juste le tacos' },
    { id: 'burgers',     nom: 'Burgers',       ton: 'jaune', photo: 'p:double-big-burger',  accroche: 'Du cheese à 3,90 € au double steak de 180 g.', menu: true, seul: 'juste le burger' },
    { id: 'pizzas',      nom: 'Pizzas',        ton: 'rouge', photo: 'p:pizza-3-viandes',    accroche: 'Taille sénior, tomate ou crème fraîche.' },
    { id: 'pizza-turque',nom: 'Pizza turque',  ton: 'gris',  photo: 'p:pizza-turque',       accroche: 'Pâte fine, garniture et épices traditionnelles.', menu: true, seul: 'juste la pizza' },
    { id: 'assiettes',   nom: 'Assiettes',     ton: 'gris',  photo: 'p:assiette-classique', accroche: 'Pour les grosses faims : jusqu’à 4 viandes au choix.' },
    { id: 'paninis',     nom: 'Paninis',       ton: 'gris',  photo: 'p:panini-viande',      accroche: 'Pressés et servis bien chauds.', menu: true, seul: 'juste le panini' },
    { id: 'croques',     nom: 'Croques',       ton: 'gris',  photo: 'p:croque-monsieur',    accroche: 'Le classique jambon-fromage.', menu: true, seul: 'juste le croque' },
    { id: 'tex-mex',     nom: 'Tex-Mex',       ton: 'noir',  photo: 'p:tenders',            accroche: 'À grignoter, par 3.' },
    { id: 'salades',     nom: 'Salades',       ton: 'gris',  photo: 'p:salade-cesar',       accroche: 'Fraîches et complètes.' },
    { id: 'buckets',     nom: 'Buckets',       ton: 'gris',  photo: 'p:bucket-frites',      accroche: 'Un seau à partager.' },
    { id: 'desserts',    nom: 'Desserts',      ton: 'rouge', photo: 'p:tiramisu',           accroche: 'Pour finir en douceur.' },
    { id: 'boissons',    nom: 'Boissons',      ton: 'rouge', photo: 'p:coca',               accroche: 'Bien fraîches.' },
  ],

  /* ---------- Produits ----------
     prix   : prix seul           menu : prix en menu (+ frites + boisson)
     choix  : nombre de viandes au choix (le site pose la question)
     base   : true = le site demande « sauce tomate ou crème fraîche ? »
     tags   : 'n1' (n° 1 des ventes) · 'populaire' · 'vege' · 'maison'
     avis   : % de clients qui recommandent sur Uber Eats [pourcentage, nombre d'avis]
     photo  : photo dédiée (sinon celle de la catégorie)                                  */
  produits: [
    // Sandwichs
    { id: 'kebab',        cat: 'sandwichs', nom: 'Sandwich Kebab',          desc: 'Viande kebab, salade, tomates et oignons.', prix: 7.80, menu: 10.40, tags: ['n1'], photo: 'hero' },
    { id: 'touareg',      cat: 'sandwichs', nom: 'Sandwich Touareg',        desc: 'Steak de viande hachée, œuf, fromage, olives, oignons et tomates.', prix: 7.80, menu: 10.40, tags: ['maison'] },
    { id: 'americain',    cat: 'sandwichs', nom: 'Sandwich Américain',      desc: '2 steaks de 45 g, œuf et fromage.', prix: 9.10, menu: 10.40, tags: ['populaire'], photo: 'americain' },
    { id: 'chicken-curry',cat: 'sandwichs', nom: 'Sandwich Chicken Curry',  desc: 'Poulet mariné, sauce curry et fromage.', prix: 7.80, menu: 10.40, avis: [75, 4] },
    { id: 'paprika',      cat: 'sandwichs', nom: 'Sandwich Paprika',        desc: 'Poulet mariné, paprika et crème fraîche.', prix: 7.80, menu: 10.40 },
    { id: 'mixte',        cat: 'sandwichs', nom: 'Sandwich Mixte',          desc: '2 viandes au choix et fromage.', prix: 7.80, menu: 10.40, choix: 2, avis: [100, 3] },
    { id: 'cordon-bleu',  cat: 'sandwichs', nom: 'Sandwich Cordon Bleu',    desc: 'Poulet mariné, sauce curry et fromage.', prix: 6.50, menu: 8.45, tags: ['populaire'] },
    { id: 'double-croc',  cat: 'sandwichs', nom: 'Sandwich Double Croc',    desc: '2 steaks de 45 g, cordon bleu et fromage.', prix: 7.80, menu: 10.40 },
    { id: 'boursin',      cat: 'sandwichs', nom: 'Sandwich Boursin',        desc: 'Poulet mariné, sauce curry et fromage.', prix: 7.80, menu: 10.40 },
    { id: 'shempa',       cat: 'sandwichs', nom: 'Sandwich Shempa',         desc: 'Chicken, crème fraîche, fromage râpé et champignons.', prix: 7.80, menu: 10.40 },
    { id: 'kefta',        cat: 'sandwichs', nom: 'Sandwich Kefta',          desc: '2 steaks, viande hachée et fromage.', prix: 7.80, menu: 10.40 },
    { id: 'agneau',       cat: 'sandwichs', nom: 'Sandwich Brochette d’agneau', desc: 'Brochette d’agneau et fromage.', prix: 7.80, menu: 10.40 },
    { id: 'forma',        cat: 'sandwichs', nom: 'Sandwich Forma',          desc: 'Viande au choix, crème fraîche, fromage râpé, lardons, œuf et galette de pomme de terre.', prix: 9.10, menu: 11.05, choix: 1 },
    { id: 'zinger-rolo',  cat: 'sandwichs', nom: 'Sandwich Zinger Rolo',    desc: 'Pita, poulet pané croustillant, bacon de dinde, steak de 45 g, galette de pomme de terre et fromage.', prix: 9.10, menu: 11.05 },
    { id: 'special',      cat: 'sandwichs', nom: 'Sandwich Spécial',        desc: 'Pita, viande marinée au choix, oignons frits, borcha et cordon bleu.', prix: 9.10, menu: 11.05, choix: 1 },

    // Tacos
    { id: 'tacos-l',      cat: 'tacos', nom: 'Tacos L',  desc: '1 viande au choix.',  prix: 9.10,  menu: 11.05, choix: 1, listeViandes: 'tacos', gratine: 1.95, avis: [75, 4] },
    { id: 'tacos-xl',     cat: 'tacos', nom: 'Tacos XL', desc: '2 viandes au choix.', prix: 10.40, menu: 13.00, choix: 2, listeViandes: 'tacos', gratine: 1.95, tags: ['populaire'], avis: [87, 8] },

    // Burgers
    { id: 'big-burger',        cat: 'burgers', nom: 'Big Burger',             desc: '1 steak de 180 g, 2 fromages, salade et tomates.', prix: 7.80,  menu: 10.40, tags: ['populaire'], avis: [80, 5] },
    { id: 'double-big-burger', cat: 'burgers', nom: 'Double Big Burger',      desc: '2 steaks de 180 g, 2 fromages, salade et tomates.', prix: 10.40, menu: 13.00, avis: [100, 3], photo: 'burger-dark' },
    { id: 'double-big-plus',   cat: 'burgers', nom: 'Double Big Burger Plus', desc: '2 steaks de 180 g, galette de pomme de terre, œuf et 2 fromages.', prix: 13.00, menu: 15.60 },
    { id: 'burger-maison',     cat: 'burgers', nom: 'Burger Maison',          desc: 'Steak de viande hachée 100 g, fromage, raclette, salade, tomates et oignons.', prix: 7.15, menu: 9.10, tags: ['maison'], photo: 'burger-2' },
    { id: 'cheese',            cat: 'burgers', nom: 'Cheeseburger',           desc: '1 steak et fromage.', prix: 3.90, menu: 7.15, tags: ['populaire'], photo: 'cheese' },
    { id: 'double-cheese',     cat: 'burgers', nom: 'Double Cheeseburger',    desc: '2 steaks et 2 fromages.', prix: 5.20, menu: 8.45, photo: 'cheese' },
    { id: 'chicken-burger',    cat: 'burgers', nom: 'Chicken Burger',         desc: 'Chicken pané et fromage.', prix: 5.20, menu: 7.80, photo: 'burger-2' },
    { id: 'zinger-burger',     cat: 'burgers', nom: 'Zinger Burger',          desc: 'Poulet pané croustillant et fromage.', prix: 5.85, menu: 8.45, avis: [100, 3], photo: 'burger-2' },
    { id: 'fish-burger',       cat: 'burgers', nom: 'Fish Burger',            desc: 'Poisson pané, salade, oignons et fromage.', prix: 4.55, menu: 7.15 },
    { id: 'burger-vege',       cat: 'burgers', nom: 'Burger Végétarien',      desc: 'Steak de pommes de terre, œuf et fromage.', prix: 5.20, menu: 7.80, tags: ['vege'] },

    // Pizzas (taille sénior)
    { id: 'pizza-3-viandes', cat: 'pizzas', nom: 'Pizza 3 Viandes',   desc: '3 viandes au choix et fromage.', prix: 9.75, base: true, choix: 3, tags: ['populaire'], avis: [100, 10] },
    { id: 'pizza-touareg',   cat: 'pizzas', nom: 'Pizza Touareg',     desc: 'Fromage, poulet, sauce fromagère et pommes de terre.', prix: 9.75, base: true, tags: ['maison'], avis: [100, 3], photo: 'pizza-2' },
    { id: 'margherita',      cat: 'pizzas', nom: 'Pizza Margherita',  desc: 'Fromage et oignons.', prix: 9.75, base: true, tags: ['populaire', 'vege'], photo: 'margherita' },
    { id: 'combine',         cat: 'pizzas', nom: 'Pizza Combiné',     desc: 'Fromage, viande hachée, champignons et œuf.', prix: 9.75, base: true, avis: [100, 4], photo: 'pizza-2' },
    { id: 'orientale',       cat: 'pizzas', nom: 'Pizza Orientale',   desc: 'Fromage, oignons, olives, merguez et œuf.', prix: 9.75, base: true },
    { id: 'saisons',         cat: 'pizzas', nom: 'Pizza Saisons',     desc: 'Fromage, jambon de dinde, olives, poivrons et champignons.', prix: 9.75, base: true, photo: 'pizza-2' },
    { id: 'chevre-miel',     cat: 'pizzas', nom: 'Pizza Chèvre Miel', desc: 'Fromage, chèvre et miel.', prix: 9.75, base: true, tags: ['vege'], avis: [100, 5] },
    { id: 'pizza-chicken',   cat: 'pizzas', nom: 'Pizza Chicken',     desc: 'Fromage, chicken et pommes de terre.', prix: 9.75, base: true, avis: [87, 8], photo: 'pizza-2' },
    { id: 'pizza-saumon',    cat: 'pizzas', nom: 'Pizza Saumon',      desc: 'Fromage, saumon et pommes de terre.', prix: 9.75, base: true, avis: [87, 8] },
    { id: 'pizza-thon',      cat: 'pizzas', nom: 'Pizza Thon',        desc: 'Fromage, thon et olives.', prix: 9.75, base: true, photo: 'pizza-2' },
    { id: 'pizza-vege',      cat: 'pizzas', nom: 'Pizza Végétarienne',desc: 'Fromage, olives, poivrons, champignons et oignons.', prix: 9.75, base: true, tags: ['vege'] },

    // Pizza turque
    { id: 'pizza-turque', cat: 'pizza-turque', nom: 'Pizza Turque', desc: 'Pâte fine façon turque, garniture et assaisonnement traditionnels.', prix: 5.85, menu: 7.80, tags: ['populaire'] },

    // Assiettes
    { id: 'assiette-classique', cat: 'assiettes', nom: 'Assiette Classique', desc: '1 viande au choix.',  prix: 13.00, choix: 1 },
    { id: 'assiette-mixte',     cat: 'assiettes', nom: 'Assiette Mixte',     desc: '4 viandes au choix.', prix: 14.30, choix: 4 },

    // Paninis
    { id: 'panini-thon',      cat: 'paninis', nom: 'Panini Thon',        desc: 'Panini pressé, garni de thon.', prix: 5.85, menu: 8.45, tags: ['populaire'] },
    { id: 'panini-viande',    cat: 'paninis', nom: 'Panini 1 Viande',    desc: '1 viande au choix.', prix: 5.85, menu: 8.45, choix: 1 },
    { id: 'panini-fromage',   cat: 'paninis', nom: 'Panini Fromage',     desc: 'Panini grillé, fromage fondu.', prix: 5.85, menu: 8.45, tags: ['vege'] },
    { id: 'panini-saumon',    cat: 'paninis', nom: 'Panini Saumon',      desc: 'Pain panini pressé, garni de saumon.', prix: 5.85, menu: 8.45 },
    { id: 'panini-bolognaise',cat: 'paninis', nom: 'Panini Bolognaise',  desc: 'Garni de sauce bolognaise, pain pressé et chaud.', prix: 5.85, menu: 8.45 },

    // Croques
    { id: 'croque-monsieur', cat: 'croques', nom: 'Croque Monsieur', desc: 'Pain de mie, jambon et fromage.', prix: 3.90, menu: 6.50, tags: ['populaire'] },

    // Tex-Mex
    { id: 'tenders',     cat: 'tex-mex', nom: 'Tenders',     desc: '3 pièces.', prix: 5.20 },
    { id: 'nuggets',     cat: 'tex-mex', nom: 'Nuggets',     desc: '3 pièces.', prix: 2.60 },
    { id: 'camembert',   cat: 'tex-mex', nom: 'Camembert',   desc: '3 pièces.', prix: 2.60, tags: ['populaire', 'vege'] },
    { id: 'jalapenos',   cat: 'tex-mex', nom: 'Jalapeños',   desc: '3 pièces.', prix: 3.90 },
    { id: 'onion-rings', cat: 'tex-mex', nom: 'Onion Rings', desc: '3 pièces.', prix: 2.60, tags: ['vege'] },

    // Salades
    { id: 'salade-cesar',   cat: 'salades', nom: 'Salade César',   desc: 'Salade, tomates, poulet frit, copeaux de fromage et maïs.', prix: 7.80 },
    { id: 'salade-nicoise', cat: 'salades', nom: 'Salade Niçoise', desc: 'Salade, tomates, olives, maïs et thon.', prix: 6.50 },
    { id: 'salade-mixte',   cat: 'salades', nom: 'Salade Mixte',   desc: 'Salade, tomates et olives.', prix: 5.20, tags: ['vege'] },

    // Buckets
    { id: 'bucket-frites',  cat: 'buckets', nom: 'Bucket Frites',  desc: 'Seau de frites, format à partager.', prix: 2.60 },
    { id: 'bucket-kebab',   cat: 'buckets', nom: 'Bucket Kebab',   desc: 'Viande kebab, format bucket.', prix: 9.10, photo: 'kebab' },
    { id: 'bucket-chicken', cat: 'buckets', nom: 'Bucket Chicken', desc: 'Morceaux de poulet servis en bucket, à partager.', prix: 9.10, photo: 'texmex' },

    // Desserts
    { id: 'tiramisu',      cat: 'desserts', nom: 'Tiramisu',      desc: 'Classique italien au café, biscuits imbibés et crème mascarpone, saupoudré de cacao.', prix: 3.90, avis: [85, 7] },
    { id: 'tarte-daim',    cat: 'desserts', nom: 'Tarte au Daim', desc: '', prix: 3.90, tags: ['populaire'] },

    // Boissons
    { id: 'coca',   cat: 'boissons', nom: 'Coca-Cola',      desc: '', prix: 1.95, avis: [83, 12] },
    { id: 'pepsi',  cat: 'boissons', nom: 'Pepsi',          desc: '', prix: 1.95 },
    { id: 'lipton', cat: 'boissons', nom: 'Lipton Ice Tea', desc: '', prix: 1.95, avis: [85, 7] },
  ],

  /* Affiche du haut de page : le mot géant, le plat, sa formule. Un onglet par plat. */
  diaporama: [
    { id: 'kebab',             formule: 'menu', mot: 'KEBAB',  surtitre: 'le n° 1 de la maison', titre: 'Menu Sandwich Kebab', texte: 'Viande kebab, salade, tomates et oignons. Servi avec frites et boisson.' },
    { id: 'tacos-xl',          formule: 'menu', mot: 'TACOS',  surtitre: 'pour les grosses faims', titre: 'Menu Tacos XL',     texte: '2 viandes au choix. Servi avec frites et boisson.' },
    { id: 'double-big-burger', formule: 'seul', mot: 'BURGER', surtitre: '2 steaks de 180 g',     titre: 'Double Big Burger',   texte: '2 steaks de 180 g, 2 fromages, salade et tomates. Existe aussi en menu.' },
    { id: 'pizza-3-viandes',   formule: 'seul', mot: 'PIZZA',  surtitre: 'taille sénior',         titre: 'Pizza 3 Viandes',     texte: '3 viandes au choix. Recommandée par 100 % des clients Uber Eats qui l’ont notée.' },
  ],

  /* Mise en page de la carte : chaque « planche » est une grande bande de couleur.
     ton     : 'blanc' · 'gris' · 'jaune' · 'rouge' · 'noir'
     rayons  : les catégories posées dessus
     forme   : 'liste' (lignes + une grande photo) · 'duo' (deux plats en très grand) · 'grille' (photos)
     vedette : le plat montré en grand                                                              */
  planches: [
    { ton: 'blanc', rayons: ['sandwichs'], forme: 'liste', vedette: 'touareg' },
    { ton: 'jaune', rayons: ['tacos'], forme: 'duo' },
    { ton: 'blanc', rayons: ['burgers'], forme: 'liste', vedette: 'double-big-plus' },
    { ton: 'rouge', rayons: ['pizzas'], forme: 'grille', vedette: 'pizza-3-viandes' },
    { ton: 'blanc', rayons: ['pizza-turque', 'assiettes'], forme: 'grille' },
    { ton: 'gris',  rayons: ['paninis', 'croques'], forme: 'grille' },
    { ton: 'noir',  rayons: ['tex-mex'], forme: 'grille' },
    { ton: 'blanc', rayons: ['salades', 'buckets'], forme: 'grille' },
    { ton: 'rouge', rayons: ['desserts', 'boissons'], forme: 'grille' },
  ],
};
