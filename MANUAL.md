# Manuel d'Utilisation - Vite & Gourmand

Ce document décrit les fonctionnalités de l'application et fournit les identifiants nécessaires pour tester les différents parcours utilisateurs.

## 🔑 Identifiants de Test

### 1. Administrateur
*   **Email** : `jose@viteetgourmand.com`
*   **Mot de passe** : `admin123`
*   **Accès** : Gestion complète (Menus, Employés, Statistiques, CA).

### 2. Employé
*   *Note : Le compte employé doit être créé par l'administrateur depuis son tableau de bord.*
*   **Accès** : Gestion des menus, visualisation des commandes.

### 3. Client (Utilisateur)
*   *Note : Vous pouvez créer un compte librement depuis la page "Inscription".*
*   **Accès** : Commande de menus, historique des commandes, modification du profil.

---

## 📖 Parcours Utilisateurs

### Parcours Visiteur (Non connecté)
1.  Accédez à la page d'accueil.
2.  Consultez les menus via l'onglet "Nos Menus".
3.  Utilisez les filtres (Prix, Thème) pour trier les menus.
4.  Cliquez sur "Voir le détail" d'un menu.
5.  Tentez de commander : un message vous invitera à vous connecter ou à créer un compte.
6.  Utilisez le formulaire de contact pour envoyer un message à l'entreprise.

### Parcours Client
1.  Connectez-vous ou créez un compte.
2.  Allez sur "Nos Menus" et choisissez un menu.
3.  Cliquez sur "Commander ce menu".
4.  Remplissez le formulaire de commande (Date, Heure, Adresse).
    *   *Astuce : Si vous choisissez une ville autre que Bordeaux, des frais de livraison s'appliquent.*
    *   *Astuce : Si vous commandez pour 5 personnes de plus que le minimum, une remise de 10% s'applique.*
5.  Validez la commande.
6.  Retrouvez votre commande dans "Mon Compte" > "Mes Commandes".

### Parcours Administrateur
1.  Connectez-vous avec les identifiants de José.
2.  Vous êtes redirigé vers le tableau de bord d'administration.
3.  **Onglet Menus** : Ajoutez un nouveau menu ou supprimez-en un existant.
4.  **Onglet Employés** : Créez un compte employé ou désactivez un compte existant.
5.  **Onglet Statistiques** : Visualisez le graphique des commandes par menu.
6.  **Onglet Chiffre d'Affaires** : Filtrez le CA par menu et par date.