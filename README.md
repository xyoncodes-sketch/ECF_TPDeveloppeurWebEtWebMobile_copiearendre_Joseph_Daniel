# Vite & Gourmand - Application Web

Application de commande de menus traiteur développée pour l'entreprise "Vite & Gourmand".

## 🚀 Déploiement et Installation

### Prérequis
- Node.js (v14+)
- NPM

### Installation Locale
1. Cloner le dépôt :
   ```bash
   git clone https://github.com/votre-repo/vite-et-gourmand.git
   ```
2. Installer les dépendances :
   ```bash
   npm install
   ```
3. Lancer le serveur :
   ```bash
   node server.js
   ```
4. Accéder à l'application sur `http://localhost:3000`.

### Déploiement Docker
1. Construire l'image :
   ```bash
   docker build -t vite-et-gourmand .
   ```
2. Lancer le conteneur :
   ```bash
   docker run -p 3000:3000 vite-et-gourmand
   ```

---

## 🔒 Sécurité

Les dispositions suivantes ont été prises pour assurer la sécurité de l'application :

1.  **Hachage des Mots de Passe** : Les mots de passe ne sont jamais stockés en clair. Nous utilisons l'algorithme **SHA-256** (via le module `crypto` de Node.js) pour les hacher avant insertion en base de données.
2.  **Protection contre les Injections SQL** : Toutes les requêtes SQL utilisent des **Prepared Statements** (requêtes préparées) via la bibliothèque `sqlite3`. Cela empêche l'injection de code malveillant via les formulaires.
3.  **Validation des Entrées** : Les données reçues du client (formulaires de commande, création de compte) sont vérifiées côté serveur avant traitement.
4.  **Contrôle d'Accès (RBAC)** :
    *   Les routes d'administration (`/api/admin/*`) vérifient le rôle de l'utilisateur.
    *   Les comptes employés peuvent être désactivés instantanément par l'administrateur.
5.  **Gestion des Erreurs** : Les messages d'erreur retournés au client sont génériques pour ne pas exposer la structure interne de l'application ou de la base de données.

---

## 🛠 Choix Techniques

### Back-End : Node.js & Express
*   **Justification** : Node.js offre une architecture non-bloquante idéale pour gérer de multiples requêtes HTTP simultanées (commandes, affichage menus). Express est un framework minimaliste et robuste, standard de l'industrie.
*   **Base de Données** : **SQLite** a été choisi pour sa simplicité de mise en œuvre (fichier unique, pas de serveur dédié requis), ce qui facilite le déploiement et la sauvegarde pour une petite structure comme "Vite & Gourmand".
*   **NoSQL (Simulation)** : Pour les statistiques, un stockage JSON (fichier plat) est utilisé pour simuler une approche NoSQL, permettant une structure de données flexible pour l'analyse des ventes.

### Front-End : Vanilla JS & HTML/CSS
*   **Justification** : L'absence de framework lourd (comme React ou Angular) permet une application légère, rapide à charger et facile à maintenir pour des développeurs juniors. Cela garantit également une compatibilité maximale et un respect strict des standards web (W3C).

---

## 🌿 Stratégie Git

Le projet suit le workflow **Gitflow** simplifié :

1.  **Branche `main`** : Code de production, stable et testé. C'est la version déployée.
2.  **Branche `develop`** : Branche d'intégration principale. Toutes les nouvelles fonctionnalités y sont fusionnées.
3.  **Branches `feature/*`** :
    *   Créées depuis `develop`.
    *   Exemple : `feature/ajout-panier`, `feature/page-admin`.
    *   Une fois la fonctionnalité terminée et testée, une Pull Request est faite vers `develop`.

---

## 📂 Structure des Fichiers SQL

Conformément aux attentes, les fichiers SQL se trouvent dans le dossier `/database` :
*   `schema.sql` : Création des tables.
*   `seed.sql` : Insertion des données de test.

---

## ♿ Accessibilité (RGAA)

L'application respecte les critères d'accessibilité :
*   Contraste des couleurs suffisant (Texte foncé sur fond clair).
*   Utilisation de balises sémantiques HTML5 (`<header>`, `<main>`, `<footer>`, `<nav>`).
*   Attributs `alt` sur toutes les images.
*   Navigation au clavier possible sur les formulaires.