// Import du module SQLite en mode 'verbose' pour afficher plus de détails dans la console en cas de debug
const moduleSqlite = require('sqlite3').verbose(); 
const path = require('path');

// Définition du chemin absolu vers le fichier de base de données (remontée de 2 dossiers car on est dans src/config)
const cheminBaseDeDonnees = path.resolve(__dirname, '../../database.sqlite');

// Création de l'instance de la base de données. Si le fichier n'existe pas, SQLite va le créer automatiquement
const connexionBD = new moduleSqlite.Database(cheminBaseDeDonnees, (erreur) => {
  if (erreur) {
    // Si on arrive pas à se connecter ou à créer le fichier, on affiche une erreur rouge
    console.error('⚠ Problème de connexion avec SQLite :', erreur.message);
  } else {
    // Tout s'est bien passé
    console.log('✔ Connexion établie avec la base de données SQLite.');
    
    // Initialisation du schéma de la base de données : on crée la table si elle est absente.
    // On utilise AUTOINCREMENT pour id afin de garantir des identifiants uniques (1, 2, 3...)
   connexionBD.run(`
      CREATE TABLE IF NOT EXISTS articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT, /* Clé primaire, générée toute seule */
        title TEXT NOT NULL,                  /* Col titre, ne peut pas être vide */
        content TEXT NOT NULL,                /* Col contenu du post, ne peut pas être vide */
        author TEXT NOT NULL,                 /* Col auteur de l'article */
        date TEXT NOT NULL,                   /* Col date de publication (ex: 2026-03-20) */
        category TEXT,                        /* Col catégorie, peut être nulle */
        tags TEXT                             /* Col tags, un tableau transformé en chaîne (JSON stringify) */
      )
    `);
  }
});

// On exporte l'objet pour s'en servir dans les models (pour exécuter des requêtes)
module.exports = connexionBD;
