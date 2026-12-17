// Chargé de façon bloquante dans <head>, avant le premier rendu (pas de flash) :
// 1. thème : applique le choix « clair » enregistré par ThemeToggle (le sombre du HTML est le défaut) ;
// 2. intro : marque la première visite de la session pour que TypedIntro tape le texte de l'accueil,
//    sauf si l'utilisateur demande moins d'animations.
(function () {
  var root = document.documentElement;
  try {
    if (localStorage.getItem("theme") === "light") root.dataset.theme = "light";
  } catch {}
  try {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && !sessionStorage.getItem("intro-played")) root.dataset.intro = "typing";
  } catch {}
})();
