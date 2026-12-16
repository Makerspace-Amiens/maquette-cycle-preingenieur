# Typographie française : espace insécable avant « : ; ? ! »
# et apostrophe typographique, appliquées au texte des pages HTML produites.
# Le contenu des balises script, style, code et pre n'est pas modifié.

module Typographie
  PROTEGEES = %w[script style code pre].freeze

  def self.corriger(texte)
    texte
      .gsub(/(?<=[[:alnum:]»)\]%]) ([:;?!])(?=[\s<]|$)/, " \\1")
      .gsub(/(?<=[[:alpha:]])'(?=[[:alpha:]])/, "’")
  end

  def self.traiter(html)
    protegee = nil
    html.split(/(<[^>]+>)/).map do |morceau|
      if morceau.start_with?("<")
        nom = morceau[%r{\A</?([a-zA-Z0-9]+)}, 1]&.downcase
        if PROTEGEES.include?(nom)
          protegee = morceau.start_with?("</") ? nil : nom
        end
        morceau
      elsif protegee
        morceau
      else
        corriger(morceau)
      end
    end.join
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_render do |doc|
  next unless doc.output_ext == ".html" && doc.output

  doc.output = Typographie.traiter(doc.output)
end
