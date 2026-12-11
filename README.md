# web48-remix-house-of-fade

**Web48 Remix #1** : site concept **non officiel** pour House of Fade Barbershop, un barbier à Moncton (N.-B.). Réalisé par Web48 comme démo et pièce de portfolio. Non affilié à House of Fade Barbershop.

**Démo :** https://oumvr19.github.io/web48-remix-house-of-fade/

## Le concept

Une page de barbier pensée comme un magazine de luxe : deux couleurs (ivoire #F5F5F0, noir #151515), grands titres Bodoni Moda en majuscules, labels Archivo étendus, logo manuscrit Corinthia, angles droits partout.

- **Hero** : « L’ART / DU / FADE » empilé, un seul bouton.
- **Marquee** : bandeau « COUPE NETTE. LIGNES PRÉCISES. » qui défile derrière la photo.
- **Choisis ton fade** : Taper, Low, Mid, High, Skin, du dégradé le plus bas au plus haut.
- **Services** en index avec photo qui suit le curseur, **Deux salons** avec les numéros de rue en grand, **Avis Google**, **RÉSERVER** qui change de couleur sur la photo.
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

### v3 — Sections sous le hero refaites
Le hero, la navigation, le menu mobile et le marquee ne changent pas.
- En-tête commun à chaque section : numéro, filet, label (01 Le dégradé … 05 Prochaine étape).
- **Choisis ton fade** : une seule colonne en dégradé et une échelle de hauteurs (Skin en haut, Taper en bas). Le dégradé et la ligne de départ glissent vers le fade choisi (`@property`), grand nom en Bodoni et description à droite. Flèches haut/bas au clavier.
- **Services** : index typographique numéroté 01 à 05. À la souris, la photo du service suit le curseur sous le texte, comme dans le hero, et les autres lignes s'estompent. Au toucher, au clavier et avec `prefers-reduced-motion`, chaque ligne garde sa vignette. Les photos flottantes ne se chargent qu'au premier survol.
- **Deux salons** : les numéros de rue en très grand (N° 1, N° 290), infos en liste à filets (adresse, téléphone ou autre nom, heures sur Google), Itinéraire et Réserver.
- **Avis** : 4,8 en grand et une jauge en cinq segments qui se remplit à l'arrivée, près de 500 avis, lien vers Google.
- **Réserver** : le grand RÉSERVER passe d'encre à ivoire sur la photo, en écho au hero (copie découpée en `clip-path`, sans JS), puis un choix de salon.
- **Pied de page** sombre : quatre colonnes, bouton de langue, grand logo Corinthia, mention « Concept non officiel réalisé par Web48. Non affilié à House of Fade Barbershop. Photos : Unsplash. »

### v2.6 — Marquee typographique
- Photo, voile et parallaxe retirés de la section (HTML, CSS, JS).
- Deux lignes empilées et centrées, 24 px d'écart : « COUPE NETTE. LIGNES PRÉCISES. » en ivoire plein vers la gauche, « FADES · BARBES · RASAGES » en contour ivoire (1,5 px, 1 px sous 600 px) vers la droite, plus lentement.
- Filets de 1 px rgba(245,245,240,.15) en haut et en bas, hauteur minimale 60vh.
- Le texte en contour est rendu par `::before` (attributs `data-fr` / `data-en`) : les audits de contraste ignorent `text-stroke` et le signalaient à tort.

### v2.5 — Marquee
- La photo passe derrière le texte ivoire, avec un voile noir à 15 % pour le contraste.
- Deux lignes : « COUPE NETTE. LIGNES PRÉCISES. » vers la gauche, « FADES · BARBES · RASAGES » (EN : « FADES · BEARDS · SHAVES ») vers la droite, un peu plus lentement, de part et d'autre du centre de la photo.
- Texte en Bodoni Moda clamp(56px, 8vw, 128px). Photo à 38vw (520 px max), ratio 4/5.
- Parallaxe : la photo défile à 0,85× la vitesse du scroll, boucle rAF active seulement quand la section est visible.
- Pause au survol. Avec `prefers-reduced-motion` : ni défilement ni parallaxe, texte statique et centré.

### v2.4 — Transition fluide entre les photos du hero
- Fondu croisé : la nouvelle photo apparaît en 700 ms (opacité 0 → 1, échelle 1.04 → 1), l'ancienne s'efface en 500 ms puis passe en `visibility: hidden`. Deux photos au plus, la plus récente au-dessus.
- Animations sur opacity et transform uniquement (position via `translate`, zoom via `scale`).
- Le texte ivoire glisse vers la nouvelle photo (clip-path interpolé à chaque frame). Son opacité ne retombe pas pendant un fondu.
- Délai minimum de 120 ms entre deux photos, en plus du seuil de 180 px.
- Sortie du hero : photo et texte ivoire s'effacent ensemble en 500 ms.

### v2.3 — Effet photo du hero refait
- Une seule photo visible : la précédente est masquée immédiatement (`visibility: hidden`), même en mouvement rapide. Nouvelle photo tous les 180 px, limitée aux bords du hero.
- Calques : fond ivoire, photo, texte noir, copie ivoire du texte découpée au rectangle de la photo (`clip-path: inset()`, recalculée à chaque frame tant qu'une photo est visible), bouton Réserver au-dessus. Plus aucun `mix-blend-mode` dans le hero.
- La copie est régénérée au changement de langue et recalée au redimensionnement. Elle est en `aria-hidden`, sans id, sans bouton, avec un `<div>` à la place du `<h1>`.
- Sortie de la souris : photo et copie s'effacent ensemble en 300 ms.

### v2.2 — Effet photo du hero
- Une seule photo visible à la fois : la précédente disparaît en 200 ms. Nouvelle photo tous les 180 px de déplacement.
- La photo passe par-dessus le titre et la ligne du hero, qui redeviennent #151515 sans blend. Le bouton Réserver reste au-dessus.
- `mix-blend-mode: difference` + `grayscale(1)` gardés seulement sur la navbar transparente en haut du hero.
- Sortie de la souris : la photo s'efface en 400 ms.

### v2.1 — Corrections éditoriales (décembre 2026)
- Hero : traînée de photos qui suit la souris (7 photos dans `images/trail/`, en WebP de 15 à 41 Ko, préchargées). Elle est coupée au toucher et avec `prefers-reduced-motion`.
- Le titre, la ligne du hero et la navbar en haut de page s'inversent (`mix-blend-mode: difference`) quand une photo passe dessous. Le bouton Réserver reste au-dessus.
- Bodoni Moda en `opsz` 11 et graisse 500 pour que les traits fins restent visibles en grand.
- Navbar : en dehors du haut du hero, fond ivoire ou noir selon la section (`data-nav`), avec une bordure basse.
- Photos plus claires : `saturate(.85) contrast(1.05) brightness(1.08)`.
- Deux couleurs de séparation : pierre #E4DED1 (Salons) et bordeaux #5C1A1B (Avis, bande au-dessus du pied de page).
- Corrigé : le grand « RÉSERVER » final débordait à 360 px. Les 15 px signalés sur desktop étaient la barre de défilement, pas un débordement.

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
