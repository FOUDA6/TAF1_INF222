// --- IMPORT DU ROUTEUR EXPRESS ET DU CONTROLLER
const express = require('express');
// Initialisation du routeur (mini application Express pour organiser le code)
const moduleRoutage = express.Router();
// Importation des fonctions de la "logique" (le cerveau) pour faire le pont
const gestionLogiqueArticles = require('../controllers/articleController');

/**
 * @swagger
 * components:
 *   schemas:
 *     Article:
 *       type: object
 *       required:
 *         - title
 *         - content
 *         - author
 *         - date
 *       properties:
 *         id:
 *           type: integer
 *           description: L'identifiant DB unique auto-généré de l'article (ex. 12)
 *         title:
 *           type: string
 *           description: L'en-tête, le titre de l'article de blog
 *         content:
 *           type: string
 *           description: Tout ce qui est écrit comme prose dans cet article
 *         author:
 *           type: string
 *           description: Le rédacteur / journaliste / contributeur de la publication
 *         date:
 *           type: string
 *           format: date
 *           description: Jour et année exacts (Format YYYY-MM-DD idéalement)
 *         category:
 *           type: string
 *           description: La grande famille de l'article (ex. Sport, High Tech)
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           description: Etiquettes (mots-clés pour le SEO ou de style)
 *       example:
 *         title: Mes débuts avec ExpressJS
 *         content: Je suis super content, Express est rapide à maîtriser !
 *         author: Étudiant de INF222
 *         date: "2026-03-24"
 *         category: Developpement
 *         tags: ["Code", "JavaScript", "INF222"]
 */

/**
 * @swagger
 * /api/articles/search:
 *   get:
 *     summary: Recherche à base de mot clef
 *     description: Permet de trouver instantanément un extrait de texte dans toute notre BD de manière floue (LIKE)
 *     tags: [Articles]
 *     parameters:
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         required: true
 *         description: La valeur à envoyer dans l'URL (?query=valeur)
 *     responses:
 *       200:
 *         description: Succès, les résultats trouvés
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Article'
 *       400:
 *         description: Erreur, vous avez laissé le mot vide
 */
// Lier la route /search vers la nouvelle fonction recherche de notre contrôleur
moduleRoutage.get('/search', gestionLogiqueArticles.rechercherArticlesVite);

/**
 * @swagger
 * /api/articles:
 *   get:
 *     summary: Obtenir tout ce qu'on peut lire (Tous les articles possibles !)
 *     description: S'il le faut, tu peux mettre des petits filtres (auteur, date, catégorie)
 *     tags: [Articles]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Catégoriser ?
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Écrit par ?
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: La fameuse liste !
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Article'
 */
// Appel de l'action de base GET -> récupération de la liste
moduleRoutage.get('/', gestionLogiqueArticles.recupererListeArticles);

/**
 * @swagger
 * /api/articles/{id}:
 *   get:
 *     summary: Extrait les informations d'une unique publication
 *     description: On veut obtenir qu'un seul élément au lieu d'une liste gigantesque
 *     tags: [Articles]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Cet id correspond à l'ID en base de l'élément visé
 *     responses:
 *       200:
 *         description: C'est le bon article en réponse
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Article'
 *       404:
 *         description: Aucun document sous ce numéro de référence dans le stock
 */
// Lier la méthode HTTP GET (à ce stade-là, il capte le /{id} en paramètre variable)
moduleRoutage.get('/:id', gestionLogiqueArticles.recupererContenuParID);

/**
 * @swagger
 * /api/articles:
 *   post:
 *     summary: Ajout pur et dur dans de nouveaux travaux dans le site.
 *     tags: [Articles]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Article'
 *     responses:
 *       201:
 *         description: Parfait, message intégré et lisible par tous
 *       400:
 *         description: Mauvais contenu de votre part (absence de titre etc)
 *       500:
 *         description: Notre disque dur a un bug (ou SQLite)
 */
// "POST" : envoi "sécurisé" de données (plutôt que dans l'URL comme le GET) pour la création
moduleRoutage.post('/', gestionLogiqueArticles.ajouteArticle);

/**
 * @swagger
 * /api/articles/{id}:
 *   put:
 *     summary: Remplacement ou rectification d'un brouillon posté (modification)
 *     tags: [Articles]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Identifiant SQL de l'article ciblé
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Article'
 *     responses:
 *       200:
 *         description: Succès, mise à niveau faite !
 *       404:
 *         description: Article absent des tables
 *       500:
 *         description: Erreur interne...
 */
// "PUT" correspond standardement aux changements / Update
moduleRoutage.put('/:id', gestionLogiqueArticles.modifierUnArticleTotal);

/**
 * @swagger
 * /api/articles/{id}:
 *   delete:
 *     summary: S'occupe de détruire une publication gênante
 *     tags: [Articles]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Quel est encore l'ID de cet article à effacer ?
 *     responses:
 *       200:
 *         description: Il a été littéralement pulvérisé 👍
 *       404:
 *         description: Ouf, il était dejà parti
 */
// DELETE efface la ressource du backend
moduleRoutage.delete('/:id', gestionLogiqueArticles.effacerUnDocument);

// On rend les routes disponibles à tous (notamment pour index.js)
module.exports = moduleRoutage;