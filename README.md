<div align="center">
  <img src="public/logo.png" alt="Sentinel Logo" width="120" />
  <h1>Sentinel — MVP Local Alert & Safety Network</h1>
  <p><b>Rete di Consapevolezza Cittadina e Tracciamento Incidenti in Tempo Reale</b></p>
  <p>Pilota Locale: Cesena / Forlì-Cesena / Emilia-Romagna</p>

  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![Made by activ8st](https://img.shields.io/badge/Made%20by-activ8st-orange.svg)](https://github.com/activ8st)
</div>

<br/>

## 🚨 Informazioni sul Progetto MVP

**Sentinel** è una piattaforma di sicurezza partecipata e consapevolezza locale che trasforma dati di cronaca ed emergenza (feed RSS di ANSA, Protezione Civile, Vigili del Fuoco, Carabinieri, Polizia e testate locali) e segnalazioni cittadine in una mappa viva e interattiva in tempo reale.

Il progetto è attualmente configurato in modalità **Pilota Locale** concentrato sull'area di **Cesena**, la provincia di **Forlì-Cesena** e l'**Emilia-Romagna**.

---

## ✨ Funzionalità Principali

- 🗺️ **Mappa Interattiva 3D con Mapbox GL**: Visualizzazione ad alta precisione con clustering e perimetro reale. Gli eventi con solo comune verificato restano visibili come marker approssimativi distinti (più piccoli e attenuati), mentre gli eventi con via/piazza/località verificata hanno un marker preciso.
- 📡 **Feed, Mappa e Allerte Coerenti**: Feed, mappa e pagina allerte condividono la stessa finestra temporale (fino a 14 giorni) e gli stessi eventi del backend, inclusi quelli con posizione comunale approssimativa. La mappa si apre sulla vista nazionale e applica il filtro GPS con zoom dedicato solo quando il raggio è attivo; il contatore eventi in mappa resta allineato al feed.
- 🧭 **Pipeline di Localizzazione**: Il backend estrae strade, piazze, località, svincoli e riferimenti espliciti dal testo degli articoli, geolocalizza solo posizioni coerenti con il comune e rilavora periodicamente gli eventi recenti ancora approssimativi per migliorarne la precisione.
- 🧹 **Retention Notizie**: Le notizie con fonte esterna vengono rimosse automaticamente dopo 15 giorni (configurabile con `SENTINEL_MAX_NEWS_AGE_DAYS`), sia dal database sia dalle cache del frontend. I filtri temporali di feed e mappa arrivano al massimo a 14 giorni.
- 🔗 **Fonte Cliccabile**: Ogni card del feed espone il pulsante `Fonte`, che apre l'articolo originale quando disponibile oppure la pagina di dettaglio dell'evento.
- 🏷️ **Data Provenance & Trasparenza**: Ogni evento mostra metadati di provenienza (`data_origin`, `source_label`, `source_url`) e status di verifica (`official`, `verified`, `unverified`, `user_submitted`). I dati demo sono etichettati con badge `DEMO` e visibili solo in modalità demo.
- 🌐 **Rotte Pubbliche e Anteprima Anonima**: Tutte le rotte applicative (`/Home`, `/MapView`, `/Notifications`, `/Profile`, `/Report`, `/IncidentDetail`) sono accessibili senza login in anteprima anonima. Il profilo utente (`/api/users/me`) richiede un token OTP; mappa, feed, segnalazioni e voti funzionano anche senza autenticazione.
- 🔑 **Autenticazione OTP via Backend**: In modalità `pilot`/`production` il backend genera un codice a 6 cifre, lo salva come hash con scadenza di 5 minuti e lo invia via email tramite Resend; nessun codice viene restituito al client o scritto nei log. In modalità `demo` il codice viene esposto come `demo_code` e sono accettati anche `1234`/`123456`.
- 🛡️ **Disclaimer Soccorsi (112/115/118)**: Sentinel non sostituisce i numeri di emergenza. Inviando una segnalazione l'utente accetta l'obbligo del disclaimer d'emergenza.
- 📷 **Moderazione Preventiva dei Media**: Segnalazioni contenenti allegati foto/video o contenuti critici/sensibili vengono posizionate in `pending_review` prima di essere pubblicate sulla mappa pubblica. Un filtro dedicato (`backend/moderation.py`) blocca o mette in revisione contenuti discriminatori.
- ⚡ **API Admin Protette**: Endpoint `/api/admin/pending-reviews`, `/api/admin/pending-incidents`, `/api/admin/moderate-incident`, `/api/admin/incidents/{id}/approve` e `/reject` protetti dall'header `X-Admin-Key`. Al momento non esiste un'interfaccia admin dedicata: la moderazione avviene via API.
- ⚙️ **Modalità configurabili**:
  - Backend: `SENTINEL_MODE` = `demo` | `pilot` | `production` (default `pilot`).
  - Frontend: `VITE_APP_MODE` = `demo` | altro (default `production`). Solo `demo` abilita seeding di dati mock e badge DEMO.
- 📡 **Ingestione e Fallback**: Refresh automatico dei feed RSS lato backend (intervallo configurabile), bot worker separato per gli eventi sismici INGV, cache locale IndexedDB (Dexie) e fallback lato client su feed RSS se l'API non è raggiungibile (es. cold start su Render).

---

## 🛠️ Stack Tecnologico

- **Frontend**: React 18 + Vite 6, Tailwind CSS, Mapbox GL JS 3D, Dexie.js (IndexedDB), Framer Motion, TanStack Query, Lucide Icons.
- **Backend**: FastAPI, SQLAlchemy 2 (SQLite di default, PostgreSQL supportato via `DATABASE_URL`), Pydantic v2, Alembic.
- **Ingestione Dati**: refresh RSS schedulato in background (`backend/fetch_live_incidents.py`), worker `backend/bot` con APScheduler (sorgente INGV attiva), arricchimento notizie opzionale con Gemini (`backend/gemini_news.py`).
- **Email OTP**: Resend.

---

## 🚀 Istruzioni di Avvio Rapido

### Prerequisiti
- Node.js (con npm)
- Python 3.12
- Token Mapbox (`VITE_MAPBOX_ACCESS_TOKEN`)
- Facoltativo: chiave API Resend (`RESEND_API_KEY`) per l'invio reale degli OTP via email

### 1. Clona il Repository
```bash
git clone https://github.com/activ8st/SENTINEL.git
cd SENTINEL
```

### 2. Frontend Setup
```powershell
npm install
```

### 3. Backend Setup
```powershell
.\backend\venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
```
Se il virtualenv non esiste ancora:
```powershell
python -m venv backend\venv
.\backend\venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
```

### 4. Configurazione Ambiente

**Backend** (`backend/.env`): copia da `backend/.env.example` e imposta almeno:

| Variabile | Descrizione |
|---|---|
| `SENTINEL_MODE` | `pilot` (default), `production` o `demo` |
| `RESEND_API_KEY` | Chiave Resend per l'invio degli OTP via email |
| `ADMIN_SECRET_KEY` | Chiave per gli endpoint `/api/admin/*` (`X-Admin-Key`) |
| `DATABASE_URL` | Default `sqlite:///./sentinel.db`; supportato PostgreSQL |
| `ALLOWED_ORIGINS` | Origini CORS ammesse (separate da virgola) |
| `SENTINEL_AUTO_REFRESH_ENABLED` / `SENTINEL_AUTO_REFRESH_MINUTES` | Refresh RSS automatico (default attivo, 15 min) |
| `SENTINEL_MAX_NEWS_AGE_DAYS` | Retention delle notizie esterne in giorni (default `15`) |

**Frontend** (`.env` / `.env.local`): copia da `.env.example` e imposta:

| Variabile | Descrizione |
|---|---|
| `VITE_MAPBOX_ACCESS_TOKEN` | Token pubblico Mapbox |
| `VITE_API_URL` | URL del backend. Se omesso: in sviluppo `http://127.0.0.1:8000`, in build di produzione l'URL Render predefinito in `src/lib/sentinelApi.js` |
| `VITE_APP_MODE` | `demo` per dati mock e OTP demo; default `production` |

> ⚠️ **Nota modalità**: senza variabili esplicite il backend parte in `pilot` e il frontend in `production`. Per il comportamento demo locale (login bypassato, OTP demo, dati mock) imposta `SENTINEL_MODE=demo` in `backend/.env` e `VITE_APP_MODE=demo` in `.env.local`.

### 5. Avvio in Sviluppo

**Terminale 1 — Frontend (Vite)**:
```powershell
npm run dev:frontend
```
Il frontend sarà disponibile su `http://localhost:5173`.

**Terminale 2 — Backend (FastAPI)**:
```powershell
$env:PYTHONPATH="."
.\backend\venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
L'API sarà disponibile su `http://127.0.0.1:8000` (health check: `/api/health`).

> ℹ️ Gli script `npm run dev` e `npm run dev:backend` (`scripts/dev.ps1`, `scripts/dev-backend.ps1`) cercano il virtualenv in `venv\` nella root del progetto, mentre il setup attuale lo crea in `backend\venv`.

**Terminale 3 — Bot INGV (opzionale)**:
```powershell
$env:PYTHONPATH="."
.\backend\venv\Scripts\python.exe -m backend.bot.main
```
Il bot esegue il polling del feed INGV ogni 2 minuti e usa `sentinel.db` nella directory corrente.

### 6. Esecuzione Test, Lint e Build
```powershell
# Dipendenze di sviluppo (pytest, httpx)
pip install -r backend\requirements-dev.txt

# Test backend
$env:PYTHONPATH="."
python -m pytest -q

# Lint frontend
npm run lint

# Build di produzione frontend
npm run build
```

---

## ⚠️ Limiti Noti dell'MVP

- **OTP e rate limit in memoria**: `otp_store` e `otp_rate_limits` vivono nel processo del backend; si azzerano a ogni riavvio e non sono condivisi tra più istanze/worker.
- **Rate limit OTP solo per target**: non è previsto un limite per IP.
- **Moderazione solo via API**: non esiste ancora un pannello admin nel frontend.
- **URL backend di produzione**: se `VITE_API_URL` non è impostato, la build usa l'URL Render hardcoded in `src/lib/sentinelApi.js`.

---

## 📚 Documentazione di Dettaglio

- 📋 [Audit e Strategia di Aggiornamento](docs/upgrade-audit.md)
- ⚙️ [Guida al Deployment e Variabili d'Ambiente](docs/deployment.md)
- 📊 [Data Provenance e Tracciabilità Dati](docs/data-provenance.md)
- 🔒 [Privacy, GDPR e Moderazione Media](docs/privacy-and-media.md)
- 📍 [Progetto Pilota Cesena / Forlì-Cesena](docs/pilot-cesena.md)
- 🤖 [Arricchimento Notizie con Gemini](docs/gemini-news.md)

---

## 📄 Licenza

Distribuito sotto licenza MIT.
