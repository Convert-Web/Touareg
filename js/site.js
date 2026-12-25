/* =====================================================================
   LE TOUAREG · Moteur du site
   Diaporama, rayons, carte, fiche produit, panier, commande WhatsApp,
   horaires. Aucune dépendance, aucun cookie : le panier reste dans le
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
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/[-’'.]/g, ' ').replace(/\s+/g, ' ').trim();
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
  const PLATS = {"agneau":[420,205],"americain":[420,266],"assiette-classique":[420,282],"assiette-mixte":[420,271],"big-burger":[420,350],"boursin":[420,221],"bucket-chicken":[378,420],"bucket-frites":[358,420],"bucket-kebab":[374,420],"burger-maison":[420,367],"burger-vege":[420,385],"camembert":[420,232],"cheese":[420,307],"chevre-miel":[420,277],"chicken-burger":[420,321],"chicken-curry":[420,219],"coca":[230,420],"combine":[420,308],"cordon-bleu":[420,218],"croque-monsieur":[420,295],"double-big-burger":[420,386],"double-big-plus":[380,420],"double-cheese":[420,351],"double-croc":[420,253],"fish-burger":[420,321],"forma":[420,230],"jalapenos":[420,276],"kebab":[420,224],"kefta":[420,219],"lipton":[230,420],"margherita":[420,264],"mixte":[420,233],"nuggets":[420,289],"onion-rings":[420,376],"orientale":[420,276],"panini-bolognaise":[420,205],"panini-fromage":[420,236],"panini-saumon":[420,261],"panini-thon":[420,230],"panini-viande":[420,224],"paprika":[420,203],"pepsi":[215,420],"pizza-3-viandes":[420,298],"pizza-chicken":[420,304],"pizza-saumon":[420,298],"pizza-thon":[420,280],"pizza-touareg":[420,283],"pizza-turque":[420,272],"pizza-vege":[420,300],"saisons":[420,321],"salade-cesar":[420,311],"salade-mixte":[420,309],"salade-nicoise":[420,298],"shempa":[420,224],"special":[420,232],"tacos-l":[420,214],"tacos-xl":[420,263],"tarte-daim":[420,313],"tenders":[420,245],"tiramisu":[420,360],"touareg":[420,275],"zinger-burger":[420,270],"zinger-rolo":[420,230]};
  /* Plats du grand bandeau : aussi en 1200 px, pour les écrans Retina */
  const GRANDS = ['kebab', 'tacos-xl', 'double-big-burger', 'pizza-3-viandes'];
  /* tel et ordi = place disponible à l'écran [largeur, hauteur] en px : le navigateur choisit alors l'image juste assez grande */
  function detour(cle, { alt = '', lazy = true, cls = '', tel = [64, 64], ordi = tel, palier = 768 } = {}) {
    const c = detourDe(cle);
    const plat = c.startsWith('p:') ? c.slice(2) : null;
    const base = plat ? `assets/img/plats/${plat}` : `assets/img/cut/${c}`;
    const [w, h] = (plat ? PLATS[plat] : DIMS[c]) || [420, 420];
    const large = ([lx, hx]) => Math.ceil(Math.min(lx, hx * w / h));
    const srcset = [160, 420, 600, 840, ...(GRANDS.includes(plat) ? [1200] : [])].map(t => `${base}-${t}.webp ${Math.round(t * w / Math.max(w, h))}w`).join(', ');
    return `<img class="${cls}" src="${base}-420.webp" srcset="${srcset}" sizes="(min-width: ${palier}px) ${large(ordi)}px, ${large(tel)}px" width="${w}" height="${h}" alt="${echap(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`;
  }

  const BADGES = { n1: ['badge-n1', 'N°1 des ventes'], populaire: ['badge-populaire', 'Populaire'], maison: ['badge-maison', 'Signature'], vege: ['badge-vege', 'Végétarien'] };
  const badges = p => (p.tags || []).map(t => BADGES[t] ? `<span class="badge ${BADGES[t][0]}">${BADGES[t][1]}</span>` : '').join('');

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
    $$('[data-delai]').forEach(el => { el.textContent = s.ouvert && statutPermetImmediat(s, delai) ? `Prêt en ${delai} min environ` : 'Commandez à l’avance'; });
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
    liste.differe = !immediat;
    return liste;
  }

  /* ---------- Diaporama du haut ---------- */
  function prixBadge(n) {
    const [e, c] = euros(n).replace(/\s?€/, '').split(',');
    return `${e}<sup>,${c} €</sup>`;
  }
  /* Titre avec la fin mise en valeur en jaune (champ « accent », sinon le dernier mot) */
  function titreDiapo(d) {
    const accent = d.accent && d.titre.endsWith(d.accent) ? d.accent : d.titre.split(' ').pop();
    const debut = d.titre.slice(0, d.titre.length - accent.length).trim();
    return `${debut ? echap(debut) + ' ' : ''}<span class="accent">${echap(accent)}</span>`;
  }
  /* Grand bandeau rouge : la barre jaune du point actif sert de minuteur (fin de l'animation = plat suivant) */
  function rendreDiapos() {
    const diapos = T.diaporama.filter(d => parId[d.id]);
    $('[data-diapos]').innerHTML = diapos.map((d, i) => {
      const p = parId[d.id];
      return `<div class="diapo${i === 0 ? ' active' : ''}" id="diapo-${i}" role="tabpanel" aria-roledescription="diapositive" aria-label="${i + 1} sur ${diapos.length}"${i ? ' aria-hidden="true"' : ''}>
        <div class="diapo-texte">
          <span class="diapo-sur">${echap(d.surtitre)}</span>
          <h2>${titreDiapo(d)}</h2>
          <p>${echap(d.texte)}</p>
          <button class="btn btn-faim btn-hero" type="button" data-plat="${p.id}" data-formule="${d.formule}"${i ? ' tabindex="-1"' : ''}>Commander</button>
        </div>
        <div class="diapo-visuel">
          <span class="soleil" aria-hidden="true"></span>
          ${detour(detourPlat(p), { alt: p.nom, lazy: i > 0, tel: [345, 182], ordi: [560, 400] })}
          <div class="badge-prix"><small>${d.formule === 'menu' ? 'Le menu' : 'Seulement'}</small><strong>${prixBadge(prixDe(p, d.formule))}</strong></div>
        </div>
      </div>`;
    }).join('');
    $('[data-points]').innerHTML = diapos.map((d, i) =>
      `<button type="button" role="tab" aria-controls="diapo-${i}" aria-selected="${i === 0}" aria-label="${echap(d.titre)}" data-point="${i}"></button>`).join('');

    const hero = $('.hero');
    const btnPause = $('[data-pause]');
    let courant = 0;
    let pauseVoulue = mouvementReduit; // choix du visiteur (ou réglage « réduire les animations »)
    let survol = false, focusClavier = false, horsVue = false;
    const majLecture = () => {
      hero.classList.toggle('en-pause', pauseVoulue || survol || focusClavier || horsVue);
      hero.classList.toggle('hors-vue', horsVue);
      btnPause.setAttribute('aria-label', pauseVoulue ? 'Reprendre le défilement' : 'Mettre en pause le défilement');
      btnPause.innerHTML = icone(pauseVoulue ? 'lecture' : 'pause');
    };
    const aller = i => {
      courant = (i + diapos.length) % diapos.length;
      $$('.diapo').forEach((el, k) => {
        const actif = k === courant;
        el.classList.toggle('active', actif);
        el.setAttribute('aria-hidden', String(!actif));
        $$('button', el).forEach(b => { b.tabIndex = actif ? 0 : -1; });
      });
      $$('[data-point]').forEach((b, k) => b.setAttribute('aria-selected', String(k === courant)));
    };
    if (diapos.length < 2) { $('.hero-commandes').hidden = true; return; }
    if (mouvementReduit) btnPause.hidden = true;
    $('[data-points]').addEventListener('animationend', e => { if (e.animationName === 'minuteur') aller(courant + 1); });
    $('[data-points]').addEventListener('click', e => { const b = e.target.closest('[data-point]'); if (b) aller(Number(b.dataset.point)); });
    btnPause.addEventListener('click', () => { pauseVoulue = !pauseVoulue; majLecture(); });
    /* À la souris seulement : sur un téléphone, un simple toucher compterait comme un survol et bloquerait le diaporama */
    hero.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { survol = true; majLecture(); } });
    hero.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { survol = false; majLecture(); } });
    hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { focusClavier = true; majLecture(); } });
    hero.addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) { focusClavier = false; majLecture(); } });
    /* Bandeau sorti de l'écran : le diaporama attend, la batterie du téléphone aussi */
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { horsVue = !e[e.length - 1].isIntersecting; majLecture(); }, { threshold: .15 }).observe(hero);
    // glisser du doigt
    let x0 = null, y0 = 0;
    hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener('touchend', e => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) aller(courant + (dx < 0 ? 1 : -1));
    });
    majLecture();
  }


  /* ---------- Rayons, filtres et grille de plats ---------- */
  const PAR_PAGE = 12;
  let filtre = 'tout', limite = PAR_PAGE, recherche = '';
  let favoris = new Set(lire('touareg.favoris.v1', []).filter(id => parId[id]));

  function rendreRayons() {
    $('[data-rayons]').innerHTML = T.categories.map(c =>
      `<button class="rayon" type="button" role="tab" data-rayon="${c.id}" aria-selected="false">${detour(c.photo, { alt: '', tel: [60, 48], ordi: [74, 58] })}<span>${c.nom}</span></button>`).join('');
    $$('[data-defiler]').forEach(b => b.addEventListener('click', () => {
      const l = $('[data-rayons]'); l.scrollBy({ left: Number(b.dataset.defiler) * l.clientWidth * .7, behavior: 'smooth' });
    }));
  }

  function rendreFiltres() {
    const pilules = T.categories.map(c => [c.id, c.nom]);
    if (favoris.size) pilules.push(['favoris', `<svg class="coeur-mini" aria-hidden="true"><use href="#i-coeur"/></svg>Mes favoris (${favoris.size})`]);
    $('[data-filtres]').innerHTML = pilules.map(([id, nom]) =>
      `<button class="filtre" type="button" role="tab" data-filtre="${id}" aria-selected="${enSections() ? id === rayonActif : id === filtre && !recherche}">${nom}</button>`).join('');
  }

  // Vue « Tout » : un plat de chaque rayon à tour de rôle, pour une grille variée
  const melange = (() => {
    const files = T.categories.map(c => T.produits.filter(p => p.cat === c.id));
    const out = [];
    for (let i = 0; out.length < T.produits.length; i++) files.forEach(f => { if (f[i]) out.push(f[i]); });
    return out;
  })();

  // Plat sans option à choisir : il part directement au panier
  const ajoutDirect = p => !p.menu && !p.choix && !p.base;

  function cartePlat(p) {
    const fav = favoris.has(p.id);
    const note = p.avis
      ? `<span class="etoiles">${icone('etoile')}</span><span title="${p.avis[0]} % des clients Uber Eats qui l’ont noté le recommandent (${p.avis[1]} avis)">${p.avis[0]} % recommandé</span>`
      : badges({ tags: (p.tags || []).slice(0, 1) });
    return `<article class="plat" data-plat-ligne="${p.id}">
      <button class="coeur" type="button" data-favori="${p.id}" aria-pressed="${fav}" aria-label="${fav ? 'Retirer des favoris' : 'Ajouter aux favoris'} : ${echap(p.nom)}">${icone('coeur')}</button>
      <button class="plat-image" type="button" data-plat="${p.id}" tabindex="-1" aria-hidden="true">${detour(detourPlat(p), { alt: p.nom, tel: [165, 104], ordi: [215, 150] })}</button>
      <div class="plat-note">${note}</div>
      <h3>${echap(p.nom)}</h3>
      <p>${echap(p.desc || catParId[p.cat].accroche)}</p>
      <div class="plat-prix"><strong class="prix">${euros(prixDe(p))}</strong>${p.menu ? `<small class="prix">ou ${euros(prixDe(p, 'menu'))} en menu</small>` : ''}</div>
      <div class="plat-actions">
        <button class="btn-oeil" type="button" data-plat="${p.id}" aria-label="Voir le détail : ${echap(p.nom)}">${icone('oeil')}</button>
        <button class="btn-ajouter" type="button" ${ajoutDirect(p) ? `data-ajout-direct="${p.id}"` : `data-plat="${p.id}"`} aria-label="Ajouter au panier : ${echap(p.nom)}">${icone('sac')}Ajouter</button>
      </div>
    </article>`;
  }

  /* Texte où l'on cherche : nom, description, rayon et étiquettes (« végétarien »…) */
  const texteRecherche = p => norm([p.nom, p.desc, catParId[p.cat].nom, ...(p.tags || []).map(t => (BADGES[t] || [])[1] || '')].join(' '));
  function platsVisibles() {
    if (recherche) return T.produits.filter(p => { const t = texteRecherche(p); return recherche.split(' ').every(mot => t.includes(mot)); });
    if (filtre === 'favoris') return T.produits.filter(p => favoris.has(p.id));
    if (filtre === 'tout') return melange;
    return T.produits.filter(p => p.cat === filtre);
  }

  /* Sans recherche ni favoris : toute la carte, rayon par rayon, chaque rayon avec son titre */
  let rayonActif = T.categories[0].id;
  const enSections = () => filtre === 'tout' && !recherche;
  function rendreCarte() {
    const plus = $('[data-voir-plus]');
    if (enSections()) {
      $('[data-carte]').innerHTML = T.categories.map(c => {
        const plats = T.produits.filter(p => p.cat === c.id);
        return plats.length ? `<h3 class="rayon-titre" id="rayon-${c.id}" data-section="${c.id}">${echap(c.nom)}</h3>${c.accroche ? `<p class="rayon-accroche">${echap(c.accroche)}</p>` : ''}${plats.map(cartePlat).join('')}` : '';
      }).join('');
      $('[data-vide]').hidden = true;
      plus.hidden = true;
    } else {
      const liste = platsVisibles();
      $('[data-carte]').innerHTML = liste.slice(0, limite).map(cartePlat).join('');
      $('[data-vide]').hidden = liste.length > 0;
      plus.hidden = liste.length <= limite;
      plus.textContent = `Voir plus (${liste.length - Math.min(limite, liste.length)})`;
    }
    $('[data-resultat]').textContent = enSections() ? '' : `${platsVisibles().length} plat${platsVisibles().length > 1 ? 's' : ''}`;
    rendreFiltres();
    majRayonActif(true);
  }

  /* Le bouton du rayon qu'on est en train de regarder s'allume tout seul pendant qu'on fait défiler la carte */
  function majRayonActif(force) {
    if (enSections()) {
      const limiteHaut = ($('.filtres').getBoundingClientRect().bottom || 0) + 40;
      let actif = T.categories[0].id;
      $$('[data-section]').forEach(h => { if (h.getBoundingClientRect().top <= limiteHaut) actif = h.dataset.section; });
      if (actif === rayonActif && !force) return;
      rayonActif = actif;
    }
    const choisi = enSections() ? rayonActif : (recherche ? '' : filtre);
    $$('[data-filtre]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.filtre === choisi)));
    $$('[data-rayon]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.rayon === choisi)));
    const pilule = $(`[data-filtre="${choisi}"]`), rail = $('[data-filtres]');
    if (pilule && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: pilule.offsetLeft - rail.clientWidth / 2 + pilule.clientWidth / 2, behavior: mouvementReduit ? 'auto' : 'smooth' });
  }
  let rafRayon = 0;
  window.addEventListener('scroll', () => { if (!rafRayon) rafRayon = requestAnimationFrame(() => { rafRayon = 0; majRayonActif(); majNavBasse(); }); }, { passive: true });

  function choisirFiltre(id, defiler = true) {
    if (id !== 'favoris' && id !== 'tout' && !catParId[id]) return;
    const avant = enSections();
    recherche = ''; limite = PAR_PAGE;
    $('[data-recherche]').value = '';
    if (catParId[id]) {
      /* Un rayon : on descend jusqu'à son titre dans la carte */
      filtre = 'tout';
      if (!avant) rendreCarte();
      rayonActif = id;
      majRayonActif(true);
      const titre = document.getElementById('rayon-' + id);
      if (titre) titre.scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    filtre = id;
    rendreCarte();
    if (defiler) $('#carte').scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth', block: 'start' });
  }

  function brancherCarte() {
    const champ = $('[data-recherche]');
    let minuteur;
    champ.addEventListener('input', () => {
      clearTimeout(minuteur);
      minuteur = setTimeout(() => { recherche = norm(champ.value); limite = PAR_PAGE; rendreCarte(); }, 120);
    });
    $('[data-voir-plus]').addEventListener('click', () => { limite += PAR_PAGE; rendreCarte(); });
    $('[data-filtres]').addEventListener('click', e => { const f = e.target.closest('[data-filtre]'); if (f) choisirFiltre(f.dataset.filtre, false); });
    $('[data-carte]').addEventListener('click', e => {
      const c = e.target.closest('[data-favori]');
      if (c) {
        const id = c.dataset.favori;
        if (favoris.has(id)) favoris.delete(id); else favoris.add(id);
        ecrire('touareg.favoris.v1', [...favoris]);
        /* Dans « Mes favoris », le plat retiré disparaît de la liste ; ailleurs, seul son cœur change */
        if (filtre === 'favoris') { if (!favoris.size) filtre = 'tout'; rendreCarte(); }
        else {
          const oui = favoris.has(id);
          c.setAttribute('aria-pressed', String(oui));
          c.setAttribute('aria-label', `${oui ? 'Retirer des favoris' : 'Ajouter aux favoris'} : ${parId[id].nom}`);
          rendreFiltres();
        }
        return toast(favoris.has(id) ? `${parId[id].nom} ajouté aux favoris` : 'Retiré des favoris');
      }
      const d = e.target.closest('[data-ajout-direct]');
      if (d) {
        const p = parId[d.dataset.ajoutDirect];
        envoler($('.plat-image img', d.closest('.plat')));
        ajouterAuPanier(p.id, { formule: 'seul', boisson: '', base: '', viandes: '', note: '', qte: 1 });
        toast(`${p.nom} ajouté au panier`, { panier: true });
      }
    });
    $('[data-pied-carte]').innerHTML = T.categories.slice(0, 7).map(c => `<li><a href="#carte" data-aller-rayon="${c.id}">${c.nom}</a></li>`).join('');
  }

  /* ---------- Avis, horaires, prix affichés ---------- */
  /* Les plats les mieux notés (au moins 4 avis), 2 par rayon au maximum, hors boissons */
  function rendrePalmares() {
    const parRayon = {};
    const liste = T.produits.filter(p => p.avis && p.avis[1] >= 4 && p.cat !== 'boissons')
      .sort((a, b) => b.avis[0] - a.avis[0] || b.avis[1] - a.avis[1])
      .filter(p => (parRayon[p.cat] = (parRayon[p.cat] || 0) + 1) <= 2)
      .slice(0, 5);
    $('[data-palmares]').innerHTML = liste.map(p => `<li class="fav">
      <span class="fav-img">${detour(detourPlat(p), { alt: '', tel: [58, 50] })}</span>
      <span class="fav-texte">
        <b>${echap(p.nom)}</b>
        <span class="fav-note">${icone('etoile')}${p.avis[0]} % recommandé · ${p.avis[1]} avis</span>
        <span class="fav-prix prix">${euros(prixDe(p))}${p.menu ? ` · menu ${euros(prixDe(p, 'menu'))}` : ''}</span>
      </span>
      <button class="btn-ajouter" type="button" data-plat="${p.id}" aria-label="Ajouter au panier : ${echap(p.nom)}">${icone('plus')}<span>Ajouter</span></button>
    </li>`).join('');
  }

  function rendreHoraires() {
    const auj = maintenantParis().jour;
    $('[data-horaires] tbody').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(j => {
      const c = creneaux(j);
      const txt = c.length ? c.map(([a, b]) => `${enHeure(a)} – ${enHeure(b)}`).join(' · ') : 'Fermé';
      return `<tr class="${j === auj ? 'aujourdhui' : ''}"><td>${JOURS[j]}${j === auj ? ' (aujourd’hui)' : ''}</td><td>${txt}</td></tr>`;
    }).join('');
    $$('[data-titres]').forEach(el => { el.textContent = R.titresRestaurant.join(', '); });
  }

  function majPrixAffiches() {
    $$('[data-prix-de]').forEach(el => { const p = parId[el.dataset.prixDe]; if (p) el.textContent = euros(prixDe(p, el.dataset.formulePrix)); });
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
        ${detour(detourPlat(p), { alt: p.nom, lazy: false, tel: [310, 156], ordi: [390, 190], palier: 640 })}
        <button class="rond" type="button" data-fermer-fiche aria-label="Fermer">${icone('fermer')}</button>
      </div>
      <div class="fiche-corps">
        <div>
          <div class="plat-badges">${badges(p)}</div>
          <h2 id="fiche-titre">${echap(p.nom)}</h2>
          ${p.desc ? `<p class="desc">${echap(p.desc)}</p>` : ''}
        </div>
        ${p.menu ? `<fieldset class="champ">
          <legend>Seul ou en menu ?</legend>
          <div class="choix-formule">
            <label class="option"><input type="radio" name="formule" value="seul"${enMenu ? '' : ' checked'}><span><b>Seul</b><small>Juste le plat</small><span class="prix">${euros(prixDe(p))}</span></span></label>
            <label class="option"><input type="radio" name="formule" value="menu"${enMenu ? ' checked' : ''}><span><b>En menu</b><small>Avec frites et boisson</small><span class="prix">${euros(prixDe(p, 'menu'))}</span></span></label>
          </div>
        </fieldset>
        <fieldset class="champ" data-bloc-boisson hidden>
          <legend>Quelle boisson ?</legend>
          <div class="pastilles-choix">${T.boissonsMenu.map((b, i) => `<label class="option"><input type="radio" name="boisson" value="${echap(b)}"${i === 0 ? ' checked' : ''}><span>${echap(b)}</span></label>`).join('')}</div>
        </fieldset>` : ''}
        ${p.base ? `<fieldset class="champ" data-base>
          <legend>Choisissez la base</legend>
          <div class="pastilles-choix">${['Tomate', 'Crème fraîche'].map(b => `<label class="option"><input type="radio" name="base" value="${b}"><span>${b}</span></label>`).join('')}</div>
          <p class="erreur" id="err-base" hidden>Choisissez la base de votre pizza.</p>
        </fieldset>` : ''}
        ${p.choix && listeViandes(p).length ? `<fieldset class="champ" data-viandes data-nombre="${p.choix}">
          <legend>${p.choix > 1 ? `Choisissez ${p.choix} viandes <small data-compte-viandes aria-live="polite">(0 sur ${p.choix})</small>` : 'Choisissez votre viande'}</legend>
          <div class="pastilles-choix">${listeViandes(p).map(v => `<label class="option"><input type="${p.choix > 1 ? 'checkbox' : 'radio'}" name="viande" value="${echap(v)}"><span>${echap(v)}</span></label>`).join('')}</div>
          <p class="erreur" id="err-viandes" hidden>${p.choix > 1 ? `Choisissez ${p.choix} viandes.` : 'Choisissez votre viande.'}</p>
        </fieldset>` : p.choix ? `<div class="champ"><label for="f-viandes">${p.choix > 1 ? `Écrivez vos ${p.choix} viandes` : 'Écrivez votre viande'}</label><input class="saisie" id="f-viandes" name="viandes" placeholder="${EXEMPLES_VIANDES[Math.min(p.choix, 4) - 1]}" maxlength="90" required aria-describedby="err-viandes"><p class="erreur" id="err-viandes" hidden>${p.choix > 1 ? `Indiquez vos ${p.choix} viandes.` : 'Indiquez votre viande.'}</p></div>` : ''}
        ${p.gratine ? `<fieldset class="champ">
          <legend>Gratiné ? <small>(du fromage fondu dessus)</small></legend>
          <div class="pastilles-choix">
            <label class="option"><input type="radio" name="gratine" value="" checked><span>Non merci</span></label>
            <label class="option"><input type="radio" name="gratine" value="oui"><span>Gratiné <span class="prix prix-supp">+ ${euros(prixGratine(p))}</span></span></label>
          </div>
        </fieldset>` : ''}
        <div class="champ"><label for="f-note">Une demande ? <small>(facultatif)</small></label><textarea class="zone" id="f-note" name="note" maxlength="160" placeholder="Ex. sauce blanche, sans tomates"></textarea></div>
      </div>
      <div class="fiche-pied">
        <div class="quantite" role="group" aria-label="Quantité">
          <button type="button" data-qte="-1" aria-label="Retirer un">−</button>
          <output name="qte" aria-live="polite">1</output>
          <button type="button" data-qte="1" aria-label="Ajouter un">+</button>
        </div>
        <button class="btn" type="submit"><span>Ajouter<span class="mot-panier"> au panier</span></span><span class="prix" data-fiche-total></span></button>
      </div>`;
    majFiche();
    ouvrirDialog(fiche);
  }

  const listeViandes = p => ((T.listesViandes || {})[p.listeViandes] || []);
  /* Exemple qui a autant de viandes que le plat en demande */
  const EXEMPLES_VIANDES = ['Ex. kebab', 'Ex. kebab et poulet', 'Ex. kebab, poulet et merguez', 'Ex. kebab, poulet, merguez et steak haché'];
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
      const compte = $('[data-compte-viandes]', fsV);
      if (compte) compte.textContent = `(${n} sur ${voulu})`;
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
    if (fsV) {
      const n = $$('input:checked', fsV).length, voulu = Number(fsV.dataset.nombre), reste = voulu - n;
      if (reste > 0) $('#err-viandes').textContent = n === 0 ? (voulu > 1 ? `Choisissez ${voulu} viandes.` : 'Choisissez votre viande.') : `Encore ${reste} viande${reste > 1 ? 's' : ''} à choisir.`;
      if (!marquerViandes(reste === 0)) invalides.push($('input', fsV));
    }
    invalides.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    if (invalides.length) { invalides[0].focus(); return; }
    const o = lireFiche();
    const depart = $('.fiche-visuel img', ficheForm);
    envoler(depart);
    ajouterAuPanier(ficheProduit.id, o);
    fermerDialog(fiche);
    toast(`${o.qte > 1 ? o.qte + ' × ' : ''}${ficheProduit.nom}${o.formule === 'menu' ? ' en menu' : ''} ajouté`, { panier: true });
  });

  /* ---------- Le plat s'envole jusqu'au panier ---------- */
  function envoler(img) {
    const cible = $$('.nav-panier-rond, .rond-panier').find(el => el.offsetWidth);
    if (mouvementReduit || !img || !cible || !img.animate) return;
    const a = img.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!a.width) return;
    const x = document.createElement('div'), y = img.cloneNode();
    x.className = 'envol'; x.setAttribute('aria-hidden', 'true');
    y.removeAttribute('class'); y.alt = ''; y.loading = 'eager';
    x.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    x.append(y);
    document.body.append(x);
    if (x.showPopover) { x.popover = 'manual'; x.showPopover(); } // au-dessus de la fiche qui se ferme
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const reglage = { duration: 620, fill: 'forwards' };
    /* Horizontal régulier, vertical qui accélère : la trajectoire fait une courbe */
    x.animate([{ transform: 'none' }, { transform: `translateX(${dx}px)` }], { ...reglage, easing: 'cubic-bezier(.3,.1,.5,1)' });
    y.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translateY(${dy * .12 - 18}px) scale(.72)`, opacity: 1, offset: .35 },
      { transform: `translateY(${dy}px) scale(${Math.max(.08, 26 / a.width)})`, opacity: .5 },
    ], { ...reglage, easing: 'cubic-bezier(.5,0,.75,.6)' }).finished.then(() => {
      x.remove();
      cible.animate([{ transform: 'none' }, { transform: 'scale(1.14)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    }, () => x.remove());
  }

  /* ---------- Fenêtres ---------- */
  /* Téléphone : le bouton « retour » ferme la fiche ou le panier au lieu de quitter le site.
     Ouvrir une fenêtre ajoute une étape à l'historique ; la fermer autrement (croix, à côté…) retire cette étape. */
  let etape = false, recul = false, hauteur = 0, apresRecul = null;
  function poserEtape() {
    if (etape || recul) return;
    hauteur = window.scrollY;
    history.scrollRestoration = 'manual';
    history.pushState({ fenetre: true }, '');
    etape = true;
  }
  /* La page reste exactement où elle était derrière la fenêtre */
  function remettrePage() {
    if (Math.abs(window.scrollY - hauteur) > 1) window.scrollTo({ top: hauteur, behavior: 'instant' });
    requestAnimationFrame(() => { if (!etape) history.scrollRestoration = 'auto'; });
  }
  window.addEventListener('popstate', () => {
    if (recul) recul = false; // l'étape retirée par le site lui-même
    else if (etape) { etape = false; fermerDialog(fiche.open ? fiche : panierDlg); }
    else return;
    remettrePage();
    if (apresRecul) { requestAnimationFrame(apresRecul); apresRecul = null; }
    if (fiche.open || panierDlg.open) poserEtape();
  });

  let dernierFocus = null;
  function ouvrirDialog(d) {
    if (d.open) return;
    dernierFocus = document.activeElement;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    /* Le message de confirmation doit être dans la fenêtre ouverte, sinon il reste caché derrière */
    cacherToast();
    d.append($('[data-toast]'));
    document.body.classList.add('verrou');
    poserEtape();
  }
  function fermerDialog(d) {
    if (typeof d.close === 'function' && d.open) d.close(); else d.removeAttribute('open');
  }
  const panierDlg = $('#panier');
  [fiche, panierDlg].forEach(d => {
    d.addEventListener('close', () => {
      if (!fiche.open && !panierDlg.open) {
        document.body.classList.remove('verrou');
        document.body.append($('[data-toast]'));
        if (etape) { etape = false; recul = true; history.back(); }
      }
      if (dernierFocus && document.contains(dernierFocus)) dernierFocus.focus({ preventScroll: true });
    });
    /* On ferme en touchant à côté, pas quand on relâche la souris dehors après avoir sélectionné du texte */
    let appuiDehors = false;
    d.addEventListener('pointerdown', e => { appuiDehors = e.target === d; });
    d.addEventListener('click', e => { if (e.target === d && appuiDehors) fermerDialog(d); });
  });

  /* Téléphone : la fiche se ferme aussi en tirant sa photo vers le bas */
  (function glisserFiche() {
    let y0 = null, dy = 0, t0 = 0;
    const petit = window.matchMedia('(max-width: 639px)');
    ficheForm.addEventListener('pointerdown', e => {
      if (!petit.matches || e.pointerType === 'mouse' || !e.target.closest('.fiche-visuel') || e.target.closest('button')) return;
      y0 = e.clientY; dy = 0; t0 = e.timeStamp;
      ficheForm.setPointerCapture(e.pointerId);
    });
    ficheForm.addEventListener('pointermove', e => {
      if (y0 == null) return;
      dy = Math.max(0, e.clientY - y0);
      ficheForm.style.transition = 'none';
      ficheForm.style.transform = `translateY(${dy}px)`;
    });
    const fin = e => {
      if (y0 == null) return;
      const vite = dy / Math.max(1, e.timeStamp - t0) > .6;
      y0 = null;
      ficheForm.style.transition = '';
      if (e.type === 'pointerup' && (dy > 110 || (vite && dy > 30))) { void ficheForm.offsetHeight; fermerDialog(fiche); }
      ficheForm.style.transform = '';
    };
    ficheForm.addEventListener('pointerup', fin);
    ficheForm.addEventListener('pointercancel', fin);
  })();

  /* ---------- Panier ---------- */
  let panier = lire(CLE_PANIER, []).filter(l => parId[l.id]);
  let commandeEnvoyee = false;
  let lienCommande = ''; // la commande envoyée, pour rouvrir WhatsApp s'il ne s'est pas ouvert
  let panierOuvertA = Date.now();
  function ouvrirPanier() { panierOuvertA = Date.now(); rendrePanier(); ouvrirDialog(panierDlg); }

  const cleLigne = (id, o) => [id, o.formule, o.boisson, o.base, o.viandes, o.gratine ? 'g' : '', o.note].join('|');
  function ajouterAuPanier(id, o, place = panier.length) {
    const k = cleLigne(id, o);
    const existante = panier.find(l => l.k === k);
    if (existante) existante.qte = Math.min(20, existante.qte + o.qte);
    else panier.splice(place, 0, { k, id, formule: o.formule, boisson: o.boisson, base: o.base, viandes: o.viandes, gratine: !!o.gratine, note: o.note, qte: o.qte });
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
    $$('[data-total-nav]').forEach(el => { el.textContent = n > 0 ? euros(totalPanier()) : 'Panier'; });
    $$('.nav-panier').forEach(b => b.classList.toggle('plein', n > 0));
    /* Lecteurs d'écran : le bouton dit ce qu'il y a dans le panier */
    $$('.rond-panier').forEach(b => b.setAttribute('aria-label', n ? `Panier : ${n} article${n > 1 ? 's' : ''}, ${euros(totalPanier())}` : 'Panier vide'));
  }

  function detailLigne(l) {
    const d = [];
    if (l.formule === 'menu') d.push(`Menu${l.boisson ? ' · ' + l.boisson : ''}`);
    if (l.base) d.push('Base : ' + l.base);
    if (l.viandes) d.push((l.viandes.includes(',') || (parId[l.id].choix || 1) > 1 ? 'Viandes : ' : 'Viande : ') + l.viandes);
    if (l.gratine) d.push('Gratiné');
    if (l.note) d.push('« ' + l.note + ' »');
    return d;
  }

  const brouillon = Object.assign({ nom: '', retrait: '', remarque: '' }, lire('touareg.client.v1', {}));
  /* Le prénom est gardé d'une visite à l'autre. L'heure de retrait et le mot pour la cuisine ne valent que pour la commande du jour */
  const cleJour = () => maintenantParis().date.toDateString();
  if (brouillon.jour !== cleJour()) { brouillon.retrait = ''; brouillon.remarque = ''; }

  function rendrePanier() {
    const corps = $('[data-panier-corps]'), pied = $('[data-panier-pied]');
    if (commandeEnvoyee) {
      corps.innerHTML = `<div class="envoye">
        <div class="envoye-icone">${icone('whatsapp')}</div>
        <strong>Plus qu’une étape</strong>
        <p>Votre commande est déjà écrite dans WhatsApp. Appuyez sur <b>la flèche d’envoi</b> pour nous l’envoyer.</p>
        <p>WhatsApp ne s’est pas ouvert ? <a href="${echap(lienCommande)}" target="_blank" rel="noopener"><b>Ouvrir WhatsApp</b></a> ou appelez-nous au <a href="tel:${R.telephoneIntl}"><b>${R.telephone}</b></a>.</p>
      </div>`;
      pied.innerHTML = `<button class="btn btn-plein" type="button" data-vider>${icone('check')}J’ai envoyé ma commande</button>
        <button class="lien-discret" type="button" data-retour style="justify-self:center">Revenir à ma commande</button>`;
      return;
    }
    if (!panier.length) {
      corps.innerHTML = `${blocReprise('panier')}<div class="panier-vide">${detour('p:big-burger', { alt: '', tel: [170, 141] })}<strong>Votre panier est vide</strong><p>Ajoutez un plat depuis la carte pour commencer votre commande.</p><a class="btn" href="#carte" data-fermer-panier>Voir la carte</a></div>`;
      pied.innerHTML = `<p class="petit-texte">Envie d’être livré ? <a href="${R.uberEats}" target="_blank" rel="noopener">Commandez sur Uber Eats</a></p>`;
      return;
    }
    const s = statut();
    const options = creneauxRetrait();
    const retraitChoisi = brouillon.jour === cleJour() && options.includes(brouillon.retrait) ? brouillon.retrait : options[0];
    corps.innerHTML = `
      <h3 class="etape-panier"><span aria-hidden="true">1</span>Votre commande</h3>
      <ul class="lignes">${panier.map((l, i) => {
        const p = parId[l.id];
        return `<li class="ligne">
          <span class="ligne-img">${detour(detourPlat(p), { alt: '', tel: [54, 54] })}</span>
          <div><div class="ligne-nom">${echap(p.nom)}</div>${detailLigne(l).map(t => `<div class="ligne-detail">${echap(t)}</div>`).join('')}</div>
          <div class="ligne-prix prix">${euros(prixLigne(l))}</div>
          <div class="ligne-actions">
            <div class="quantite petite" role="group" aria-label="Quantité de ${echap(p.nom)}">
              <button type="button" data-ligne-qte="${i}" data-delta="-1" aria-label="Retirer un">−</button>
              <output>${l.qte}</output>
              <button type="button" data-ligne-qte="${i}" data-delta="1" aria-label="Ajouter un"${l.qte >= 20 ? ' disabled' : ''}>+</button>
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
        <div class="champ"><label for="c-retrait">Quand venez-vous la chercher ?</label>
          <select class="saisie" id="c-retrait" name="retrait">${options.map(o => `<option${o === retraitChoisi ? ' selected' : ''}>${echap(o)}</option>`).join('')}</select>
        </div>
        <div class="champ"><label for="c-remarque">Un mot pour la cuisine ? <small>(facultatif)</small></label><input class="saisie" id="c-remarque" name="remarque" maxlength="140" value="${echap(brouillon.remarque)}" placeholder="Ex. couverts, sauces à part"></div>
        <p class="erreur" id="err-envoi" role="alert" hidden></p>
      </form>`;
    pied.innerHTML = `
      <div class="total"><span>Total</span><strong class="prix">${euros(totalPanier())}</strong></div>
      ${economie() > 0 ? `<p class="economie">${icone('check')}Vous économisez <b>${euros(economie())}</b> par rapport à la livraison Uber Eats</p>` : ''}
      <button class="btn btn-whatsapp btn-plein" type="button" data-envoyer>${icone('whatsapp')}Envoyer ma commande</button>
      <p class="petit-texte">WhatsApp s’ouvre avec la commande déjà écrite : appuyez sur la flèche d’envoi. Vous payez au comptoir.</p>
      <p class="petit-texte">Vous n’avez pas WhatsApp ? Appelez le <a href="tel:${R.telephoneIntl}">${R.telephone}</a></p>`;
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
      <p><b>Envie d’un menu ?</b> Frites et boisson pour + ${euros(supplement)}${l.qte > 1 ? ' chacun' : ''}. Choisissez la boisson :</p>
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
    const titre = types.size === 1 && types.has('boisson') ? 'Une boisson avec ça ?' : types.size === 1 && types.has('dessert') ? 'Un petit dessert ?' : 'Un petit plus ?';
    return `<div class="suggestions"><h3>${titre}</h3><div class="suggestions-liste">${liste.slice(0, 3).map(id => {
      const p = parId[id];
      return `<button class="suggestion" type="button" data-suggestion="${id}" aria-label="Ajouter ${echap(p.nom)}, ${euros(prixDe(p))}">
        ${detour(detourPlat(p), { alt: '', tel: [64, 48] })}<span>${echap(p.nom)}</span><b class="prix">+ ${euros(prixDe(p))}</b></button>`;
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
      <span class="reprise-img">${detour(detourPlat(parId[d.lignes[0].id]), { alt: '', tel: [50, 50] })}</span>
      <div class="reprise-texte"><b>Comme la dernière fois ?</b><span>${echap(resume)} · <span class="prix">${euros(total)}</span></span></div>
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
    ouvrirPanier();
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

  /* Le bouton touché vient de disparaître : au clavier, on repart du haut du panier et non du début de la page */
  const focusPanier = () => $('[data-fermer-panier]', panierDlg).focus({ preventScroll: true });
  panierDlg.addEventListener('click', e => {
    const q = e.target.closest('[data-ligne-qte]');
    if (q) {
      const i = Number(q.dataset.ligneQte), l = panier[i];
      l.qte = Math.min(20, l.qte + Number(q.dataset.delta));
      if (l.qte <= 0) panier.splice(i, 1);
      sauver();
      /* Le panier vient d'être redessiné : au clavier, on reste sur le même bouton */
      const meme = $(`[data-ligne-qte="${i}"][data-delta="${q.dataset.delta}"]`, panierDlg) || $('[data-fermer-panier]', panierDlg);
      return meme.focus({ preventScroll: true });
    }
    const m = e.target.closest('[data-menu-ligne]');
    if (m) {
      const l = panier[Number(m.dataset.menuLigne)];
      if (!l) return;
      const place = panier.indexOf(l);
      panier.splice(place, 1);
      ajouterAuPanier(l.id, { formule: 'menu', boisson: m.dataset.boisson, base: l.base, viandes: l.viandes, gratine: l.gratine, note: l.note, qte: l.qte }, place);
      suivre('passage-menu');
      focusPanier();
      return toast(`${parId[l.id].nom} passé en menu`);
    }
    const sug = e.target.closest('[data-suggestion]');
    if (sug) { const p = parId[sug.dataset.suggestion]; ajouterAuPanier(p.id, { formule: 'seul', boisson: '', base: '', viandes: '', note: '', qte: 1 }); focusPanier(); return toast(`${p.nom} ajouté`); }
    const s = e.target.closest('[data-ligne-suppr]');
    if (s) { panier.splice(Number(s.dataset.ligneSuppr), 1); sauver(); return focusPanier(); }
    const fermer = e.target.closest('[data-fermer-panier]');
    if (fermer) {
      /* « Voir la carte » : on ferme d'abord, la page descend ensuite */
      if (fermer.matches('a')) { e.preventDefault(); apresRecul = () => $('#carte').scrollIntoView({ behavior: mouvementReduit ? 'auto' : 'smooth' }); }
      return fermerDialog(panierDlg);
    }
    if (e.target.closest('[data-vider]')) { panier = []; commandeEnvoyee = false; brouillon.retrait = ''; brouillon.remarque = ''; ecrire('touareg.client.v1', brouillon); sauver(); fermerDialog(panierDlg); return toast('Merci, à tout de suite !'); }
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
      /* L'iPhone écrit l'apostrophe « ’ » : N’Golo doit passer */
      const nom = form.nom.value.trim().replace(/\s+/g, ' ');
      if (!verifierChamp(form.nom, /^[\p{L}][\p{L}'’. -]{1,39}$/u.test(nom))) { form.nom.focus(); return; }
      // Une commande par minute au maximum
      const derniere = Number(lire('touareg.dernier-envoi.v1', 0));
      const attente = Math.ceil((60000 - (Date.now() - derniere)) / 1000);
      if (attente > 0) {
        errEnvoi.textContent = `Une commande vient d’être envoyée. Patientez ${attente} s avant d’en envoyer une autre, ou appelez-nous.`;
        errEnvoi.hidden = false;
        return;
      }
      /* Panier resté ouvert un moment : si l'heure choisie est passée, on propose la suivante et le client confirme */
      const possibles = creneauxRetrait();
      let retrait = form.retrait.value;
      if (!possibles.includes(retrait)) {
        if (/^Dès que possible/.test(retrait) && /^Dès que possible/.test(possibles[0] || '')) retrait = possibles[0];
        else {
          brouillon.retrait = '';
          rendrePanier();
          const err = $('#err-envoi', panierDlg);
          err.textContent = possibles.length ? `L’heure choisie n’est plus disponible. Nouvelle heure proposée : ${possibles[0]}. Vérifiez puis appuyez à nouveau sur « Envoyer ».` : 'Aucune heure de retrait disponible. Appelez-nous.';
          err.hidden = false;
          err.scrollIntoView({ block: 'center' });
          return;
        }
      }
      const f = { nom, retrait, remarque: form.remarque.value.trim() };
      ecrire('touareg.dernier-envoi.v1', Date.now());
      lienCommande = `https://wa.me/${R.whatsapp}?text=${encodeURIComponent(messageWhatsApp(f))}`;
      window.open(lienCommande, '_blank', 'noopener');
      suivre('commande-whatsapp');
      ecrire(CLE_DERNIERE, { date: Date.now(), lignes: panier.map(({ id, formule, boisson, base, viandes, gratine, note, qte }) => ({ id, formule, boisson, base, viandes, gratine, note, qte })) });
      commandeEnvoyee = true;
      rendrePanier();
    }
  });
  panierDlg.addEventListener('input', e => {
    const form = e.target.closest('[data-commande]'); if (!form) return;
    brouillon.nom = form.nom.value; brouillon.remarque = form.remarque.value;
    if (brouillon.jour !== cleJour()) { brouillon.retrait = ''; brouillon.jour = cleJour(); }
    if (e.target.name === 'nom' && e.target.value.trim().length >= 2) verifierChamp(e.target, true);
    ecrire('touareg.client.v1', brouillon);
  });
  panierDlg.addEventListener('change', e => { if (e.target.name === 'retrait') { brouillon.retrait = e.target.value; brouillon.jour = cleJour(); ecrire('touareg.client.v1', brouillon); } });

  /* ---------- Toast ---------- */
  let minuteurToast;
  function cacherToast() { clearTimeout(minuteurToast); $('[data-toast]').classList.remove('visible'); }
  function toast(txt, { panier = false } = {}) {
    const t = $('[data-toast]');
    t.innerHTML = `${icone('check')}<span>${echap(txt)}</span>${panier ? '<button class="toast-action" type="button" data-ouvrir-panier>Voir le panier</button>' : ''}`;
    t.classList.toggle('avec-action', panier);
    t.classList.add('visible');
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(() => t.classList.remove('visible'), panier ? 4500 : 2400);
  }

  /* ---------- Barre de navigation basse : rubrique active ---------- */
  function majNavBasse() {
    const milieu = window.innerHeight * .45;
    let actif = 'haut';
    /* Dans l'ordre de la page : la dernière rubrique dont le début est passé */
    for (const [cle, s] of [['carte', '#carte'], ['infos', '.duo']]) if ($(s).getBoundingClientRect().top <= milieu) actif = cle;
    $$('[data-nav-basse]').forEach(l => {
      const oui = l.dataset.navBasse === actif;
      l.classList.toggle('actif', oui);
      if (oui) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
  }

  /* ---------- Délégation globale ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-plat]');
    if (b) { e.preventDefault(); return ouvrirFiche(b.dataset.plat, b.dataset.formule); }
    const o = e.target.closest('[data-ouvrir-plat]');
    if (o) { e.preventDefault(); return ouvrirFiche(o.dataset.ouvrirPlat, o.dataset.formule); }
    const r = e.target.closest('[data-rayon], [data-aller-rayon]');
    if (r) { e.preventDefault(); return choisirFiltre(r.dataset.rayon || r.dataset.allerRayon); }
    if (e.target.closest('[data-ouvrir-panier]')) { suivre('ouverture-panier'); return ouvrirPanier(); }
  });

  /* En-tête : fond rouge plein dès qu'on quitte le haut de page */
  const entete = $('#entete');
  const surDefilement = () => entete.classList.toggle('plein', window.scrollY > 10);
  window.addEventListener('scroll', surDefilement, { passive: true });

  /* ---------- Démarrage ---------- */
  rendreDiapos();
  rendreRayons();
  rendreCarte();
  rendrePalmares();
  rendreHoraires();
  majPrixAffiches();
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
  majNavBasse();
  surDefilement();
  /* Chaque minute : ouvert ou fermé, et le jour en surbrillance si minuit est passé */
  setInterval(() => { majStatut(); rendreHoraires(); }, 60 * 1000);

  /* Pour les tests */
  window.__touareg = { statut, creneauxRetrait, messageWhatsApp, panier: () => panier };
})();
