// Page Bandeau IA (_layouts/programme.html, _includes/programme-bandeau-ia.html) : cinq vues sur les mêmes
// données, la carte, le tableau des heures, les compétences attendues, les micro-compétences et la
// fiche RNCP. Les données viennent de _data/bandeau_ia.yml, _data/ue3.yml et _data/rncp.yml, préparées
// par _plugins/programme.rb.
//
// Données (D) : ans années, themes fils rouges, code leurs codes, ce compétences attendues, rn blocs RNCP,
// uen noms des modules de l'UE3, mods modules : c code, s année, t fil rouge, n nom, sn nom court,
// h heures [min, max], hl heures affichées, g objectif, a prérequis, ue modules de l'UE3,
// mc micro-compétences : c code, t texte, k critère, s socle (1) ou excellence (0), e compétence
// attendue, r rattachements RNCP (le premier est le principal), o code d'origine dans l'UE3.
//
// Adresses : #parcours, #tableau, #competences, #micro, #rncp, et un code de module (#b308), de
// compétence attendue (#tc3-n2) ou de la fiche RNCP (#bc01-c1).
{
  const $ = (s) => document.querySelector(s);
  const D = JSON.parse($("#programme-donnees").textContent);
  const by = Object.fromEntries(D.mods.map((m) => [m.c, m])),
    U = $("#programme"),
    map = $("#prog-carte"),
    P = $("#prog-fiche"),
    Q = $("#prog-q");
  const LV = { N1: "N1, guidé", N2: "N2, autonome sur un système", N3: "N3, en situation opérationnelle" },
    N = D.mods.length;
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const som = (l, f) => l.reduce((a, m) => a + f(m), 0),
    NB = som(D.mods, (m) => m.mc.length),
    pl = (n, a) => `${n} ${a}${n > 1 ? "s" : ""}`;
  const hs = (l) => {
    const a = som(l, (m) => m.h[0]),
      b = som(l, (m) => m.h[1]);
    return a == b ? `${a}\u00a0h` : `${a} à ${b}\u00a0h`;
  };
  let cur = "",
    filt = "",
    crit = false,
    q = "",
    vue = "carte";
  // carte
  const ST = [
    ["#a1a1aa", 34],
    ["#71717a", 34],
    ["#3f3f46", 54],
    ["#27272a", 74],
    ["#18181b", 74],
  ];
  let h = "";
  D.ans.forEach(
    (s, i) =>
      (h += `<div class="prog-sem" style="grid-area:1/${i + 2};order:${i * 10}">${s.s}<span style="--m:${i ? ST[i][0] : "#71717a"};--h:${ST[i][1]}px">${s.n}</span></div><div class="prog-but" style="grid-area:2/${i + 2}">${s.t}</div>`),
  );
  D.themes.forEach((t, i) => {
    const k = i + 1,
      ys = D.ans.map((s, j) => (D.mods.some((m) => m.t == k && m.s == s.s) ? j : -1)).filter((j) => j >= 0),
      a = ys[0],
      b = ys[ys.length - 1];
    h += `<div class="prog-nom t${k}" style="grid-area:${i + 3}/1">${t}</div>`;
    if (b > a) h += `<div class="prog-fil t${k}" style="grid-area:${i + 3}/${a + 2}/auto/${b + 3}"></div>`;
    D.ans.forEach((s, j) => {
      const l = D.mods.filter((m) => m.t == k && m.s == s.s);
      if (l.length)
        h += `<div class="prog-pile" style="grid-area:${i + 3}/${j + 2};order:${j * 10 + 1}">${l.map((m) => `<button class="prog-tuile t${k}" data-m="${m.c}"><b>${m.sn}</b><i><span>${t}, </span>${m.h[1] ? hs([m]) : "heures partagées"}</i></button>`).join("")}</div>`;
    });
  });
  h += `<div class="prog-proj k" style="grid-area:8/1">Projet de l’année</div>`;
  D.ans.forEach((s, i) => (h += `<div class="prog-proj" style="grid-area:8/${i + 2}">${s.p}</div>`));
  map.innerHTML = h;
  // tableau
  const par = (f) =>
      D.ans.map((s) =>
        f(
          D.mods.filter((m) => m.s == s.s),
          s,
        ),
      ),
    lig = (t, f, tot) =>
      `<tr><th scope="row">${t}</th>${par(f)
        .map((x) => `<td>${x}</td>`)
        .join("")}<td class="n">${tot}</td></tr>`;
  $("#prog-table").innerHTML =
    `<table><thead><tr><th scope="col">Fil rouge</th>${D.ans.map((s) => `<th scope="col"><b>${s.s}</b>${s.t}</th>`).join("")}<th scope="col" class="n">Total</th></tr></thead><tbody>${D.themes
      .map((t, i) => {
        const ms = D.mods.filter((m) => m.t == i + 1);
        return `<tr class="t${i + 1}"><th scope="row">${t}</th>${D.ans
          .map((s) => {
            const l = ms.filter((m) => m.s == s.s);
            return l.length
              ? `<td>${l.map((m) => `<button class="prog-mod" data-m="${m.c}"><small>${m.c}</small><i>${m.h[1] ? hs([m]) : "partagées"}</i><span>${m.n}</span></button>`).join("")}</td>`
              : '<td class="v">—</td>';
          })
          .join("")}<td class="n">${hs(ms).replace(" à ", "<br>à ")}</td></tr>`;
      })
      .join(
        "",
      )}</tbody><tfoot>${lig("Heures", hs, hs(D.mods).replace(" à ", "<br>à "))}${lig("Modules", (l) => l.length, N)}${lig("Micro-compétences", (l) => som(l, (m) => m.mc.length), NB)}${lig("Niveau visé", (l, s) => LV[s.n], "")}${lig("Projet de l’année", (l, s) => s.p, "")}${lig("Livrable", (l, s) => s.l, "")}</tfoot></table><p style="margin:12px 0 0!important;font-size:14px;color:#71717a">« Partagées »\u00a0: les 60 h d’algèbre linéaire couvrent aussi les statistiques, et les 16 h d’apprentissage supervisé, le calcul différentiel.</p>`;
  // compétences attendues
  const ceb = Object.fromEntries(D.ce.map((e) => [e.c, e])),
    de = (m, c) => m.mc.filter((x) => x.e == c),
    rnb = Object.fromEntries(D.rn.flatMap((b) => b.i.map((i) => [i.c, { ...i, b }]))),
    dr = (m, c) => m.mc.filter((x) => x.r.includes(c)),
    rnu = Object.values(rnb).filter((i) => D.mods.some((m) => dr(m, i.c).length));
  const dots = (l, f) =>
    `<span class="prog-pts" role="img" aria-label="${pl(l.length, "micro-compétence")}">${[...l]
      .sort((a, b) => f(b) - f(a))
      .map((x) => `<i${f(x) ? "" : ' class="x"'}></i>`)
      .join("")}</span>`;
  const tete = (a, z) =>
    `<colgroup><col class="a">${"<col>".repeat(5)}<col class="z"></colgroup><thead><tr><th scope="col">${a}</th>${D.ans.map((s) => `<th scope="col"><b>${s.s}</b></th>`).join("")}<th scope="col" class="z">${z}</th></tr></thead>`;
  const cases = (f, g) =>
    D.ans
      .map(
        (s) =>
          `<td>${D.mods
            .filter((m) => m.s == s.s && f(m).length)
            .map((m) => `<button class="prog-puce t${m.t}" data-m="${m.c}">${m.sn}${dots(f(m), g)}</button>`)
            .join("")}</td>`,
      )
      .join("");
  $("#prog-comp").innerHTML =
    `<p>Chaque fil rouge mène à une compétence attendue par niveau\u00a0: N1 en I1-I2, N2 en I3, N3 en I4-I5. Un point représente une micro-compétence\u00a0; un point vide, une micro-compétence d’excellence. Cliquez sur une compétence pour lire le détail.</p><div class="prog-sauts">${D.code.map((c, i) => `<button class="prog-lien" data-saut="prog-f${i}">${c} ${D.themes[i]}</button>`).join("")}</div><table>${tete("Compétence attendue", "Total")}${D.code
      .map(
        (c, i) =>
          `<tbody><tr class="g"><th colspan="7" scope="colgroup" id="prog-f${i}"><b>${c} ${D.tl[i]}</b>${D.ts[i]}</th></tr>${D.ce
            .filter((e) => e.p == c)
            .map(
              (e) =>
                `<tr><th scope="row"><button class="prog-ce" data-e="${e.c}"><small>${e.c.replace("-", " · ")}</small>${e.t}</button></th>${cases(
                  (m) => de(m, e.c),
                  (x) => x.s,
                )}<td class="z">${som(D.mods, (m) => de(m, e.c).length)}</td></tr>`,
            )
            .join("")}</tbody>`,
      )
      .join("")}</table>`;
  $("#prog-rncp").innerHTML =
    `<p>En I1-I2, le parcours <strong>prépare</strong> ces compétences. De l’I3 à l’I5, il contribue à leur acquisition\u00a0; la validation suit les modalités de la fiche. Point plein\u00a0: rattachement principal d’une micro-compétence. Point vide\u00a0: rattachement secondaire, toujours le cas pour les blocs optionnels BC05 et BC06. <a href="https://www.francecompetences.fr/recherche/rncp/40930/">Voir la fiche RNCP40930</a></p><div class="prog-sauts">${D.rn.map((b) => `<button class="prog-lien" data-saut="prog-${b.c}">${b.c}</button>`).join("")}</div><table>${tete("Compétence de la fiche", "Total")}${D.rn
      .map((b) => {
        const on = b.i.filter((i) => rnu.some((x) => x.c == i.c)),
          ho = b.i.filter((i) => !on.includes(i));
        return `<tbody><tr class="g"><th colspan="7" scope="colgroup" id="prog-${b.c}"><b>${b.c}</b>${b.t}${b.o ? " (bloc optionnel)" : ""}</th></tr>${on
          .map(
            (e) =>
              `<tr><th scope="row"><button class="prog-ce" data-e="${e.c}"><small>${e.c}</small>${e.t}</button></th>${cases(
                (m) => dr(m, e.c),
                (x) => x.r[0] == e.c,
              )}<td class="z">${som(D.mods, (m) => dr(m, e.c).length)}</td></tr>`,
          )
          .join(
            "",
          )}${ho.length ? `<tr class="prog-hors"><td colspan="7">Sans module du parcours IA\u00a0: ${ho.map((i) => `<b>${i.c.slice(5)}</b> ${i.t[0].toLowerCase() + i.t.slice(1)}`).join("\u00a0; ")}.</td></tr>` : ""}</tbody>`;
      })
      .join("")}</table>`;
  // liste
  const norm = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f\u00ad]/g, "")
      .replace(/\u00a0/g, " ")
      .toLowerCase();
  $("#prog-l0").outerHTML = D.mods
    .map(
      (m) =>
        `<tbody class="t${m.t}" data-c="${m.c}"><tr class="g"><th colspan="4" scope="colgroup"><button data-m="${m.c}">${m.c} ${m.n}<span>${m.s}, ${m.hl}, ${D.themes[m.t - 1]}</span></button></th></tr>${m.mc.map((x) => `<tr data-s="${x.s}" data-x="${esc(norm([x.c, m.s, m.n, x.t, x.k, x.e, ceb[x.e].t, x.o, ...x.r].join(" ")))}"><td class="c">${x.c}${x.o ? `<span class="prog-mini">UE3 ${x.o}</span>` : ""}</td><td class="m">${esc(x.t)}${x.s ? "" : '<span class="ex">Excellence</span>'}</td><td class="r">${esc(x.k)}</td><td class="e"><button data-e="${x.e}" title="${esc(ceb[x.e].t)}">${x.e.replace("-", " · ")}</button><div>${x.r.map((c, j) => `<button class="${j ? "rs" : "rp"}" data-e="${c}" title="${esc(rnb[c].t)}${j ? " (secondaire)" : ""}">${c}</button>`).join("")}</div></td></tr>`).join("")}</tbody>`,
    )
    .join("");
  const pass = (m) => !filt || m.ue.length > 0;
  function trie() {
    const n = norm(q),
      s = $("#prog-fs").value,
      a = $("#prog-fa").value;
    let k = 0;
    for (const b of U.querySelectorAll("#prog-liste tbody")) {
      const m = by[b.dataset.c],
        ok = (!s || m.s == s) && pass(m);
      let j = 0;
      for (const r of b.querySelectorAll("[data-x]")) {
        const v = ok && (a === "" || r.dataset.s == a) && r.dataset.x.includes(n);
        r.hidden = !v;
        j += v;
      }
      b.hidden = !j;
      k += j;
    }
    $("#prog-nb").textContent =
      k == NB
        ? `${NB} micro-compétences`
        : k
          ? `${pl(k, "micro-compétence")} sur ${NB}`
          : "Aucune micro-compétence ne correspond.";
  }
  const mc = (x, fin = "") => {
    const i = x.t.search(/[ \u00a0]: /),
      a = i > 0 ? x.t.slice(0, i) : x.t,
      b = i > 0 ? x.t.slice(i + 3) : "";
    return `<li><b>${esc(a)}</b>${b ? ` <span>(${esc(b)})</span>` : ""}${fin ? ` <span>(${fin})</span>` : ""}<em>Réussi si\u00a0: ${esc(x.k[0].toLowerCase() + x.k.slice(1))}</em></li>`;
  };
  const go = (l) => l.map((c) => `<button class="prog-lien" data-m="${c}">${by[c].sn}</button>`).join("");
  const hits = () => {
    const n = norm(q),
      L = vue == "competences" ? D.ce : vue == "rncp" ? rnu : [];
    return L.filter((e) => norm(e.c + " " + e.t).includes(n))
      .map((e) => ({ e, t: e.t }))
      .concat(
        D.mods.flatMap((m) => [
          ...(norm(m.n + " " + m.sn).includes(n) ? [{ m, t: m.g }] : []),
          ...m.mc.filter((x) => norm(x.t).includes(n)).map((x) => ({ m, t: x.t })),
          ...m.k
            .filter((x) => norm(x).includes(n) && !m.mc.some((y) => norm(y.t).includes(n)))
            .map((x) => ({ m, t: x })),
        ]),
      );
  };
  const res = (m, a, b) =>
    `<button class="prog-res t${m.t}" data-m="${m.c}"><small>${a}</small>${b}</button>`;
  const bcrit = () =>
    `<button class="prog-plus" id="prog-cr" aria-pressed="${crit}">${crit ? "Masquer les critères de réussite −" : "Afficher les critères de réussite +"}</button>`;
  function draw() {
    const li = vue == "micro",
      q1 = li ? "" : q,
      tab = vue != "carte";
    if (li) trie();
    const H = q1 ? hits() : null,
      set = H && new Set(H.filter((x) => x.m).map((x) => x.m.c)),
      m = by[cur],
      ce = ceb[cur],
      rn = rnb[cur],
      f = ce ? (x) => de(x, cur) : rn ? (x) => dr(x, cur) : null;
    const near = f
      ? new Set(D.mods.filter((x) => f(x).length).map((x) => x.c))
      : m &&
        new Set(
          vue == "competences" || vue == "rncp"
            ? [cur]
            : [cur, ...m.a, ...D.mods.filter((x) => x.a.includes(cur)).map((x) => x.c)],
        );
    for (const b of U.querySelectorAll(".prog-tuile,.prog-mod,.prog-puce")) {
      const x = by[b.dataset.m];
      b.classList.toggle("off", set ? !set.has(x.c) : filt ? !pass(x) : near ? !near.has(x.c) : false);
      b.setAttribute("aria-current", !q1 && x.c == cur);
    }
    for (const b of U.querySelectorAll(".prog-ce")) b.setAttribute("aria-current", !q1 && b.dataset.e == cur);
    for (const b of U.querySelectorAll("[data-f]"))
      b.setAttribute("aria-pressed", (li || !q) && b.dataset.f == filt);
    for (const b of U.querySelectorAll("[data-v]")) b.setAttribute("aria-pressed", b.dataset.v == vue);
    const vide = tab && !m && !f && (li || (!q && !filt));
    $("#prog-liste").hidden = !li;
    map.hidden = tab;
    $("#prog-table").hidden = $("#prog-regles").hidden = vue != "tableau";
    $("#prog-comp").hidden = vue != "competences";
    $("#prog-rncp").hidden = vue != "rncp";
    P.hidden = vide;
    $("#prog-corps").classList.toggle("large", vide);
    P.className = "prog-fiche" + (m && !q1 ? " t" + m.t : "") + (crit ? " crit" : "");
    const ferme = `<button class="prog-lien" data-m="">${tab ? "Fermer la fiche" : "Vue d’ensemble"}</button>`;
    if (q1) {
      P.innerHTML =
        `<h2>${H.length ? `«\u00a0${esc(q)}\u00a0»\u00a0: ${pl(set.size, "module")}` : `Rien pour «\u00a0${esc(q)}\u00a0»`}</h2>` +
        (H.length
          ? H.map((x) =>
              x.e
                ? `<button class="prog-res" data-e="${x.e.c}"><small>${x.e.c}, ${x.e.b ? "fiche RNCP" : "compétence attendue"}</small>${esc(x.t)}</button>`
                : res(x.m, x.m.s + ", " + x.m.sn, esc(x.t)),
            ).join("")
          : '<p class="prog-obj">Essayez un mot plus court ou un outil précis.</p>');
      return;
    }
    if (f) {
      const l = D.mods.filter((x) => f(x).length),
        n = som(l, (x) => f(x).length),
        L = ce ? D.ce : rnu,
        j = L.findIndex((x) => x.c == cur),
        np = som(l, (x) => x.mc.filter((y) => y.r[0] == cur).length);
      P.innerHTML = `<p class="prog-meta">${ce ? `${ce.c.replace("-", " · ")}, ${LV[ce.c.slice(-2)].slice(4)}` : `${rn.c} · bloc ${rn.b.o ? "optionnel" : "obligatoire"}`}</p><h2 class="l">${(ce || rn).t}</h2><p class="prog-obj">${ce ? D.tl[D.code.indexOf(ce.p)] : rn.b.t}.</p><p class="prog-obj">${pl(n, "micro-compétence")}${rn ? `, dont ${np} en rattachement principal,` : ""} dans ${pl(l.length, "module")}.</p>${l
        .map(
          (x) =>
            `<div class="t${x.t}"><h3><button class="prog-lien" data-m="${x.c}">${x.s} · ${x.sn}</button></h3><ul class="prog-mc">${f(
              x,
            )
              .map((y) => mc(y, ce ? (y.s ? "" : "excellence") : y.r[0] == cur ? "" : "secondaire"))
              .join("")}</ul></div>`,
        )
        .join(
          "",
        )}${bcrit()}<div class="prog-r" style="margin-top:12px">${ferme}${j ? `<button class="prog-lien" data-e="${L[j - 1].c}">Précédente</button>` : ""}${j < L.length - 1 ? `<button class="prog-lien" data-e="${L[j + 1].c}">Suivante</button>` : ""}</div>`;
      return;
    }
    if (!m) {
      const n = D.mods.filter(pass);
      P.innerHTML = filt
        ? `<h2>${n.length} modules sur ${N}</h2><p class="prog-obj">Leur contenu est détaillé dans la proposition de l’UE3, en I1 et I2.</p>` +
          n.map((x) => res(x, `${x.s}, ${x.hl}`, x.n)).join("")
        : `<h2>En cinq ans, l’étudiant apprend à…</h2>` +
          D.ans.map((s) => `<div class="prog-an"><b>${s.s}</b><p>${s.g}</p></div>`).join("") +
          `<dl style="margin-top:0"><dt>Lignes</dt><dd>Les cinq fils rouges, suivis de l’I1 à l’I5.</dd><dt>Marches</dt><dd>N1 guidé, N2 autonome sur un système, N3 en situation opérationnelle.</dd></dl>`;
      return;
    }
    const so = m.mc.filter((x) => x.s),
      ex = m.mc.filter((x) => !x.s),
      nx = D.mods.filter((x) => x.a.includes(cur)).map((x) => x.c),
      i = D.mods.indexOf(m);
    const ligne = (o, s) =>
      `<li${s ? ' class="s"' : ""}><button data-e="${o.c}">${o.c.replace(/-N/, " · N")}</button><span>${o.t}${s ? " (secondaire)" : ""}</span></li>`;
    P.innerHTML = `<p class="prog-meta">${m.s} · ${m.hl} · ${LV[m.l]}</p><h2>${m.n}</h2><p class="prog-obj">${m.g}</p><h3>L’étudiant saura</h3><ul class="prog-mc">${so.map((x) => mc(x)).join("")}</ul>${ex.length ? `<h3>Pour aller plus loin</h3><ul class="prog-mc">${ex.map((x) => mc(x)).join("")}</ul>` : ""}${bcrit()}
 <h3>Compétences attendues</h3><ul class="prog-rl">${D.ce
   .filter((e) => de(m, e.c).length)
   .map((e) => ligne(e))
   .join("")}</ul>
 <h3>${m.s < "I3" ? "Prépare à la" : "Contribue à la"} fiche RNCP</h3><ul class="prog-rl">${rnu
   .filter((o) => dr(m, o.c).length)
   .map((o) => ({ o, p: m.mc.filter((x) => x.r[0] == o.c).length }))
   .sort((a, b) => b.p - a.p)
   .map(({ o, p }) => ligne(o, !p))
   .join("")}</ul>
 ${m.ue.length ? `<h3>Dans l’UE3</h3><div class="prog-r">${m.ue.map((c) => `<a class="prog-ue" href="${U.dataset.ue3}#${c.toLowerCase()}">${c} ${D.uen[c]}</a>`).join("")}</div>` : ""}
 ${m.a.length ? `<h3>S’appuie sur</h3><div class="prog-r">${go(m.a)}</div>` : ""}${nx.length ? `<h3>Sert ensuite à</h3><div class="prog-r">${go(nx)}</div>` : ""}
 <dl><dt>Contenus</dt><dd>${m.k.join("\u00a0; ")}.</dd><dt>Évalué sur</dt><dd>${m.tr}</dd><dt>Projet</dt><dd>${D.ans.find((a) => a.s == m.s).p}</dd></dl>
 <div class="prog-r">${ferme}${i ? `<button class="prog-lien" data-m="${D.mods[i - 1].c}">Précédent</button>` : ""}${i < N - 1 ? `<button class="prog-lien" data-m="${D.mods[i + 1].c}">Suivant</button>` : ""}</div>`;
  }
  const adr = () => {
    try {
      history.replaceState(null, "", "#" + (cur ? cur.toLowerCase() : vue == "carte" ? "parcours" : vue));
    } catch (e) {}
  };
  function open(c, push = 1) {
    cur = by[c] || ceb[c] || rnu.some((i) => i.c == c) ? c : "";
    if (vue != "micro") {
      q = "";
      Q.value = "";
      if (cur) filt = "";
    }
    draw();
    if (push) {
      adr();
      P.scrollTop = 0;
      const r = P.getBoundingClientRect();
      if (!P.hidden && (r.top > innerHeight * 0.75 || r.top < 0)) P.scrollIntoView({ block: "start" });
    }
  }
  U.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.saut) document.getElementById(d.saut).scrollIntoView({ block: "start" });
    else if (b.id == "prog-cr") {
      crit = !crit;
      draw();
      $("#prog-cr").focus();
    } else if ("v" in d) {
      vue = d.v;
      draw();
      adr();
    } else if ("e" in d) open(d.e);
    else if ("m" in d) open(d.m);
    else if ("f" in d) {
      filt = d.f;
      cur = "";
      if (vue != "micro") {
        q = "";
        Q.value = "";
      }
      draw();
    }
  });
  Q.addEventListener("input", (e) => {
    q = e.target.value.trim();
    if (q.length < 2) q = "";
    cur = "";
    filt = "";
    draw();
  });
  for (const s of ["#prog-fs", "#prog-fa"]) $(s).addEventListener("change", trie);
  const fromHash = () => {
    const x = location.hash.slice(1);
    if (["tableau", "competences", "micro", "rncp"].includes(x)) vue = x;
    else if (x == "parcours") vue = "carte";
    else if (/^(tc\d|s1)-n/.test(x)) vue = "competences";
    else if (/^bc\d/.test(x)) vue = "rncp";
    open(x.toUpperCase(), 0);
  };
  addEventListener("hashchange", fromHash);
  fromHash();
}
