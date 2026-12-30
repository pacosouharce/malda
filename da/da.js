// DA MALDA : couleurs, lettres étirées, animations
(function () {
  // Trois versions : rose, jaune, bleu. À chaque ouverture (ou rechargement) la suivante ; on garde la même d'une page à l'autre.
  var H = document.documentElement, SUITE = ["rose", "jaune", "bleu"], FOND = { rose: "#F55CA3", jaune: "#FFD600", bleu: "#2A3BE0" };
  function lire() { try { return SUITE.indexOf(localStorage.getItem("malda-couleur")); } catch (e) { return -1; } }
  var q = new URLSearchParams(location.search).get("da"), nav = (performance.getEntriesByType("navigation")[0] || {}).type, deja = lire();
  var reste = nav === "back_forward" || (nav !== "reload" && document.referrer.indexOf(location.origin + "/") === 0);
  var choix = SUITE.indexOf(q) > -1 ? q : reste && deja > -1 ? SUITE[deja] : SUITE[(deja + 1) % 3];
  try { localStorage.setItem("malda-couleur", choix); } catch (e) {}
  H.setAttribute("data-da", choix);
  var barre = document.querySelector('meta[name="theme-color"]'); if (barre) barre.content = FOND[choix];
  // Le cadre derrière une photo ne prend jamais la couleur du fond, sinon il disparaît
  var FAMILLE = { "#FFD600": "jaune", "#FFF07A": "jaune", "#2036FF": "bleu", "#8CC4FF": "", "#1B2490": "bleu", "#FF2E93": "rose", "#FFA6D3": "rose", "#C2126F": "" };
  function cadre(im) { var c = (window.CONTOURS || {})[im.src.split("/").pop().split("?")[0].replace(/\.\w+$/, "")]; if (c && FAMILLE[c] !== choix) im.style.setProperty("--c", c); }

  // Grain et petits éclats d'encre
  function toile(n) { var c = document.createElement("canvas"); c.width = c.height = n; return c; }
  var g = toile(220), x = g.getContext("2d"), im = x.createImageData(220, 220);
  for (var i = 0; i < im.data.length; i += 4) { var v = Math.random() - .5; im.data[i] = im.data[i + 1] = im.data[i + 2] = v > 0 ? 255 : 0; im.data[i + 3] = Math.abs(v) * 30; }
  x.putImageData(im, 0, 0); H.style.setProperty("--grain", "url(" + g.toDataURL() + ") 0 0 / 220px");
  var u = toile(640), y = u.getContext("2d"), al = 7; y.fillRect(0, 0, 640, 640);
  function r() { al = (al * 9301 + 49297) % 233280; return al / 233280; }
  for (var k = 0; k < 46; k++) { var px = r() * 640, py = r() * 640; for (var j = 0; j < 1 + r() * 5; j++) y.clearRect(px + (r() - .5) * 7 | 0, py + (r() - .5) * 6 | 0, 2 + r() * 3, 2 + r() * 2); }
  H.style.setProperty("--usure", "url(" + u.toDataURL() + ") 0 0 / 640px");

  // Un titre devient des lignes empilées qui remplissent la largeur
  var m = toile(1).getContext("2d");
  function couper(mots, n) {
    var best = null;
    (function essai(i, reste, lignes) {
      if (reste === 1) { var l = lignes.concat([mots.slice(i).join(" ")]), pire = Math.max.apply(0, l.map(function (t) { return m.measureText(t).width; })); if (!best || pire < best.p) best = { p: pire, l: l }; return; }
      for (var j = i + 1; j <= mots.length - reste + 1; j++) essai(j, reste - 1, lignes.concat([mots.slice(i, j).join(" ")]));
    })(0, n, []);
    return best.l;
  }
  function affiche(el, o) {
    var W = el.clientWidth; if (!W) return;
    var t = el.getAttribute("data-t"); if (!t) { t = el.textContent.trim().replace(/\s+([?!:;»])/g, "\u00a0$1").replace(/«\s+/g, "«\u00a0"); el.setAttribute("data-t", t); }
    m.font = "100px Boldonse"; var cap = m.measureText("H").actualBoundingBoxAscent, T = t.toUpperCase(), mots = T.split(" ");
    var vise = W / o.min * cap * o.haut, n = Math.max(1, Math.min(mots.length, o.lignes, Math.ceil(m.measureText(T).width / vise)));
    var tailles = [], h = '<span class="visuellement-cache"></span>';
    couper(mots, n).forEach(function (l) {
      var b = m.measureText(l), g = b.actualBoundingBoxLeft + 2, w = g + b.actualBoundingBoxRight + 2, H1 = Math.max(o.min * .8, Math.min(o.max, W / w * cap * o.haut)), L = Math.min(W, w * H1 / cap * (o.large || 1.15));
      var acc = Math.max(0, b.actualBoundingBoxAscent - cap) / cap * H1;
      tailles.push([L, H1 * (b.actualBoundingBoxAscent + Math.max(0, b.actualBoundingBoxDescent)) / cap]);
      h += '<svg class="mot" aria-hidden="true" viewBox="' + [-g, -b.actualBoundingBoxAscent, w, b.actualBoundingBoxAscent + Math.max(0, b.actualBoundingBoxDescent)].join(" ") + '" preserveAspectRatio="none"><text></text></svg>';
    });
    el.innerHTML = h; el.firstChild.textContent = t;
    var ll = couper(mots, n); [].forEach.call(el.querySelectorAll("text"), function (x, i) { x.textContent = ll[i]; x.parentNode.style.setProperty("--ligne", i * 80 + "ms"); x.parentNode.style.width = tailles[i][0] + "px"; x.parentNode.style.height = tailles[i][1] + "px"; });
  }
  function tout() {
    var tel = innerWidth < 641;
    [[".intro:has(+ .catalogue) h1", { min: tel ? 38 : 74, max: tel ? 58 : 104, haut: 2.1, lignes: tel ? 3 : 2 }],
     [".page .intro h1, .perso .intro h1", { min: tel ? 50 : 100, max: tel ? 110 : 210, haut: 2.2, lignes: 3, large: 2.4 }],
     [".article h1, .produit-texte h1", { min: tel ? 44 : 62, max: tel ? 90 : 130, haut: 2.1, lignes: 6 }],
     [".partis h2", { min: tel ? 50 : 100, max: tel ? 80 : 170, haut: 2, lignes: 2, large: 2.4 }],
     [".carte-article h2", { min: tel ? 32 : 40, max: 96, haut: 1.9, lignes: 6 }],
     [".bloc h2", { min: 34, max: 62, haut: 1.8, lignes: 3 }],
     [".prose h2, .suite h2", { min: 24, max: 30, haut: 1.5, lignes: 3 }]
    ].forEach(function (p) { document.querySelectorAll(p[0]).forEach(function (el) { affiche(el, p[1]); }); });
  }
  addEventListener("DOMContentLoaded", function () {
    document.fonts.load("100px Boldonse", "Aé").then(function () { tout(); dispatchEvent(new Event("resize")); animer(); });
    var l = innerWidth; addEventListener("resize", function () { if (innerWidth !== l) { l = innerWidth; tout(); } });
    new MutationObserver(function () { document.querySelectorAll(".partis h2:not([data-t])").forEach(function () { tout(); }); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  });

  // ---------------------------------------------------------------- Animations
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);
  if (!calme) H.classList.add("anime");
  // Le questionnaire d'arrivée (sondage.js) attend la fin de l'explosion pour s'ouvrir
  var finie; window.MALDA_OUVERTURE = new Promise(function (ok) { finie = ok; if (calme) ok(); setTimeout(ok, 6500); });
  function animer() {
    if (calme) { document.querySelectorAll(".produit-photo img, img.portee").forEach(cadre); return; }
    var SORTIE = "cubic-bezier(0.23, 1, 0.32, 1)", TRAVERSE = "cubic-bezier(0.77, 0, 0.175, 1)";

    // Titres : imprimés quand ils entrent à l'écran
    var ot = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vu"); ot.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    function titres() { document.querySelectorAll("[data-t]:not(.vu)").forEach(function (t) { ot.observe(t); }); }
    titres();

    // Grands titres : ils s'étirent avec la vitesse du défilement, puis reviennent (ressort)
    var grands = [].slice.call(document.querySelectorAll(".intro h1, .partis h2, .article h1, .produit-texte h1")), mont = document.querySelector(".catalogue");
    var avant = scrollY, e = 0, v = 0, cible = 0, marche = false, der = 0, sx = 0, mx = 0;
    function pas(t) {
      var dt = Math.min(.032, (t - der) / 1000); der = t;
      v += ((cible - e) * 170 - v * 15) * dt; e += v * dt; cible *= Math.pow(.002, dt);
      mx += (sx - mx) * Math.min(1, dt * 6);
      grands.forEach(function (g) { g.style.transform = Math.abs(e) < .002 ? "" : "scaleY(" + (1 + e).toFixed(3) + ")"; });
      glisser();
      if (Math.abs(e) + Math.abs(v) + cible > .004 || Math.abs(sx - mx) > .2) requestAnimationFrame(pas); else marche = false;
    }
    function lancer() { if (!marche) { marche = true; der = performance.now(); requestAnimationFrame(pas); } }
    addEventListener("scroll", function () { cible = Math.min(.34, Math.abs(scrollY - avant) / 210); avant = scrollY; lancer(); }, { passive: true });

    // Montagnes : elles montent un peu moins vite que la page et suivent la souris
    var regle = null;
    if (mont) for (var i = 0; i < document.styleSheets.length; i++) { var f = document.styleSheets[i]; if (/da\.css/.test(f.href || "")) { regle = f.cssRules[f.insertRule("html[data-da] .catalogue::before { transform: none; }", f.cssRules.length)]; } }
    function glisser() {
      if (!regle) return;
      var r = mont.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight - r.bottom + 700) / 900));
      regle.style.transform = "translate3d(" + mx.toFixed(1) + "px," + ((1 - p) * 68).toFixed(1) + "px,0)";
    }
    glisser();
    if (matchMedia("(hover: hover) and (pointer: fine)").matches && mont) addEventListener("pointermove", function (ev) { sx = (.5 - ev.clientX / innerWidth) * 60; lancer(); }, { passive: true });

    var RAC = H.getAttribute("data-racine") || "";
    // Éclaboussure d'encre
    function eclabousser(sc, x, y, rayon, n, attente) {
      for (var i = 0; i < n; i++) { var g = document.createElement("span"), t = 8 + (i * 7 % 5) * 5, a = i / n * Math.PI * 2, d = rayon * (.75 + (i % 3) * .28); g.className = "goutte";
        g.style.cssText = "width:" + t + "px;height:" + t + "px;left:" + (x - t / 2) + "px;top:" + (y - t / 2) + "px;background:" + (i % 3 ? "var(--g1)" : "var(--g2)"); sc.appendChild(g);
        g.animate([{ transform: "scale(.6)", opacity: 0 }, { opacity: 1, offset: .02 }, { transform: "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d * .8 + "px) scale(1)", opacity: 1, offset: .7 }, { transform: "translate(" + Math.cos(a) * d * 1.1 + "px," + Math.sin(a) * d * .88 + "px) scale(.5)", opacity: 0 }], { duration: 760, delay: attente, easing: SORTIE, fill: "both" }).onfinish = (function (g) { return function () { g.remove(); }; })(g); }
    }

    // Ouverture : la fleur surgit, se tasse, et tous les bonnets en jaillissent d'un coup
    function ouverture() {
      var sc = document.querySelector(".scene"), fl = sc && sc.querySelector(".fleur"), bs = sc ? [].slice.call(sc.querySelectorAll(".s-bonnet")) : [];
      if (!fl) { H.classList.add("eclos"); return finie(); }
      new MutationObserver(function () { if (!fl.classList.contains("porte") || fl.dataset.fete) return; fl.dataset.fete = 1; eclabousser(sc, fl.offsetLeft + fl.offsetWidth * .55, fl.offsetTop + fl.offsetHeight * .3, fl.offsetWidth, 26, 170); }).observe(fl, { attributes: true, attributeFilter: ["class"] });
      // Au retour d'une page du site, les bonnets sont déjà en place : on ne refait pas attendre
      var nav = performance.getEntriesByType("navigation")[0], interne = document.referrer.indexOf(location.origin + "/") === 0 && (!nav || nav.type === "navigate" || nav.type === "back_forward");
      if (interne || scrollY > 80 || document.hidden) { H.classList.add("eclos"); return finie(); }

      var w = fl.offsetWidth, h = fl.offsetHeight, fx = fl.offsetLeft, fy = fl.offsetTop, haut = sc.getBoundingClientRect().top;
      var G = innerWidth < 641 ? 1.45 : 1.75, d = Math.min(0, innerHeight - 34 - (haut + fy + h)), BOUM = 640;
      var cx = fx + w * .5, cy = fy + h + d - h * .56 * G;
      fl.style.zIndex = 5; fl.classList.add("surgit");
      var T = 1750;
      fl.animate([
        { translate: "0 " + (d + h * G + 60) + "px", scale: G + " " + G, offset: 0, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
        { translate: "0 " + d + "px", scale: G + " " + G, offset: 330 / T, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
        { translate: "0 " + d + "px", scale: G * 1.2 + " " + G * .62, offset: 610 / T, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
        { translate: "0 " + d + "px", scale: G * .84 + " " + G * 1.28, offset: 730 / T, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
        { translate: "0 " + d + "px", scale: G * 1.05 + " " + G * .94, offset: 960 / T, easing: "ease-in-out" },
        { translate: "0 " + d + "px", scale: G + " " + G, offset: 1130 / T, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
        { translate: "0 0", scale: "1 1", offset: 1 }
      ], { duration: T, fill: "backwards" }).onfinish = function () { fl.style.zIndex = ""; fl.classList.remove("surgit"); };
      setTimeout(function () { fl.style.zIndex = ""; }, 1000);
      eclabousser(sc, cx, cy, Math.min(innerWidth * .42, 520), 34, BOUM);

      bs.forEach(function (b, i) {
        var M = new DOMMatrix(getComputedStyle(b).transform), bx = M.e + b.offsetWidth / 2, by = M.f + b.offsetHeight / 2, dx = cx - bx, dy = cy - by, im = b.children;
        // ceux qui vont loin partent avec un peu plus de force ; tous quittent la fleur en même temps
        var op = { duration: 820 + Math.min(260, Math.hypot(dx, dy) * .3), delay: BOUM + i % 5 * 14, fill: "backwards" };
        var vol = [b.animate([{ translate: dx + "px " + dy + "px", easing: "cubic-bezier(0.23, 1, 0.32, 1)" }, { translate: -dx * .07 + "px " + (-dy * .07 - 16) + "px", offset: .62, easing: "cubic-bezier(0.77, 0, 0.175, 1)" }, { translate: "0 0" }], op)];
        [].forEach.call(im, function (e) { vol.push(e.animate([{ opacity: 0, scale: ".3", rotate: (dx > 0 ? 1 : -1) * (150 + i % 4 * 50) + "deg", easing: "cubic-bezier(0.23, 1, 0.32, 1)" }, { opacity: 1, offset: .04 }, { opacity: 1, scale: "1.12", rotate: (dx > 0 ? -7 : 7) + "deg", offset: .62, easing: "cubic-bezier(0.77, 0, 0.175, 1)" }, { opacity: 1, scale: "1", rotate: "0deg" }], op)); });
        b.addEventListener("pointerdown", function () { vol.forEach(function (v) { v.finish(); }); }, { once: true, capture: true });
      });
      H.classList.add("eclos"); setTimeout(finie, 2600);
    }
    // On attend que la fleur et les bonnets soient chargés (2,5 s au plus), pour ne jamais lancer des cadres vides
    var parti = false;
    function partir() { if (parti) return; parti = true; requestAnimationFrame(function () { requestAnimationFrame(ouverture); }); }
    (window.MALDA_PRET || Promise.resolve()).then(function () { return new Promise(function (r) { requestAnimationFrame(r); }); }).then(function () {
      var fond = new Image(); fond.src = RAC + "da/mont-" + choix + ".png"; var encre = new Image(); encre.src = RAC + "da/fleur-glace.svg";
      return Promise.all([fond, encre].concat([].slice.call(document.querySelectorAll(".s-bonnet img"))).map(function (im) { return im.decode().catch(function () {}); }));
    }).then(partir);
    setTimeout(partir, 2500);

    // Photos : d'abord naturelles, puis une raclette passe et imprime la DA
    var oi = new IntersectionObserver(function (l) { l.forEach(function (en) {
      var im = en.target; if (!en.isIntersecting || !im.complete || !im.naturalWidth) return; oi.unobserve(im); imprimer(im); }); }, { threshold: .35 });
    function imprimer(im) {
      var o = new Image(), nom = im.src.split("/").pop().split("?")[0], pa = im.parentNode, L = im.offsetWidth;
      if (!L) return;
      o.className = "avant"; o.alt = ""; o.src = RAC + "da/originaux/" + nom;
      o.decode().then(function () {
        [["left", im.offsetLeft], ["top", im.offsetTop], ["width", L], ["height", im.offsetHeight]].forEach(function (p) { o.style[p[0]] = p[1] + "px"; });
        var r = document.createElement("span"); r.className = "raclette"; r.style.background = im.style.getPropertyValue("--c") || "var(--decal)"; r.style.left = im.offsetLeft - 6 + "px"; r.style.top = im.offsetTop + "px"; r.style.height = im.offsetHeight + "px";
        pa.appendChild(o); pa.appendChild(r);
        var rang = Math.round(im.getBoundingClientRect().left / Math.max(1, L)) % 5, op = { duration: 900, delay: 260 + rang * 90, easing: TRAVERSE, fill: "both" };
        o.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: "inset(0 0 0 100%)" }], op).onfinish = function () { o.remove(); };
        r.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + L + "px)" }], op).onfinish = function () { r.remove(); };
      }, function () {});
    }
    function photos() { document.querySelectorAll(".bonnet-photo img.portee:not([data-p]), .produit-photo img:not([data-p]):not(.avant)").forEach(function (im) { im.dataset.p = 1; cadre(im); if (im.complete) oi.observe(im); else im.addEventListener("load", function () { oi.observe(im); }); }); }
    photos();
    new MutationObserver(function () { titres(); photos(); }).observe(document.body, { childList: true, subtree: true });
  }
})();
