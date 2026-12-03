<h1 align="center" id="top">Dhikr Time</h1>

<p align="center">
  <img alt="Github top language" src="https://img.shields.io/github/languages/top/shell-ninja/dhikr-time?color=105a59">
  <img alt="Github language count" src="https://img.shields.io/github/languages/count/shell-ninja/dhikr-time?color=105a59">
  <img alt="Repository size" src="https://img.shields.io/github/repo-size/shell-ninja/dhikr-time?color=105a59">
  <img alt="License" src="https://img.shields.io/github/license/shell-ninja/dhikr-time?color=105a59">
</p>

<p align="center">
  <a href="#about">About</a> &#xa0; | &#xa0;
  <a href="#features">Features</a> &#xa0; | &#xa0;
  <a href="#tech-stack--apis">Tech Stack &amp; APIs</a> &#xa0; | &#xa0;
  <a href="#getting-started">Getting Started</a> &#xa0; | &#xa0;
  <a href="#license">License</a>
</p>

---

## About

**Dhikr Time** is an open-source Islamic companion web application for tracking location-based prayer times alongside daily Quran reading, authentic Duas, Asma Ul Husna, and a Tasbeeh counter.

It is designed with bilingual **English & Bengali (`EN` / `বাং`)** support, **Light & Dark** themes, and **Indo-Pak Arabic typography** (`Scheherazade New` & `Noto Naskh Arabic`) tailored for readers in Bangladesh, India, and Pakistan.

---

## Features

- **Location-Based Prayer Times (`/`, `/times`, `/methods`)**
  - Search any city and country (with country autocomplete) or auto-detect coordinates via browser GPS.
  - Supports **Hanafi** and **Shafie** juristic schools and 22 calculation methods (Karachi, ISNA, MWL, Umm Al-Qura, etc.) selectable from the form or `/methods`.
  - Displays Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha, and Tahajjud (last third of the night), Gregorian & Hijri dates, and a live `HH:MM:SS` countdown to the next prayer.
- **The Noble Quran (`/quran`, `/quran/:id`)**
  - Browse all 114 Surahs with English and Bengali names and translations.
  - Universal search across Surah names and Ayah text, plus in-Surah keyword search.
  - Mushaf-style reader in Indo-Pak script with adjustable Arabic font size, copy-to-clipboard, and Previous/Next Surah navigation.
- **Dua & Adhkar (`/dua`, `/dua/*`)**
  - Four categories: *Morning & Evening*, *After Salah*, *Quran & Sunnah*, and *Istighfar*.
  - Includes Arabic text, pronunciation, collapsible translations, repetition counts, references, and one-click copy.
- **Asma Ul Husna (`/asma-ul-husna`)**
  - All 99 Names of Allah in Arabic, transliteration, English, and Bengali — searchable and bundled locally for instant offline-ready loading.
- **Tasbeeh Counter (`/tasbeeh`)**
  - Interactive radial counter with presets (*SubhanAllah*, *Alhamdulillah*, *Allahu Akbar*, *Astaghfirullah*, *General*), `Space` keyboard shortcut, vibration feedback, and daily session tracking.
- **Bilingual & Theme Persistence**
  - Seamless `EN` / `বাং` toggle and Light (`#e4f6d9` / `#105a59`) & Dark (`#071615` / `#cfe6c8`) theme switching saved in `localStorage`.

---

## Tech Stack & APIs

- **Frontend**: React 19, Vite 7, React Router v7, Tailwind CSS v4, GSAP, SWR, React Icons
- **Keyless Public APIs & Data**:
  - **Prayer Times**: [Aladhan Prayer Times API](https://aladhan.com/prayer-times-api)
  - **Geocoding**: [OpenStreetMap Nominatim](https://nominatim.openstreetmap.org/)
  - **Quran Verses, Translations & Search**: [Quran.com API v4](https://api.quran.com/)
  - **Duas & Adhkar**: `dua-and-dhikr.vercel.app`
  - **Surah Metadata & 99 Names**: Bundled locally in `src/Data/`

No API keys or `.env` configuration are required.

---

## Getting Started

### Prerequisites

- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org/) (v18+ recommended)

### Installation & Development

```bash
# Clone this repository
git clone --depth=1 https://github.com/shell-ninja/dhikr-time.git

# Enter the project directory
cd dhikr-time

# Install dependencies
npm install

# Start the development server (http://localhost:5173/)
npm run dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the codebase |

---

## License

This project is open source under the **MIT License**. See the [LICENSE](LICENSE) file for details.

[Back to top](#top)
