/* =====================================================================
   LE TOUAREG · Moteur du site
   Affiche du haut, carte en planches, fiche produit, panier, commande
   WhatsApp, horaires. Aucune dépendance, aucun cookie : le panier reste dans le
   navigateur.
   ===================================================================== */
(function () {
  'use strict';

  const T = window.TOUAREG;
  const R = T.reglages;
  const apercu = !!R.apercu && !/[?&]essai\b/.test(location.search);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const parId = Object.fromEntries(T.produits.map(p => [p.id, p]));
  const catParId = Object.fromEntries(T.categories.map(c => [c.id, c]));
  const CLE_PANIER = 'touareg.panier.v1';
  const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Utilitaires ---------- */
  const fmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
  const euros = n => fmt.format(n);
  const arrondi = n => Math.round(n * 100) / 100;
  const prixDe = (p, formule) => arrondi(((formule === 'menu' ? p.menu : p.prix) || 0) / (R.diviseurPrix || 1));
  /* Supplément « gratiné » (tacos) : prix affiché comme les plats */
  const prixGratine = p => arrondi((p.gratine || 0) / (R.diviseurPrix || 1));
  const prixUnitaire = (p, formule, gratine) => arrondi(prixDe(p, formule) + (gratine ? prixGratine(p) : 0));
  const echap = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const icone = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const lire = (cle, defaut) => { try { const v = localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } };
  const suivre = nom => { if (window.mesure) window.mesure(nom); };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };

  /* Plats détourés (fond transparent) : assets/img/cut/<cle>-420.webp et -840.webp */
  const DETOUR = { sandwich: 'kebab', hero: 'kebab', 'burger-dark': 'burger-double', margherita: 'pizza' };
  const detourDe = cle => DETOUR[cle] || cle;
  const detourPlat = p => PLATS[p.id] ? 'p:' + p.id : detourDe(p.photo || catParId[p.cat].photo);
  /* Dimensions (version 420 px) de chaque plat détouré, pour réserver la place avant le chargement */
  const DIMS = {"americain":[420,119],"assiette":[420,171],"boisson":[352,420],"bucket":[420,311],"burger-2":[420,233],"burger":[420,347],"burger-double":[320,420],"cheese":[283,235],"croque":[420,287],"dessert":[420,236],"frites":[414,420],"kebab":[420,225],"panini":[420,244],"pide":[420,420],"pizza-2":[345,420],"pizza":[420,252],"salade":[420,388],"tacos":[420,366],"texmex":[420,360]};
  /* Photos propres à chaque plat (assets/img/plats/<id>-420.webp…) : utilisées en priorité */
  const PLATS = {"agneau":[420,205],"americain":[420,265],"assiette-classique":[420,301],"assiette-mixte":[420,270],"big-burger":[420,348],"boursin":[420,220],"bucket-chicken":[420,197],"bucket-frites":[357,420],"bucket-kebab":[368,420],"burger-maison":[420,366],"burger-vege":[420,385],"camembert":[420,231],"cheese":[420,306],"chevre-miel":[420,277],"chicken-burger":[420,321],"chicken-curry":[420,218],"coca":[229,420],"combine":[420,307],"cordon-bleu":[420,218],"croque-monsieur":[420,294],"double-big-burger":[420,386],"double-big-plus":[379,420],"double-cheese":[420,350],"double-croc":[420,253],"fish-burger":[420,321],"forma":[420,230],"jalapenos":[420,275],"kebab":[420,223],"kefta":[420,219],"lipton":[229,420],"margherita":[420,263],"mixte":[420,232],"nuggets":[420,288],"onion-rings":[420,375],"orientale":[420,276],"panini-bolognaise":[420,204],"panini-fromage":[420,235],"panini-saumon":[420,260],"panini-thon":[420,230],"panini-viande":[420,223],"paprika":[420,202],"pepsi":[214,420],"pizza-3-viandes":[420,297],"pizza-chicken":[420,304],"pizza-saumon":[420,298],"pizza-thon":[420,280],"pizza-touareg":[420,283],"pizza-turque":[420,270],"pizza-vege":[420,300],"saisons":[420,320],"salade-cesar":[420,310],"salade-mixte":[420,308],"salade-nicoise":[420,299],"shempa":[420,223],"special":[420,232],"tacos-l":[420,213],"tacos-xl":[420,263],"tarte-daim":[420,313],"tenders":[420,244],"tiramisu":[420,360],"touareg":[420,275],"zinger-burger":[420,268],"zinger-rolo":[420,230]};
  function detour(cle, { alt = '', lazy = true, cls = '', sizes = '(min-width: 768px) 240px, 45vw' } = {}) {
    const c = detourDe(cle);
    const plat = c.startsWith('p:') ? c.slice(2) : null;
    const base = plat ? `assets/img/plats/${plat}` : `assets/img/cut/${c}`;
    const [w, h] = (plat ? PLATS[plat] : DIMS[c]) || [420, 420];
    return `<img class="${cls}" src="${base}-420.webp" srcset="${base}-160.webp 160w, ${base}-420.webp 420w, ${base}-600.webp 600w, ${base}-840.webp 840w" sizes="${sizes}" width="${w}" height="${h}" alt="${echap(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`;
  }

  /* Petits mots écrits à la main à côté du nom du plat (champ « tags » de donnees.js) */
  const NOTES = { n1: 'n° 1 des ventes', populaire: 'populaire', maison: 'signature maison', vege: 'végétarien' };

  /* ---------- Horaires (heure de Paris) ---------- */
  function maintenantParis() {
    const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    return { date: d, jour: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
  }
  const enMinutes = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const enHeure = min => { const h = Math.floor(min / 60) % 24, m = min % 60; return `${h}h${String(m).padStart(2, '0')}`; };
  const creneaux = jour => (R.horaires[jour] || []).map(([a, b]) => [enMinutes(a), enMinutes(b)]);

  function statut() {
    const { jour, minutes } = maintenantParis();
    for (const [a, b] of creneaux(jour)) if (minutes >= a && minutes < b) return { ouvert: true, fermeA: b };
    for (let i = 0; i < 8; i++) {
      const j = (jour + i) % 7;
      for (const [a] of creneaux(j)) if (i > 0 || a > minutes) return { ouvert: false, jourOffset: i, jour: j, ouvreA: a };
    }
    return { ouvert: false };
  }
  function texteStatut(s) {
    if (s.ouvert) return `Ouvert · jusqu’à ${enHeure(s.fermeA)}`;
    if (s.ouvreA == null) return 'Fermé';
    const quand = s.jourOffset === 0 ? '' : s.jourOffset === 1 ? 'demain ' : JOURS[s.jour].toLowerCase() + ' ';
    return `Fermé · ouvre ${quand}à ${enHeure(s.ouvreA)}`;
  }
  function majStatut() {
    const s = statut();
    $$('[data-statut]').forEach(el => { el.textContent = texteStatut(s); el.classList.toggle('ouvert', s.ouvert); el.classList.toggle('ferme', !s.ouvert); });
    const delai = R.delaiPreparation || 20;
    $$('[data-delai]').forEach(el => { el.textContent = s.ouvert && statutPermetImmediat(s, delai) ? `Prêt en ${delai} min environ` : 'Commandez pour plus tard'; });
    return s;
  }

  const statutPermetImmediat = (s, delai) => s.ouvert && maintenantParis().minutes + delai <= s.fermeA;

  /* Créneaux de retrait proposés */
  function creneauxRetrait() {
    const s = statut();
    const { jour, minutes } = maintenantParis();
    const pas = 15, delai = R.delaiPreparation || 20;
    const liste = [];
    const ajouterJour = (offset, j, depuis) => {
      for (const [a, b] of creneaux(j)) {
        let t = Math.max(a + delai, depuis + delai);
        t = Math.ceil(t / pas) * pas;
        for (; t <= b; t += pas) {
          const prefixe = offset === 0 ? '' : offset === 1 ? 'Demain ' : JOURS[j] + ' ';
          liste.push(prefixe + enHeure(t));
        }
      }
    };
    // Retrait immédiat possible seulement si la commande est prête avant la fermeture
    const immediat = s.ouvert && minutes + delai <= s.fermeA;
    if (immediat) {
      liste.push(`Dès que possible (vers ${enHeure(Math.ceil((minutes + delai) / 5) * 5)})`);
      ajouterJour(0, jour, minutes + 10);
    } else {
      for (let i = 0; i < 8 && !liste.length; i++) ajouterJour(i, (jour + i) % 7, i === 0 ? minutes : 0);
    }
    const resultat = liste.slice(0, 40);
    resultat.differe = !immediat;
    return resultat;
  }

  /* ---------- Affiche du haut : un mot géant, un plat, un prix ---------- */
  /* Largeur des capitales Anton (en em) : le mot remplit toute la largeur dès le premier affichage */
  const CHASSE = { A: .485, B: .479, C: .474, D: .493, E: .412, F: .399, G: .485, H: .499, I: .227, J: .466, K: .472, L: .397, M: .746, N: .498, O: .486, P: .472, Q: .494, R: .477, S: .461, T: .396, U: .474, V: .469, W: .712, X: .484, Y: .446, Z: .41, ' ': .234 };
  const largeurMot = mot => [...mot].reduce((s, c) => s + (CHASSE[c] || .494), 0).toFixed(3);

  function rendreAffiche() {
    const plats = T.diaporama.filter(d => parId[d.id]);
    const zone = $('[data-affiche]'), onglets = $('[data-onglets]');
    /* Le premier plat est déjà écrit dans index.html (affichage immédiat) : on ne le réécrit que s'il a changé */
    const dejaLa = zone.firstElementChild && zone.firstElementChild.dataset.affichePlat === plats[0].id;
    if (dejaLa) $('.affiche-prix', zone).textContent = euros(prixDe(parId[plats[0].id], plats[0].formule));
    else zone.innerHTML = '';
    zone.insertAdjacentHTML('beforeend', plats.map((d, i) => {
      if (i === 0 && dejaLa) return '';
      const p = parId[d.id];
      return `<div class="plat-affiche" id="affiche-${i}" data-affiche-plat="${p.id}" role="tabpanel" aria-labelledby="onglet-${i}"${i ? ' hidden' : ''}>
        <span class="mot use" style="--l:${largeurMot(d.mot)}" aria-hidden="true">${echap(d.mot)}</span>
        ${detour(detourPlat(p), { alt: p.nom, lazy: i > 0, cls: 'affiche-photo', sizes: '(min-width: 900px) 640px, 92vw' })}
        <p class="affiche-note main">${echap(d.surtitre)}</p>
        <div class="affiche-texte"><h2>${echap(d.titre)}</h2><p>${echap(d.texte)}</p></div>
        <div class="affiche-achat">
          <p class="affiche-prix main prix">${euros(prixDe(p, d.formule))}</p>
          <button class="btn btn-jaune" type="button" data-plat="${p.id}" data-formule="${d.formule}">Commander</button>
        </div>
      </div>`;
    }).join(''));
    onglets.innerHTML = plats.map((d, i) =>
      `<button type="button" role="tab" id="onglet-${i}" aria-controls="affiche-${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-onglet="${i}">${echap(d.mot[0] + d.mot.slice(1).toLowerCase())}</button>`).join('');
    const aller = (i, focus) => {
      const n = (i + plats.length) % plats.length;
      zone.classList.add('change');
      $$('.plat-affiche', zone).forEach((el, k) => { el.hidden = k !== n; });
      $$('[data-onglet]', onglets).forEach((b, k) => { b.setAttribute('aria-selected', String(k === n)); b.tabIndex = k === n ? 0 : -1; if (focus && k === n) b.focus(); });
    };
    const courant = () => $$('[data-onglet]', onglets).findIndex(b => b.getAttribute('aria-selected') === 'true');
    onglets.addEventListener('click', e => { const b = e.target.closest('[data-onglet]'); if (b) aller(Number(b.dataset.onglet)); });
    onglets.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); aller(courant() + (e.key === 'ArrowRight' ? 1 : -1), true); } });
    /* glisser du doigt */
    let x0 = null, y0 = null;
    zone.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    zone.addEventListener('touchend', e => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) aller(courant() + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- La carte : des planches de couleur, comme une carte imprimée ---------- */
  let vue = 'carte', recherche = '';          // vue : 'carte' · 'favoris' ; une recherche passe devant
  let favoris = new Set(lire('touareg.favoris.v1', []).filter(id => parId[id]));
  const platsDe = id => T.produits.filter(p => p.cat === id);

  /* Dans le rayon « Sandwichs », on écrit « Kebab » : le mot du rayon n'est pas répété à chaque ligne */
  const nomCourt = p => {
    const n = p.cat === 'pizza-turque' ? p.nom : p.nom.replace(/^(Sandwich|Pizza|Panini|Salade|Bucket|Assiette)\s+/, '');
    return n.charAt(0).toUpperCase() + n.slice(1);
  };
  /* Plat sans option à choisir : il part directement au panier */
  const ajoutDirect = p => !p.menu && !p.choix && !p.base;
  /* Tous les plats du rayon au même prix : le prix s'écrit une seule fois, en grand, à côté du titre */
  function prixCommun(id) {
    const l = platsDe(id), p = l[0];
    return l.length > 2 && l.every(x => x.prix === p.prix && x.menu === p.menu) ? p : null;
  }

  function boutonsPrix(p, commun) {
    const action = f => ajoutDirect(p) ? `data-ajout-direct="${p.id}"` : `data-plat="${p.id}" data-formule="${f}"`;
    if (commun) return `<div class="achat"><button class="prix-btn prix-btn-seul" type="button" ${action('seul')} aria-label="Ajouter : ${echap(p.nom)}, ${euros(prixDe(p))}">${icone('plus')}Ajouter</button></div>`;
    if (!p.menu) return `<div class="achat"><button class="prix-btn" type="button" ${action('seul')} aria-label="Ajouter : ${echap(p.nom)}, ${euros(prixDe(p))}">${icone('plus')}<b class="prix">${euros(prixDe(p))}</b></button></div>`;
    return `<div class="achat">
      <button class="prix-btn" type="button" ${action('seul')} aria-label="${echap(p.nom)} seul, ${euros(prixDe(p))}"><b class="prix">${euros(prixDe(p))}</b></button>
      <button class="prix-btn prix-btn-menu" type="button" ${action('menu')} aria-label="${echap(p.nom)} en menu, ${euros(prixDe(p, 'menu'))}">Menu <b class="prix">${euros(prixDe(p, 'menu'))}</b></button>
    </div>`;
  }
  const noteMain = p => (p.tags || []).slice(0, 1).map(t => NOTES[t] ? `<span class="note-main main">${NOTES[t]}</span>` : '').join('');
  const noteAvis = p => p.avis && p.avis[1] >= 4 && p.avis[0] >= 80 ? `<span class="note-avis">${p.avis[0]}\u00a0% recommandent <span class="prix">(${p.avis[1]}\u00a0avis)</span></span>` : '';

  /* forme : 'ligne' (photo à côté) · 'tuile' (photo au-dessus) · 'vedette' (grand panneau) */
  function plat(p, forme, { commun = null, complet = false } = {}) {
    const tailles = { ligne: '112px', tuile: '(min-width: 900px) 280px, 44vw', vedette: '(min-width: 900px) 560px, 92vw' }[forme];
    return `<article class="plat plat-${forme}" data-plat-ligne="${p.id}">
      <button class="plat-photo" type="button" data-plat="${p.id}" tabindex="-1" aria-hidden="true">${detour(detourPlat(p), { alt: '', sizes: tailles })}</button>
      <div class="plat-texte">
        <h4><button type="button" data-plat="${p.id}" aria-label="${echap(p.nom)}, voir le détail">${echap(complet ? p.nom : nomCourt(p))}</button>${noteMain(p)}</h4>
        ${p.desc ? `<p>${echap(p.desc)}</p>` : ''}${noteAvis(p)}
      </div>
      ${boutonsPrix(p, commun)}
    </article>`;
  }

  function teteRayon(c, commun) {
    const prix = commun ? `<p class="rayon-prix main"><span class="prix">${euros(prixDe(commun))}</span>${commun.menu ? `<small>${euros(prixDe(commun, 'menu'))} en menu</small>` : ''}</p>` : '';
    return `<div class="rayon-tete"><h3 class="use" id="rayon-${c.id}" data-section="${c.id}" tabindex="-1">${echap(c.nom)}</h3>${c.accroche ? `<p class="rayon-accroche main">${echap(c.accroche)}</p>` : ''}${prix}</div>`;
  }

  function planche(pl) {
    const blocs = pl.rayons.filter(id => catParId[id] && platsDe(id).length).map(id => {
      const c = catParId[id], liste = platsDe(id), commun = prixCommun(id);
      const vedette = liste.find(p => p.id === pl.vedette);
      let corps;
      if (pl.forme === 'liste') {
        corps = `<div class="liste-duo">${vedette ? plat(vedette, 'vedette', { complet: true }) : ''}<div class="lignes-plats">${liste.filter(p => p !== vedette).map(p => plat(p, 'ligne')).join('')}</div></div>`;
      } else if (pl.forme === 'duo') {
        const viandes = (T.listesViandes || {})[liste[0].listeViandes];
        corps = `<div class="duo-plats">${liste.map(p => `<div class="duo-plat"><span class="taille use" aria-hidden="true">${echap(p.nom.split(' ').pop())}</span>${plat(p, 'tuile', { complet: true })}</div>`).join('')}</div>
          ${viandes ? `<p class="duo-viandes"><b>Les viandes :</b> ${echap(viandes.map(v => v.toLowerCase()).join(', ').replace(/, ([^,]+)$/, ' ou $1'))}.${liste[0].gratine ? ` <b>Gratiné :</b> + <span class="prix">${euros(prixGratine(liste[0]))}</span>, fromage fondu sur le dessus.` : ''}</p>` : ''}`;
      } else {
        const ordre = vedette ? [vedette, ...liste.filter(p => p !== vedette)] : liste;
        const serre = pl.rayons.length < 2 ? '' : liste.length > 3 ? ' compacte' : liste.length > 2 ? ' compacte-tel' : '';
        corps = `<div class="grille${serre}" data-n="${liste.length}">${ordre.map(p => plat(p, 'tuile', { commun }).replace('plat-tuile', p === vedette ? 'plat-tuile plat-large' : 'plat-tuile')).join('')}</div>`;
      }
      return `<section class="rayon-bloc" style="--n:${liste.length}" aria-labelledby="rayon-${id}">${teteRayon(c, commun)}${corps}</section>`;
    }).join('');
    return `<div class="planche ton-${pl.ton}"><div class="wrap planche-wrap planche-${pl.rayons.length}">${blocs}</div></div>`;
  }

  function rendreRayons() {
    const l = T.categories.filter(c => platsDe(c.id).length).map(c => `<a class="rayon" href="#rayon-${c.id}" data-rayon="${c.id}">${echap(c.nom)}</a>`);
    if (favoris.size) l.push(`<button class="rayon rayon-favoris" type="button" data-voir-favoris>${icone('coeur')}Mes favoris (${favoris.size})</button>`);
    $('[data-rayons]').innerHTML = l.join('');
    majRayonActif(true);
  }

  /* La carte complète est écrite une fois ; une recherche ou les favoris s'affichent à sa place */
  function rendreCarte() {
    const complete = vue === 'carte' && !recherche;
    const zone = $('[data-carte]'), res = $('[data-resultats]');
    if (!zone.firstChild) zone.innerHTML = T.planches.map(planche).join('');
    zone.hidden = !complete;
    res.hidden = complete;
    if (!complete) {
      const liste = recherche
        ? T.produits.filter(p => norm(p.nom + ' ' + p.desc + ' ' + catParId[p.cat].nom).includes(recherche))
        : T.produits.filter(p => favoris.has(p.id));
      $('[data-resultats-titre]').textContent = recherche ? (liste.length ? `${liste.length} plat${liste.length > 1 ? 's' : ''} trouvé${liste.length > 1 ? 's' : ''}` : 'Aucun plat trouvé') : 'Mes favoris';
      $('[data-resultats-liste]').innerHTML = liste.length ? liste.map(p => plat(p, 'ligne', { complet: true })).join('') : '<p class="vide">Essayez un autre mot, par exemple « poulet » ou « tacos ».</p>';
    }
    majRayonActif(true);
  }

  /* Le nom du rayon qu'on est en train de regarder se souligne pendant qu'on fait défiler la carte */
  let rayonActif = '', rayonVoulu = '';
  function majRayonActif(force) {
    let actif = '';
    if (vue === 'carte' && !recherche) {
      const seuil = $('.barre-rayons').getBoundingClientRect().bottom + 90;
      /* Sur ordinateur, deux rayons peuvent être côte à côte : on garde celui qui a été choisi, sinon le premier */
      let haut = -Infinity;
      $$('[data-section]').forEach(h => {
        const y = h.getBoundingClientRect().top;
        if (y > seuil) return;
        if (y > haut + 8 || h.dataset.section === rayonVoulu) { actif = h.dataset.section; haut = y; }
      });
    }
    if (actif === rayonActif && !force) return;
    rayonActif = actif;
    $$('[data-rayon]').forEach(b => { if (b.dataset.rayon === actif) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const fav = $('[data-voir-favoris]');
    if (fav) { if (vue === 'favoris' && !recherche) fav.setAttribute('aria-current', 'true'); else fav.removeAttribute('aria-current'); }
    const lien = $(`[data-rayon="${actif}"]`), rail = $('[data-rayons]');
    if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: lien ? lien.offsetLeft - rail.clientWidth / 2 + lien.clientWidth / 2 : 0, behavior: mouvementReduit ? 'auto' : 'smooth' });
  }
  /* Bouton rouge du bas : « Voir la carte » ailleurs, « Chercher un plat » quand on est déjà dans la carte */
  const btnCarte = $('.barre-carte');
  function majBoutonCarte() {
    const c = $('#carte').getBoundingClientRect(), dedans = c.top < 0 && c.bottom > window.innerHeight * .6;
    if (btnCarte.dataset.chercher === String(dedans)) return;
    btnCarte.dataset.chercher = String(dedans);
    btnCarte.textContent = dedans ? 'Chercher un plat' : 'Voir la carte';
  }
  btnCarte.addEventListener('click', e => {
    if (btnCarte.dataset.chercher !== 'true') return;
    e.preventDefault();
    $('#recherche').focus({ preventScroll: true });
    $('.recherche').scrollIntoView({ block: 'center' });
  });
  let rafRayon = 0;
  window.addEventListener('scroll', () => { if (!rafRayon) rafRayon = requestAnimationFrame(() => { rafRayon = 0; majRayonActif(); majBoutonCarte(); }); }, { passive: true });

  function allerRayon(id) {
    if (!catParId[id]) return;
    vue = 'carte'; recherche = ''; rayonVoulu = id;
    $('[data-recherche]').value = '';
    rendreCarte();
    const titre = document.getElementById('rayon-' + id);
    if (titre) { titre.scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block: 'start' }); titre.focus({ preventScroll: true }); }
  }

  function brancherCarte() {
    const champ = $('[data-recherche]');
    let minuteur;
    champ.addEventListener('input', () => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => { recherche = norm(champ.value.trim()); vue = 'carte'; rendreCarte(); }, 120);
    });
    $('[data-recherche-form]').addEventListener('submit', e => { e.preventDefault(); champ.blur(); });
    document.addEventListener('click', e => {
      if (e.target.closest('[data-toute-la-carte]')) { vue = 'carte'; recherche = ''; champ.value = ''; rendreCarte(); return $('#carte').scrollIntoView({ block: 'start' }); }
      if (e.target.closest('[data-voir-favoris]')) { vue = 'favoris'; recherche = ''; champ.value = ''; rendreCarte(); return $('#carte').scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block: 'start' }); }
      const c = e.target.closest('[data-favori]');
      if (c) {
        const id = c.dataset.favori;
        if (favoris.has(id)) favoris.delete(id); else favoris.add(id);
        ecrire('touareg.favoris.v1', [...favoris]);
        c.setAttribute('aria-pressed', String(favoris.has(id)));
        if (vue === 'favoris' && !favoris.size) vue = 'carte';
        rendreRayons();
        if (vue === 'favoris') rendreCarte();
        return;
      }
      const d = e.target.closest('[data-ajout-direct]');
      if (d) {
        const p = parId[d.dataset.ajoutDirect];
        ajouterAuPanier(p.id, { formule: 'seul', boisson: '', base: '', viandes: '', note: '', qte: 1 });
        toast(`${p.nom} ajouté`);
      }
    });
    $('[data-pied-carte]').innerHTML = T.categories.map(c => `<li><a href="#rayon-${c.id}" data-aller-rayon="${c.id}">${c.nom}</a></li>`).join('');
  }

  /* ---------- Avis et horaires ---------- */
  /* Les plats les mieux notés (au moins 4 avis), 2 par rayon au maximum, hors boissons */
  function rendrePalmares() {
    const parRayon = {};
    const liste = T.produits.filter(p => p.avis && p.avis[1] >= 4 && p.cat !== 'boissons')
      .sort((a, b) => b.avis[0] - a.avis[0] || b.avis[1] - a.avis[1])
      .filter(p => (parRayon[p.cat] = (parRayon[p.cat] || 0) + 1) <= 2)
      .slice(0, 5);
    $('[data-palmares]').innerHTML = liste.map(p => `<li>
      <span class="palmares-note">${p.avis[0]}&nbsp;%</span>
      <span class="palmares-texte"><b>${echap(p.nom)}</b><small>${p.avis[1]} avis sur Uber Eats</small></span>
      <button class="prix-btn" type="button" data-plat="${p.id}" aria-label="Ajouter : ${echap(p.nom)}, ${euros(prixDe(p))}">${icone('plus')}<b class="prix">${euros(prixDe(p))}</b></button>
    </li>`).join('');
  }

  /* Mêmes heures toute la semaine : une seule ligne, en grand. Sinon le détail jour par jour. */
  function rendreHoraires() {
    const auj = maintenantParis().jour;
    const texte = j => creneaux(j).map(([a, b]) => `${enHeure(a).replace('h00', 'h')} – ${enHeure(b)}`).join(' et ') || 'Fermé';
    const jours = [1, 2, 3, 4, 5, 6, 0];
    $('[data-horaires]').innerHTML = jours.every(j => texte(j) === texte(1))
      ? `<p class="horaires-tous"><span>Tous les jours</span><b>${texte(1)}</b></p>`
      : `<table><caption class="sr">Horaires d’ouverture</caption><tbody>${jours.map(j => `<tr class="${j === auj ? 'aujourdhui' : ''}"><th scope="row">${JOURS[j]}</th><td>${texte(j)}</td></tr>`).join('')}</tbody></table>`;
    $$('[data-titres]').forEach(el => { el.textContent = R.titresRestaurant.join(', '); });
  }

  /* ---------- Fiche produit ---------- */
  const fiche = $('#fiche');
  const ficheForm = $('[data-fiche-form]');
  let ficheProduit = null;

  function ouvrirFiche(id, formule) {
    const p = parId[id]; if (!p) return;
    ficheProduit = p;
    const enMenu = !!p.menu && formule === 'menu';
    ficheForm.innerHTML = `
      <div class="fiche-visuel">
        ${detour(detourPlat(p), { alt: p.nom, lazy: false, sizes: '(min-width: 640px) 390px, 280px' })}
        <button class="rond rond-coeur" type="button" data-favori="${p.id}" aria-pressed="${favoris.has(p.id)}" aria-label="Garder dans mes favoris">${icone('coeur')}</button>
        <button class="rond" type="button" data-fermer-fiche aria-label="Fermer">${icone('fermer')}</button>
      </div>
      <div class="fiche-corps">
        <div>
          ${(p.tags || []).length ? `<p class="fiche-note main">${p.tags.map(t => NOTES[t]).filter(Boolean).join(', ')}</p>` : ''}
          <h2 id="fiche-titre">${echap(p.nom)}</h2>
          ${p.desc ? `<p class="desc">${echap(p.desc)}</p>` : ''}
          ${p.avis ? `<p class="note-avis">${p.avis[0]} % des clients Uber Eats le recommandent (${p.avis[1]} avis)</p>` : ''}
        </div>
        ${p.menu ? `<fieldset class="champ">
          <legend>Formule</legend>
          <div class="choix-formule">
            <label class="option"><input type="radio" name="formule" value="seul"${enMenu ? '' : ' checked'}><span><b>Seul</b><small>Le plat uniquement</small><span class="prix">${euros(prixDe(p))}</span></span></label>
            <label class="option"><input type="radio" name="formule" value="menu"${enMenu ? ' checked' : ''}><span><b>En menu</b><small>+ ${euros(arrondi(prixDe(p, 'menu') - prixDe(p)))} : frites + boisson</small><span class="prix">${euros(prixDe(p, 'menu'))}</span></span></label>
          </div>
        </fieldset>
        <fieldset class="champ" data-bloc-boisson hidden>
          <legend>Boisson du menu</legend>
          <div class="pastilles-choix">${T.boissonsMenu.map((b, i) => `<label class="option"><input type="radio" name="boisson" value="${echap(b)}"${i === 0 ? ' checked' : ''}><span>${echap(b)}</span></label>`).join('')}</div>
        </fieldset>` : ''}
        ${p.base ? `<fieldset class="champ" data-base>
          <legend>Base de la pizza <small>(obligatoire)</small></legend>
          <div class="pastilles-choix">${['Tomate', 'Crème fraîche'].map(b => `<label class="option"><input type="radio" name="base" value="${b}"><span>${b}</span></label>`).join('')}</div>
          <p class="erreur" id="err-base" hidden>Choisissez la base de votre pizza.</p>
        </fieldset>` : ''}
        ${p.choix && listeViandes(p).length ? `<fieldset class="champ" data-viandes data-nombre="${p.choix}">
          <legend>${p.choix > 1 ? `Vos ${p.choix} viandes` : 'Votre viande'} <small>(${p.choix > 1 ? `${p.choix} au choix` : 'obligatoire'})</small></legend>
          <div class="pastilles-choix">${listeViandes(p).map(v => `<label class="option"><input type="${p.choix > 1 ? 'checkbox' : 'radio'}" name="viande" value="${echap(v)}"><span>${echap(v)}</span></label>`).join('')}</div>
          <p class="erreur" id="err-viandes" hidden>${p.choix > 1 ? `Choisissez ${p.choix} viandes.` : 'Choisissez votre viande.'}</p>
        </fieldset>` : p.choix ? `<div class="champ"><label for="f-viandes">${p.choix > 1 ? `Vos ${p.choix} viandes` : 'Votre viande'} <small>(obligatoire)</small></label><input class="saisie" id="f-viandes" name="viandes" placeholder="${p.choix > 1 ? 'Ex. kebab et poulet' : 'Ex. kebab'}" maxlength="90" required aria-describedby="err-viandes"><p class="erreur" id="err-viandes" hidden>${p.choix > 1 ? `Indiquez vos ${p.choix} viandes.` : 'Indiquez votre viande.'}</p></div>` : ''}
        ${p.gratine ? `<fieldset class="champ">
          <legend>Gratiné ? <small>(fromage fondu sur le dessus)</small></legend>
          <div class="pastilles-choix">
            <label class="option"><input type="radio" name="gratine" value="" checked><span>Non merci</span></label>
            <label class="option"><input type="radio" name="gratine" value="oui"><span>Gratiné <span class="prix prix-supp">+ ${euros(prixGratine(p))}</span></span></label>
          </div>
        </fieldset>` : ''}
        <div class="champ"><label for="f-note">Une précision ? <small>(sauce, sans oignons…)</small></label><textarea class="zone" id="f-note" name="note" maxlength="160" placeholder="Ex. sauce blanche, sans tomates"></textarea></div>
      </div>
      <div class="fiche-pied">
        <div class="quantite" role="group" aria-label="Quantité">
          <button type="button" data-qte="-1" aria-label="Retirer un">−</button>
          <output name="qte" aria-live="polite">1</output>
          <button type="button" data-qte="1" aria-label="Ajouter un">+</button>
        </div>
        <button class="btn" type="submit"><span>Ajouter</span><span class="prix" data-fiche-total></span></button>
      </div>`;
    majFiche();
    ouvrirDialog(fiche);
  }

  const listeViandes = p => ((T.listesViandes || {})[p.listeViandes] || []);
  function lireFiche() {
    const f = ficheForm;
    const formule = (f.querySelector('input[name="formule"]:checked') || {}).value || 'seul';
    const val = n => ((f.querySelector(`[name="${n}"]`) || {}).value || '').trim();
    return {
      formule,
      boisson: formule === 'menu' ? (f.querySelector('input[name="boisson"]:checked') || {}).value || '' : '',
      base: (f.querySelector('input[name="base"]:checked') || {}).value || '',
      gratine: !!(f.querySelector('input[name="gratine"]:checked') || {}).value,
      viandes: f.querySelector('[data-viandes]') ? $$('input[name="viande"]:checked', f).map(c => c.value).join(', ') : val('viandes'), note: val('note'),
      qte: Number(f.querySelector('output[name="qte"]').textContent) || 1,
    };
  }

  function majFiche() {
    const o = lireFiche();
    const bloc = $('[data-bloc-boisson]', ficheForm);
    if (bloc) bloc.hidden = o.formule !== 'menu';
    if (o.base) marquerBase(true);
    const fsV = $('fieldset[data-viandes]', ficheForm);
    if (fsV) {
      const cases = $$('input', fsV), n = cases.filter(c => c.checked).length, voulu = Number(fsV.dataset.nombre);
      if (cases[0].type === 'checkbox') cases.forEach(c => { c.disabled = !c.checked && n >= voulu; });
      if (n === voulu) marquerViandes(true);
    }
    $('[data-fiche-total]', ficheForm).textContent = euros(prixUnitaire(ficheProduit, o.formule, o.gratine) * o.qte);
    $('[data-qte="-1"]', ficheForm).disabled = o.qte <= 1;
  }

  ficheForm.addEventListener('change', majFiche);
  ficheForm.addEventListener('click', e => {
    const b = e.target.closest('[data-qte]');
    if (b) {
      const out = $('output[name="qte"]', ficheForm);
      out.textContent = Math.min(20, Math.max(1, Number(out.textContent) + Number(b.dataset.qte)));
      majFiche();
    }
    if (e.target.closest('[data-fermer-fiche]')) fermerDialog(fiche);
  });
  /* Affiche ou efface l'erreur d'un champ ; renvoie true si le champ est valide */
  function verifierChamp(champ, valide) {
    if (!champ) return true;
    const msg = document.getElementById(champ.getAttribute('aria-describedby'));
    champ.toggleAttribute('aria-invalid', !valide);
    if (!valide) champ.setAttribute('aria-invalid', 'true');
    if (msg) msg.hidden = valide;
    return valide;
  }
  /* Viandes en boutons : il faut exactement le nombre demandé */
  function marquerViandes(valide) {
    const fs = $('fieldset[data-viandes]', ficheForm);
    if (!fs) return true;
    $('#err-viandes').hidden = valide;
    fs.classList.toggle('invalide', !valide);
    return valide;
  }
  /* Base de la pizza : un des deux boutons doit être choisi */
  function marquerBase(valide) {
    const fs = $('fieldset[data-base]', ficheForm);
    if (!fs) return true;
    $('#err-base').hidden = valide;
    fs.classList.toggle('invalide', !valide);
    return valide;
  }
  ficheForm.addEventListener('input', e => {
    if (e.target.matches('[required]') && e.target.value.trim()) verifierChamp(e.target, true);
  });

  ficheForm.addEventListener('submit', e => {
    e.preventDefault();
    const obligatoires = $$('[required]', ficheForm);
    const invalides = obligatoires.filter(c => !verifierChamp(c, c.value.trim().length > 0));
    const fsBase = $('fieldset[data-base]', ficheForm);
    if (fsBase && !marquerBase(!!$('input:checked', fsBase))) invalides.unshift($('input', fsBase));
    const fsV = $('fieldset[data-viandes]', ficheForm);
    if (fsV && !marquerViandes($$('input:checked', fsV).length === Number(fsV.dataset.nombre))) invalides.push($('input', fsV));
    invalides.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    if (invalides.length) { invalides[0].focus(); return; }
    const o = lireFiche();
    ajouterAuPanier(ficheProduit.id, o);
    fermerDialog(fiche);
    toast(`${o.qte > 1 ? o.qte + ' × ' : ''}${ficheProduit.nom}${o.formule === 'menu' ? ' en menu' : ''} ajouté`);
  });

  /* ---------- Fenêtres ---------- */
  let dernierFocus = null;
  function ouvrirDialog(d) {
    dernierFocus = document.activeElement;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.body.classList.add('verrou');
  }
  function fermerDialog(d) {
    if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open');
  }
  const panierDlg = $('#panier');
  [fiche, panierDlg].forEach(d => {
    d.addEventListener('close', () => {
      if (!fiche.open && !panierDlg.open) document.body.classList.remove('verrou');
      if (dernierFocus && document.contains(dernierFocus)) dernierFocus.focus({ preventScroll: true });
    });
    d.addEventListener('click', e => { if (e.target === d) fermerDialog(d); });
  });

  /* ---------- Panier ---------- */
  let panier = lire(CLE_PANIER, []).filter(l => parId[l.id]);
  let commandeEnvoyee = false;
  let panierOuvertA = Date.now();

  const cleLigne = (id, o) => [id, o.formule, o.boisson, o.base, o.viandes, o.gratine ? 'g' : '', o.note].join('|');
  function ajouterAuPanier(id, o) {
    const k = cleLigne(id, o);
    const existante = panier.find(l => l.k === k);
    if (existante) existante.qte = Math.min(20, existante.qte + o.qte);
    else panier.push({ k, id, formule: o.formule, boisson: o.boisson, base: o.base, viandes: o.viandes, gratine: !!o.gratine, note: o.note, qte: o.qte });
    commandeEnvoyee = false;
    suivre('ajout-panier');
    sauver();
  }
  const prixLigne = l => prixUnitaire(parId[l.id], l.formule, l.gratine) * l.qte;
  const totalPanier = () => arrondi(panier.reduce((s, l) => s + prixLigne(l), 0));
  const nbArticles = () => panier.reduce((s, l) => s + l.qte, 0);

  function sauver() { ecrire(CLE_PANIER, panier); majCompteurs(); rendrePanier(); rendreReprise(); }

  function majCompteurs() {
    const n = nbArticles();
    $$('[data-compteur]').forEach(el => {
      if (el.textContent !== String(n)) { el.classList.remove('saut'); void el.offsetWidth; el.classList.add('saut'); }
      el.textContent = n;
      el.classList.toggle('zero', n === 0);
    });
    $$('[data-total]').forEach(el => { el.textContent = euros(totalPanier()); });
    $$('[data-nb-articles]').forEach(el => { el.textContent = `${n} article${n > 1 ? 's' : ''}`; });
    $('[data-barre]').classList.toggle('pleine', n > 0);
  }

  function detailLigne(l) {
    const d = [];
    if (l.formule === 'menu') d.push(`Menu${l.boisson ? ' · ' + l.boisson : ''}`);
    if (l.base) d.push('Base : ' + l.base);
    if (l.viandes) d.push((l.viandes.includes(',') ? 'Viandes : ' : 'Viande : ') + l.viandes);
    if (l.gratine) d.push('Gratiné');
    if (l.note) d.push('« ' + l.note + ' »');
    return d;
  }

  const brouillon = lire('touareg.client.v1', { nom: '', retrait: '', remarque: '' });

  function rendrePanier() {
    const corps = $('[data-panier-corps]'), pied = $('[data-panier-pied]');
    if (commandeEnvoyee) {
      corps.innerHTML = `<div class="envoye">
        <div class="envoye-icone">${icone('whatsapp')}</div>
        <strong>Plus qu’une étape</strong>
        <p>WhatsApp s’est ouvert avec votre commande déjà écrite. Appuyez sur <b>Envoyer</b> dans WhatsApp pour nous la transmettre.</p>
        <p>WhatsApp ne s’est pas ouvert ? Appelez-nous au <a href="tel:+33673827821"><b>${R.telephone}</b></a>.</p>
      </div>`;
      pied.innerHTML = `<button class="btn btn-plein" type="button" data-vider>${icone('check')}C’est envoyé, vider le panier</button>
        <button class="lien-discret" type="button" data-retour style="justify-self:center">Revenir à ma commande</button>`;
      return;
    }
    if (!panier.length) {
      corps.innerHTML = `${blocReprise('panier')}<div class="panier-vide"><img src="assets/img/plats/kebab-420.webp" width="420" height="223" alt="" loading="lazy"><strong>Votre panier est vide</strong><p>Ajoutez un plat depuis la carte pour commencer votre commande.</p><a class="btn" href="#carte" data-fermer-panier>Voir la carte</a></div>`;
      pied.innerHTML = `<p class="petit-texte">Envie d’être livré ? <a href="${R.uberEats}" target="_blank" rel="noopener">Commandez sur Uber Eats</a></p>`;
      return;
    }
    const s = statut();
    const options = creneauxRetrait();
    const retraitChoisi = options.includes(brouillon.retrait) ? brouillon.retrait : options[0];
    corps.innerHTML = `
      <h3 class="etape-panier"><span aria-hidden="true">1</span>Votre commande</h3>
      <ul class="lignes">${panier.map((l, i) => {
        const p = parId[l.id];
        return `<li class="ligne">
          <span class="ligne-img">${detour(detourPlat(p), { alt: '', sizes: '62px' })}</span>
          <div><div class="ligne-nom">${echap(p.nom)}</div>${detailLigne(l).map(t => `<div class="ligne-detail">${echap(t)}</div>`).join('')}</div>
          <div class="ligne-prix prix">${euros(prixLigne(l))}</div>
          <div class="ligne-actions">
            <div class="quantite petite" role="group" aria-label="Quantité de ${echap(p.nom)}">
              <button type="button" data-ligne-qte="${i}" data-delta="-1" aria-label="Retirer un">−</button>
              <output>${l.qte}</output>
              <button type="button" data-ligne-qte="${i}" data-delta="1" aria-label="Ajouter un">+</button>
            </div>
            <button class="lien-discret" type="button" data-ligne-suppr="${i}">Supprimer</button>
          </div>
          ${propositionMenu(l, i)}
        </li>`;
      }).join('')}</ul>
      ${suggestions()}
      <form class="commande" data-commande novalidate>
        <h3 class="etape-panier"><span aria-hidden="true">2</span>Votre prénom et l’heure</h3>
        ${options.differe ? `<p class="alerte">${s.ouvert ? 'Il est trop tard pour un retrait ce soir.' : 'Nous sommes fermés pour le moment.'} Votre commande sera préparée pour l’heure choisie.</p>` : ''}
        <div class="champ"><label for="c-nom">Votre prénom <small>(obligatoire)</small></label><input class="saisie" id="c-nom" name="nom" autocomplete="given-name" required minlength="2" maxlength="40" value="${echap(brouillon.nom)}" placeholder="Pour vous appeler au comptoir" aria-describedby="err-nom"><p class="erreur" id="err-nom" hidden>Indiquez votre prénom (2 lettres minimum).</p></div>
        <div class="piege" aria-hidden="true"><label for="c-site">Ne pas remplir</label><input id="c-site" name="site" tabindex="-1" autocomplete="off"></div>
        <div class="champ"><label for="c-retrait">Heure de retrait</label>
          <select class="saisie" id="c-retrait" name="retrait">${options.map(o => `<option${o === retraitChoisi ? ' selected' : ''}>${echap(o)}</option>`).join('')}</select>
        </div>
        <div class="champ"><label for="c-remarque">Un mot pour la cuisine ? <small>(facultatif)</small></label><input class="saisie" id="c-remarque" name="remarque" maxlength="140" value="${echap(brouillon.remarque)}" placeholder="Ex. couverts, sauces à part"></div>
        <p class="erreur" id="err-envoi" role="alert" hidden></p>
      </form>`;
    panierOuvertA = Date.now();
    pied.innerHTML = `
      <div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>
      ${economie() > 0 ? `<p class="economie">${icone('check')}Vous économisez <b>${euros(economie())}</b> par rapport à la livraison Uber Eats</p>` : ''}
      <button class="btn btn-whatsapp btn-plein" type="button" data-envoyer>${icone('whatsapp')}Envoyer ma commande</button>
      <p class="petit-texte">WhatsApp s’ouvre avec votre commande déjà écrite : il suffit d’appuyer sur <b>Envoyer</b>. Vous payez au comptoir.</p>
      <p class="petit-texte">Vous n’avez pas WhatsApp ? Appelez le <a href="tel:+33673827821">${R.telephone}</a></p>`;
    /* APERÇU : tant que le gérant n'a pas signé, pas de commande en ligne, seulement par téléphone
       (sauf avec ?essai dans l'adresse, pour la démonstration au gérant) */
    if (apercu) pied.innerHTML = `
      <div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>
      <p class="apercu-panier">Ce site est un aperçu : la commande en ligne n’est pas encore ouverte. Pour commander, appelez le <b>${R.telephone}</b>.</p>
      <a class="btn btn-plein" href="tel:${R.telephoneIntl}">${icone('tel')}Commander par téléphone</a>`;
  }

  /* Panier → menu en un geste : le client choisit juste sa boisson */
  function propositionMenu(l, i) {
    const p = parId[l.id];
    if (l.formule === 'menu' || !p.menu) return '';
    const supplement = arrondi(prixDe(p, 'menu') - prixDe(p));
    return `<div class="passer-menu">
      <p><b>En menu pour + ${euros(supplement)}${l.qte > 1 ? ' chacun' : ''}</b> : frites + boisson. Votre boisson :</p>
      <div class="passer-menu-choix">${T.boissonsMenu.map(bo => `<button type="button" data-menu-ligne="${i}" data-boisson="${echap(bo)}">${echap(bo)}</button>`).join('')}</div>
    </div>`;
  }

  /* Suggestions selon ce qu'il manque à la commande : boisson, dessert, accompagnement */
  const SUGGESTIONS = { boisson: ['coca', 'lipton', 'pepsi'], dessert: ['tiramisu', 'tarte-daim'], accompagnement: ['bucket-frites', 'camembert'] };
  function suggestions() {
    const dans = new Set(panier.map(l => l.id));
    const rayons = new Set(panier.map(l => parId[l.id].cat));
    const enMenu = panier.some(l => l.formule === 'menu' || Object.keys(l.choix || {}).some(k => /boisson/i.test(k)));
    /* Un plat qui peut passer en menu propose déjà sa boisson : on ne la propose pas deux fois */
    const peutMenu = panier.some(l => l.formule !== 'menu' && parId[l.id].menu);
    const manque = {
      boisson: !rayons.has('boissons') && !enMenu && !peutMenu,
      dessert: !rayons.has('desserts'),
      accompagnement: !enMenu && !rayons.has('tex-mex') && !dans.has('bucket-frites'),
    };
    const dispo = type => SUGGESTIONS[type].filter(id => parId[id] && !dans.has(id));
    const liste = [];
    for (const type of ['boisson', 'dessert', 'accompagnement']) if (manque[type] && dispo(type).length) liste.push(dispo(type)[0]);
    for (const type of ['dessert', 'boisson', 'accompagnement']) if (manque[type]) for (const id of dispo(type)) if (liste.length < 3 && !liste.includes(id)) liste.push(id);
    if (!liste.length) return '';
    /* Le titre dit ce qui est proposé : boissons seules, desserts seuls, sinon « Un petit plus ? » */
    const types = new Set(liste.slice(0, 3).map(id => Object.keys(SUGGESTIONS).find(t => SUGGESTIONS[t].includes(id))));
    const titre = types.size === 1 && types.has('boisson') ? 'Une boisson avec ça ?' : types.size === 1 && types.has('dessert') ? 'Un petit dessert ?' : 'Un petit plus ?';
    return `<div class="suggestions"><h3>${titre}</h3><div class="suggestions-liste">${liste.slice(0, 3).map(id => {
      const p = parId[id];
      return `<button class="suggestion" type="button" data-suggestion="${id}" aria-label="Ajouter ${echap(p.nom)}, ${euros(prixDe(p))}">
        ${detour(detourPlat(p), { alt: '', sizes: '48px' })}<span>${echap(p.nom)}</span><b class="prix">+ ${euros(prixDe(p))}</b></button>`;
    }).join('')}</div></div>`;
  }

  /* Économie par rapport à Uber Eats : seulement quand le site affiche les prix comptoir (diviseurPrix > 1) */
  const economie = () => (R.diviseurPrix || 1) > 1
    ? arrondi(panier.reduce((s, l) => s + (((l.formule === 'menu' ? parId[l.id].menu : parId[l.id].prix) || 0) + (l.gratine ? parId[l.id].gratine || 0 : 0)) * l.qte, 0) - totalPanier())
    : 0;

  /* ---------- « Comme la dernière fois » : la dernière commande envoyée, à recommander en un geste ---------- */
  const CLE_DERNIERE = 'touareg.derniere-commande.v1';
  const derniereCommande = () => {
    const d = lire(CLE_DERNIERE, null);
    if (!d || !Array.isArray(d.lignes)) return null;
    const lignes = d.lignes.filter(l => parId[l.id] && l.qte > 0);
    return lignes.length ? { date: d.date, lignes } : null;
  };
  function blocReprise(ou) {
    const d = derniereCommande();
    if (!d) return '';
    const total = arrondi(d.lignes.reduce((s, l) => s + prixLigne(l), 0));
    const noms = d.lignes.map(l => `${l.qte} × ${parId[l.id].nom}${l.formule === 'menu' ? ' (menu)' : ''}`);
    const resume = noms.slice(0, 2).join(', ') + (noms.length > 2 ? ` et ${noms.length - 2} autre${noms.length > 3 ? 's' : ''}` : '');
    return `<div class="reprise reprise-${ou}">
      <span class="reprise-img">${detour(detourPlat(parId[d.lignes[0].id]), { alt: '', sizes: '64px' })}</span>
      <div class="reprise-texte"><b>Comme la dernière fois ?</b><span>${echap(resume)} · <span class="prix">${euros(total)}</span></span></div>
      <button class="btn btn-faim reprise-btn" type="button" data-recommander>Recommander</button>
    </div>`;
  }
  function rendreReprise() {
    const zone = $('[data-reprise]');
    if (!zone) return;
    const html = panier.length ? '' : blocReprise('carte');
    zone.innerHTML = html;
    zone.hidden = !html;
  }
  function recommander() {
    const d = derniereCommande();
    if (!d) return;
    d.lignes.forEach(l => ajouterAuPanier(l.id, { formule: l.formule, boisson: l.boisson || '', base: l.base || '', viandes: l.viandes || '', gratine: !!l.gratine, note: l.note || '', qte: l.qte }));
    suivre('recommander');
    rendrePanier();
    ouvrirDialog(panierDlg);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-recommander]')) recommander(); });

  function messageWhatsApp(f) {
    const lignes = panier.map(l => {
      const p = parId[l.id];
      const d = detailLigne(l);
      return `• ${l.qte} × ${p.nom} — ${euros(prixLigne(l))}${d.length ? '\n   ' + d.join('\n   ') : ''}`;
    });
    return [
      'Bonjour Le Touareg, je souhaite commander à emporter :',
      '',
      ...lignes,
      '',
      `Total : ${euros(totalPanier())}`,
      `Retrait : ${f.retrait}`,
      `Prénom : ${f.nom}`,
      f.remarque ? `Remarque : ${f.remarque}` : '',
      '',
      'Paiement au comptoir. Merci !',
    ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n').replace(/\n{3,}/g, '\n\n');
  }

  panierDlg.addEventListener('click', e => {
    const q = e.target.closest('[data-ligne-qte]');
    if (q) {
      const i = Number(q.dataset.ligneQte), l = panier[i];
      l.qte += Number(q.dataset.delta);
      if (l.qte <= 0) panier.splice(i, 1);
      return sauver();
    }
    const m = e.target.closest('[data-menu-ligne]');
    if (m) {
      const l = panier[Number(m.dataset.menuLigne)];
      if (!l) return;
      panier.splice(panier.indexOf(l), 1);
      ajouterAuPanier(l.id, { formule: 'menu', boisson: m.dataset.boisson, base: l.base, viandes: l.viandes, gratine: l.gratine, note: l.note, qte: l.qte });
      suivre('passage-menu');
      return toast(`${parId[l.id].nom} passé en menu`);
    }
    const sug = e.target.closest('[data-suggestion]');
    if (sug) { const p = parId[sug.dataset.suggestion]; ajouterAuPanier(p.id, { formule: 'seul', boisson: '', base: '', viandes: '', note: '', qte: 1 }); return toast(`${p.nom} ajouté`); }
    const s = e.target.closest('[data-ligne-suppr]');
    if (s) { panier.splice(Number(s.dataset.ligneSuppr), 1); return sauver(); }
    if (e.target.closest('[data-fermer-panier]')) return fermerDialog(panierDlg);
    if (e.target.closest('[data-vider]')) { panier = []; commandeEnvoyee = false; sauver(); fermerDialog(panierDlg); return toast('Merci, à tout de suite !'); }
    if (e.target.closest('[data-retour]')) { commandeEnvoyee = false; return rendrePanier(); }
    if (e.target.closest('[data-envoyer]')) {
      const form = $('[data-commande]', panierDlg);
      const errEnvoi = $('#err-envoi', panierDlg);
      errEnvoi.hidden = true;
      // Anti-robot : le champ piège doit rester vide et un humain met au moins 3 s à remplir
      if (form.site.value || Date.now() - panierOuvertA < 3000) {
        errEnvoi.textContent = 'Vérifiez votre commande puis appuyez à nouveau sur « Envoyer ».';
        errEnvoi.hidden = false;
        return;
      }
      const nom = form.nom.value.trim().replace(/\s+/g, ' ');
      if (!verifierChamp(form.nom, /^[\p{L}][\p{L}' -]{1,39}$/u.test(nom))) { form.nom.focus(); return; }
      // Une commande par minute au maximum
      const derniere = Number(lire('touareg.dernier-envoi.v1', 0));
      const attente = Math.ceil((60000 - (Date.now() - derniere)) / 1000);
      if (attente > 0) {
        errEnvoi.textContent = `Une commande vient d’être envoyée. Patientez ${attente} s avant d’en envoyer une autre, ou appelez-nous.`;
        errEnvoi.hidden = false;
        return;
      }
      const f = { nom, retrait: form.retrait.value, remarque: form.remarque.value.trim() };
      ecrire('touareg.dernier-envoi.v1', Date.now());
      window.open(`https://wa.me/${R.whatsapp}?text=${encodeURIComponent(messageWhatsApp(f))}`, '_blank', 'noopener');
      suivre('commande-whatsapp');
      ecrire(CLE_DERNIERE, { date: Date.now(), lignes: panier.map(({ id, formule, boisson, base, viandes, gratine, note, qte }) => ({ id, formule, boisson, base, viandes, gratine, note, qte })) });
      commandeEnvoyee = true;
      rendrePanier();
    }
  });
  panierDlg.addEventListener('input', e => {
    const form = e.target.closest('[data-commande]'); if (!form) return;
    brouillon.nom = form.nom.value; brouillon.retrait = form.retrait.value; brouillon.remarque = form.remarque.value;
    if (e.target.name === 'nom' && e.target.value.trim().length >= 2) verifierChamp(e.target, true);
    ecrire('touareg.client.v1', brouillon);
  });
  panierDlg.addEventListener('change', e => { if (e.target.name === 'retrait') { brouillon.retrait = e.target.value; ecrire('touareg.client.v1', brouillon); } });

  /* ---------- Toast ---------- */
  let minuteurToast;
  function toast(txt) {
    const t = $('[data-toast]');
    t.textContent = txt;
    t.classList.add('visible');
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(() => t.classList.remove('visible'), 2400);
  }

  /* ---------- Délégation globale ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-plat]');
    if (b) { e.preventDefault(); return ouvrirFiche(b.dataset.plat, b.dataset.formule); }
    const r = e.target.closest('[data-rayon], [data-aller-rayon]');
    if (r) { e.preventDefault(); return allerRayon(r.dataset.rayon || r.dataset.allerRayon); }
    if (e.target.closest('[data-ouvrir-panier]')) { suivre('ouverture-panier'); rendrePanier(); return ouvrirDialog(panierDlg); }
  });

  /* ---------- Démarrage ---------- */
  rendreAffiche();
  rendreCarte();
  rendreRayons();
  rendrePalmares();
  rendreHoraires();
  majStatut();
  majCompteurs();
  rendrePanier();
  rendreReprise();
  brancherCarte();
  /* Suivi des contacts : appel, itinéraire, livraison */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.href.startsWith('tel:')) suivre('appel');
    else if (a.href.includes('ubereats.com')) suivre('uber-eats');
    else if (a.href.includes('google.com/maps')) suivre(a.dataset.suivi || 'itineraire');
  });
  setInterval(majStatut, 60 * 1000);

  /* Pour les tests */
  window.__touareg = { statut, creneauxRetrait, messageWhatsApp, panier: () => panier };
})();
