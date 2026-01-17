# Nidaa Heritage API (نداء) 🇹🇳

**Nidaa ("Call" in Arabic)** is a digital preservation platform dedicated to the intangible and architectural heritage of Tunisia. It focuses on archiving the unique Adhan (call to prayer) styles, documenting historic mosques, and curating cultural tours.

![Hero]((frontend/img/hero_bg.jpg) "Nidaa Heritage Hero")

## 🚀 Key Features

*   **📚 Heritage Registry:** Detailed catalog of historic mosques (Zitouna, Kairouan, Sidi Mahrez) with rich metadata.
*   **🔊 Adhan Archive:** Audio preservation of distinct Maqams and vocal traditions.
*   **🗺️ Cultural Tours:** Smart itineraries for tourists (e.g., "Spiritual Sounds of Tunis").
*   **🔒 Granular Security:** Role-Based Access Control (RBAC) for Researchers, Curators, and Tourists.
*   **📡 Live Data:** Integration with external APIs for real-time prayer times.
*   **🤝 Community Contributions:** Public submission system for new heritage data with Curator review workflows.
*   **🎨 Premium UI:** "Golden Heritage" aesthetic with Arabic calligraphy and immersive visuals.

---

## 🛠️ Technology Stack

*   **Backend:** Python 3.9+, FastAPI
*   **Auth:** JWT (JSON Web Tokens), `passlib` (SHA256 Crypt)
*   **Containerization:** Docker & Docker Compose
*   **Frontend:** Vanilla JS, CSS3 (CSS Variables, Flexbox/Grid), Google Fonts (Reem Kufi, Aref Ruqaa)

---

## 🏗️ Architecture

The project follows a **Generic Repository Pattern** to ensure cleaner code and easier extensibility.

```
nidaa-API/
├── app/
│   ├── core/           # Security, Config, Generic Repository
│   ├── models.py       # Pydantic Schemas (Mosque, Tour, Adhan)
│   ├── routers/        # API Endpoints (Auth, Reports, Tours, etc.)
│   └── services/       # External Integrations (Prayer Times)
├── data/               # JSON Data Stores
├── frontend/           # Static Web App (HTML/CSS/JS/Images)
└── docker-compose.yml  # Deployment Config
```

---

## 🚦 Getting Started

### Prerequisites
*   Docker & Docker Compose

### Running the App
1.  **Clone the repository.**
2.  **Start the container:**
    ```bash
    docker-compose up --build
    ```
3.  **Access the App:**
    *   **Frontend:** [http://localhost:8000](http://localhost:8000)
    *   **API Docs (Swagger):** [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🔐 Security & Roles

The API implements strict RBAC. You can login via the **Frontend Login Button** (top-left) or the Swagger UI.

| Role | Username | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Tourist** | `tourist_tom` | `secret` | Read Public Data (Mosques, Tours) |
| **Researcher**| `researcher_jane`| `secret` | Access Analytics Reports |
| **Curator** | `curator_sarah` | `secret` | Create/Edit Mosques & Heritage Items |

---

## 📖 API Endpoints

### 🕌 Mosques & Heritage
*   `GET /v1/mosques` - List all historic mosques.
*   `GET /v1/adhan` - Browse the audio archive.
*   `GET /v1/intangible` - View intangible heritage practices.
*   `GET /v1/tours` - **[NEW]** Get curated cultural tours.

### 🛡️ Protected Areas
*   `POST /v1/auth/token` - Login (Get Access Token).
*   `GET /v1/reports/analysis` - **[Researcher Only]** View preservation stats.
*   `POST /v1/mosques` - **[Curator Only]** Register a new mosque.

---

## 📸 Visual Identity

The frontend features a custom **"Islamic Gold"** theme:
*   **Fonts:** `Aref Ruqaa` for Arabic, `Outfit` for English.
*   **Palette:** Gold (`#C5A059`), Emerald (`#1A3C40`), Parchment (`#FDFBF7`).
*   **Experience:** Immersive full-width hero sections and audio-player cards.

---

**Preserving History Through Sound and Time.**