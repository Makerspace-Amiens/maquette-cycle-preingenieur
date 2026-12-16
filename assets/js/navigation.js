// Ouverture du menu sur petit écran (remplace Alpine.js, chargé par le thème depuis un CDN)
document.querySelectorAll(".navbar-burger").forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    var menu = document.getElementById(bouton.dataset.target);
    var ouvert = bouton.classList.toggle("is-active");
    menu.classList.toggle("is-active", ouvert);
    bouton.setAttribute("aria-expanded", ouvert ? "true" : "false");
  });
});
