#!/usr/bin/env bash
# Relecture mécanique des fichiers ajoutés ou modifiés : règles d'écriture du site.
# Usage : scripts/relire.sh fichier... (par défaut : fichiers .md modifiés par rapport à main)
# Signale les tournures proscrites ; la décision de réécrire reste humaine.
set -u
if [ $# -eq 0 ]; then
  mapfile -t fichiers < <(git diff --name-only --diff-filter=AM main -- '*.md' '*.yml' '*.html')
else
  fichiers=("$@")
fi
[ ${#fichiers[@]} -eq 0 ] && { echo "Aucun fichier à relire."; exit 0; }

signale=0
cherche() { # $1 = motif (regex Perl, insensible à la casse), $2 = raison
  local r
  r=$(grep -nPi -- "$1" "${fichiers[@]}" 2>/dev/null) && { echo "== $2"; echo "$r"; signale=1; }
}

cherche "dans un monde o[uù]|en r[ée]sum[ée]|en conclusion|n'h[ée]sitez pas|voyons maintenant|il est important de noter" "Ouverture, clôture ou annonce creuse"
cherche "\b(crucial|cruciale|essentiel|essentielle|v[ée]ritable|au c(œ|oe)ur de|levier|leviers|holistique)\b" "Emphase (sauf citation exacte de la fiche RNCP)"
cherche "non seulement .* mais aussi|ce n'est pas .*, c'est " "Construction répétitive"
cherche " — .* — | — " "Tiret long en incise"
cherche "\\b(vit|vivent) dans|fai(t|re|sent) sens|impact(er|é|ée|és|ées|ant)\\b|adresser (un|le|la|les|des|ce|cette) (probl|sujet|question|besoin)|(est|sont|être) en charge d|\\bdigital(e|es|aux)?\\b|\\bprocess\\b|deadline|feedback|reporting|challeng|onboarding|\\bpitch|\\bfocus|\\bworkflow|\\bbooster|supporter (un|le|la|les) (projet|équipe)" "Anglicisme ou calque de l'anglais"
cherche "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" "Emoji"
cherche "^[a-z-]+-by:|generated (with|by)" "Signature ou co-auteur"
cherche "@[a-z0-9.-]+\.(fr|com|org)|sharepoint|teams\.microsoft|onedrive|intranet" "Adresse ou espace interne"
# Titres Markdown uniquement, sensible à la casse
r=$(printf '%s\n' "${fichiers[@]}" | grep -E '\.md$' | xargs -r grep -nP -- "^#{1,6} (\p{Lu}\p{Ll}+ ){2,}\p{Lu}" 2>/dev/null)
[ -n "$r" ] && { echo "== Titre avec une majuscule à chaque mot"; echo "$r"; signale=1; }

[ $signale -eq 0 ] && echo "Aucune tournure signalée dans ${#fichiers[@]} fichier(s)."
exit 0
