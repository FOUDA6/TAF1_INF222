// ==========================================
// IMPORTATION DES MODULES EXTERNES ET INTERNES
// ==========================================
// Express est le framework principal utilisé pour la création de notre serveur API
const express = require('express'); 
// CORS permet de contourner les restrictions de sécurité du navigateur pour permettre à d'autres domaines d'accéder à l'API
const cors = require('cors'); 
// Body-parser nous permet de lire facilement les données JSON envoyées dans les requêtes clientes
const bodyParser = require('body-parser');
// Swagger sert à générer la documentation de notre API
const swaggerJsdoc = require('swagger-jsdoc'); 
// Swagger UI permet d'avoir une interface web pour tester la documentation Swagger
const swaggerUi = require('swagger-ui-express');
// Importation du fichier qui contient toutes nos routes ou points d'entrée de notre API
const routesArticles = require('./src/routes/articleRoutes');

// ==========================================
// INITIALISATION DU SERVEUR ET DES VARIABLES
// ==========================================
const serveurPrincipal = express(); 
// Définition du port d'écoute : celui fourni par l'environnement ou 3000 par défaut
const PORT_D_ECOUTE = process.env.PORT || 3000; 

// ==========================================
// AJOUT DES MIDDLEWARES
// ==========================================
// Active CORS pour toutes les requêtes (pratique pour l'interconnexion avec un frontend)
serveurPrincipal.use(cors());
// Indique au serveur qu'il doit transformer les corps de requêtes au format JSON en objets JavaScript
serveurPrincipal.use(bodyParser.json()); 

// ==========================================
// PARAMETRAGE DE SWAGGER (DOCUMENTATION)
// ==========================================
// Configuration de base pour l'outil de documentation OpenAPI (Swagger)
const configurationDocument = {
    definition: {
        openapi: '3.0.0', // Version de la norme OpenAPI
        info: {
            title: 'API Blog - Projet Étudiant',
            version: '1.0.0',
            description: 'Système backend de gestion de blog réalisé pour le TAF 1 de INF222. Gère les articles.',
        },
        servers: [
            {
                url: `http://localhost:${PORT_D_ECOUTE}`, // Lien vers notre serveur local
            },
        ],
    },
    apis: ['./src/routes/*.js'], // Emplacement des fichiers contenant les commentaires Swagger
};

// Génération de la spécification au format JSON
const specSwagger = swaggerJsdoc(configurationDocument);
// Route spéciale pour voir l'interface visuelle de Swagger
serveurPrincipal.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specSwagger));

// ==========================================
// LIAISON DES ROUTES
// ==========================================
// Toutes les routes définies dans articleRoutes.js seront accessibles à partir du préfixe /api/articles
serveurPrincipal.use('/api/articles', routesArticles);

// ==========================================
// DEMARRAGE DU SERVEUR
// ==========================================
serveurPrincipal.listen(PORT_D_ECOUTE, () => {
    console.log(`[SUCCÈS] Le serveur écoute sur http://localhost:${PORT_D_ECOUTE}`);
    console.log(`[INFO] La documentation Swagger est consultable sur http://localhost:${PORT_D_ECOUTE}/api-docs`);
});