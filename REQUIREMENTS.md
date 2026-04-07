# PCB Vision - Requirements

Ce document decrit les exigences principales du projet (fonctionnelles et non fonctionnelles).

## 1. Exigences fonctionnelles

### 1.1 Authentification

- Le systeme doit permettre l'inscription d'un utilisateur.
- Le systeme doit permettre la connexion (email + mot de passe).
- Le systeme doit maintenir une session (localStorage/sessionStorage selon preference).
- Le systeme doit permettre la deconnexion.
- Le systeme doit proteger les routes privees.
- Le systeme doit separer les acces User/Admin par role.

### 1.2 Gestion des analyses (User)

- L'utilisateur doit pouvoir uploader une image PCB.
- Le frontend doit envoyer l'image au backend via API.
- Le systeme doit afficher l'etat du traitement (loading/progression).
- Le systeme doit afficher un resultat detaille:
  - statut global (valide/defauts),
  - liste des defauts detectes,
  - confiance de detection,
  - explication et recommandations.
- L'utilisateur doit pouvoir consulter l'historique des analyses.
- L'utilisateur doit pouvoir supprimer une analyse de son historique.

### 1.3 Dashboard utilisateur

- Le dashboard user doit afficher:
  - total analyses,
  - total defauts,
  - taux de reussite,
  - dernieres analyses.

### 1.4 Dashboard administrateur

- Le dashboard admin doit afficher:
  - nombre total utilisateurs,
  - total analyses,
  - total defauts detectes,
  - precision IA,
  - etat des services (backend/IA/DB),
  - operations utilisateurs (charts),
  - indicateurs qualite modele (confiance moyenne, erreurs potentielles, temps moyen).
- L'admin doit pouvoir acceder aux pages de gestion (users, analyses, systeme, logs).

### 1.5 Internationalisation et theming

- Le systeme doit supporter au minimum 2 langues: francais (defaut) et anglais.
- Le changement de langue doit etre global et persistant.
- Le systeme doit supporter dark mode et light mode.
- Le changement de theme doit etre global et persistant.

## 2. Exigences non fonctionnelles

### 2.1 Performance

- Les pages principales doivent se charger rapidement.
- Les appels API doivent afficher des etats de chargement explicites.
- Le frontend doit rester fluide sur mobile et desktop.

### 2.2 Securite

- Les routes sensibles doivent etre protegees.
- Les donnees de session doivent etre gerees de maniere coherente.
- Les erreurs d'authentification doivent etre traitees proprement.

### 2.3 Qualite logicielle

- Separation claire UI / logique / services.
- Composants reutilisables privilegies.
- Code maintenable et lisible.
- Build sans erreur avant livraison.

### 2.4 UX/UI

- Interface coherente (palette unifiee).
- Design responsive.
- Feedback utilisateur clair (success/error/loading/empty state).

## 3. Exigences d'infrastructure (optionnelles)

- Possibilite d'ajouter un load balancer Nginx.
- Repartition des requetes API sur plusieurs instances backend.
- Endpoint de health check pour supervision.

## 4. Pre-requis techniques

- Node.js 18+ (20 recommande)
- npm
- Backend API accessible (`/api`)
- Navigateur moderne

## 5. Criteres d'acceptation

- Login user/admin fonctionnel.
- Redirection role-based correcte.
- Upload + affichage resultat fonctionnels.
- Dashboard user/admin affiches sans erreur.
- Theme et langue synchronises sur l'ensemble des pages.
- Build production passe (`npm run build`).
