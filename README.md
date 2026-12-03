# SALOMAYA — Site vitrine de la Cellule de Communication AURORA (CCA)

Projet réalisé pour la mission **SOC-03 : Site vitrine du CCA** en conformité avec la charte graphique **SOC-01** du groupe **SALOMAYA**.

## Structure des fichiers
- `index.html` : Page d'accueil complète (Header avec navigation, Section Héro Mission AURORA, Section À propos de la cellule, Journal des transmissions, Canal direct et Footer avec crédits).
- `css/style.css` : Feuille de styles responsive intégrant la palette officielle (`#AE2831`, `#810E13`, `#640D15`, `#38050E`, `#260903`) et la hiérarchie typographique (`a-Space` / `Orbitron` pour les titres aérés, `Space Grotesk` pour le corps de texte).
- `js/script.js` : Gestion du menu mobile, animation du champ d'étoiles et validation du formulaire de contact.
- `assets/` :
  - `logo-salomaya.svg` : Logotype vectoriel complet (fond transparent).
  - `symbole-salomaya.svg` : Emblème orbital vectoriel.
  - `etoile-salomaya.svg` : Étoile décorative à 4 branches de la charte.
  - `logo-salomaya-extracted.png` & `symbole-salomaya-extracted.png` : Versions PNG détourées extraites directement de votre planche de charte graphique.

## Note sur la police `a-Space`
Le fichier CSS appelle automatiquement `a-Space` en priorité (`@font-face` prêt pour `assets/fonts/a-Space-Regular.woff2` et `a-Space-Bold.woff2`) avec une bascule automatique vers **Orbitron** (Google Fonts) afin de garantir le rendu futuriste et spatial sur tous les navigateurs même sans fichier local.
