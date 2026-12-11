# Chez Lena — God Power House

Site vitrine du salon et centre de formation **Chez Lena · God Power House** (Cotonou, Bénin).

## Contenu

```
index.html              page d'accueil (accueil unique du site)
assets/css/style.css    styles (design system en variables CSS)
assets/js/app.js        logique : menu, stories, galerie, formulaire, WhatsApp
assets/js/motion.js     animations au défilement (aucune dépendance)
assets/js/boot.js       retour à l'accueil depuis le logo
assets/img/             photos optimisées, 3 tailles chacune (480/800/1200 px)
assets/fonts/           Anton + DM Sans (auto-hébergées, aucune requête externe)
assets/icons/           favicons
vercel.json             en-têtes de sécurité (CSP, HSTS) et cache
robots.txt, sitemap.xml référencement
```

Aucune dépendance, aucun framework, aucune étape de build : `index.html` s'ouvre tel quel.

## Développement local

```bash
python3 -m http.server 8080        # puis http://localhost:8080
```

Un serveur est nécessaire (les polices et le CSS sont chargés en fichiers séparés ;
l'ouverture en `file://` bloque ces requêtes).

## Modifier le site

Tout le contenu réglable est regroupé en haut de `assets/js/app.js` :

```js
window.CONFIG = {
  whatsapp: "2290197089810",
  tarifs: null,          // { "onglerie": "50 000 FCFA · 4 semaines", ... }
  rentree: "",           // ex. "Lundi 5 octobre"
  supabase: { url: "", cle: "" },
  tiktokPixel: "",
  responsable: null,     // { nom, mot, photo }
  temoignages: [],       // { nom, formation, texte }
  apprenantes: []        // { image, legende }  (accord écrit obligatoire)
};
```

Ne jamais placer de clé `service_role` Supabase dans ce fichier : uniquement la clé
`anon` / `publishable`, et avec des politiques RLS limitées à l'insertion.

## Déploiement

Le site est 100 % statique : Vercel, Netlify, GitHub Pages ou tout hébergeur de
fichiers conviennent. Sur Vercel, aucune commande de build n'est nécessaire
(Framework preset : **Other**, build command vide, output directory : racine).

## État du projet

- [x] Phase 1 — éclatement du fichier unique, images extraites et responsives
- [x] En-têtes de sécurité et cache
- [ ] Phase 2 — 7 pages formations + page confidentialité (contenu à fournir)
- [ ] Phase 3 — SEO par page, og:image par page
- [ ] Phase 4 — Supabase (enregistrement des préinscriptions)
