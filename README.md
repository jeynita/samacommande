# SamaCommande

Application de courses entre étudiants sur le campus ESP/UCAD : un étudiant livreur annonce un trajet, les autres commandent dessus et sont livrés dans leur chambre.

## Fonctionnalités

**Étudiant**
- Inscription et connexion par téléphone et PIN
- Commande sur un trajet ouvert
- Paiement Wave ou Orange Money, transféré directement au livreur
- Suivi de commande, annulation avant confirmation du paiement
- Envoi d'un avis

**Livreur** (validé par l'administrateur)
- Publication et fermeture de trajets
- Confirmation des paiements, livraison

**Administrateur**
- Validation des livreurs
- Photos des boutiques et des produits
- Lecture des retours

## Technologies

- Backend : Spring Boot 4, PostgreSQL, Flyway, JWT
- Frontend : React, Vite, Tailwind CSS, GSAP, PWA
- Déploiement : Docker

## Lancer en local

Prérequis : Java 25, Node.js 22, PostgreSQL.

Variables d'environnement du backend :

| Variable | Rôle |
|---|---|
| SPRING_DATASOURCE_URL | adresse JDBC de la base |
| SPRING_DATASOURCE_USERNAME | utilisateur |
| SPRING_DATASOURCE_PASSWORD | mot de passe |
| APP_SECURITY_PIN_PEPPER | secret d'au moins 32 caractères, à conserver |
| APP_SECURITY_JWT_SECRET | secret d'au moins 32 caractères |

Backend :

~~~
cd backend
./mvnw spring-boot:run
~~~

Frontend :

~~~
cd frontend
npm install
npm run dev
~~~

Puis ouvrir http://localhost:5173.

Pour créer un administrateur, inscrire un compte puis mettre `is_admin` à `true` dans la table `users`.

## État du projet

En développement. Pas encore en ligne.

## Autrice

Dieynaba Balde, École Supérieure Polytechnique (UCAD), Dakar.