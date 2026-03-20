// On importe notre gestionnaire de la base de données (notre Model / DAO)
const GestionArticle = require('../models/article');

// ===============================================
// LECTURE DE TOUS LES ARTICLES (ET FILTRES) : GET
// ===============================================
// Contrôleur qui gère la liste. "requete" (ce que l'utilisateur envoie), "reponse" (ce que l'on renvoie)
exports.recupererListeArticles = (requete, reponse) => {
  // On récupère "query", c'est ce qui se trouve dans l'URL après le "?" (ex: ?category=Tech&author=John)
  const argumentsFiltres = {
    category: requete.query.category,
    author: requete.query.author,
    date: requete.query.date,
  };
  
  // Appel direct du modèle pour lister tout, on y passe nos filtres potentiels.
  GestionArticle.listerTout(argumentsFiltres, (erreurBDD, donneesRenvoyees) => {
    // S'il y a un souci interne ou dans la requête SQLite
    if (erreurBDD) return reponse.status(500).json({ erreur: erreurBDD.message });
    
    // Sinon, code HTTP 200 (Succès) et on renvoie le tableau complet.
    reponse.status(200).json(donneesRenvoyees);
  });
};

// ===============================================
// RECHERCHE DANS LES ARTICLES (BARRE DE RECHERCHE) : GET
// ===============================================
// Permet de chercher au cœur du texte d'un article
exports.rechercherArticlesVite = (requete, reponse) => {
  // Ex: /api/articles/search?query=MonMot
   const motCherche = requete.query.query;
  // Contrôle strict : interdire les recherches vides
  if (!motCherche) {
      return reponse.status(400).json({ erreur: 'Vous devez spécifier ce que vous cherchez (paramètre: query).' });
  }
  
  // Exécution de la fonction dans 'article.js'
  GestionArticle.chercherDansTout(motCherche, (erreurBDD, resultatsDeRecherche) => {
    // Renvoi des codes erreurs 500 (Server Error)
    if (erreurBDD) return reponse.status(500).json({ erreur: erreurBDD.message });
   // Si on arrive ici, c'est réussi (200)
   reponse.status(200).json(resultatsDeRecherche);
  });
};

// ===============================================
// LECTURE D'UN ARTICLE SEUL : GET
// ===============================================
// Contrôleur pour un article spécifique (qui a un identifiant unique)
exports.recupererContenuParID = (requete, reponse) => {
  // L'identifiant est présent directement dans l'URL. ex: /api/articles/4 -> params.id vaut 4.
  GestionArticle.lireUnSeul(requete.params.id, (erreurBDD, contenuArticle) => {
    // Si la DB a une erreur on l'intercepte
    if (erreurBDD) return reponse.status(500).json({ erreur: erreurBDD.message });
    // Si la fonction n'a retourné aucun contenu : 404 (Not Found)
    if (!contenuArticle) return reponse.status(404).json({ erreur: 'Cet article n\'existe pas dans notre base de données.' });
    
   // 200 = Tout est OK !
   reponse.status(200).json(contenuArticle);
  });
};

// ===============================================
// CREATION D'UN ARTICLE : POST
// ===============================================
// Rôle : insérer un élément dans la base
exports.ajouteArticle = (requete, reponse) => {
  // "body" = les informations de création envoyées dans la requête par le Front-end/Postman (en format JSON)
 const { title, content, author, date, category, tags } = requete.body;
  
  // Validation simple du formulaire ! Un post sans titre ça n'existe pas.
  if (!title || !author) {
     return reponse.status(400).json({ erreur: 'Le titre et le nom de l\'auteur sont OBLIGATOIRES !' });
  }

  // On lance la création via le modèle
  GestionArticle.creerUnNouveau({ title, content, author, date, category, tags }, (erreurBDD, nouvelId) => {
    // Code 500 en cas de pépin sqlite: erreur interne du serveur.
    if (erreurBDD) return reponse.status(500).json({ erreur: erreurBDD.message });
    
    // Code 201 (Created HTTP Status), pour dire qu'une insertion est réussie
    reponse.status(201).json({ message: 'Bingo, l\'article a été créé avec succès.', identifiantFinal: nouvelId });
  });
};

// ===============================================
// MODIFICATION PARTIELLE D'UN ARTICLE : PUT
// ===============================================
// Rôle : mettre à jour avec un ou tous les attributs
exports.modifierUnArticleTotal = (requete, reponse) => {
 // L'ID à changer est dans l'URL (params.id) et le nouveau contenu dans le corps (body)
 GestionArticle.modifier(requete.params.id, requete.body, (erreurBDD, nombreDeChangements) => {
    if (erreurBDD) return reponse.status(500).json({ erreur: erreurBDD.message });
    // SQLite ne plante pas s'il modifie "0" lignes, ça signifie juste qu'il a cherché pour rien
    if (nombreDeChangements === 0) return reponse.status(404).json({ erreur: 'Impossible de modifier, article absent ou valeurs identiques !!' });
    // Succès
    reponse.status(200).json({ message: 'Les ajustements de l\'article ont bien été sauvegardés.' });
  });
};

// ===============================================
// DETRUIRE UN ARTICLE : DELETE
// ===============================================
// Contrôleur qui lance l'effacement dans notre dossier.
exports.effacerUnDocument = (requete, reponse) => {
  GestionArticle.supprimerTotalement(requete.params.id, (erreurBDD, nombreDeSuppressions) => {
    // 500 = Serveur
    if (erreurBDD) return reponse.status(500).json({ erreur: erreurBDD.message });
    // Si rien n'est effacé, y'avait pas d'article.
    if (nombreDeSuppressions === 0) return reponse.status(404).json({ erreur: 'Opération échouée, l\'élément n\'existe pas.' });
    // OK 200 !
    reponse.status(200).json({ message: 'Article radié avec succès !' });
  });
};
