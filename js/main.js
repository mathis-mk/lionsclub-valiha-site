/* Lions Club Antananarivo Valiha : menu, pied de page et contenus chargés depuis /data */
(function () {
  var PAGES = [
    { href: 'index.html', label: 'Accueil' },
    { href: 'qui-sommes-nous.html', label: 'Qui sommes-nous' },
    { href: 'oeuvres.html', label: 'Nos œuvres' },
    { href: 'actualites.html', label: 'Actualités' },
    { href: 'agenda.html', label: 'Agenda' },
    { href: 'membres.html', label: 'Membres' },
    { href: 'temoignages.html', label: 'Témoignages' },
    { href: 'contact-dons.html', label: 'Contact et dons' }
  ];

  function pageCourante() {
    var nom = window.location.pathname.split('/').pop();
    return nom === '' ? 'index.html' : nom;
  }

  function construireEntete() {
    var zone = document.getElementById('entete');
    if (!zone) return;
    var courante = pageCourante();
    var liens = PAGES.map(function (p) {
      var attr = p.href === courante ? ' aria-current="page"' : '';
      return '<li><a href="' + p.href + '"' + attr + '>' + p.label + '</a></li>';
    }).join('');
    zone.innerHTML =
      '<a class="skip-link" href="#contenu">Aller au contenu</a>' +
      '<header class="entete"><div class="conteneur">' +
      '<a class="marque" href="index.html">Lions Club <span>Antananarivo Valiha</span></a>' +
      '<button class="menu-bouton" type="button" aria-expanded="false" aria-controls="menu-principal">Menu</button>' +
      '<nav class="menu" id="menu-principal" aria-label="Navigation principale"><ul>' + liens + '</ul></nav>' +
      '</div></header>';
    var bouton = zone.querySelector('.menu-bouton');
    var menu = zone.querySelector('.menu');
    bouton.addEventListener('click', function () {
      var ouvert = menu.classList.toggle('ouvert');
      bouton.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    });
  }

  function construireModele() {
    var zone = document.getElementById('pied');
    if (!zone) return;
    zone.innerHTML =
      '<footer class="pied"><div class="conteneur colonnes">' +
      '<div><strong>Lions Club Antananarivo Valiha</strong><br>Club n° 180000 · District 417 · Région 3 · Zone 34 · Madagascar<br>' +
      'Devise Lions : We Serve</div>' +
      '<div><a href="contact-dons.html">Contact et dons</a><br><a href="mentions-legales.html">Mentions légales</a><br>' +
      '<a href="politique-confidentialite.html">Politique de confidentialité</a></div>' +
      '<div><a href="admin/">Espace membres (admin)</a></div>' +
      '</div></footer>';
  }

  function chargerJson(nom) {
    return fetch('data/' + nom + '.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('Chargement impossible : ' + nom);
      return r.json();
    });
  }

  function echapper(texte) {
    var div = document.createElement('div');
    div.textContent = texte == null ? '' : String(texte);
    return div.innerHTML;
  }

  function formaterDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return echapper(iso);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function rendreChiffres(club) {
    var zone = document.getElementById('chiffres');
    if (!zone || !club.chiffres) return;
    zone.innerHTML = club.chiffres.map(function (c) {
      return '<div class="carte chiffre"><strong>' + echapper(c.valeur) + '</strong>' + echapper(c.libelle) + '</div>';
    }).join('');
  }

  function rendreOeuvres(donnees, limite) {
    var zone = document.getElementById('oeuvres');
    if (!zone) return;
    var liste = (donnees.oeuvres || []).slice(0, limite || 999);
    zone.innerHTML = liste.map(function (o) {
      var image = o.photo ? '<img src="' + echapper(o.photo) + '" alt="' + echapper(o.alt || o.titre) + '" loading="lazy">' : '';
      return '<article class="carte">' + image +
        '<span class="etiquette">' + echapper(o.statut || 'Œuvre') + '</span>' +
        '<h3>' + echapper(o.titre) + '</h3>' +
        '<p class="meta">' + formaterDate(o.date) + ' · ' + echapper(o.lieu) + '</p>' +
        '<p>' + echapper(o.resume) + '</p>' +
        '</article>';
    }).join('');
  }

  function rendreArticles(donnees, limite) {
    var zone = document.getElementById('articles');
    if (!zone) return;
    var liste = (donnees.articles || []).slice().sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    }).slice(0, limite || 999);
    if (!liste.length) { zone.innerHTML = '<p>Aucun article pour le moment.</p>'; return; }
    zone.innerHTML = liste.map(function (a) {
      var image = a.image ? '<img src="' + echapper(a.image) + '" alt="' + echapper(a.alt || a.titre) + '" loading="lazy">' : '';
      var url = encodeURIComponent(window.location.origin + '/actualites.html');
      var texte = encodeURIComponent(a.titre);
      return '<article class="carte">' + image +
        '<p class="meta">' + formaterDate(a.date) + '</p>' +
        '<h3>' + echapper(a.titre) + '</h3>' +
        '<p>' + echapper(a.resume) + '</p>' +
        '<p><a href="https://www.facebook.com/sharer/sharer.php?u=' + url + '">Partager sur Facebook</a> · ' +
        '<a href="https://wa.me/?text=' + texte + '%20' + url + '">Partager sur WhatsApp</a></p>' +
        '</article>';
    }).join('');
  }

  function rendreMembres(donnees) {
    var zone = document.getElementById('membres');
    if (!zone) return;
    zone.innerHTML = (donnees.membres || []).map(function (m) {
      var image = m.photo ? '<img src="' + echapper(m.photo) + '" alt="Photo de ' + echapper(m.nom) + '" loading="lazy">' : '';
      return '<article class="carte">' + image +
        '<h3>' + echapper(m.nom) + '</h3>' +
        '<p class="meta">' + echapper(m.role) + '</p>' +
        '<p>' + echapper(m.phrase) + '</p></article>';
    }).join('');
  }

  function rendreTemoignages(donnees) {
    var zone = document.getElementById('temoignages');
    if (!zone) return;
    zone.innerHTML = (donnees.temoignages || []).map(function (t) {
      return '<figure class="carte"><blockquote><p>« ' + echapper(t.citation) + ' »</p>' +
        '<footer>' + echapper(t.nom) + ' · ' + echapper(t.qualite) + '</footer></blockquote></figure>';
    }).join('');
  }

  function rendreClub(club) {
    document.querySelectorAll('[data-club]').forEach(function (el) {
      var cle = el.getAttribute('data-club');
      if (club[cle] != null) el.textContent = club[cle];
    });
    var agenda = document.getElementById('agenda-google');
    // On n'affiche l'agenda et le formulaire qu'une fois leurs identifiants réels renseignés.
    if (agenda && club.agenda_url && club.agenda_url.indexOf('[') === -1) agenda.src = club.agenda_url;
    var formulaire = document.getElementById('formulaire-don');
    if (formulaire && club.tally_url && club.tally_url.indexOf('[') === -1) formulaire.src = club.tally_url;
  }

  // Effets légers : apparition au défilement et ligne de cordes animée sous le titre d'accueil.
  function activerEffets() {
    var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cibles = document.querySelectorAll('.carte, section h2, .chiffre');
    cibles.forEach(function (el) { el.classList.add('revele'); });
    if (reduit || !('IntersectionObserver' in window)) {
      cibles.forEach(function (el) { el.classList.add('visible'); });
    } else {
      var observateur = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('visible'); observateur.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
      cibles.forEach(function (el) { observateur.observe(el); });
    }
    var titre = document.querySelector('.bandeau h1');
    if (titre && !document.querySelector('.cordes')) {
      var cordes = document.createElement('div');
      cordes.className = 'cordes';
      cordes.setAttribute('aria-hidden', 'true');
      cordes.innerHTML = '<span></span><span></span><span></span><span></span><span></span>';
      titre.insertAdjacentElement('afterend', cordes);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    construireEntete();
    construireModele();

    var page = pageCourante();
    Promise.all([chargerJson('club'), chargerJson('oeuvres'), chargerJson('articles'),
      chargerJson('membres'), chargerJson('temoignages')]).then(function (r) {
      var club = r[0], oeuvres = r[1], articles = r[2], membres = r[3], temoignages = r[4];
      rendreClub(club);
      if (page === 'index.html' || page === '') {
        rendreChiffres(club);
        rendreOeuvres(oeuvres, 3);
        rendreArticles(articles, 3);
      }
      if (page === 'oeuvres.html') rendreOeuvres(oeuvres);
      if (page === 'actualites.html') rendreArticles(articles);
      if (page === 'membres.html') rendreMembres(membres);
      if (page === 'temoignages.html') rendreTemoignages(temoignages);
      activerEffets();
    }).catch(function () {
      var zone = document.getElementById('contenu');
      if (zone) zone.insertAdjacentHTML('afterbegin', '<p class="aide">Certains contenus n\'ont pas pu se charger. Rechargez la page.</p>');
    });
  });
})();
