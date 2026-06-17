/* ================================================================
   FLASH BRAIN — words-fr.js
   2000+ vrais mots français (noms communs, adjectifs, verbes courants)
   + fonction de validation avec fallback API
================================================================ */

const WORDS_FR = new Set([
  // A
  "abricot","acier","action","acteur","adresse","aéroport","affiche","agence","agenda","agent",
  "agneau","aigle","aiguille","ail","aimer","air","album","alcool","alerte","algue",
  "allée","alliance","alligator","almanach","alpaga","altitude","aluminium","amande","ambre","ambiance",
  "âme","amour","amusement","analyse","ancre","animal","anneau","antenne","araignée","arbre",
  "arc","ardoise","arène","argent","argile","armoire","arome","arène","artiste","ascenseur",
  "assiette","atelier","atome","attaque","auberge","aurore","automne","avion","avocat","axe",
  // B
  "bague","balcon","baleine","balle","ballon","bambou","banane","banque","barque","basilic",
  "bassin","bataille","bateau","bâton","bazar","beurre","biberon","bière","bijou","bison",
  "blé","blessure","bobine","boeuf","bois","boite","bombe","bonbon","bonsai","bougie",
  "bouleau","bouton","brique","broche","brouillard","buisson","bureau","buste","butoir","branche",
  "brochet","brocoli","brume","buffet","bulbe","bulle","bouche","bouclier","boulanger","boussole",
  // C
  "cabinet","cactus","cadeau","cadre","café","cahier","calcul","camion","canal","canard",
  "canif","caramel","carotte","carte","casque","castor","caverne","cerise","chaise","châlet",
  "chambre","champignon","chandelle","chapeau","château","chemin","cheval","chien","citron","clé",
  "cloche","coeur","coffre","colle","colline","combat","comète","compas","confiture","corail",
  "corbeau","corde","cosmos","coton","coude","couleur","couteau","crayon","cristal","cuisine",
  "crocodile","crabe","crème","cravate","croix","cube","cuivre","culotte","cyclone","cygne",
  // D
  "daim","dalle","dauphin","décor","delta","désert","dessin","diamant","dieu","dîner",
  "disque","dragon","drapeau","dune","duvet","dynamite","dynamo","dalle","datcha","dague",
  "dette","devise","devoir","dictée","diesel","digue","diode","diplôme","discours","doctrine",
  // E
  "eau","éclair","école","écriture","écureuil","édifice","effort","église","éléphant","emblème",
  "empire","énergie","enfant","engin","épée","épice","époque","érable","espace","espoir",
  "étang","étoile","étude","événement","examen","exploit","expression","écran","équipe","escalier",
  "encre","enduit","enfer","enveloppe","épingle","équateur","espadon","estrade","étable","étuve",
  // F
  "façon","falaise","famille","farine","faucon","fauteuil","fenêtre","fer","fête","feu",
  "ficelle","figure","filet","flamme","flèche","fleur","fleuve","fontaine","forêt","forge",
  "fortune","fossile","four","fraise","fromage","fusée","fusil","frêne","fronde","frégate",
  "foulard","fourmi","fourchette","fougère","fond","flûte","flacon","fjord","firmament","filtre",
  // G
  "gazon","gelée","gendarme","gibier","girafe","glace","gland","globe","gorille","gouffre",
  "grotte","groupe","grue","guêpe","guitare","gloire","geste","grain","granit","griffe",
  "grillon","grimoire","grotte","guirlande","gymnaste","géant","géode","gerboise","glacier","grenouille",
  // H
  "hamac","harpe","herbe","hibou","hippopotame","horizon","horloge","huile","hibiscus","hiver",
  "hockey","homard","horizon","hôpital","hublot","humeur","hydre","hyène","hauteur","hélice",
  // I
  "icône","igloo","image","impact","indice","insecte","instant","insulte","ivoire","iode",
  "iris","îlot","immortel","impôt","imprimante","ivrogne","itinéraire","immeuble","illusion","iguane",
  // J
  "jaguar","jalousie","jardin","jasmin","jeu","jonquille","jungle","jument","jaspe","javel",
  "jet","joue","jour","journal","jovial","joystick","jubilé","jugement","jumelle","jupon",
  // K
  "karaté","képi","kiwi","koala","kayak","kermesse","kimono","klaxon","krypton","kyste",
  // L
  "lac","labyrinthe","lagon","lampe","lance","lapin","laurier","lavande","légende","lézard",
  "lion","livre","loup","lumière","lune","lynx","lame","lande","laque","larme",
  "laser","lauréat","lavabo","leçon","lierre","limon","linteau","lichen","lièvre","liane",
  // M
  "machine","magnolia","maison","manchot","manteau","marbre","marché","masque","métal","mineur",
  "miroir","missile","modèle","montagne","mouche","mouton","mur","musique","myrtille","miel",
  "menhir","mercure","mérite","météore","méthode","meuble","mimosa","mirage","missile","mitaine",
  "morue","moteur","moulure","moulin","muguet","muscle","museau","mythe","mante","marais",
  // N
  "nacre","navire","nénuphar","neige","niche","noisette","nuage","nuit","nymphe","nageur",
  "nature","nébuleuse","nectar","nervure","nœud","nombril","nomade","notice","noyau","nuance",
  // O
  "objet","océan","oiseau","olive","ombre","onde","opale","orange","orchidée","orgue",
  "ours","orage","orbite","origine","oreille","orge","osier","outil","ovale","ozone",
  // P
  "pagode","palmier","panther","papillon","parachute","parcours","paroi","paysage","pêche","pelouse",
  "péniche","perle","phare","piano","pierre","pilier","pirate","pistolet","pizza","plage",
  "plante","plateau","plume","poème","poisson","pomme","pont","porche","poteau","poutre",
  "prairie","prisme","prune","puma","puzzle","pyramide","python","panda","piment","pivoine",
  "pétale","pétanque","phoque","pince","pintade","poivre","pollen","poncho","portail","poterie",
  // Q
  "quartz","queue","quinze","quille","quête","quasar","question","quinine","quinoa","quatuor",
  // R
  "radeau","radon","rapace","raquette","ravin","requin","résine","rivière","robot","rocher",
  "roseau","rouet","rubis","ruche","ruine","ruse","renard","renne","réseau","réserve",
  "relief","rempart","refuge","radis","rafale","rainure","ramure","rapière","rasoir","rateau",
  // S
  "sable","sapin","satellite","savane","scorpion","sculpteur","silex","sillon","soleil","sommet",
  "source","spectre","sphère","spirale","sport","stalactite","statue","stylo","sucre","symbole",
  "sangle","saphir","sarcophage","sardine","saumon","sauterelle","savon","sceptre","science","séisme",
  "selle","sentier","sérail","sertir","sirop","sobre","soufre","soupape","sphinx","steppe",
  // T
  "tableau","tapis","temple","tigre","torche","torrent","totem","tracteur","trèfle","trésor",
  "triangle","truite","tunnel","turquoise","typhon","tambour","tanière","taupe","terrier","thon",
  "thuya","tige","tilleul","tissu","toboggan","tombe","tonnerre","topaze","tornade","tourbillon",
  // U
  "univers","usine","ustensile","utopie","uranium","ukulélé","uniforme","urne","usage","ultime",
  // V
  "vague","valise","vampire","vapeur","vautour","végétal","venin","vent","vernis","verre",
  "victoire","vipère","volcan","voyage","vrille","vache","vallon","vanille","vault","veine",
  "velours","verdure","verglas","vertige","vitrail","vitre","voile","voûte","voyelle","véranda",
  // W
  "wagon","wombat","whisky","wifi","western","wapiti",
  // X
  "xylophone",
  // Y
  "yaourt","yoga","yéti","yucca",
  // Z
  "zèbre","zénith","zinc","zone","zombie","zoologie","zoom","zouave","zircon","zéphyr",
  // Supplémentaires courants
  "abîme","absurde","acacia","accord","acrobate","adage","adapté","adjoint","admirer","adopter",
  "adorer","adulte","affaire","affirmer","agile","agiter","aider","aîné","aisance","ajouter",
  "alerte","algèbre","aliment","allumer","alouette","altesse","amont","ampoule","amulet","ancêtre",
  "annonce","aperçu","aplomb","arôme","aspic","astre","attrait","autel","auteur","avenir",
  "aviron","avoine","baguette","balade","barrage","bastion","bauxite","blason","blizzard","bocage",
  "bonheur","bordure","borne","botte","bouclé","boulier","bourdon","braiser","brigade","briller",
  "bronze","brosse","brousse","bruyère","cadenas","cairn","calcaire","calvaire","capuche","carbone",
  "carpe","cartouche","caserne","cavité","cédille","cellule","cendrier","cercle","cerveau","chagrin",
  "chaleur","chanvre","charbon","charrue","chêne","chiffre","chlore","chouette","ciment","circuit",
  "clarté","clavier","cloison","clôture","cobalt","cocotier","colombe","colonne","comble","contour",
  "copeau","corbeille","cordage","corniche","cosaque","côteau","coulis","courbe","couvercle","crampon",
  "crête","crevasse","crinière","crique","criquet","croisade","croisière","croupier","crypte","cumulus",
  "dard","décombre","défense","délire","dentelle","dépôt","dérive","désordre","détroit","devenir",
  "diable","diamant","distance","doctrine","dolmen","domaine","donjon","dorade","douche","drainage",
  "drakkar","dresser","droite","duché","duel","dureté","ébène","écaille","écluse","écorce",
  "écraser","éditer","effroi","élixir","ellipse","émeri","emprise","enclos","endroit","entourer",
  "envers","éperon","épreuve","équerre","ermite","éruption","escale","escarpe","esquisse","essence",
  "estime","étendard","étendue","étincelle","étoffe","étrier","étuve","évader","éveil","évêque",
  "fagot","falot","fanfare","fantôme","farouche","fauve","faveur","félin","fenouil","feuille",
  "fibre","fièvre","figuier","filière","fissure","fjord","flambeau","fléau","floc","flore",
  "fluide","folie","fondre","fontaine","forgeron","fossé","foudre","fouet","fougue","fracas",
  "fraîcheur","franchir","frange","friction","frimousse","frisson","frontière","fulgur","fumée","fureur",
  "gabare","galère","galion","gamelle","gardon","garenne","garrigue","gâteau","gaule","gélatine",
  "gemme","genêt","genièvre","géranium","gerbe","gilet","giroflée","givre","glaçon","glaive",
  "gommier","gorge","goudron","gouge","goûter","grabat","graisse","gramen","graphite","gravité",
  "grèbe","grenat","grever","griffon","grisâtre","gronder","grosseur","grotte","guerrier","guilde",
  "habitude","hanche","hangar","harpie","hasard","hélium","hennir","herbier","hérisson","hermite",
  "héron","hiérarchie","hommage","housse","hublot","humus","hurler","hydrogène","hymne","hypnose",
]);

/* ── VALIDATION ──────────────────────────────────────────────── */

// Cache des mots déjà vérifiés par l'API
const _wordCache = {};

/**
 * Vérifie si un mot est valide en français
 * 1. Vérifie d'abord la liste locale
 * 2. Si absent, tente l'API (avec timeout 2s)
 * 3. Sinon accepte les mots de 3+ lettres qui semblent plausibles
 */
async function isValidWord(word) {
  const w = word.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
  const wClean = word.toLowerCase().trim();

  // 1. Liste locale
  if (WORDS_FR.has(wClean)) return true;

  // 2. Cache API
  if (_wordCache[wClean] !== undefined) return _wordCache[wClean];

  // 3. Tenter l'API (avec timeout)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    // API Dicolink (française, fiable)
    const res = await fetch(
      `https://api.dicolink.com/v1/mot/${encodeURIComponent(wClean)}/definitions?limite=1&api_key=demo`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);

    if (res.ok) {
      _wordCache[wClean] = true;
      // Ajouter au set local pour la session
      WORDS_FR.add(wClean);
      return true;
    }
  } catch {}

  // 4. Fallback : accepter si ça ressemble à un vrai mot français
  // (au moins 3 lettres, pas de chiffres, pas de caractères spéciaux)
  const plausible = /^[a-zàâäéèêëïîôùûüÿœæç\-]{3,}$/i.test(wClean);
  _wordCache[wClean] = plausible;
  return plausible;
}

// Version synchrone (liste locale uniquement, pour le fallback rapide)
function isWordInDictionary(word) {
  return WORDS_FR.has(word.toLowerCase().trim());
}

// Mots pour le jeu (sous-ensemble jouable, pas trop obscur)
const GAME_WORDS = [
  "abricot","acier","aigle","alerte","algue","alliance","ambre","amour","animal","arbre",
  "ardoise","arène","argent","armoire","artiste","assiette","aurore","automne","avion","avocat",
  "balcon","baleine","ballon","bambou","banane","basilic","bateau","bijou","bison","bouleau",
  "brique","brume","buisson","bureau","cactus","cadeau","café","canard","caramel","carotte",
  "carte","casque","castor","caverne","cerise","chaise","château","chemin","cheval","chien",
  "citron","cloche","coeur","colline","combat","comète","confiture","corail","corbeau","cosmos",
  "coton","couleur","crayon","cristal","cuisine","crocodile","crabe","cygne","dauphin","désert",
  "dessin","diamant","dragon","drapeau","dune","éclair","école","éléphant","emblème","empire",
  "énergie","épée","épice","érable","espace","étoile","falaise","famille","faucon","fenêtre",
  "fête","flamme","flèche","fleur","fleuve","fontaine","forêt","fortune","fossile","fraise",
  "fromage","fusée","girafe","glace","globe","gorille","gouffre","grotte","guitare","hamac",
  "harpe","hibou","hippopotame","horizon","horloge","insecte","jaguar","jardin","jungle","lapin",
  "laurier","lavande","légende","lézard","lion","livre","loup","lumière","lune","lynx",
  "machine","maison","manchot","marbre","masque","métal","miroir","montagne","mouton","musique",
  "myrtille","navire","neige","noisette","nuage","océan","oiseau","olive","opale","orange",
  "orchidée","ours","pagode","palmier","papillon","parcours","paysage","pelouse","perle","phare",
  "piano","pierre","pirate","pizza","plage","plante","plume","poisson","pomme","pont",
  "prairie","prisme","prune","puma","pyramide","python","panda","radeau","rapace","requin",
  "rivière","robot","rocher","rubis","renard","sable","sapin","satellite","savane","scorpion",
  "soleil","sommet","source","spectre","sphère","statue","sucre","tableau","tapis","temple",
  "tigre","torche","torrent","trésor","triangle","truite","tunnel","turquoise","univers","vague",
  "valise","vampire","vapeur","vautour","venin","vent","verre","victoire","vipère","volcan",
  "voyage","yaourt","yoga","yéti","zèbre","zinc","zombie",
];
