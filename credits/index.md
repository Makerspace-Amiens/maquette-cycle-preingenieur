---
title: Crédits
resume: Origine et licence des images, polices et bibliothèques utilisées par le site.
version: "0.1"
sommaire: false
---

| Ressource | Auteur | Licence | Source |
|---|---|---|---|
{%- for c in site.data.credits %}
| `{{ c.fichier }}` | {{ c.auteur }} | {{ c.licence }} | {% if c.source contains "://" %}[{{ c.source | split: "://" | last | split: "/" | first }}]({{ c.source }}){% else %}{{ c.source }}{% endif %} |
{%- endfor %}
{%- assign photos = site.data.images | where_exp: "i", "i.fichier != ''" %}
{%- for c in photos %}
| `{{ c.fichier }}` | {{ c.auteur }} | {{ c.licence }} | {% if c.source %}[{{ c.source | split: "://" | last | split: "/" | first }}]({{ c.source }}){% else %}{{ c.emplacement }}{% endif %} |
{%- endfor %}
