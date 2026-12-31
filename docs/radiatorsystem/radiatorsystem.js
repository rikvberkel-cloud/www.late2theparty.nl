/* Verborgen pagina REL Radiatorsystem: thermostaat, aftellen en Subsidieloket.
   Alles blijft in de browser, er wordt niets bewaard of verstuurd. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;

  /* ---------- Thermostaat ---------- */
  var standen = [
    [35, 'Vloerverwarming. Niks aan de hand.'],
    [50, 'Op temperatuur. De eerste jassen gaan uit.'],
    [65, 'Zo stookten we in de jaren negentig.'],
    [75, 'De buren hebben een warmtescan aangevraagd.'],
    [85, 'Overdruk. Isoleren was goedkoper geweest.']
  ];
  function stook() {
    var g = Number($('graden').value), i = 0;
    standen.forEach(function (s, n) { if (g >= s[0]) { i = n; } });
    root.dataset.stand = i;
    $('aflezing').textContent = g + '\u00b0';
    $('stand').textContent = standen[i][1];
    $('graden').setAttribute('aria-valuetext', g + ' graden');
  }
  $('thermostaat').hidden = false;
  $('thermostaat').addEventListener('submit', function (e) { e.preventDefault(); });
  $('graden').addEventListener('input', stook);
  stook();

  /* ---------- Aftellen en nu bezig ----------
     Eerste blok begint om 20:00, elk blok duurt een uur. */
  var UUR = 3600000;
  var start = Date.parse('2027-01-08T20:00:00+01:00');
  var stages = [].map.call(document.querySelectorAll('.stage ol'), function (ol) { return ol.children; });
  function stuks(n, een, meer) { return n + ' ' + (n === 1 ? een : meer); }
  function klok() {
    var ver = Date.now() - start, nu = Math.floor(ver / UUR), tekst;
    stages.forEach(function (blokken) {
      [].forEach.call(blokken, function (b, i) {
        b.classList.toggle('is-nu', i === nu);
        if (i === nu) { b.setAttribute('aria-current', 'time'); } else { b.removeAttribute('aria-current'); }
      });
    });
    if (ver < 0) {
      var m = Math.ceil(-ver / 60000), dagen = Math.floor(m / 1440), uren = Math.floor(m % 1440 / 60);
      tekst = 'Nog ' + (dagen ? stuks(dagen, 'dag', 'dagen') + ' en ' + uren + ' uur'
        : uren ? uren + ' uur en ' + stuks(m % 60, 'minuut', 'minuten') : stuks(m, 'minuut', 'minuten')) + ' voorverwarmen';
    } else if (nu < stages[0].length) {
      tekst = 'Nu bezig: ' + stages.map(function (b) { return b[nu].querySelector('.naam').textContent; }).join(' \u00b7 ');
    } else {
      tekst = 'De ketel is uit. Het net kan weer ademen.';
    }
    if ($('aftel').textContent !== tekst) { $('aftel').textContent = tekst; }
  }
  $('aftel').hidden = false;
  klok();
  setInterval(klok, 10000);

  /* ---------- Subsidieloket ---------- */
  var besluiten = [
    ['Afgewezen', 'Je aanvraag kwam binnen voor de openstelling. Trance 1 gaat pas om 02:00 uur open.'],
    ['Aangehouden', 'Er ontbreekt een bijlage: een foto van jou op de dansvloer, met leesbaar typeplaatje.'],
    ['Toegekend', 'Je krijgt 1 high five, uit te betalen na oplevering. Bewaar de factuur vijf jaar.'],
    ['Afgewezen', 'Het plafond is bereikt. Er komt alleen nog condens vanaf.'],
    ['Toegekend', 'SPUK LAAT is verleend, mits je na middernacht nog staat. Verantwoorden doe je maandag.'],
    ['Aangehouden', 'We hebben je aanvraag doorgestuurd naar het juiste loket. Dat is dit loket.']
  ];
  var beurt = 0;
  function el(tag, tekst, klasse) {
    var e = document.createElement(tag);
    e.textContent = tekst;
    if (klasse) { e.className = klasse; }
    return e;
  }
  $('aanvraag').hidden = false;
  $('aanvraag').addEventListener('submit', function (e) {
    e.preventDefault();
    var naam = $('naam').value.trim(), doel = $('doel').value, som = 0;
    if (!naam) { $('naam').focus(); return; }
    (naam + doel).split('').forEach(function (c) { som = (som * 31 + c.charCodeAt(0)) % 9973; });
    var b = besluiten[(som + beurt) % besluiten.length];
    beurt += 1;
    var kenmerk = 'Kenmerk ISDJ-2027-' + String(som).padStart(4, '0');
    var bezwaar = 'Niet eens met dit besluit? Bezwaar maken kan op de KAMPING.';
    var kop = el('p', b[0], 'stempel');
    var knop = el('button', 'Kopieer om door te sturen');
    knop.type = 'button';
    knop.addEventListener('click', function () {
      var tekst = ['Subsidieloket REL Radiatorsystem', kenmerk, 'Beste ' + naam + ',', doel + ': ' + b[0].toLowerCase() + '.', b[1], bezwaar].join('\n');
      var klaar = function () { knop.textContent = 'Gekopieerd'; };
      var mis = function () { knop.textContent = 'Kopi\u00ebren lukt niet, maak een screenshot'; };
      try { navigator.clipboard.writeText(tekst).then(klaar, mis); } catch (err) { mis(); }
    });
    $('brief').replaceChildren(kop, el('p', kenmerk, 'kenmerk'), el('p', 'Beste ' + naam + ','),
      el('p', 'Je vroeg subsidie aan voor: ' + doel.charAt(0).toLowerCase() + doel.slice(1) + '.'), el('p', b[1], 'besluit'), el('p', bezwaar), knop);
    $('brief').classList.add('is-open');
  });
})();
