# Maquette du cycle pré-ingénieur

Site Jekyll publié par GitHub Pages : le programme de l'UE3 Informatique, données et IA (I1-I2) et le
parcours de formation IA (I1 à I5), module par module, avec leurs micro-compétences.

## Construire le site en local

```sh
make install     # gems dans vendor/bundle
make serve       # http://localhost:4000/maquette-cycle-preingenieur/
make brouillons  # même chose avec les choix à faire avec l'équipe, jamais publiés
make verifier    # build de production et contrôles de publication
```

## Modifier le programme

Les deux pages sont déduites des fichiers de `_data/` : il suffit d'y changer un texte, un nombre
d'heures ou un rattachement, et la carte, le tableau, les listes et les totaux suivent.

| Fichier | Contenu |
|---|---|
| `_data/ue3.yml` | Modules de l'UE3 et leurs micro-compétences |
| `_data/bandeau_ia.yml` | Modules du parcours IA ; `reprise: M11.1` réutilise une micro-compétence de l'UE3 |
| `_data/rncp.yml` | Blocs et compétences de la fiche RNCP40930 |

- L'en-tête de chaque fichier décrit ses champs.
- Le code d'une micro-compétence ne change plus une fois attribué : le parcours IA y fait référence.
- Le build s'arrête, avec la liste des erreurs, si un code est inconnu, en double ou mal rattaché.

## Organisation

| Emplacement | Contenu |
|---|---|
| `index.md`, `ue3/`, `bandeau-ia/`, `credits/` | Pages du site |
| `_includes/programme-*.html` | Structure des pages de programme et définitions |
| `_includes/a-trancher-*.html` | Choix à faire avec l'équipe, visibles avec `make brouillons` |
| `assets/js/ue3.js`, `bandeau-ia.js` | Les cinq vues de chaque page |
| `assets/css/_programme.scss` | Styles de ces deux pages |
| `_plugins/programme.rb` | Contrôle des données et préparation pour les pages |
| `_data/navigation.yml` | Sections du menu, affichées seulement si leur page est publiée |
| `_data/images.yml`, `credits.yml` | Photos et ressources, avec leur origine et leurs droits |

## Règles de publication

- Une fusion dans `main` vaut publication.
- Une page publiée porte une `version`. Sans `valide_le`, elle s'affiche comme document de travail,
  non validé ; ajouter la date le jour de la validation.
- `noindex: true` dans `_config.yml` tient le site hors des moteurs de recherche. Pour le passer à
  `false`, chaque page doit porter sa date de validation et chaque photo ses droits acquis.

## Base technique

Même base que [demarche-competences](https://github.com/Makerspace-Amiens/demarche-competences) :
thème `bulma-clean-theme` 1.3.1, couleur de marque rouge UniLaSalle, police Inter servie depuis le
dépôt, mêmes tâches GitHub Actions et mêmes contrôles.

Repris à l'identique, à mettre à jour par simple copie : `_sass/_main.scss`, `assets/fonts/`,
`_includes/head.html`, `footer.html` et `corps-page.html`, `_layouts/default.html` et
`reference.html`, et dans `assets/css/` les fichiers `_tokens`, `_fonts`, `_typography`, `_navbar`,
`_hero`, `_home`, `_documentation`, `_syntax` et `_utilities`.

Repris puis adaptés : `_layouts/home.html` (sans déroulé ni galerie), `_includes/statut-page.html` et
`_plugins/referencement.rb` (pages non validées admises), `assets/css/_pages.scss` (réduit à ce qui
sert ici), `scripts/`.
