# SamaCommande

Application de courses entre étudiants sur le campus ESP/UCAD : un étudiant livreur annonce un trajet, les autres commandent dessus et sont livrés dans leur chambre.

**Application (version de test) :** https://samacommande.onrender.com

## Fonctionnalités

**Étudiant**
- Inscription et connexion par téléphone et PIN
- Recherche d'un plat parmi toutes les boutiques
- Commande sur un trajet ouvert, ou à nouveau à partir de la dernière (« Recommander »)
- Paiement Wave ou Orange Money, transféré directement au livreur
- Suivi de commande, annulation avant confirmation du paiement
- Appel du livreur après paiement
- Notifications, avec alerte optionnelle à chaque nouveau trajet
- Envoi d'un avis
- Visite guidée à la première utilisation
- Demande pour devenir livreur, avec un seul numéro de paiement suffisant

**Livreur** (validé par l'administrateur)
- Publication d'un trajet (heure de départ et boutiques) et fermeture
- Nom, numéro et chambre de l'étudiant sur chaque commande
- Confirmation des paiements et livraison
- Annulation d'une commande non payée

**Administrateur**
- Validation des livreurs
- Gestion des boutiques, des produits et de leurs photos
- Lecture des retours

## Fonctionnement

1. Le livreur publie un trajet.
2. L'étudiant choisit ses produits et un trajet, puis commande.
3. Il envoie le montant au livreur, qui confirme le paiement.
4. Le livreur livre à la chambre et marque la commande comme livrée.

## Technologies

- Backend : Spring Boot 4, PostgreSQL, Flyway, JWT
- Frontend : React, Vite, Tailwind CSS, GSAP, PWA
- Déploiement : Docker, Render, Neon

## Lancer en local

Prérequis : Java 25, Node.js 22, PostgreSQL.

| Variable | Rôle |
|---|---|
| SPRING_DATASOURCE_URL | adresse JDBC de la base |
| SPRING_DATASOURCE_USERNAME | utilisateur |
| SPRING_DATASOURCE_PASSWORD | mot de passe |
| APP_SECURITY_PIN_PEPPER | secret d'au moins 32 caractères, à conserver |
| APP_SECURITY_JWT_SECRET | secret d'au moins 32 caractères |

Les notifications demandent en plus une paire de clés push. Aucun secret ne doit être enregistré dans Git.

Backend :

```
cd backend
./mvnw spring-boot:run
```

Frontend :

```
cd frontend
npm install
npm run dev
```

Puis ouvrir http://localhost:5173.

Pour créer un administrateur, inscrire un compte puis mettre `is_admin` à `true` dans la table `users`.

## Auteure

Dieynaba Baldé ([jeynita](https://github.com/jeynita))
