# Nidaa API 🕌

> RESTful API for preserving and exposing Tunisia's Islamic intangible heritage through structured digital infrastructure.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-lightgrey.svg)](https://expressjs.com/)

---

## 📖 Overview

**Nidaa** (Arabic: نداء - "The Call") is a cultural mediation API that preserves Tunisia's Islamic intangible heritage by modeling sound, temporal rhythms, and transmission chains as first-class digital resources.

Unlike platforms that reduce mosques to map pins or prayer times to schedules, Nidaa treats Islam as **lived sound and time**—capturing how it is experienced daily, seasonally, and regionally across Tunisia.

**Philosophy:**  
*"If Europe preserved religious heritage through monuments, Nidaa preserves it through sound, rhythm, and living practice."*

---

## ✨ Features

### Core Resources
- 🕌 **Mosques** - Contextual anchors with visiting guidelines and prayer schedules
- 🎵 **Adhan Archive** - Sonic heritage with maqam/tabaa metadata and regional styles
- 🌟 **Intangible Heritage** - Endangered practices requiring preservation

### Technical Features
- 🔐 API Key authentication
- 📚 Interactive Swagger/OpenAPI documentation
- 🌍 Multilingual support (Arabic, French, English)
- 🔍 Advanced filtering and search
- ⚡ Rate limiting (100 req/hour)
- 🎨 RESTful design with JSON responses
- 🛡️ Error handling with cultural context

### Cultural Safeguards
- ❌ No ratings or reviews for sacred spaces
- ❌ No gamification patterns
- ✅ Prayer-time aware access controls
- ✅ Respectful cultural mediation for international audiences

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
```bash
# Clone repository
git clone https://github.com/chafikhajji/nidaa-API.git
cd nidaa-API

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run development server
npm run dev
```

The API will be running at `http://localhost:3000`

---

## 🔑 API Access

### Authentication

All endpoints require an API key in the request header:
```bash
curl -H "x-api-key: your_api_key_here" http://localhost:3000/v1/mosques
```

**Demo API Key:** `demo_nidaa_api_key_2025_2026`

### Interactive Documentation

Once running, visit:
- **Swagger UI**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

---

## 📚 API Endpoints

### Mosques

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/v1/mosques` | GET | Get all mosques |
| `/v1/mosques/:id` | GET | Get mosque details |
| `/v1/mosques/:id/visiting-info` | GET | Get visiting guidelines |

**Example:**
```bash
GET /v1/mosques?region=tunis_medina
```

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "mosque_zitouna_001",
      "name": "Grande Mosquée Zitouna",
      "name_ar": "جامع الزيتونة",
      "region": "tunis_medina",
      "established_year": 732,
      "description": {
        "en": "The Great Mosque of Zitouna...",
        "ar": "جامع الزيتونة من أهم المساجد..."
      }
    }
  ]
}
```

---

### Adhan (Call to Prayer Archive)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/v1/adhan` | GET | Browse adhan recordings |
| `/v1/adhan/:id` | GET | Get recording details |
| `/v1/adhan/:id/stream` | GET | Get streaming info |

**Filters:**
- `mosque_id` - Filter by mosque
- `tabaa` - Filter by maqam (saba, rast, hijaz)
- `prayer_time` - Filter by prayer (fajr, dhuhr, asr, maghrib, isha)
- `tempo` - Filter by tempo (slow, moderate, fast)

**Example:**
```bash
GET /v1/adhan?tabaa=saba&prayer_time=fajr
```

---

### Intangible Heritage

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/v1/intangible` | GET | Get all practices |
| `/v1/intangible/:id` | GET | Get practice details |
| `/v1/intangible/endangered` | GET | Get endangered practices |

**Filters:**
- `status` - Filter by status (stable, vulnerable, endangered, critical)
- `type` - Filter by type (sonic, ritual, temporal)
- `urgency_min` - Minimum urgency level (1-5)

**Example:**
```bash
GET /v1/intangible?status=endangered
```

---

## 🗂️ Project Structure
```
nidaa-api/
├── src/
│   ├── routes/           # API endpoint definitions
│   ├── controllers/      # Request handlers
│   ├── models/           # Data access layer
│   ├── middleware/       # Authentication & validation
│   ├── config/           # Configuration files
│   ├── app.js            # Express app setup
│   └── server.js         # Server entry point
├── data/                 # Mock JSON data
│   ├── mosques.json
│   ├── adhan.json
│   └── intangible.json
├── tests/                # Test suites (coming soon)
├── docs/                 # Additional documentation
├── .env.example          # Environment template
├── package.json
└── README.md
```

---

## 🛠️ Scripts
```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start

# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

---

## 🌐 Environment Variables
```bash
PORT=3000
NODE_ENV=development

# API Keys
API_KEY=your_api_key_here

# JWT Secret (future use)
JWT_SECRET=your_jwt_secret_here
```

---

## 📊 Data Model

### Mosque Resource
```json
{
  "id": "mosque_zitouna_001",
  "name": "Grande Mosquée Zitouna",
  "name_ar": "جامع الزيتونة",
  "region": "tunis_medina",
  "location": { "lat": 36.8169, "lng": 10.1708 },
  "established_year": 732,
  "architectural_style": "maghrebi",
  "visiting_info": { "dress_code": "modest_required" },
  "prayer_times": { "fajr": "05:30", "dhuhr": "12:45" },
  "description": { "en": "...", "fr": "...", "ar": "..." }
}
```

### Adhan Resource
```json
{
  "id": "adhan_001",
  "mosque_id": "mosque_zitouna_001",
  "imam_name": "Sheikh Ahmed Ben Mahmoud",
  "prayer_time": "fajr",
  "audio": { "url": "...", "duration_seconds": 245 },
  "cultural_metadata": {
    "tabaa": "saba",
    "tempo": "moderate",
    "regional_style": "tunis_medina_traditional"
  },
  "transmission": { "learned_from": "Sheikh Hassan Al-Tunisi" }
}
```

---

## 🧪 Testing
```bash
# Run all tests
npm test

# Watch mode
npm run test:watch
```

*(Tests coming soon)*

---

## 🚀 Deployment

### Deploy to Render.com

1. Push code to GitHub
2. Connect repository to Render
3. Configure environment variables
4. Deploy!

**Live Demo:** *Coming soon*

---

## 🤝 Contributing

This is an academic project for web services coursework. Contributions welcome after initial submission.

---

## 📄 License

MIT License - See LICENSE file for details

---

## 👤 Author

**Chafik Hajji**
- GitHub: [@chafikhajji](https://github.com/chafikhajji)
- University: *[Your University]*
- Course: Web Services Project
- Academic Year: 2025-2026

---

## 🙏 Acknowledgments

- UNESCO Intangible Cultural Heritage Convention
- Tunisian Ministry of Culture
- Islamic musicology research community
- Zitouna Mosque historical archives

---

## 📚 Related Resources

- [UNESCO ICH Lists](https://ich.unesco.org/en/lists)
- [Smithsonian Folkways - Muslim Call to Prayer](https://folkways.si.edu/magazine-fall-winter-2014-muslim-call-prayer/islamic-sacred/music/article/smithsonian)
- [API Documentation](http://localhost:3000/api-docs)

---

## 📈 Roadmap

### Phase 1 - MVP ✅
- [x] Core API structure
- [x] Mosques endpoints
- [x] Adhan archive
- [x] Intangible heritage
- [x] Swagger documentation
- [x] Authentication

### Phase 2 - Enhancement (Future)
- [ ] Temporal patterns endpoints
- [ ] Transmission chains documentation
- [ ] Discovery & search features
- [ ] PostgreSQL integration
- [ ] Audio file storage (Cloudinary)
- [ ] JWT authentication for contributions

### Phase 3 - Advanced (Future)
- [ ] User-generated contributions
- [ ] Mobile app integration
- [ ] Heritage trails & sustainable tourism
- [ ] Institutional partnerships
- [ ] Grant funding integration

---

**Status:** 🚧 MVP Complete - Development Phase  
**Last Updated:** December 28, 2025

---

<div align="center">

**Nidaa API** - Preserving Tunisia's Islamic intangible heritage through digital infrastructure

*"نداء - The call that echoes across generations"*

</div>