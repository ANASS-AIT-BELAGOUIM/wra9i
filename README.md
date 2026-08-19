<div align="center">

  <img src="./landing/assets/logo.png" alt="Wra9i Logo" width="220" />

  <br />
  <br />

  <h1>🚗 Wra9i (وراقي)</h1>
  <p><strong>Tous vos documents de véhicule, toujours à jour et à portée de main.</strong></p>

  <p>
    Application mobile moderne, intuitive et 100% <em>Local-First</em> développée en <strong>React Native + Expo + TypeScript</strong> pour la centralisation, la gestion et le suivi des échéances de vos véhicules au Maroc (Voitures, Taxis, Camions, Motos).
  </p>

  <p>
    <a href="https://wra9i.site"><strong>🌐 Site Officiel : wra9i.site</strong></a> •
    <a href="https://expo.dev/accounts/anassbelagouim/projects/wra9i/builds/bb5d016f-ed46-44db-a12d-01d9026fec9f"><strong>📲 Télécharger l'APK Android</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React Native" />
    <img src="https://img.shields.io/badge/Expo%20SDK-54-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Platform-Android%20%7C%20iOS%20%7C%20Web-10B981?style=for-the-badge" alt="Platforms" />
    <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License" />
  </p>

  <br />

  <img src="./landing/assets/Wra9i.png" alt="Wra9i Banner Showcase" width="100%" />

</div>

---

## 📱 Aperçu de l'Application (Screenshots)

<div align="center">
  <table>
    <tr>
      <td align="center" width="20%">
        <strong>🏠 Accueil & Véhicules</strong><br /><br />
        <img src="./landing/assets/img1.png" alt="Wra9i Dashboard" width="100%" />
      </td>
      <td align="center" width="20%">
        <strong>📄 Documents & Statuts</strong><br /><br />
        <img src="./landing/assets/img2.png" alt="Wra9i Documents List" width="100%" />
      </td>
      <td align="center" width="20%">
        <strong>➕ Ajout & Échéance</strong><br /><br />
        <img src="./landing/assets/img3.png" alt="Wra9i Add Document" width="100%" />
      </td>
      <td align="center" width="20%">
        <strong>🔍 Détails & Partage</strong><br /><br />
        <img src="./landing/assets/img4.png" alt="Wra9i View Document" width="100%" />
      </td>
      <td align="center" width="20%">
        <strong>🔔 Notifications 09h/19h</strong><br /><br />
        <img src="./landing/assets/img5.png" alt="Wra9i Notifications" width="100%" />
      </td>
    </tr>
  </table>
</div>

---

## ✨ Fonctionnalités Principales

- 📁 **Centralisation Intelligente des Documents** :
  - Gestion complète de l'**Assurance**, du **Contrôle Technique**, de la **Carte Grise**, de la **Vignette**, de l'**Autorisation de circulation**, du **Permis**, etc.
  - Détection automatique de la validité (*À jour, Bientôt expiré, Expiré*).

- 📷 **Ajout Rapide de Fichiers & Photos** :
  - **Prise de photo directe** avec l'appareil photo du téléphone.
  - **Importation de fichiers** (Documents PDF ou Photos enregistrées sur l'appareil).

- ⏰ **Système de Rappels Biquotidien Intelligent** :
  - Notifications push planifiées automatiquement à **09h00** et **19h00**.
  - Jalons d'alerte configurés à **30 jours**, **7 jours**, **3 jours** et le **jour-même** de l'échéance.
  - Seuil d'alerte personnalisable (*30j / 15j / 7j*) dans les réglages.

- 🚘 **Gestion Multi-Véhicules Sur-Mesure** :
  - Adaptation instantanée aux types de véhicules : **Voiture**, **Taxi**, **Camion**, **Moto**.
  - Périodicités de contrôle technique adaptées aux véhicules utilitaires et taxis (6 mois).

- 🔒 **100% Local-First & Confidentialité Totale** :
  - Aucune inscription requise, aucun compte, aucun tracking cloud.
  - Stockage local sécurisé via `AsyncStorage` et `Expo FileSystem`.
  - Fonctionne parfaitement **hors-ligne**.

- 📤 **Visualisation & Partage de Documents** :
  - Aperçu complet des pièces jointes et partage instantané via `expo-sharing` (WhatsApp, Email, etc.).

---

## 🛠️ Stack Technologique & Architecture

| Composant | Technologie | Description |
| :--- | :--- | :--- |
| **Framework Mobile** | `React Native 0.81` + `Expo SDK 54` | Performance native et fluidité |
| **Langage** | `TypeScript (Strict Mode)` | Typage robuste et maintenabilité |
| **Navigation** | `@react-navigation/native-stack` + `bottom-tabs` | Navigation fluide et typée |
| **Stockage Local** | `@react-native-async-storage/async-storage` | Architecture 100% Local-First |
| **Caméra & Média** | `expo-image-picker`, `expo-document-picker` | Capture et sélection de fichiers |
| **Notifications** | `expo-notifications` | Alertes push locales automatiques |
| **Partage** | `expo-sharing`, `expo-file-system` | Gestion et export des fichiers |
| **Design System** | Thème sur-mesure (Design Tokens) | Mode clair/sombre harmonieux & HSL brand green |

---

## 📂 Structure du Code Source

```text
wra9i/
├── App.tsx                      # Point d'entrée React Native & Providers
├── app.json                     # Configuration Expo & plugins natifs
├── eas.json                     # Profils de build EAS (Preview APK / Production)
├── landing/                     # Site web vitrine officiel (wra9i.site)
│   ├── index.html
│   ├── styles.css
│   └── assets/                  # Logos, badges, mockups 3D et screenshots
├── src/
│   ├── assets/                  # Illustrations 3D, icônes et logos de l'app
│   ├── components/              # Composants UI réutilisables (Cards, Badges, Pickers)
│   ├── navigation/              # AppNavigator (Stack) et BottomTabs
│   ├── screens/                 # Écrans fonctionnels de l'application
│   │   ├── auth/                # Splash & Onboarding interactif
│   │   ├── dashboard/           # Tableau de bord principal & recherche
│   │   ├── documents/           # Liste, Ajout, Détails & Partage
│   │   ├── notifications/       # Liste des alertes et gestion des permissions
│   │   ├── profile/             # Réglages des seuils, À propos & Site web
│   │   └── vehicles/            # Ajout et gestion de la flotte
│   ├── services/                # Services métiers (notificationService, storage)
│   ├── storage/                 # Abstraction AsyncStorage & clés
│   ├── theme/                   # Tokens de design (colors, spacing, typography)
│   ├── types/                   # Définitions TypeScript & Navigation params
│   └── utils/                   # Helpers dates, calculs d'échéances et statuts
└── tsconfig.json                # Configuration TypeScript strict avec alias @/
```

---

## 🚀 Démarrage Rapide en Local

### 1. Prérequis
- **Node.js** `>= 20.x`
- **npm** ou **yarn**
- **Expo Go** installé sur votre smartphone (Android/iOS) ou un émulateur.

### 2. Installation des dépendances
```bash
git clone https://github.com/ANASS-AIT-BELAGOUIM/wra9i.git
cd wra9i
npm install
```

### 3. Lancer le serveur de développement
```bash
npm start
# ou
npx expo start
```
*Scannez le QR Code affiché dans le terminal avec l'application **Expo Go** pour tester en direct sur votre téléphone.*

### 4. Vérification du code (Typecheck)
```bash
npm run typecheck
```

---

## 📦 Télécharger l'Application

Vous pouvez télécharger et installer directement le fichier **APK autonome pour Android** généré via EAS Build :

[![Télécharger APK](https://img.shields.io/badge/📲_Télécharger_Wra9i_APK-Preview_v1.0-10B981?style=for-the-badge&logo=android&logoColor=white)](https://expo.dev/accounts/anassbelagouim/projects/wra9i/builds/bb5d016f-ed46-44db-a12d-01d9026fec9f)

---

## 👨‍💻 Développeur & Auteur

<div align="center">
  <img src="./landing/assets/logo-wr.png" alt="Wra9i Mini Logo" width="60" />
  <br /><br />
  <p>Conçu et développé avec passion par <strong>Anass Ait Belagouim</strong>.</p>

  <p>
    <a href="https://github.com/ANASS-AIT-BELAGOUIM">
      <img src="https://img.shields.io/badge/GitHub-ANASS--AIT--BELAGOUIM-181717?style=flat-square&logo=github" alt="GitHub Profile" />
    </a>
    &nbsp;
    <a href="https://wra9i.site">
      <img src="https://img.shields.io/badge/Website-wra9i.site-10B981?style=flat-square&logo=google-chrome&logoColor=white" alt="Official Website" />
    </a>
  </p>
</div>

---

## 📄 Licence

Ce projet est sous licence **MIT** — consultez le fichier [LICENSE](LICENSE) pour plus de détails.

<div align="center">
  <sub>© 2026 Wra9i. Tous droits réservés.</sub>
</div>
