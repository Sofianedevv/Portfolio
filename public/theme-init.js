// Chargé de façon bloquante dans <head> : applique le choix enregistré par ThemeToggle avant le premier rendu.
// Sans choix (ou valeur inconnue), le thème sombre posé dans le HTML reste le défaut.
(function () {
  try {
    if (localStorage.getItem("theme") === "light") document.documentElement.dataset.theme = "light";
  } catch {}
})();
