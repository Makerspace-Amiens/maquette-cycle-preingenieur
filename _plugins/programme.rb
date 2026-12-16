# Programme de formation : contrôle _data/ue3.yml, _data/bandeau_ia.yml et _data/rncp.yml, puis
# prépare les données lues par les deux pages (assets/js/ue3.js et assets/js/bandeau-ia.js).
#
# 1. Contrôles. Le build s'arrête si un code est inconnu, en double ou mal rattaché : une faute de
#    frappe dans un fichier de données ne peut pas faire disparaître un module sans prévenir.
# 2. Reprises. Une micro-compétence `reprise` du parcours IA reçoit le texte, le critère et les
#    rattachements RNCP de ue3.yml : ils ne s'écrivent qu'une fois.
# 3. Sorties. `site.data.programme.ue3` et `site.data.programme.bandeau_ia` : données en JSON ;
#    `site.data.programme.comptes` : totaux affichés sur l'accueil.

require "json"
require_relative "typographie"

module Programme
  NIVEAUX_CE = %w[A1 A2 B1].freeze

  # Contrôle un jeu de données et réunit toutes les erreurs avant d'arrêter le build.
  class Controle
    attr_reader :erreurs

    def initialize
      @erreurs = []
    end

    def verifier(condition, message)
      @erreurs << message unless condition
      condition
    end

    def uniques(codes, fichier)
      codes.tally.each { |code, n| verifier(n == 1, "#{fichier} : code #{code} en double") }
    end

    def connus(codes, liste, ou)
      codes.each { |code| verifier(liste.include?(code), "#{ou} : code #{code.inspect} inconnu") }
    end

    def renseignes(objet, champs, ou)
      champs.each { |c| verifier(!objet[c].to_s.strip.empty?, "#{ou} : champ « #{c} » vide") }
    end
  end

  module_function

  # Espaces insécables et apostrophes : mêmes règles que le reste du site.
  def texte(valeur)
    Typographie.corriger(valeur.to_s)
  end

  def court(valeur)
    texte(valeur).gsub("&shy;", "\u00AD")
  end

  def liste(valeur)
    Array(valeur).map { |v| texte(v) }
  end

  def blocs_rncp(rncp)
    rncp.map do |bloc|
      items = bloc["competences"].each_with_index.map do |t, i|
        { c: "#{bloc['code']}-C#{i + 1}", t: texte(t) }
      end
      { c: bloc["code"], t: texte(bloc["titre"]), o: bloc["optionnel"] ? 1 : 0, i: items }
    end
  end

  def ue3(donnees, rncp, controle)
    semestres = donnees["semestres"].map { |s| s["code"] }
    elementaires = donnees["elementaires"].map { |e| e["code"] }
    items = rncp.flat_map { |b| b[:i].map { |i| i[:c] } }
    codes = donnees["modules"].map { |m| m["code"] }
    controle.uniques(codes + donnees["modules"].flat_map { |m| Array(m["micro"]).map { |x| x["code"] } }, "ue3.yml")

    modules = donnees["modules"].map do |m|
      ou = "ue3.yml, #{m['code']}"
      controle.renseignes(m, %w[nom court heures objectif evalue_sur projet cette_annee], ou)
      controle.connus([m["semestre"]], semestres, ou)
      controle.connus([m["theme"]], (1..donnees["themes"].size).to_a, ou)
      controle.connus(Array(m["prerequis"]), codes, ou)

      micro = Array(m["micro"]).map do |x|
        ou_x = "ue3.yml, #{x['code']}"
        controle.verifier(x["code"].to_s.start_with?("#{m['code']}."), "#{ou_x} : le code doit commencer par #{m['code']}.")
        controle.renseignes(x, %w[texte critere rncp], ou_x)
        controle.connus([x["ce"]], elementaires, ou_x)
        controle.connus([x["niveau"]], NIVEAUX_CE, ou_x)
        controle.connus(Array(x["rncp"]), items, ou_x)
        { c: x["code"], t: texte(x["texte"]), k: texte(x["critere"]), s: x["excellence"] ? 0 : 1,
          e: x["ce"], l: x["niveau"], r: Array(x["rncp"]) }
      end
      socle = micro.select { |x| x[:s] == 1 }
      { c: m["code"], s: m["semestre"], t: m["theme"], n: texte(m["nom"]), sn: court(m["court"]),
        h: m["heures"], g: texte(m["objectif"]), a: Array(m["prerequis"]), f: m["nouveau"] ? "n" : "",
        l: socle.map { |x| x[:l].to_s }.max, cp: socle.map { |x| x[:e].to_s[/\d+/].to_i }.uniq.sort,
        tr: texte(m["evalue_sur"]), pj: texte(m["projet"]), p: liste(m["cette_annee"]).join("<br>"),
        k: liste(m["contenus"]), mc: micro }
    end

    {
      themes: donnees["themes"].map { |t| court(t) },
      sems: donnees["semestres"].map do |s|
        { s: s["code"], an: s["annee"], m: s["marche"], l: texte(s["niveau"]), t: texte(s["titre"]),
          g: texte(s["objectif"]), p: texte(s["projet"]) }
      end,
      cp: donnees["competences"].to_h { |c| [c["code"][/\d+/], texte(c["nom"])] },
      cpn: donnees["competences"].to_h { |c| [c["code"][/\d+/], c["total"]] },
      ce: donnees["elementaires"].map { |e| { c: e["code"], p: e["code"][/\d+/].to_i, t: texte(e["texte"]) } },
      rn: rncp,
      mods: modules
    }
  end

  def heures(module_ia)
    bas, haut = Array(module_ia["heures"])
    haut ||= bas
    libelle = module_ia["heures_libelle"] || (bas == haut ? "#{bas} h" : "#{bas} à #{haut} h")
    [[bas, haut], texte(libelle).gsub(/(\d) h\b/, "\\1\u00A0h")]
  end

  def bandeau(donnees, donnees_ue3, rncp, controle)
    fils = donnees["fils"].map { |f| f["code"] }
    niveau = donnees["annees"].to_h { |a| [a["code"], a["niveau"]] }
    attendues = donnees["fils"].flat_map { |f| f["attendues"].keys.map { |n| "#{f['code']}-#{n}" } }
    items = rncp.flat_map { |b| b[:i].map { |i| i[:c] } }
    origine = donnees_ue3[:mods].flat_map { |m| m[:mc] }.to_h { |x| [x[:c], x] }
    modules_ue3 = donnees_ue3[:mods].to_h { |m| [m[:c], m[:n]] }
    codes = donnees["modules"].map { |m| m["code"] }
    controle.uniques(codes + donnees["modules"].flat_map { |m| Array(m["micro"]).map { |x| x["code"] } }, "bandeau_ia.yml")

    modules = donnees["modules"].map do |m|
      ou = "bandeau_ia.yml, #{m['code']}"
      controle.renseignes(m, %w[nom court heures objectif evalue_sur], ou)
      controle.connus([m["annee"]], niveau.keys, ou)
      controle.connus([m["fil"]], fils, ou)
      controle.connus(Array(m["prerequis"]), codes, ou)
      controle.connus(Array(m["ue3"]), modules_ue3.keys, ou)

      micro = Array(m["micro"]).map do |x|
        ou_x = "bandeau_ia.yml, #{x['code']}"
        controle.verifier(x["code"].to_s.start_with?("#{m['code']}."), "#{ou_x} : le code doit commencer par #{m['code']}.")
        controle.connus([x["attendue"]], attendues, ou_x)
        if x["reprise"]
          controle.connus([x["reprise"]], origine.keys, ou_x)
          (origine[x["reprise"]] || {}).slice(:t, :k, :s, :r).merge(c: x["code"], e: x["attendue"], o: x["reprise"])
        else
          controle.renseignes(x, %w[texte critere rncp], ou_x)
          controle.connus(Array(x["rncp"]), items, ou_x)
          { c: x["code"], t: texte(x["texte"]), k: texte(x["critere"]), e: x["attendue"],
            s: x["excellence"] ? 0 : 1, r: Array(x["rncp"]), o: "" }
        end
      end
      bornes, libelle = heures(m)
      { c: m["code"], s: m["annee"], t: fils.index(m["fil"]).to_i + 1, n: texte(m["nom"]), sn: court(m["court"]),
        h: bornes, hl: libelle, k: liste(m["contenus"]), g: texte(m["objectif"]), tr: texte(m["evalue_sur"]),
        a: Array(m["prerequis"]), ue: Array(m["ue3"]), l: niveau[m["annee"]], mc: micro }
    end

    {
      themes: donnees["fils"].map { |f| texte(f["nom"]) },
      code: fils,
      tl: donnees["fils"].map { |f| texte(f["competence"]) },
      ts: donnees["fils"].map { |f| texte(f["perimetre"]) },
      ans: donnees["annees"].map do |a|
        { s: a["code"], n: a["niveau"], t: texte(a["titre"]), g: texte(a["objectif"]),
          p: texte(a["projet"]), l: texte(a["livrable"]) }
      end,
      ce: donnees["fils"].flat_map { |f| f["attendues"].map { |n, t| { c: "#{f['code']}-#{n}", p: f["code"], t: texte(t) } } },
      rn: rncp,
      uen: modules_ue3,
      mods: modules
    }
  end

  # Le JSON est placé dans une balise <script> : « </ » ne doit pas pouvoir la fermer.
  def json(donnees)
    JSON.generate(donnees).gsub("</", "<\\/")
  end

  def preparer(site)
    absents = %w[rncp ue3 bandeau_ia].reject { |nom| site.data[nom] }
    unless absents.empty?
      raise Jekyll::Errors::FatalException, "Fichiers de données absents ou illisibles : #{absents.map { |n| "_data/#{n}.yml" }.join(', ')}"
    end

    controle = Controle.new
    rncp = blocs_rncp(site.data["rncp"])
    ue3 = ue3(site.data["ue3"], rncp, controle)
    ia = bandeau(site.data["bandeau_ia"], ue3, rncp, controle)
    unless controle.erreurs.empty?
      raise Jekyll::Errors::FatalException, "Données du programme à corriger :\n  - #{controle.erreurs.join("\n  - ")}"
    end

    micro_ue3 = ue3[:mods].sum { |m| m[:mc].size }
    propres_ia = ia[:mods].sum { |m| m[:mc].count { |x| x[:o].empty? } }
    site.data["programme"] = {
      "ue3" => json(ue3),
      "bandeau_ia" => json(ia),
      "comptes" => {
        "modules_ia" => ia[:mods].size, "modules_ue3" => ue3[:mods].size,
        "micro_competences" => micro_ue3 + propres_ia
      }
    }
  end
end

Jekyll::Hooks.register(:site, :post_read) { |site| Programme.preparer(site) }
