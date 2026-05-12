# 📖 Documentation de l'API WazaShop

Toutes les routes commencent par `/api`. L'authentification se fait via un header `Authorization: Bearer <token>`.

## 🔐 Authentification (`/auth`)

| Méthode | Route | Description | Auth requise |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/request-otp` | Envoie un code OTP par WhatsApp | Non |
| `POST` | `/auth/verify-otp` | Vérifie le code et retourne le token JWT | Non |

---

## 📦 Produits (`/products`)

| Méthode | Route | Description | Auth requise |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Liste tous les produits de la boutique connectée | Oui |
| `GET` | `/products/:id` | Récupère les détails d'un produit spécifique | Oui |
| `POST` | `/products` | Crée un nouveau produit (FormData avec images) | Oui |
| `PUT` | `/products/:id` | Met à jour un produit existant | Oui |
| `DELETE` | `/products/:id` | Supprime un produit | Oui |

---

## 🏷️ Catégories (`/categories`)

| Méthode | Route | Description | Auth requise |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories/global` | Liste les catégories globales (système) | Non |
| `GET` | `/categories/mine` | Liste les collections privées du marchand | Oui |
| `POST` | `/categories/mine` | Crée une nouvelle collection privée | Oui |
| `DELETE` | `/categories/mine/:id` | Supprime une collection privée | Oui |

---

## 🏪 Boutique (`/shop`)

| Méthode | Route | Description | Auth requise |
| :--- | :--- | :--- | :--- |
| `GET` | `/shop/mine` | Récupère les infos de la boutique connectée | Oui |
| `PUT` | `/shop/mine` | Met à jour les paramètres de la boutique | Oui |

---

## 👤 Utilisateur (`/users`)

| Méthode | Route | Description | Auth requise |
| :--- | :--- | :--- | :--- |
| `GET` | `/users/me` | Récupère le profil de l'utilisateur connecté | Oui |
| `PUT` | `/users/me` | Met à jour le profil (nom, prénom, etc.) | Oui |

---

## ⚡ Ventes Flash (`/flash-sales`)

| Méthode | Route | Description | Auth requise |
| :--- | :--- | :--- | :--- |
| `GET` | `/flash-sales` | Liste toutes les promotions de la boutique | Oui |
| `POST` | `/flash-sales` | Crée un nouveau lien promo temporaire | Oui |
| `GET` | `/flash-sales/:code/verify` | Vérifie et récupère les infos d'un lien (Public) | Non |

---

## 🤖 Intelligence Artificielle (`/ai`)

| Méthode | Route | Description | Auth requise |
| :--- | :--- | :--- | :--- |
| `POST` | `/ai/generate-description` | Génère une description produit via Gemini | Oui |

---

## 📁 Médias (`/uploads`)
Les images sont accessibles via `http://localhost:4000/uploads/<nom-du-fichier>`.
