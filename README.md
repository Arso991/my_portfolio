# Portfolio d'Arsène

Le site présente mon travail à des particuliers et les invite à m'écrire. Un site web en 3D, monté couche par couche, accompagne la lecture.

## Lancer le projet

Il faut Node 22.18 ou plus récent, et Google Chrome pour les essais dans le navigateur.

```bash
npm install
npm run dev        # le site en développement
```

| Commande | Ce qu'elle fait |
|---|---|
| `npm run build` | construit le site dans `dist/` |
| `npm run preview` | montre le site construit |
| `npm test` | essais rapides (quelques secondes) |
| `npm run build && npm run e2e` | essais dans Chrome, environ trois minutes : ne rien lancer d'autre en même temps |
| `npm run lint` | vérifie le code |
| `npm run images` | redessine l'icône et l'image de partage |
| `npm run check:release` | dit s'il manque quelque chose avant la mise en ligne |

## Régler le formulaire

Le formulaire passe par [EmailJS](https://www.emailjs.com). Créez un fichier `.env.local`, qui ne part jamais sur GitHub :

```
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
```

Le modèle EmailJS reçoit trois champs : `{{name}}`, `{{email}}` et `{{message}}`. Mettez `{{email}}` dans « Reply To » pour répondre directement au visiteur.

## Changer les textes

- Tous les textes, en français et en anglais : `src/i18n/translations.ts`.
- L'adresse e-mail affichée et l'adresse du site : `src/data/site.ts`.
- Les couleurs : en haut de `src/styles/base.css`. Relancez ensuite `npm run images`.

## Ajouter un projet

1. Préparez les captures du site, découpées en couches : `<id>-0.jpg`, `<id>-1.jpg`…, `<id>-t.png` (textes), `<id>-m.jpg` (téléphone), `<id>-v.jpg` (vignette) et `<id>.json` (position des blocs). L'outil qui les fabrique, `peel.mjs`, est gardé avec le prototype, hors de ce dépôt.
2. `node scripts/import-projects.mjs <dossier des captures>` les range dans `public/projects/`.
3. Ajoutez le projet dans `src/data/projects.ts`. `levels` est le numéro de la dernière image `level-N.webp`.
4. Ajoutez ses textes dans `src/i18n/translations.ts`, en vous inspirant d'un projet existant.

Mettez `url: null` si le site n'est pas en ligne : aucun lien ne s'affiche.

## Mettre en ligne

1. Remplissez `CONTACT_EMAIL` et `SITE_URL` dans `src/data/site.ts`.
2. Lancez `npm run check:release` et corrigez ce qu'il signale.
3. Déposez le contenu de `dist/` à la racine du nom de domaine, chez n'importe quel hébergeur de sites statiques. Si l'hébergeur construit le site lui-même, donnez-lui les trois réglages EmailJS et la commande `npm run build`.
4. Envoyez-vous un vrai message depuis le site, et ouvrez-le sur un téléphone.

## Où se trouve quoi

- `src/sections/` : les quatre parties de la page. Elles fonctionnent sans la 3D.
- `src/scene/` : la 3D, avec Three.js. Elle se charge après le texte ; si elle échoue, une image la remplace.
- `tests/` : les essais rapides, rangés comme `src/`. Aucun essai ne va dans `src/` ni dans `scripts/`.
- `e2e/` : les essais dans Chrome. `parity.spec.ts` compare la 3D au prototype validé, image par image. Le prototype n'est pas dans ce dépôt : placez-le dans `prototype/`, ou indiquez son dossier dans `PROTOTYPE_DIR`. Sans lui, ces essais sont ignorés.
