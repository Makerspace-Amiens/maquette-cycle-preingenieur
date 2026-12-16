.PHONY: install serve brouillons build verifier

install:
	bundle config set --local path vendor/bundle
	bundle install

serve:
	bundle exec jekyll serve --livereload

# Aperçu local des pages non publiées (gabarits, brouillons) : ne jamais déployer ce build
brouillons:
	bundle exec jekyll serve --livereload --unpublished

build:
	JEKYLL_ENV=production bundle exec jekyll build

verifier: build
	bash scripts/verifier-site.sh
