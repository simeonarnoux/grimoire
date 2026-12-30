# Grimoire V2 · Sahelseyin
Compagnon de jeu personnel. Version statique pour GitHub Pages.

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
