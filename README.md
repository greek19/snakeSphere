# Orb Cannon Trails

Prototype mobile in React Native/Expo ispirato al genere marble-shooter: una catena di sfere segue un percorso diverso per livello, mentre il giocatore mira e spara con un cannone centrale.

## Avvio

1. Installa Node.js.
2. Installa le dipendenze con `npm install`.
3. Avvia il progetto con `npm start`.
4. Apri l'app con Expo Go su iOS/Android, oppure usa `npm run ios` o `npm run android`.

## App Store

La base e gia impostata come progetto Expo. Per una build distribuibile:

- configura `ios.bundleIdentifier` e `android.package` in `app.json`;
- aggiungi icona e splash reali in `assets/`;
- usa EAS Build con `eas build --platform ios` quando hai un account Apple Developer.

## Struttura

- `src/game/levels.ts`: percorsi, difficolta e posizione del cannone per ogni livello.
- `src/game/useGameEngine.ts`: movimento della catena, sparo, collisioni, gruppi e punteggio.
- `src/components/GameView.tsx`: interfaccia touch e disegno del campo di gioco.
- `src/components/Hud.tsx`: barra superiore con livello, punteggio e azioni.
