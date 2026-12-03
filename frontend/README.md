# Tyrimas – React frontend

## Paleidimas

1. Nukopijuokite `.env.example` į `.env`.
2. Įsitikinkite, kad backend veikia `http://localhost:3000`.
3. Paleiskite:

```bash
npm install
npm run dev
```

Atverkite `http://localhost:5173`.

## Trečiasis laboratorinis darbas

### Kodėl React

React suteikia komponentinę ir deklaratyvią sąsajos architektūrą, paprastą būsenos valdymą hook'ais ir didelę ekosistemą. Alternatyvos: Vue, Angular ir Svelte.

### Architektūra

`pages/` yra puslapiai, `components/` – pakartotinai naudojami UI elementai, `services/api.js` – REST ir refresh logika, `context/AuthContext.jsx` – autentifikacijos būsena, o `App.jsx` su React Router apibrėžia maršrutus.

`useState` valdo formas ir sąrašus, `useEffect` užkrauna duomenis ir išsaugotą sesiją, `AuthContext` perduoda naudotoją ir autentifikacijos veiksmus.

### Fontas ir stiliai

Inter įtrauktas per Google Fonts `<link>` `index.html`. Stiliai suskirstyti į `src/styles/global.css`, `layout.css`, `components.css`, `pages.css` ir `responsive.css`. Pagrindinis breakpointas yra `@media (max-width: 768px)` faile `responsive.css`.

### Animacijos

Perėjimai naudojami mygtukuose ir kortelėse per `transition: ...`. `@keyframes spin`, `modal-in`, `backdrop-in` ir `toast-in` faile `components.css` animuoja krovimo indikatorių, modalus ir toast pranešimus.

### Vektorinės ikonėlės

Lucide React generuoja SVG ikonėles navigacijai, mygtukams ir pranešimams. SVG nepraranda kokybės didinant ir jį lengva stilizuoti CSS bei React props'ais.

### Saugykla ir saugumas

Laboratoriniame variante access ir refresh tokenai bei vartotojo informacija laikomi `sessionStorage`, kad sesija išliktų perkrovus puslapį. JavaScript pasiekiama saugykla turi XSS riziką. Production sistemoje refresh token dažnai būtų saugomas `HttpOnly; Secure` slapuke su atitinkamais CSRF ir `SameSite` nustatymais. Šis frontend nenaudoja slapukų ir jokio hardcodinto tokeno ar naudotojo ID.

### Wireframe

`docs/wireframes.md` aprašomi pagrindiniai desktop, mobile, sąrašo, detalės ir formų wireframe'ai.
