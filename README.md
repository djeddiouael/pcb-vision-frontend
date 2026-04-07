# PCB Vision Frontend

Application web React/Vite pour l'analyse automatique de defauts PCB, avec dashboards User/Admin, mode sombre, multilingue FR/EN, et integration API backend.

## Sommaire

- Presentation
- Stack technique
- Fonctionnalites
- Architecture du projet
- Installation locale
- Variables d'environnement
- Execution
- Build production
- Load balancing (Nginx)
- Comptes de test
- Bonnes pratiques
- Depannage rapide

## Presentation

PCB Vision permet de:

- uploader une image PCB,
- lancer une analyse assistee par IA,
- consulter un resultat detaille (defauts, confiance, explications),
- suivre un historique d'analyses,
- superviser l'activite globale depuis un dashboard admin.

## Stack technique

- React 19
- Vite 8
- Tailwind CSS
- React Router
- Axios
- Lucide React (icones)
- Nginx (load balancer, optionnel)

## Fonctionnalites

### Cote utilisateur

- Authentification (login/register/forgot password UI)
- Upload d'image PCB
- Traitement et affichage du resultat
- Historique des analyses
- Profil utilisateur
- Dashboard personnel (stats + dernieres analyses)

### Cote administrateur

- Dashboard admin (KPI, etat des services, operations utilisateurs)
- Gestion des utilisateurs
- Consultation de toutes les analyses
- Controle systeme et logs
- Indicateurs qualite modele (confiance, erreurs potentielles, temps moyen)

### Experience globale

- Theme global Dark/Light synchronise
- Langue globale FR/EN synchronisee
- UI responsive desktop/mobile

## Architecture du projet

```text
src/
  components/         # Composants UI reutilisables
  context/            # AppPreferencesContext (langue + theme)
  hooks/              # Hooks reutilisables (ex: useAsyncAction)
  layouts/            # Layouts (DashboardLayout)
  pages/              # Pages user/admin/auth/home
  services/           # API client + auth/session utilities
  index.css           # Theme global + tokens + styles transverses
```

## Installation locale

Prerequis:

- Node.js 18+ (20 recommande)
- npm
- Backend lance sur `http://localhost:5000` (ou URL equivalente)

Installation:

```bash
npm install
```

## Variables d'environnement

Le frontend utilise `VITE_API_URL` (optionnel):

```bash
VITE_API_URL=http://localhost:5000/api
```

Si absent, la valeur par defaut est deja `http://localhost:5000/api`.

## Execution

Mode developpement:

```bash
npm run dev
```

Le site est generalement accessible sur `http://localhost:5173`.

## Build production

```bash
npm run build
npm run preview
```

## Load balancing (Nginx)

Le projet contient une base de load balancing:

- config Nginx: `infra/nginx/load-balancer.conf`
- compose dedie: `docker-compose.load-balancer.yml`

### Principe

- `loadbalancer` ecoute sur `http://localhost:8080`
- `/` -> frontend
- `/api/*` -> repartition sur `backend1` + `backend2` (strategie `least_conn`)

### Lancer

```bash
docker compose -f docker-compose.load-balancer.yml up -d
```

Verifier:

- App: `http://localhost:8080`
- Health LB: `http://localhost:8080/healthz`

Important: `backend1` et `backend2` sont des placeholders. Remplacer par vos vrais services backend.

## Comptes de test (backend demo)

- User: `user@test.com / user123`
- Admin: `admin@test.com / admin123`

## Bonnes pratiques

- Garder la logique API dans `src/services`
- Centraliser theme/langue via `AppPreferencesContext`
- Eviter les appels API directs dans plusieurs composants sans service
- Verifier `npm run build` avant livraison

## Depannage rapide

- CSS non charge: verifier `src/index.css` et le pipeline Tailwind
- Erreurs 401: verifier token/session et etat backend
- Erreurs API: verifier `VITE_API_URL` et CORS backend
- Probleme routes: verifier `PrivateRoute`, `AdminRoute`, et `RoleDashboard`
