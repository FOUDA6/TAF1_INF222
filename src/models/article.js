const connexionBD = require('../config/database'); 

// Déclaration de notre "Couche d'Accès aux Données" (DAO) sous forme d'objet
const GestionArticle = {
  
  // L'appel du fichier de connexion SQLite configuré précédemment
const connexionBD = require('../config/database'); 

// Déclaration de notre "Couche d'Accès aux Données" (DAO) sous forme d'objet
const GestionArticle = {
  
  // ============================================
  // RECUPERER TOUS LES ARTICLES (ET FILTRAGE)
  // ============================================
  // Permet de tout lister, et d'appliquer optionnellement des conditions précises sur catégorie, auteur, date
  listerTout: (parametresFiltres, fonctionDeRetour) => {
    // La requête de base pour tout lire de bout en bout
    let requeteSQL = `SELECT * FROM articles`; 
    let valeurs = []; // Accueillera les valeurs des éventuels filtres pour éviter les injections SQL
    
    // Vérification des conditions : la requête "query" va changer si un filtre a été envoyé
    if (parametresFiltres.category || parametresFiltres.author || parametresFiltres.date) {
      let criteres = [];
      if (parametresFiltres.category) {
        criteres.push(`category = ?`); 
        valeurs.push(parametresFiltres.category);
      }
      if (parametresFiltres.author) {
        criteres.push(`author = ?`);
        valeurs.push(parametresFiltres.author);
      }
      if (parametresFiltres.date) {
        criteres.push(`date = ?`);
        valeurs.push(parametresFiltres.date);
      }
     // On fusionne les parties de la requête (Ex : SELECT * FROM articles WHERE category = ? AND author = ?)
     requeteSQL += ` WHERE ` + criteres.join(' AND ');
    }
    
    // .all = ramener un tableau complet des résultats
    connexionBD.all(requeteSQL, valeurs, (erreur, lignes) => {
      if (erreur) {
          // Si erreur de syntaxe par exemple, on stoppe et renvoie l'erreur
          return fonctionDeRetour(erreur, null);
      }
      // Succès, il faut transformer la chaîne JSON des "tags" pour renvoyer un vrai tableau JS
      if (lignes) {
         lignes = lignes.map(colonne => ({...colonne, tags: JSON.parse(colonne.tags)}));
      }
      // On retourne à celui qui nous a appelé (le controller) l'erreur (nulle) et les résultats de SQLite
      fonctionDeRetour(erreur, lignes);
    });
  },

  // ============================================
  // RECHERCHER RAPIDEMENT PAR TEXTE DIRECT
  // ============================================
  // Une fonctionnalité très pratique si on cherche un morceau de titre ou un extrait
  chercherDansTout: (phrase, fonctionDeRetour) => {
   // Le "%" signifie "peu importe ce qu'il y a avant ou après" -> "%mot%"
   const motsCles = `%${phrase}%`;
   // On regarde dans les deux colonnes principales titre/contenu si elles contiennent "motsCles"
    connexionBD.all(
      `SELECT * FROM articles WHERE title LIKE ? OR content LIKE ?`,
      [motsCles, motsCles], 
      (erreur, lignes) => {
        if (lignes) {
           lignes = lignes.map(l => ({...l, tags: JSON.parse(l.tags)}));
        }
        fonctionDeRetour(erreur, lignes);
      }
    );
  },

  // ============================================
  // LIRE UN ARTICLE PRECIS GRÂCE A SON IDENTIFIANT 
  // ============================================
  lireUnSeul: (idArticle, fonctionDeRetour) => {
    // .get = récupérer le premier élément qui correspond
     connexionBD.get(`SELECT * FROM articles WHERE id = ?`, [idArticle], (erreur, vue) => {
      // Transformation des informations en tableau pour que les tags redeviennent valides si "vue" existe
      if (vue) {
        vue.tags = JSON.parse(vue.tags);
      }
      fonctionDeRetour(erreur, vue);
    });
  },

  // ============================================
  // CREER ET ENREGISTRER UN ARTICLE NEUF
  // ============================================
  creerUnNouveau: (infosArticle, fonctionDeRetour) => {
    // Déstructuration des valeurs de base de l'objet fourni
   const { title, content, author, date, category, tags } = infosArticle;
    
    // .run pour exécuter une action qui ne demande pas de parcourir des résultats (INSERT, UPDATE...)
    connexionBD.run(
      `INSERT INTO articles (title, content, author, date, category, tags) VALUES (?, ?, ?, ?, ?, ?)`,
      [title, content, author, date, category, tags ? JSON.stringify(tags) : '[]'],
      function (erreur) {
        // "this" représente la réponse de sqlite3, "lastID" est l'id du nouvel article ajouté
        fonctionDeRetour(erreur, this ? this.lastID : null);
      }
    );
  },

  // ============================================
  // METTRE A JOUR / MODIFIER UN EXistant 
  // ============================================
  // Remplacer uniquement les champs fournis dans la requête
  modifier: (idArticle, detailsAChanger, fonctionDeRetour) => {
    const { title, content, category, tags } = detailsAChanger;
    let partiesSQL = []; 
    let assignations = [];
    
    // On rajoute les variables une a une, si elles ont été transmises
    if (title) { partiesSQL.push('title = ?'); assignations.push(title); }
    if (content) { partiesSQL.push('content = ?'); assignations.push(content); }
    if (category) { partiesSQL.push('category = ?'); assignations.push(category); }
    // Transforme le tableau d'entrée en texte lisible par la BDD (ex: ["tech"] devient '["tech"]')
    if (tags) { partiesSQL.push('tags = ?'); assignations.push(JSON.stringify(tags)); }
    
    // Rien à modifier ? on le dit via le callback (0 lignes modifiées)
    if (partiesSQL.length === 0) {
        return fonctionDeRetour(null, 0);
    }
    
    connexionBD.run(
      `UPDATE articles SET ${partiesSQL.join(', ')} WHERE id = ?`,
      // ...assignations décompose le tableau pour tout injecter proprement, puis l'ID
      [...assignations, idArticle], 
      function (erreur) {
        // "this.changes" permet de savoir combien d'objets ou lignes ont été vraiment affectés
        fonctionDeRetour(erreur, this ? this.changes : 0);
      }
    );
  },
  
  // ============================================
  // EFACER COMPLETEMENT UN ARTICLE
  // ============================================
  supprimerTotalement: (idArticle, fonctionDeRetour) => {
    // Supprime où l'ID correspond
    connexionBD.run(`DELETE FROM articles WHERE id = ?`, [idArticle], function (erreur) {
      fonctionDeRetour(erreur, this.changes); 
    });
  }
};

// On exporte notre objet magique !
module.exports = GestionArticle;