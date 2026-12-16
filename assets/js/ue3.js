// Page UE3 (_layouts/programme.html, _includes/programme-ue3.html) : cinq vues sur les mêmes données,
// la carte, le tableau des heures, les compétences élémentaires, les micro-compétences et la fiche RNCP.
// Les données viennent de _data/ue3.yml et _data/rncp.yml, préparées par _plugins/programme.rb.
//
// Données (D) : sems semestres, themes, cp compétences, ce compétences élémentaires, rn blocs RNCP,
// mods modules : c code, s semestre, t thème, n nom, sn nom court, h heures, g objectif, a prérequis,
// mc micro-compétences : c code, t texte, k critère, s socle (1) ou excellence (0), e compétence
// élémentaire, l niveau, r rattachements RNCP (le premier est le principal).
//
// Adresses : #parcours, #tableau, #competences, #micro, #rncp, et un code de module (#m31), de
// compétence élémentaire (#ce4-9) ou de la fiche RNCP (#bc01-c1).
{
  const $ = (s) => document.querySelector(s);
  const D = JSON.parse($("#programme-donnees").textContent);
  const by = Object.fromEntries(D.mods.map((m) => [m.c, m])),
    U = $("#programme"),
    map = $("#prog-carte"),
    P = $("#prog-fiche"),
    Q = $("#prog-q");
  const LV = { A1: "A1, sous supervision", A2: "A2, autonomie limitée", B1: "B1, sait adapter" };
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  let cur = "",
    filt = "",
    crit = false,
    q = "",
    vue = "carte";
  const ST = [
      ["#71717a", 36],
      ["#52525b", 52],
      ["#27272a", 68],
      ["#18181b", 84],
    ],
    bas = D.themes.length + 3;
  let h = "";
  D.sems.forEach(
    (s, i) =>
      (h += `<div class="prog-sem" style="grid-area:1/${i + 2};order:${i * 10}">${s.an} · ${s.s}<span style="--m:${ST[i][0]};--h:${ST[i][1]}px">${s.m}</span></div><div class="prog-but" style="grid-area:2/${i + 2}">${s.t}</div>`),
  );
  D.themes.forEach((t, i) => {
    const k = i + 1,
      r = i + 3,
      ys = D.sems.map((s, j) => (D.mods.some((m) => m.t == k && m.s == s.s) ? j : -1)).filter((j) => j >= 0),
      a = ys[0],
      b = ys[ys.length - 1];
    h += `<div class="prog-nom t${k}" style="grid-area:${r}/1">${t}</div>`;
    if (b > a) h += `<div class="prog-fil t${k}" style="grid-area:${r}/${a + 2}/auto/${b + 3}"></div>`;
    D.sems.forEach((s, j) => {
      const l = D.mods.filter((m) => m.t == k && m.s == s.s);
      if (l.length)
        h += `<div class="prog-pile" style="grid-area:${r}/${j + 2};order:${j * 10 + 1}">${l.map((m) => `<button class="prog-tuile t${k}" data-m="${m.c}"><b>${m.sn}</b><i><span>${t}, </span>${m.h}\u00a0h</i></button>`).join("")}</div>`;
    });
  });
  h += `<div class="prog-proj k" style="grid-area:${bas}/1">Projet associé</div>`;
  D.sems.forEach((s, i) => (h += `<div class="prog-proj" style="grid-area:${bas}/${i + 2}">${s.p}</div>`));
  map.innerHTML = h;
  const som = (l, f) => l.reduce((a, m) => a + f(m), 0),
    par = (f) =>
      D.sems.map((s) =>
        f(
          D.mods.filter((m) => m.s == s.s),
          s,
        ),
      ),
    lig = (t, f, tot) =>
      `<tr><th scope="row">${t}</th>${par(f)
        .map((x) => `<td>${x}</td>`)
        .join("")}<td class="n">${tot}</td></tr>`;
  const N = D.mods.length,
    NB = som(D.mods, (m) => m.mc.length),
    nb = (m) => m.mc.length,
    so1 = (m) => m.mc.filter((x) => x.s).length;
  $("#prog-table").innerHTML =
    `<table><thead><tr><th scope="col">Thématique</th>${D.sems.map((s, i) => `<th scope="col"><b>${s.an} · ${s.s}</b>${s.t}</th>`).join("")}<th scope="col" class="n">Total</th></tr></thead><tbody>${D.themes
      .map((t, i) => {
        const ms = D.mods.filter((m) => m.t == i + 1);
        return `<tr class="t${i + 1}"><th scope="row">${t}</th>${D.sems
          .map((s) => {
            const l = ms.filter((m) => m.s == s.s);
            return l.length
              ? `<td>${l.map((m) => `<button class="prog-mod" data-m="${m.c}"><small>${m.c}</small><i>${m.h}\u00a0h</i><span>${m.n}</span></button>`).join("")}</td>`
              : '<td class="v">—</td>';
          })
          .join("")}<td class="n">${som(ms, (m) => m.h)}\u00a0h</td></tr>`;
      })
      .join(
        "",
      )}</tbody><tfoot>${lig("Heures", (l) => som(l, (m) => m.h) + "\u00a0h", som(D.mods, (m) => m.h) + "\u00a0h")}${lig("Micro-compétences", (l) => `${som(l, nb)}, dont ${som(l, so1)} au socle`, som(D.mods, nb))}${lig("Niveau visé", (l, s) => s.l, "")}${lig("Projet associé", (l, s) => s.p, "")}</tfoot></table>`;
  const ceb = Object.fromEntries(D.ce.map((e) => [e.c, e])),
    de = (m, c) => m.mc.filter((x) => x.e == c),
    niv = (c) =>
      D.mods
        .flatMap((m) => de(m, c))
        .filter((x) => x.s)
        .map((x) => x.l)
        .sort()
        .pop() || "—",
    pl = (n, a) => `${n} ${a}${n > 1 ? "s" : ""}`;
  const pts = (l) =>
    `<span class="prog-pts" role="img" aria-label="${pl(l.length, "micro-compétence")}">${[...l]
      .sort((a, b) => b.s - a.s)
      .map((x) => `<i${x.s ? "" : ' class="x"'}></i>`)
      .join("")}</span>`;
  $("#prog-comp").innerHTML =
    `<p>Un point représente une micro-compétence\u00a0; un point vide, une micro-compétence d’excellence. Cliquez sur une compétence pour lire le détail. La dernière colonne donne le nombre de micro-compétences et le niveau visé en fin d’I2.</p><div class="prog-sauts">${Object.keys(
      D.cpn,
    )
      .map((p) => `<button class="prog-lien" data-saut="prog-cp${p}">CP${p} ${D.cp[p]}</button>`)
      .join(
        "",
      )}</div><table><colgroup><col class="a"><col><col><col><col><col class="z"></colgroup><thead><tr><th scope="col">Compétence élémentaire</th>${D.sems.map((s, i) => `<th scope="col">${s.an} · <b>${s.s}</b></th>`).join("")}<th scope="col" class="z">Total, sortie</th></tr></thead>${Object.keys(
      D.cpn,
    )
      .map((p) => {
        const l = D.ce.filter((e) => e.p == p),
          n = som(D.mods, (m) => m.mc.filter((x) => ceb[x.e].p == p).length);
        return `<tbody><tr class="g"><th colspan="6" scope="colgroup" id="prog-cp${p}"><b>CP${p} ${D.cp[p]}</b>${l.length == D.cpn[p] ? `cœur de l’UE3 : ses ${l.length} compétences élémentaires sont travaillées` : `${l.length} compétences élémentaires sur ${D.cpn[p]} travaillées en UE3`}, ${pl(n, "micro-compétence")}</th></tr>${l
          .map(
            (e) =>
              `<tr><th scope="row"><button class="prog-ce" data-e="${e.c}"><small>${e.c}</small>${e.t.replace(/\.$/, "")}</button></th>${D.sems
                .map(
                  (s) =>
                    `<td>${D.mods
                      .filter((m) => m.s == s.s && de(m, e.c).length)
                      .map(
                        (m) =>
                          `<button class="prog-puce t${m.t}" data-m="${m.c}">${m.sn}${pts(de(m, e.c))}</button>`,
                      )
                      .join("")}</td>`,
                )
                .join(
                  "",
                )}<td class="z">${som(D.mods, (m) => de(m, e.c).length)}<br><span class="prog-niv ${niv(e.c)}">${niv(e.c)}</span></td></tr>`,
          )
          .join("")}</tbody>`;
      })
      .join(
        "",
      )}</table><p style="margin:14px 0 0!important">CP1 Comprendre, CP3 Expérimenter et CP9 Agir à l’international relèvent des autres UE. Les numéros CE suivent l’ordre d’affichage du référentiel.</p>`;
  const rnb = Object.fromEntries(D.rn.flatMap((b) => b.i.map((i) => [i.c, { ...i, b }]))),
    dr = (m, c) => m.mc.filter((x) => x.r.includes(c)),
    ptr = (l, c) =>
      `<span class="prog-pts" role="img" aria-label="${pl(l.length, "micro-compétence")}">${[...l]
        .sort((a, b) => (b.r[0] == c) - (a.r[0] == c))
        .map((x) => `<i${x.r[0] == c ? "" : ' class="x"'}></i>`)
        .join("")}</span>`,
    rnu = Object.values(rnb).filter((i) => D.mods.some((m) => dr(m, i.c).length));
  $("#prog-rncp").innerHTML =
    `<p>Le titre d’ingénieur se valide en cycle ingénieur : en I1-I2, l’UE3 <strong>prépare</strong> ces compétences, elle ne les valide pas. Point plein\u00a0: rattachement principal d’une micro-compétence. Point vide\u00a0: rattachement secondaire, toujours le cas pour les blocs optionnels BC05 et BC06. <a href="https://www.francecompetences.fr/recherche/rncp/40930/">Voir la fiche RNCP40930</a></p><table><colgroup><col class="a"><col><col><col><col><col class="z"></colgroup><thead><tr><th scope="col">Compétence de la fiche</th>${D.sems.map((s, i) => `<th scope="col">${s.an} · <b>${s.s}</b></th>`).join("")}<th scope="col" class="z">Total</th></tr></thead>${D.rn
      .map((b) => {
        const on = b.i.filter((i) => rnu.some((x) => x.c == i.c)),
          hs = b.i.filter((i) => !on.includes(i));
        return `<tbody><tr class="g"><th colspan="6" scope="colgroup"><b>${b.c}</b>${b.t}${b.o ? " (bloc optionnel)" : ""}</th></tr>${on
          .map(
            (e) =>
              `<tr><th scope="row"><button class="prog-ce" data-e="${e.c}"><small>${e.c}</small>${e.t}</button></th>${D.sems
                .map(
                  (s) =>
                    `<td>${D.mods
                      .filter((m) => m.s == s.s && dr(m, e.c).length)
                      .map(
                        (m) =>
                          `<button class="prog-puce t${m.t}" data-m="${m.c}">${m.sn}${ptr(dr(m, e.c), e.c)}</button>`,
                      )
                      .join("")}</td>`,
                )
                .join("")}<td class="z">${som(D.mods, (m) => dr(m, e.c).length)}</td></tr>`,
          )
          .join(
            "",
          )}${hs.length ? `<tr class="prog-hors"><td colspan="6">${hs.length == 4 ? "Aucun module de l’UE3 ne s’y rattache\u00a0: " : "Sans module de l’UE3\u00a0: "}${hs.map((i) => `<b>${i.c.slice(5)}</b> ${i.t[0].toLowerCase() + i.t.slice(1)}`).join("\u00a0; ")}.</td></tr>` : ""}</tbody>`;
      })
      .join("")}</table>`;
  const norm = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f\u00ad]/g, "")
      .replace(/\u00a0/g, " ")
      .toLowerCase();
  $("#prog-l0").outerHTML = D.mods
    .map(
      (m) =>
        `<tbody class="t${m.t}" data-c="${m.c}"><tr class="g"><th colspan="4" scope="colgroup"><button data-m="${m.c}">${m.c} ${m.n}<span>${m.s}, ${m.h}\u00a0h, ${D.themes[m.t - 1]}</span></button></th></tr>${m.mc.map((x) => `<tr data-s="${x.s}" data-x="${esc(norm([x.c, m.s, m.n, x.t, x.k, x.e, ceb[x.e].t, x.l, ...x.r].join(" ")))}"><td class="c">${x.c}</td><td class="m">${esc(x.t)}${x.s ? "" : '<span class="ex">Excellence</span>'}</td><td class="r">${esc(x.k)}</td><td class="e"><button data-e="${x.e}" title="${esc(ceb[x.e].t)}">${x.e}</button><span class="prog-niv ${x.l}">${x.l}</span><div>${x.r.map((c, j) => `<button class="${j ? "rs" : "rp"}" data-e="${c}" title="${esc(rnb[c].t)}${j ? " (secondaire)" : ""}">${c}</button>`).join("")}</div></td></tr>`).join("")}</tbody>`,
    )
    .join("");
  function trie() {
    const n = norm(q),
      s = $("#prog-fs").value,
      a = $("#prog-fa").value;
    let k = 0;
    for (const b of U.querySelectorAll("#prog-liste tbody")) {
      const m = by[b.dataset.c],
        ok = (!s || m.s == s) && m.f.includes(filt);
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
  const mc = (x) => {
    const i = x.t.search(/[ \u00a0]: /),
      a = i > 0 ? x.t.slice(0, i) : x.t,
      b = i > 0 ? x.t.slice(i + 3) : "";
    return `<li><b>${esc(a)}</b>${b ? ` <span>(${esc(b)})</span>` : ""}<em>Réussi si\u00a0: ${esc(x.k[0].toLowerCase() + x.k.slice(1))}</em></li>`;
  };
  const go = (l) => l.map((c) => `<button class="prog-lien" data-m="${c}">${by[c].sn}</button>`).join("");
  const hits = () => {
    const n = norm(q);
    return (
      vue == "competences"
        ? D.ce.filter((e) => norm(e.c + " " + e.t).includes(n)).map((e) => ({ e, t: e.t }))
        : vue == "rncp"
          ? rnu.filter((e) => norm(e.c + " " + e.t + " " + e.b.t).includes(n)).map((e) => ({ e, t: e.t }))
          : []
    ).concat(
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
  function draw() {
    const li = vue == "micro",
      q1 = li ? "" : q;
    if (li) trie();
    const H = q1 ? hits() : null,
      set = H && new Set(H.filter((x) => x.m).map((x) => x.m.c)),
      m = by[cur],
      ce = ceb[cur],
      rn = rnb[cur],
      near = rn
        ? new Set(D.mods.filter((x) => dr(x, cur).length).map((x) => x.c))
        : ce
          ? new Set(D.mods.filter((x) => de(x, cur).length).map((x) => x.c))
          : m &&
            new Set(
              vue == "competences" || vue == "rncp"
                ? [cur]
                : [cur, ...m.a, ...D.mods.filter((x) => x.a.includes(cur)).map((x) => x.c)],
            );
    for (const b of U.querySelectorAll(".prog-tuile,.prog-mod,.prog-puce")) {
      const x = by[b.dataset.m];
      b.classList.toggle(
        "off",
        set ? !set.has(x.c) : filt ? !x.f.includes(filt) : near ? !near.has(x.c) : false,
      );
      b.setAttribute("aria-current", !q1 && x.c == cur);
    }
    for (const b of U.querySelectorAll(".prog-ce")) b.setAttribute("aria-current", !q1 && b.dataset.e == cur);
    for (const b of U.querySelectorAll("[data-f]"))
      b.setAttribute("aria-pressed", (li || !q) && b.dataset.f == filt);
    const tab = vue != "carte",
      vide = tab && !m && !ce && !rn && (li || (!q && !filt));
    $("#prog-liste").hidden = !li;
    map.hidden = tab;
    $("#prog-table").hidden = $("#prog-regles").hidden = vue != "tableau";
    $("#prog-comp").hidden = vue != "competences";
    $("#prog-rncp").hidden = vue != "rncp";
    P.hidden = vide;
    $("#prog-corps").classList.toggle("large", vide);
    for (const b of U.querySelectorAll("[data-v]")) b.setAttribute("aria-pressed", b.dataset.v == vue);
    P.className = "prog-fiche" + (m && !q1 ? " t" + m.t + (crit ? " crit" : "") : "");
    if (q1) {
      P.innerHTML =
        `<h2>${H.length ? `«\u00a0${esc(q)}\u00a0»\u00a0: ${pl(set.size, "module")}` : `Rien pour «\u00a0${esc(q)}\u00a0»`}</h2>` +
        (H.length
          ? H.map((x) =>
              x.e
                ? `<button class="prog-res" data-e="${x.e.c}"><small>${x.e.c}, ${x.e.b ? "fiche RNCP" : "compétence élémentaire"}</small>${esc(x.t)}</button>`
                : res(x.m, x.m.s + ", " + x.m.sn, esc(x.t)),
            ).join("")
          : '<p class="prog-obj">Essayez un mot plus court ou un outil précis.</p>');
      return;
    }
    if (rn) {
      const l = D.mods.filter((x) => dr(x, cur).length),
        n = som(l, (x) => dr(x, cur).length),
        np = som(l, (x) => x.mc.filter((y) => y.r[0] == cur).length),
        j = rnu.findIndex((x) => x.c == cur);
      P.className = "prog-fiche" + (crit ? " crit" : "");
      P.innerHTML = `<p class="prog-meta">${rn.c} · bloc ${rn.b.o ? "optionnel" : "obligatoire"}</p><h2 class="l">${rn.t}</h2><p class="prog-obj">${rn.b.t}.</p><p class="prog-obj">${pl(n, "micro-compétence")}, dont ${np} en rattachement principal, dans ${pl(l.length, "module")}.</p>${l
        .map(
          (x) =>
            `<div class="t${x.t}"><h3><button class="prog-lien" data-m="${x.c}">${x.s} · ${x.sn}</button></h3><ul class="prog-mc">${dr(
              x,
              cur,
            )
              .map((y) => mc(y).replace("</li>", y.r[0] == cur ? "</li>" : " <span>(secondaire)</span></li>"))
              .join("")}</ul></div>`,
        )
        .join("")}
  <button class="prog-plus" id="prog-cr" aria-pressed="${crit}">${crit ? "Masquer les critères de réussite −" : "Afficher les critères de réussite +"}</button>
  <div class="prog-r" style="margin-top:12px"><button class="prog-lien" data-m="">${tab ? "Fermer la fiche" : "Vue d’ensemble"}</button>${j ? `<button class="prog-lien" data-e="${rnu[j - 1].c}">Précédente</button>` : ""}${j < rnu.length - 1 ? `<button class="prog-lien" data-e="${rnu[j + 1].c}">Suivante</button>` : ""}</div>`;
      return;
    }
    if (ce) {
      const l = D.mods.filter((x) => de(x, cur).length),
        n = som(l, (x) => de(x, cur).length),
        j = D.ce.indexOf(ce);
      P.className = "prog-fiche" + (crit ? " crit" : "");
      P.innerHTML = `<p class="prog-meta">${ce.c} · CP${ce.p} ${D.cp[ce.p]} · sortie ${niv(cur)}</p><h2 class="l">${ce.t}</h2><p class="prog-obj">${pl(n, "micro-compétence")} dans ${pl(l.length, "module")}.</p>${l
        .map(
          (x) =>
            `<div class="t${x.t}"><h3><button class="prog-lien" data-m="${x.c}">${x.s} · ${x.sn}</button></h3><ul class="prog-mc">${de(
              x,
              cur,
            )
              .map((y) => mc(y).replace("</li>", y.s ? "</li>" : " <span>(excellence)</span></li>"))
              .join("")}</ul></div>`,
        )
        .join("")}
  <button class="prog-plus" id="prog-cr" aria-pressed="${crit}">${crit ? "Masquer les critères de réussite −" : "Afficher les critères de réussite +"}</button>
  <div class="prog-r" style="margin-top:12px"><button class="prog-lien" data-m="">${tab ? "Fermer la fiche" : "Vue d’ensemble"}</button>${j ? `<button class="prog-lien" data-e="${D.ce[j - 1].c}">Précédente</button>` : ""}${j < D.ce.length - 1 ? `<button class="prog-lien" data-e="${D.ce[j + 1].c}">Suivante</button>` : ""}</div>`;
      return;
    }
    if (!m) {
      const n = D.mods.filter((x) => x.f.includes(filt));
      P.innerHTML = filt
        ? `<h2>${n.length} modules sur ${N}</h2><p class="prog-obj">Ils n’ont pas d’équivalent dans le plan de masse 2026-2027.</p>` +
          n.map((x) => res(x, `${x.s}, ${x.h} h`, x.n)).join("")
        : `<h2>En deux ans, l’étudiant apprend à…</h2>` +
          D.sems.map((s) => `<div class="prog-an"><b>${s.s}</b><p>${s.g}</p></div>`).join("") +
          `<dl style="margin-top:0"><dt>En cours</dt><dd>Il acquiert des savoir-faire précis, les micro-compétences.</dd><dt>En projet</dt><dd>Il les réutilise, et la compétence est validée.</dd></dl>`;
      return;
    }
    const so = m.mc.filter((x) => x.s),
      ex = m.mc.filter((x) => !x.s),
      nx = D.mods.filter((x) => x.a.includes(cur)).map((x) => x.c),
      i = D.mods.indexOf(m);
    P.innerHTML = `<p class="prog-meta">${m.s} · ${m.h}\u00a0h · ${LV[m.l]}</p><h2>${m.n}</h2><p class="prog-obj">${m.g}</p><h3>L’étudiant saura</h3><ul class="prog-mc">${so.map(mc).join("")}</ul>${ex.length ? `<h3>Pour aller plus loin</h3><ul class="prog-mc">${ex.map(mc).join("")}</ul>` : ""}
 <button class="prog-plus" id="prog-cr" aria-pressed="${crit}">${crit ? "Masquer les critères de réussite −" : "Afficher les critères de réussite +"}</button>
 <h3>Compétences travaillées</h3><div class="prog-r">${m.cp.map((c) => `<span class="prog-cp"><b>CP${c}</b> ${D.cp[c]}</span>`).join("")}</div>
 <h3>Prépare à la fiche RNCP</h3><ul class="prog-rl">${rnu
   .filter((i) => dr(m, i.c).length)
   .map((i) => ({ i, p: m.mc.filter((x) => x.r[0] == i.c).length }))
   .sort((a, b) => b.p - a.p)
   .map(
     ({ i, p }) =>
       `<li${p ? "" : ' class="s"'}><button data-e="${i.c}">${i.c}</button><span>${i.t}${p ? "" : " (secondaire)"}</span></li>`,
   )
   .join("")}</ul>
 ${m.a.length ? `<h3>S’appuie sur</h3><div class="prog-r">${go(m.a)}</div>` : ""}${nx.length ? `<h3>Sert ensuite à</h3><div class="prog-r">${go(nx)}</div>` : ""}
 <dl><dt>Évalué sur</dt><dd>${m.tr}</dd><dt>Projet</dt><dd>${m.pj}</dd><dt>Cette année</dt><dd>${m.p}</dd></dl>
 <div class="prog-r"><button class="prog-lien" data-m="">${tab ? "Fermer la fiche" : "Vue d’ensemble"}</button>${i ? `<button class="prog-lien" data-m="${D.mods[i - 1].c}">Précédent</button>` : ""}${i < N - 1 ? `<button class="prog-lien" data-m="${D.mods[i + 1].c}">Suivant</button>` : ""}</div>`;
  }
  const adr = () => "#" + (cur ? cur.toLowerCase().replace(".", "-") : vue == "carte" ? "parcours" : vue);
  function open(c, push = 1) {
    cur = by[c] || ceb[c] || rnu.some((i) => i.c == c) ? c : "";
    if (vue != "micro") {
      q = "";
      Q.value = "";
      if (cur) filt = "";
    }
    draw();
    if (push) {
      try {
        history.replaceState(null, "", adr());
      } catch (e) {}
      P.scrollTop = 0;
      const r = P.getBoundingClientRect();
      if (!P.hidden && (r.top > innerHeight * 0.75 || r.top < 0)) P.scrollIntoView({ block: "start" });
    }
  }
  U.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.saut) document.getElementById(b.dataset.saut).scrollIntoView({ block: "start" });
    else if (b.id == "prog-cr") {
      crit = !crit;
      draw();
      $("#prog-cr").focus();
    } else if ("v" in b.dataset) {
      vue = b.dataset.v;
      draw();
      try {
        history.replaceState(null, "", adr());
      } catch (e) {}
    } else if ("e" in b.dataset) open(b.dataset.e);
    else if ("m" in b.dataset) open(b.dataset.m);
    else if ("f" in b.dataset) {
      filt = b.dataset.f;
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
    else if (/^ce\d/.test(x)) vue = "competences";
    else if (/^bc\d/.test(x)) vue = "rncp";
    open(/^ce/.test(x) ? x.toUpperCase().replace("-", ".") : x.toUpperCase(), 0);
  };
  addEventListener("hashchange", fromHash);
  fromHash();
}
