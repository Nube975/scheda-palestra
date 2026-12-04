# Scheda Palestra

App web interattiva per gestire la scheda di allenamento settimanale: serie, ripetizioni, recuperi, carichi, note e progressi. Funziona **online e offline** e salva i dati direttamente sul dispositivo.

## Avvio rapido (offline)

1. Apri `index.html` con un doppio clic (Chrome, Edge, Firefox o Safari).
2. La scheda funziona subito, anche senza connessione.
3. I dati (serie spuntate, carichi, note, corsi) vengono salvati nel browser con `localStorage`.

> Se apri il file da `file://`, alcune funzioni tipiche delle app installabili (service worker e installazione PWA) non sono disponibili. Tutto il resto funziona regolarmente.

## Pubblicazione online

La cartella è pronta per essere pubblicata così com'è su qualsiasi hosting statico con HTTPS:

- **Netlify Drop**: trascina la cartella su <https://app.netlify.com/drop>
- **GitHub Pages**: carica i file in un repository e attiva Pages (branch `main`, cartella root)
- **Vercel**: importa la cartella come progetto statico
- **Cloudflare Pages**: carica la cartella come sito statico

Dopo la pubblicazione, aprendo il sito da telefono o computer:

- Chrome/Edge mostrano il pulsante **Installa app** (o lo propongono nel menu del browser).
- Su iPhone/iPad: Safari → Condividi → **Aggiungi alla schermata Home**.
- Il service worker (`sw.js`) mette in cache l'app per l'uso offline.

## Cosa include

- **7 giorni**: 3 sessioni con i pesi, 2 giorni di corso/attività, 2 giorni di riposo.
- **Serie interattive**: tocchi i numeri 1 · 2 · 3 per segnare le serie completate.
- **Dimostrazioni**: tocca un esercizio (o il pulsante **Guarda esecuzione**) per aprire immagini animate a due fasi. Per molti esercizi è disponibile anche un video, riproducibile quando sei online.
- **Carichi**: inserisci il peso usato per ogni esercizio (in kg).
- **Timer di recupero**: parte automaticamente quando spunti una serie (disattivabile dal menu), con pausa, ±15 secondi, suono e vibrazione.
- **Progresso**: barra della giornata, anello settimanale, serie totali e giorni completati.
- **Corsi FitActive**: scelta del corso e registrazione della giornata.
- **Note di sessione** per ogni giorno.
- **Tema scuro/chiaro**, layout responsive per telefono, tablet e desktop.
- **Backup**: esporta/importa tutti i dati in JSON dal menu `⋯`.
- **Stampa**: genera una scheda cartacea completa con tutte le giornate.
- **Offline**: app shell in cache tramite service worker quando pubblicata online.

## Dove sono i dati

Tutto è salvato **solo nel browser del dispositivo** (chiave `scheda-palestra-v1` in `localStorage`). Non c'è nessun server e nessun account.

- Per non perdere i dati: menu `⋯` → **Esporta dati**.
- Per spostare i dati su un altro dispositivo: esporta il JSON e importalo sull'altro dispositivo.
- **Azzera settimana** cancella i progressi: esporta prima un backup.

## Personalizzare la scheda

Il programma è in `data.js`. Ogni esercizio ha:

```js
{
  id: "chest-press",        // identificatore univoco (non cambiarlo se hai già dati salvati)
  name: "Chest Press",
  alt: "o Piegamenti",
  muscles: ["Pettorali", "Tricipiti"],
  sets: 3,                  // numero di serie mostrate
  reps: "10-12",
  rest: 90,                 // secondi usati dal timer
  restLabel: "90 sec",      // testo mostrato nella scheda
  note: "Indicazioni di esecuzione..."
}
```

I giorni senza pesi usano `type: "course"` con l'elenco `courses`, oppure `type: "rest"`.

### Immagini e video degli esercizi

Le dimostrazioni sono definite in fondo a `data.js`, nella costante `EXERCISE_MEDIA`, collegata all'`id` dell'esercizio:

```js
"chest-press": {
  images: [
    "./assets/exercises/chest-press-1.webp",
    "./assets/exercises/chest-press-2.webp"
  ],
  video: "https://example.com/video.mp4", // opzionale, richiede connessione
  credit: "Autore / fonte",
  source: "https://example.com/scheda-esercizio"
}
```

- Con due immagini il modale alterna automaticamente le due fasi; con una sola mostra una foto statica.
- I file `.gif` vengono mostrati come animazione nativa.
- Il video è **opzionale** e viene caricato solo quando tocchi la scheda **Video**: non occupa spazio nella cache offline.
- Se aggiungi un nuovo esercizio in `PROGRAM`, aggiungi anche il suo `id` in `EXERCISE_MEDIA` per attivare il pulsante della dimostrazione.
- Le immagini sono incluse nella cache del service worker (`sw.js`), quindi restano visibili anche senza connessione.
- Dopo aver modificato immagini o programmi già pubblicati, aumenta il numero in `CACHE_NAME` dentro `sw.js` (es. da `v4` a `v5`) per forzare l'aggiornamento della cache sui dispositivi.

## Crediti media

Le immagini degli esercizi provengono da [wger.de](https://wger.de) e sono opera dei rispettivi autori indicati nel modale (tra cui Everkinetic, Franpol, Settebello, Lynn_McIntyre, nishant0712, philip, roneydya e altri contributori della community). I video dimostrativi sono ospitati da wger.de (autore Goulart) e vengono riprodotti online dal lettore del modale. Le immagini di *Dead Bug* provengono da [free-exercise-db](https://github.com/yuhonas/free-exercise-db), distribuito con licenza Unlicense.

Per riutilizzare o ripubblicare il progetto, verifica la licenza della singola immagine sulla pagina sorgente indicata dal pulsante **Fonte e licenza**. Se preferisci evitare contenuti di terzi, puoi sostituire i file in `assets/exercises/` con immagini tue mantenendo gli stessi nomi.

## Struttura file

| File | Funzione |
| --- | --- |
| `index.html` | Interfaccia e icone SVG |
| `styles.css` | Stile, responsive, tema chiaro/scuro, stampa |
| `data.js` | Programma settimanale, corsi e media degli esercizi |
| `app.js` | Logica: stato, timer, progressi, modale dimostrazioni, backup, PWA |
| `manifest.json` | Manifest per installazione PWA |
| `sw.js` | Cache offline di app e immagini (solo su HTTP/HTTPS) |
| `assets/exercises/` | Immagini locali delle dimostrazioni |
| `icon.svg`, `icon-192.png`, `icon-512.png` | Icone app |

## Note

- Il timer automatico usa i secondi indicati in `rest` (per gli intervalli tipo 60-90 sec viene usato il valore più basso; puoi aggiungere 15 secondi dal timer).
- Le immagini delle dimostrazioni sono salvate in locale e funzionano offline. I video sono trasmessi da wger.de e richiedono una connessione: se sei offline il modale mostra un messaggio e resta sulle immagini.
- Per gli esercizi con `setsLabel: "2-3"` vengono mostrate 3 serie, così puoi segnare anche la terza se la fai.
- L'app non sostituisce il parere di un professionista: mantieni una tecnica controllata e adatta i carichi alle tue condizioni.
