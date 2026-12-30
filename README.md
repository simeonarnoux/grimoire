# Grimoire V3 · Groupe
Compagnon de jeu local pour quatre joueurs et le MJ. Version statique pour GitHub Pages.

## Mise en ligne
Après accord explicite du propriétaire du dépôt, activer GitHub Pages dans les paramètres du dépôt. Choisir la branche main et le dossier / (root) dans Deploy from a branch. Le fichier .nojekyll conserve les ressources statiques telles quelles. Aucun serveur ni compilation nécessaire.

## Sauvegarde
Les données évolutives restent sur l'appareil, dans le stockage local du navigateur. Pour passer de l'ancien site à GitHub Pages, exporter la fiche (Réglages > Exporter) depuis l'ancien site puis l'importer sur le nouveau (Réglages > Importer).

Les statistiques et le profil de départ de Sahelseyin sont intégrés au code. Évaluer la confidentialité avant toute publication. La visibilité du dépôt et celle de GitHub Pages dépendent du forfait GitHub.

## Vérification
Avec Node.js, exécuter `node tests.mjs` depuis la racine.


## V2 — Combat tactique (D&D 2024)
Les attaques et combinaisons sont consultables sans combat actif ni saisie de dés.
Le suivi facultatif consigne le verdict de la table, les ressources et les actions utilisées.
Les formules sont déduites de l'équipement actuel. Le MJ confirme les touches, les conditions de sournoise et les effets.
Sources : [Classes 2024](https://www.dndbeyond.com/sources/dnd/br-2024/character-classes) et [Équipement 2024](https://www.dndbeyond.com/sources/dnd/br-2024/equipment/).

### Migration V1
Même clé de stockage et même identifiant PWA. La première ouverture migre l'édition non confirmée vers 2024, active les capacités correspondantes et conserve le reste de la fiche. Une copie de la sauvegarde précédente est conservée sous la clé `grimoire-sahelseyin-1-avant-v2`. Les sauvegardes JSON V1 restent importables. Exporter une sauvegarde avant de mettre à jour reste conseillé. Les traits et valeurs de la fiche initiale sont conservés sans recréer le personnage ; le don reste à préciser avec le MJ.

## V3 — Groupe local (4 joueurs + MJ)

La V3 commence sur un sélecteur de quatre profils. Sahelseyin est proposé avec son
profil initial ou, si elle existe, une copie de la sauvegarde V2 de cet appareil.
Les trois autres emplacements sont vides ; aucune donnée de compagnon n’est inventée.

- Un joueur importe un fichier JSON Grimoire V1/V2/V3 ou retranscrit ses valeurs papier.
- Les règles, dé de vie, CA exacte, caractéristique magique, bonus d'arme,
  nombre d'attaques par action et emplacements sont personnalisables.
- Les aides du filou arcanique sont conservées. Les autres classes disposent
  d'une aide contextuelle et de capacités saisies/importées ; leur progression
  et leurs choix spécifiques restent manuels, à vérifier avec le MJ.
- Le joueur exporte sa sauvegarde complète ou une copie pour le MJ (sans son journal
  personnel, historique de combat, personnalité et biographie).
- Le MJ importe quatre copies indépendantes : PV, CA, initiative, perception,
  états, ressources, armes, sorts, caractéristiques et inventaire. Il peut aussi
  copier un profil local. La consultation n'autorise aucune édition du personnage.
  Chaque copie affiche sa date ; le nouvel import doit être confirmé.
- Ce n'est pas une séparation sécurisée par compte : toute personne ayant accès
  à cet appareil peut ouvrir les profils locaux. Aucune donnée n'est envoyée à un
  serveur. Les mises à jour MJ nécessitent un nouveau fichier JSON.

### Sauvegardes et retour V2

La V3 copie la sauvegarde `grimoire-sahelseyin-1` au premier démarrage et écrit
ensuite dans `grimoire-groupe-v3`. La clé V2 n'est jamais écrasée ; revenir à V2
retrouve sa dernière sauvegarde V2, pas les changements V3. Exporter une sauvegarde
joueur avant une mise à jour est recommandé. La V3 conserve l'identifiant PWA.

### Tests

`node tests.mjs` : tests de règles régressifs, démarrage avec une sauvegarde V2,
modifications indépendantes, rendu joueur/MJ, transfert, rechargement et copie MJ
sans journal. La vérification de l’interface utilise un DOM simulé ; un essai
visuel sur iPhone et un test hors connexion réel restent à mener avant publication.
