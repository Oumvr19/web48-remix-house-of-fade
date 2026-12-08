# web48-remix-house-of-fade

**Web48 Remix #1** : site concept **non officiel** pour House of Fade Barbershop, un barbier à Moncton (N.-B.). Réalisé par Web48 comme démo et pièce de portfolio. Non affilié à House of Fade Barbershop.

**Démo :** https://oumvr19.github.io/web48-remix-house-of-fade/

## Le concept

Une page de barbier pensée comme un magazine de luxe : deux couleurs (ivoire #F5F5F0, noir #151515), grands titres Bodoni Moda en majuscules, labels Archivo étendus, logo manuscrit Corinthia, angles droits partout.

- **Hero** : « L’ART / DU / FADE » empilé, un seul bouton.
- **Marquee** : bandeau « COUPE NETTE. LIGNES PRÉCISES. » qui défile derrière la photo.
- **Choisis ton fade** : Taper, Low, Mid, High, Skin, du dégradé le plus bas au plus haut.
- **Services** en collage éditorial, **Deux salons**, **Avis Google**, grand **RÉSERVER** final.
- Bilingue FR/EN (attributs `data-fr` / `data-en`, choix mémorisé), responsive de 360 px au grand écran, accessible (contraste AA, focus visible, menu mobile au focus piégé, cibles de 44 px, `prefers-reduced-motion`).

## Stack

HTML, CSS et JavaScript vanilla, sans build. Compatible GitHub Pages.

```
index.html
css/style.css
js/main.js
images/   WebP + JPG de secours (via <picture>)
```

## Réservation

Remplacer les liens en haut de `js/main.js` :

```js
const BOOKING_URL = "#";          // lien général
const BOOKING_URL_HUMPHREY = "#"; // salon Humphrey St
const BOOKING_URL_MAIN = "#";     // salon Main St
```

Tant qu'un lien vaut `"#"` : Humphrey se rabat sur BOOKING_URL puis sur `tel:+15068723233`, Main St et le lien général sur BOOKING_URL puis sur la section `#salons`. Une adresse web s'ouvre dans un nouvel onglet.

## Changelog

### v2 — Refonte éditoriale (décembre 2026)
- Nouvelle direction : ivoire et noir uniquement, plus aucun accent laiton, zéro border-radius.
- Typo : Bodoni Moda (titres), Archivo étendu (navigation, boutons, labels), Inter (texte), Corinthia (logo).
- Navbar transparente de 80 px en `mix-blend-mode: difference`, réservation par salon (Humphrey / Main St).
- Menu mobile plein écran (Échap, ×, clic sur un lien, focus piégé).
- Nouveau hero « L’art du fade », marquee animé, services en collage asymétrique, salons séparés par un filet, grand CTA final, pied de page en colonnes.
- Graphique des fades réordonné : Taper, Low, Mid, High, Skin.
- Désaturation légère commune à toutes les photos.
- Deux mouvements seulement (marquee, fondu des photos), coupés par `prefers-reduced-motion`.
- Lighthouse en local : Performance 99 (mobile) / 100 (desktop), Accessibilité 100, SEO 100.

### v1 — Concept minimaliste
- Première version façon page produit : hero « FADE » en dégradé, sélecteur de fades, services, salons, avis, réservation.
- Images en WebP avec JPG de secours.

Photos : Unsplash.
