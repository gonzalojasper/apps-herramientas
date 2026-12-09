/* Contenus des rubriques bonus (boussole de dépannage, 23 pièges, plan de 90 jours, aide-mémoire). Les données techniques sont des repères. Les normes applicables et les consignes du fabricant font foi. */
window.SQC = {
  protokoll: [
    { t: 'Relever la panne', d: 'Pose tes questions au calme avant d\'ouvrir le coffret. Plus les symptômes sont précis, plus la recherche est courte.', pts: ['Qu\'est-ce qui tombe : un appareil, un circuit, tout ? Depuis quand, d\'un coup ou petit à petit ?', 'Y a-t-il eu un déclencheur : travaux, orage, eau, nouvel appareil ?', 'Est-ce qu\'une protection déclenche (disjoncteur divisionnaire, interrupteur différentiel) ou est-ce que la tension n\'arrive tout simplement pas ?', 'Prends le schéma, la nomenclature et le dernier relevé de mesures ; compare-les avec l\'installation.'] },
    { t: 'Mettre en sécurité', d: 'Seuls des électriciens qualifiés interviennent sur l\'installation. Les cinq règles de sécurité selon la NF C 18-510 s\'appliquent avant tout travail hors tension.', pts: ['Séparer (coupure de tous les pôles).', 'Condamner pour empêcher la remise sous tension (cadenas, pancarte).', 'Vérifier l\'absence de tension sur tous les pôles (vérificateur bipolaire, à tester avant et après sur une source connue).', 'Mettre à la terre et en court-circuit là où l\'installation l\'exige.', 'Protéger par un écran ou un balisage les pièces voisines restées sous tension.'] },
    { t: 'Contrôle visuel', d: 'Beaucoup de défauts se voient avant même de mesurer.', pts: ['Décolorations, traces de brûlure, odeur de chaud, bornes fondues.', 'Position des protections : disjoncteur divisionnaire ou interrupteur différentiel déclenché ?', 'Bornes desserrées, conducteurs détachés, câbles écrasés, dégâts de rongeurs.', 'Humidité, poussière, insectes dans le coffret.', 'Le repérage correspond-il à l\'installation ?'] },
    { t: 'Localiser', d: 'Coupe en deux au lieu de deviner : teste toujours la moitié du parcours où le défaut doit se trouver.', pts: ['Remonte de la protection vers la charge : alimentation, protection, câble, appareil de commande, récepteur.', 'Sépare le circuit au milieu (boîte de dérivation, borne) et teste les deux moitiés.', 'Si le différentiel déclenche : réenclenche les circuits un par un jusqu\'à ce qu\'il retombe.', 'Commandes : évalue séparément les entrées, la bobine, les contacts auxiliaires et la sortie.'] },
    { t: 'Mesurer', d: 'C\'est la mesure qui tranche, pas la supposition. Instruments selon la NF EN 61557, à vérifier avant chaque mesure.', pts: ['Tension : L–N, L–PE, N–PE, et aussi L–L en triphasé.', 'Continuité et résistance uniquement hors tension.', 'Résistance d\'isolement sous 500 V DC (tension nominale jusqu\'à 500 V), récepteurs et électronique débranchés au préalable. Valeur repère selon la NF C 15-100 : au moins 1 MΩ.', 'Impédance de boucle et condition de coupure si tu soupçonnes des câbles trop longs.', 'Différentiel : mesure le courant et le temps de déclenchement, ne te contente pas d\'appuyer sur le bouton test.'] },
    { t: 'Réparer', d: 'Traite la cause, pas le symptôme.', pts: ['Remplace le composant défectueux par un équivalent ou meilleur (mêmes caractéristiques).', 'N\'augmente jamais le courant assigné d\'un disjoncteur pour contourner un déclenchement.', 'Serre les bornes au couple prescrit.', 'Trouve l\'origine de la défaillance (surcharge, humidité, chaleur, vibration) pour qu\'elle ne revienne pas.'] },
    { t: 'Tester et documenter', d: 'Le travail n\'est fini qu\'après le test.', pts: ['Essai de fonctionnement et nouvelle mesure des circuits concernés.', 'Test du différentiel (bouton et mesure), nouveau relevé des valeurs d\'isolement et du conducteur de protection.', 'Mets à jour le schéma et le repérage ; photos avant et après.', 'Remplis le relevé de mesures et explique à l\'exploitant ce que tu as trouvé et modifié.'] }
  ],
  fehler: [
    ['Démarrer sans vérifier l\'absence de tension', 'L\'erreur la plus fréquente et la plus dangereuse.', 'Respecte les cinq règles de sécurité, utilise un vérificateur bipolaire et teste-le avant et après la mesure sur une source connue.'],
    ['Ne pas comparer le schéma avec l\'installation', 'Les schémas sont souvent périmés ; on cherche au mauvais endroit.', 'Fais des sondages sur place, note les écarts sur le schéma puis mets-le à jour.'],
    ['Ne traiter que le symptôme', 'Le disjoncteur déclenche, alors on en met un plus gros.', 'N\'augmente jamais le courant assigné sans vérifier la section du câble et le mode de pose. Cherche l\'origine de la surcharge.'],
    ['Réenclencher le différentiel encore et encore', 'Réenclencher à répétition masque un vrai défaut d\'isolement.', 'Coupe les circuits un par un, mesure l\'isolement, débranche les récepteurs un à un.'],
    ['Neutres inversés entre circuits différentiels', 'Un neutre commun derrière deux différentiels les fait déclencher tous les deux.', 'Chaque groupe différentiel a son propre neutre. Cherche les pontages et les inversions sur la barrette de neutre.'],
    ['Mesurer la continuité sous tension', 'Valeurs fausses, au pire un appareil de mesure détruit ou un accident.', 'Mesure la continuité et la résistance uniquement après séparation et hors tension.'],
    ['Mesurer l\'isolement avec l\'électronique branchée', 'Parafoudres, alimentations et variateurs faussent la mesure ou se détruisent.', 'Débranche les récepteurs, déconnecte le parafoudre et l\'électronique, puis mesure.'],
    ['Rater les bornes desserrées', 'Les mauvais contacts chauffent et ne se révèlent que sous charge.', 'Vérifie le couple de serrage, cherche les décolorations, contrôle sous charge à la caméra thermique.'],
    ['Croire aveuglément l\'appareil de mesure', 'Pile vide, cordon défectueux, mauvais calibre.', 'Avant la mesure, vérifie l\'appareil sur une source connue et contrôle les cordons.'],
    ['Plusieurs modifications à la fois', 'Après coup, personne ne sait ce qui a réglé le problème.', 'Une modification, un test, tu notes le résultat, puis tu passes à la suivante.'],
    ['Ne pas interroger l\'exploitant', 'La meilleure info (depuis quand, après quoi) reste inexploitée.', 'Pose toujours les questions de l\'étape 1 de la boussole de dépannage et note les réponses.'],
    ['Mauvaise courbe de déclenchement', 'Un disjoncteur courbe C sur un long câble coupe trop tard en cas de défaut.', 'Mesure l\'impédance de boucle et vérifie la condition de coupure ; choisis la courbe selon la charge.'],
    ['Ordre des phases non vérifié', 'Le moteur tourne à l\'envers, la pompe ne débite pas, le ventilateur refroidit mal.', 'Vérifie l\'ordre des phases avec un indicateur de rotation avant le premier démarrage du moteur.'],
    ['Mauvaise tension de bobine sur le contacteur', 'Un contacteur 24 V sur 230 V grille ; un contacteur 230 V sur 24 V ne colle pas.', 'Compare la tension de bobine indiquée sur l\'appareil avec la tension de commande.'],
    ['Contacts NF et NO confondus', 'Le montage fonctionne à l\'envers : l\'arrêt d\'urgence n\'agit pas, le verrouillage manque.', 'Respecte le marquage : 13/14 contact NO, 21/22 contact NF. Vérifie sur le schéma et sur l\'appareil.'],
    ['Protection moteur réglée au maximum', 'Le moteur n\'est plus protégé.', 'Règle sur le courant assigné de la plaque signalétique, pas sur le bout de l\'échelle.'],
    ['Conducteur de protection non mesuré', 'Un PE coupé ne se remarque pas en fonctionnement normal.', 'Mesure la continuité du conducteur de protection entre coffret, enveloppes et récepteurs (basse résistance, selon la NF C 15-100).'],
    ['Circuit de commande sans protection propre', 'Sinon, un défaut dans la commande touche tout le départ.', 'Protège les circuits de commande séparément (transformateur de commande, alimentation, disjoncteur adapté).'],
    ['Boutons et arrêt d\'urgence non testés à l\'appareil', 'Des blocs de contacts encrassés donnent des défauts aléatoires.', 'Actionne les blocs de contacts et mesure-les ; en cas de doute, remplace-les.'],
    ['Chute de tension ignorée', 'Câbles longs et section trop faible : les appareils fonctionnent mal ou s\'arrêtent.', 'Mesure ou calcule la chute de tension ; comme repère, 3 % au maximum à partir du compteur. Vérifie la valeur applicable selon la NF C 15-100.'],
    ['Mélanger les circuits', 'Deux circuits partagent le N ou le PE dans un câble ; le différentiel déclenche sans raison apparente.', 'Un jeu de conducteurs par circuit, séparation nette sur les barrettes de neutre et de terre.'],
    ['Rien n\'est documenté', 'La prochaine fois, la recherche repart de zéro.', 'Reporte tout de suite photos, valeurs mesurées et modifications dans le relevé et sur le repérage.'],
    ['Remettre sous tension sans essai de fonctionnement', 'Un défaut à moitié réglé revient, et c\'est le client qui le voit en premier.', 'Avant de rendre l\'installation : essai de fonctionnement, test du différentiel et point avec l\'exploitant.']
  ],
  plan: [
    ['État des lieux', ['Photographie trois de tes derniers travaux et juge-les honnêtement : comment un client les verrait-il ?', 'Ouvre le projet d\'exemple dans l\'application et crée ton propre projet.', 'Remplis ton cartouche (nom, entreprise, adresse).']],
    ['Monter un tableau type', ['Reproduis en projet le tableau type d\'une maison individuelle.', 'Choisis les rangées et la largeur pour garder environ 20 % de réserve.', 'Duplique le projet pour t\'en servir de modèle.']],
    ['Envoyer le premier PDF', ['Exporte le PDF et regarde-le d\'un œil critique : tout est-il lisible ?', 'Joins le document pour ton prochain client ou pour ton responsable.', 'Note les retours.']],
    ['Nomenclature et devis', ['À partir de la nomenclature, demande les prix au grossiste.', 'Complète le fabricant et la référence de chaque appareil.', 'Rédige un devis avec le plan du coffret en pièce jointe.']],
    ['Repérage et ordre', ['Donne un libellé clair à tous les circuits.', 'Compare le repérage du vrai coffret avec celui de l\'application.', 'Fixe ton propre standard de repérage.']],
    ['Contrôler et mesurer', ['Refais la mesure d\'isolement, le contrôle du conducteur de protection et le test du différentiel selon la NF C 15-100.', 'Note les valeurs dans ton propre relevé.', 'Fais étalonner l\'appareil de mesure si c\'est le moment.']],
    ['S\'entraîner aux commandes', ['Dans le simulateur de contacteurs, monte l\'auto-maintien, sans défaut puis avec défaut.', 'Joue l\'inversion de sens avec et sans verrouillage.', 'Redessine le schéma d\'une vraie commande de ton entreprise.']],
    ['Dépanner avec la boussole', ['Applique les sept étapes sur tes trois prochaines interventions.', 'Pour chaque intervention, note en deux phrases ce qui a permis de trouver le défaut.', 'Complète la liste des pièges avec ton expérience.']],
    ['Les 23 pièges en mode audit', ['Passe en revue un de tes tableaux à l\'aide des 23 pièges.', 'Documente chaque constat avec une photo et la solution.', 'Fais-en ta check-list personnelle.']],
    ['Communication avec le client', ['Fournis les photos avant/après et le PDF avec chaque chantier.', 'Explique au client avec des mots simples ce que tu as réalisé.', 'Demande un petit retour ou une recommandation.']],
    ['Choisir une spécialité', ['Décide quel domaine tu veux développer (borne de recharge, photovoltaïque, domotique, coffrets de commande).', 'Crée pour cela deux projets d\'exemple dans l\'application.', 'Choisis une formation continue ou un stage chez un fabricant.']],
    ['Présenter tes devis avec assurance', ['Prépare des devis types pour trois travaux courants.', 'Détaille à part la main-d\'œuvre, le matériel et la documentation.', 'Fais de ton PDF une partie fixe du devis.']],
    ['Bilan et 90 jours suivants', ['Passe en revue tous les projets des dernières semaines : qu\'est-ce qui t\'a fait gagner du temps, qu\'est-ce qui a convaincu les clients ?', 'Fixe trois objectifs pour les 90 prochains jours.', 'Recommence le plan depuis le début avec ces nouveaux objectifs.']]
  ],
  farben: [
    ['L1', 'marron', '#7A4A21', 'Conducteur de phase 1'], ['L2', 'noir', '#1A1A1A', 'Conducteur de phase 2'], ['L3', 'gris', '#8E939B', 'Conducteur de phase 3'], ['N', 'bleu', '#2A6FDB', 'Conducteur neutre'], ['PE', 'vert-jaune', 'url(#sqpe)', 'Conducteur de protection']
  ],
  serien: [
    ['ABB S200 / S200M', 'Disjoncteurs modulaires avec pouvoir de coupure assigné de 6 ou 10 kA.'],
    ['Hager HTN', 'Disjoncteurs de ligne principale sélectifs pour montage sur rail DIN.'],
    ['Siemens SENTRON 5SV1', 'Disjoncteur différentiel 1P+N compact sur un module.'],
    ['Doepke DFS', 'Interrupteurs différentiels. Choisis le type A, F ou B selon les équipements raccordés.'],
    ['Eaton xPole / FAZ', 'Disjoncteurs modulaires, par ex. FAZ pour des exigences accrues de pouvoir de coupure.'],
    ['Schneider Electric Acti9 iC60', 'Disjoncteurs modulaires.'],
    ['Legrand DX³', 'Disjoncteurs, aussi en versions 10 kA.']
  ],
  normen: [
    ['NF C 15-100', 'Protection contre les chocs électriques (différentiels, conditions de coupure)'],
    ['NF C 15-100', 'Protection des câbles et conducteurs contre les surintensités'],
    ['NF C 15-100', 'Protection contre les surtensions transitoires, parafoudre (SPD)'],
    ['NF C 15-100', 'Canalisations et câbles, courants admissibles'],
    ['NF C 15-100', 'Appareils de sectionnement et de commande'],
    ['NF C 15-100', 'Vérification initiale : examen visuel, mesures, essais'],
    ['NF C 18-510', 'Opérations sur les installations électriques, cinq règles de sécurité, habilitation électrique'],
    ['NF C 14-100', 'Raccordement au réseau et emplacement du compteur. À coordonner avec le gestionnaire de réseau de distribution.'],
    ['NF C 15-100', 'Équipement minimal des logements. Vérifie le nombre et la répartition des circuits selon le logement et son usage.'],
    ['NF C 15-100', 'Installations électriques des logements : conception, équipement, cheminement des câbles'],
    ['NF EN 61439', 'Ensembles d\'appareillage à basse tension (tableaux de répartition, coffrets)'],
    ['NF C 15-100', 'Repérage des conducteurs : marron, noir, gris, bleu, vert-jaune'],
    ['NF C 18-510', 'Contrôle des installations électriques fixes en exploitation']
  ],
  quer: [
    ['6–13 A', '1,5 mm²'], ['16 A', '2,5 mm² (1,5 mm² seulement avec un mode de pose favorable)'], ['20 A', '2,5 mm²'], ['25 A', '4 mm²'], ['32 A', '6 mm²'], ['40 A', '10 mm²'], ['50 A', '16 mm²'], ['63 A', '25 mm² (16 mm² avec un mode de pose favorable)']
  ]
};
