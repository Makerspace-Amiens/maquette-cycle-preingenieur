// Ouvre l'élément <details> qui contient la cible de l'ancre (#niveau-i1, #s3…), puis la
// montre à l'écran. Tout déplier à l'impression.
(function () {
  function ouvrir() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var cible = document.getElementById(id);
    if (!cible) return;
    var d = cible.tagName === "DETAILS" ? cible : cible.closest("details");
    while (d) {
      d.open = true;
      d = d.parentElement ? d.parentElement.closest("details") : null;
    }
    cible.scrollIntoView({ block: "start" });
  }
  document.addEventListener("DOMContentLoaded", ouvrir);
  window.addEventListener("hashchange", ouvrir);
  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("details").forEach(function (d) { d.open = true; });
  });
})();
