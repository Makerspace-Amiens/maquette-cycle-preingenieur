#!/usr/bin/env bash
# Contrôle du site construit (_site), à lancer après `jekyll build`.
# Mêmes contrôles que demarche-competences, plus le 5 ter. Sort en erreur s'il reste un écart.
set -u
SITE="${1:-_site}"
erreurs=0
echec() { echo "ÉCHEC : $1"; erreurs=$((erreurs + 1)); }

[ -d "$SITE" ] || { echo "Dossier $SITE absent : lancer le build d'abord."; exit 1; }

noindex=$(grep -E '^noindex:' _config.yml | awk '{print $2}')

# 1. Balise noindex sur chaque page HTML
if [ "$noindex" = "true" ]; then
  while IFS= read -r f; do
    grep -q '<meta name="robots" content="noindex, nofollow">' "$f" || echec "pas de balise noindex dans $f"
  done < <(find "$SITE" -name '*.html')

  # 2. Ni sitemap, ni flux, ni robots.txt
  for f in sitemap.xml feed.xml robots.txt; do
    [ -e "$SITE/$f" ] && echec "$f présent alors que noindex est actif"
  done

  # 3. Ni balises SEO ni Open Graph
  grep -rlE 'property="og:|name="twitter:|rel="canonical"|application/ld\+json|<link[^>]+type="application/atom' "$SITE" --include='*.html' \
    | while read -r f; do echo "ÉCHEC : balise SEO dans $f"; done | grep . && erreurs=$((erreurs + 1))
fi

# 4. Aucun fichier de travail ni fichier caché
for motif in 'contexte*' 'README*' '.?*' 'scripts' 'Gemfile*' 'Makefile'; do
  trouve=$(find "$SITE" -name "$motif" | head -1)
  [ -n "$trouve" ] && echec "fichier interne publié : $trouve"
done

# 5. Aucun brouillon ni gabarit
grep -rl 'EXEMPLE' "$SITE" --include='*.html' | while read -r f; do echo "ÉCHEC : gabarit publié : $f"; done | grep . && erreurs=$((erreurs + 1))

# 5 bis. Aucune page en published: false (son titre ne doit apparaître dans aucun <title>)
while IFS= read -r f; do
  titre=$(sed -n 's/^title: *//p' "$f" | head -1 | sed 's/^"//; s/"$//')
  [ -z "$titre" ] && continue
  titre_typo=${titre//\'/’}
  grep -rlF -e "<title>$titre" -e "<title>$titre_typo" "$SITE" --include='*.html' | while read -r g; do echo "ÉCHEC : brouillon publié ($f) : $g"; done | grep . && erreurs=$((erreurs + 1))
done < <(grep -rlE '^published: false' --include='*.md' . 2>/dev/null | grep -vE '^\./(_site|vendor|photos-planches)/')

# 5 ter. Aucun choix à faire avec l'équipe (réservé à `make brouillons`)
grep -rl 'class="interne"' "$SITE" --include='*.html' | while read -r f; do echo "ÉCHEC : partie interne publiée : $f"; done | grep . && erreurs=$((erreurs + 1))

# 6. Aucun script ni feuille de style chargés depuis un autre domaine
grep -rhoE '<(script|link)[^>]+(src|href)="https?://[^"]+"' "$SITE" --include='*.html' | sort -u | grep . \
  && echec "ressource externe chargée (voir ci-dessus)"
grep -rhoE '@import url\(["'"'"']?https?://[^)]+' "$SITE" --include='*.css' | sort -u | grep . \
  && echec "import CSS externe (voir ci-dessus)"

# 7. Emplacements d'images encore vides : signalés, sans bloquer
vides=$(grep -rho 'data-emplacement="[^"]*"' "$SITE" --include='*.html' | sort -u | wc -l)
[ "$vides" -gt 0 ] && echo "ATTENTION : $vides emplacement(s) d'image sans photo (_data/images.yml)."

if [ "$erreurs" -gt 0 ]; then
  echo "$erreurs contrôle(s) en échec."
  exit 1
fi
echo "Site conforme : $(find "$SITE" -name '*.html' | wc -l) page(s) HTML contrôlée(s)."
