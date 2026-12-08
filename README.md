# web48-remix-house-of-fade

**Web48 Remix #1** : site concept **non officiel** pour House of Fade Barbershop, un barbier à Moncton (N.-B.). Réalisé par Web48 comme démo et pièce de portfolio. Non affilié à House of Fade Barbershop.

**Démo :** https://oumvr19.github.io/web48-remix-house-of-fade/

## Le concept

Une page de barbier pensée comme une page produit Apple : la photo d'abord, très peu de texte, beaucoup d'espace.

- **Hero** : le mot « FADE », rempli d'un dégradé blanc → transparent qui monte une seule fois au chargement, comme un dégradé de coupe.
- **Choisis ton fade** : cinq colonnes (Skin, Low, Mid, High, Taper), chacune avec un dégradé qui commence à une hauteur différente.
- **Services**, **Deux salons**, **Avis Google**, **Réserver**.
- Bilingue FR/EN (attributs `data-fr` / `data-en`, choix mémorisé), responsive de 360 px au grand écran, accessible (contraste AA, focus visible, cibles de 44 px, `prefers-reduced-motion`).

## Stack

HTML, CSS et JavaScript vanilla, sans build. Compatible GitHub Pages.

```
index.html
css/style.css
js/main.js
images/   WebP + JPG de secours (via <picture>)
```

## Réservation

Remplacer le lien en haut de `js/main.js` :

```js
const BOOKING_URL = "#";
```

Tous les boutons « Réserver » pointeront vers cette adresse (ouverte dans un nouvel onglet).

Photos : Unsplash.
