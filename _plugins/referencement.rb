# Trois garde-fous exécutés à chaque build.
#
# 1. Référencement. Le thème active jekyll-sitemap et jekyll-feed par ses
#    dépendances. Tant que `noindex: true` dans _config.yml, on retire du site
#    les fichiers qu'ils produisent (sitemap.xml, feed.xml, robots.txt).
#
# 2. Statut des pages. Toute page HTML publiée doit indiquer sa `version`, sinon le build
#    échoue. Une page sans `valide_le` s'affiche comme document de travail, non validé ; la date
#    devient obligatoire pour toutes dès que `noindex` vaut false. Les brouillons
#    (`published: false`, visibles avec --unpublished) sont dispensés des deux.

FICHIERS_DE_REFERENCEMENT = %w[/sitemap.xml /feed.xml /robots.txt].freeze

Jekyll::Hooks.register :site, :post_render do |site|
  next unless site.config["noindex"]

  site.pages.reject! { |page| FICHIERS_DE_REFERENCEMENT.include?(page.url) }
end

Jekyll::Hooks.register :site, :post_read do |site|
  contenus = site.pages + site.collections.values.flat_map(&:docs)
  manquants = contenus.select do |doc|
    doc.output_ext == ".html" && doc.write? && doc.data["published"] != false &&
      (doc.data["version"].to_s.empty? || (!site.config["noindex"] && doc.data["valide_le"].to_s.empty?))
  end
  next if manquants.empty?

  liste = manquants.map(&:relative_path).join(", ")
  raise Jekyll::Errors::FatalException,
        "Pages publiées sans version, ou sans date de validation (obligatoire si noindex: false) : #{liste}"
end

# 3. Photos. Le site ne peut pas passer en public (`noindex: false`) tant qu'une photo
#    déclarée dans _data/images.yml n'a pas ses droits de diffusion acquis et l'accord
#    des personnes reconnaissables.
Jekyll::Hooks.register :site, :post_read do |site|
  next if site.config["noindex"]

  bloquees = (site.data["images"] || []).select do |img|
    !img["fichier"].to_s.empty? && (img["droits"] != "acquis" || img["accord"] != true)
  end
  next if bloquees.empty?

  liste = bloquees.map { |img| img["id"] }.join(", ")
  raise Jekyll::Errors::FatalException,
        "Passage en public impossible : droits ou accord manquants pour les photos #{liste} (_data/images.yml)"
end
