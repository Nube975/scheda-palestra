"use strict";

/* ============================================================
   Programma settimanale
   Modifica qui esercizi, serie, ripetizioni e recuperi.
   ============================================================ */

const PROGRAM = [
  {
    id: 1,
    weekday: "LunedÃ¬",
    short: "Lun",
    type: "workout",
    name: "Parte superiore",
    focus: "Pettorali Â· Dorso Â· Braccia Â· Addome",
    exercises: [
      {
        id: "chest-press",
        name: "Chest Press",
        alt: "o Piegamenti",
        muscles: ["Pettorali", "Tricipiti"],
        sets: 3,
        reps: "10-12",
        rest: 90,
        restLabel: "90 sec",
        note: "Mantieni le scapole addotte e i gomiti leggermente sotto la linea delle spalle."
      },
      {
        id: "lat-machine",
        name: "Lat Machine",
        alt: "presa prona",
        muscles: ["Dorsali", "Bicipiti"],
        sets: 3,
        reps: "10-12",
        rest: 90,
        restLabel: "90 sec",
        note: "Porta la sbarra al petto senza darti slancio con la schiena."
      },
      {
        id: "shoulder-press",
        name: "Shoulder Press",
        alt: "macchina o manubri",
        muscles: ["Spalle", "Tricipiti"],
        sets: 3,
        reps: "10-12",
        rest: 60,
        restLabel: "60-90 sec",
        note: "Spingi verso l'alto senza inarcare eccessivamente la zona lombare."
      },
      {
        id: "pulley-basso",
        name: "Pulley Basso",
        alt: "o Rematore con manubrio",
        muscles: ["Dorsali centrali", "Bicipiti"],
        sets: 3,
        reps: "12",
        rest: 60,
        restLabel: "60-90 sec",
        note: "Tieni la schiena dritta e tira le scapole indietro a fine movimento."
      },
      {
        id: "curl-manubri",
        name: "Curl con Manubri",
        alt: "alternato",
        muscles: ["Bicipiti"],
        sets: 3,
        setsLabel: "2-3",
        reps: "12 per braccio",
        rest: 60,
        restLabel: "60 sec",
        note: "Evita di oscillare con il busto."
      },
      {
        id: "push-down",
        name: "Push Down ai Cavi",
        alt: "con corda o barra",
        muscles: ["Tricipiti"],
        sets: 3,
        setsLabel: "2-3",
        reps: "12",
        rest: 60,
        restLabel: "60 sec",
        note: "Tieni i gomiti ben aderenti ai fianchi."
      },
      {
        id: "plank",
        name: "Plank",
        alt: "",
        muscles: ["Addome", "Core"],
        sets: 3,
        reps: "30-45 sec",
        rest: 45,
        restLabel: "45-60 sec",
        note: "Contrai glutei e addome mantenendo il corpo in linea retta."
      }
    ]
  },
  {
    id: 2,
    weekday: "MartedÃ¬",
    short: "Mar",
    type: "course",
    name: "Corso fitness",
    focus: "Cardio Â· Resistenza Â· FitActive",
    courses: [
      {
        name: "Total Body",
        desc: "Forza e resistenza per tutto il corpo",
        icon: "flame"
      },
      {
        name: "Functional",
        desc: "Movimenti funzionali, equilibrio e stabilitÃ ",
        icon: "zap"
      },
      {
        name: "Zumba",
        desc: "Cardio e coordinazione a ritmo di musica",
        icon: "music"
      },
      {
        name: "Spinning",
        desc: "Ciclo indoor, resistenza e dispendio calorico",
        icon: "bike"
      }
    ]
  },
  {
    id: 3,
    weekday: "MercoledÃ¬",
    short: "Mer",
    type: "workout",
    name: "Parte inferiore",
    focus: "Gambe Â· Glutei Â· Rinforzo ginocchia Â· Zona lombare",
    exercises: [
      {
        id: "leg-press",
        name: "Leg Press Orizzontale",
        alt: "",
        muscles: ["Quadricipiti", "Glutei"],
        sets: 3,
        reps: "12",
        rest: 90,
        restLabel: "90 sec",
        note: "Non bloccare completamente le ginocchia in estensione; piedi larghezza spalle."
      },
      {
        id: "leg-curl",
        name: "Leg Curl",
        alt: "seduto o sdraiato",
        muscles: ["Femorali"],
        sets: 3,
        reps: "12",
        rest: 60,
        restLabel: "60-90 sec",
        note: "Fondamentale per bilanciare la forza intorno al ginocchio."
      },
      {
        id: "glute-bridge",
        name: "Ponte Glutei",
        alt: "Glute Bridge a terra o con peso",
        muscles: ["Glutei", "Femorali"],
        sets: 3,
        reps: "12-15",
        rest: 60,
        restLabel: "60 sec",
        note: "Spingi sui talloni e contrai forte i glutei in cima per 1 secondo."
      },
      {
        id: "leg-extension",
        name: "Leg Extension",
        alt: "carico leggero e controllato",
        muscles: ["Quadricipiti"],
        sets: 3,
        reps: "12-15",
        rest: 60,
        restLabel: "60 sec",
        note: "Esecuzione lenta e controllata per rinforzare e stabilizzare l'articolazione del ginocchio."
      },
      {
        id: "abductor",
        name: "Abductor Machine",
        alt: "apertura",
        muscles: ["Gluteo medio"],
        sets: 3,
        reps: "15",
        rest: 45,
        restLabel: "45-60 sec",
        note: "Aiuta a stabilizzare il bacino e ridurre il carico sulle ginocchia."
      },
      {
        id: "hyperextension",
        name: "Hyperextension",
        alt: "panca lombare",
        muscles: ["Zona lombare", "Glutei"],
        sets: 3,
        reps: "12",
        rest: 60,
        restLabel: "60 sec",
        note: "Scendi controllato e risali fino ad allineare il busto con le gambe, senza iperestendere."
      },
      {
        id: "bird-dog",
        name: "Bird-Dog",
        alt: "a corpo libero su tappetino",
        muscles: ["Zona lombare", "Core profondo"],
        sets: 3,
        reps: "10 per lato",
        rest: 45,
        restLabel: "45 sec",
        note: "Estendi braccio e gamba opposti lentamente mantenendo il bacino fermo."
      }
    ]
  },
  {
    id: 4,
    weekday: "GiovedÃ¬",
    short: "Gio",
    type: "course",
    name: "Riposo attivo",
    focus: "Pilates Â· Yoga Â· Ginnastica posturale",
    courses: [
      {
        name: "Pilates",
        desc: "Core, controllo e postura",
        icon: "wind"
      },
      {
        name: "Yoga",
        desc: "MobilitÃ , respiro e rilassamento",
        icon: "lotus"
      },
      {
        name: "Ginnastica Posturale",
        desc: "Schiena, allineamento e mobilitÃ ",
        icon: "activity"
      },
      {
        name: "Riposo completo",
        desc: "Recupero totale, senza attivitÃ ",
        icon: "moon"
      }
    ]
  },
  {
    id: 5,
    weekday: "VenerdÃ¬",
    short: "Ven",
    type: "workout",
    name: "Circuito total body",
    focus: "Ricomposizione corporea Â· Forza e stabilitÃ ",
    exercises: [
      {
        id: "goblet-squat",
        name: "Goblet Squat",
        alt: "con manubrio o kettlebell",
        muscles: ["Gambe", "Glutei", "Core"],
        sets: 3,
        reps: "10-12",
        rest: 90,
        restLabel: "90 sec",
        note: "Scendi fino a dove riesci mantenendo i talloni a terra e la schiena neutra."
      },
      {
        id: "incline-press",
        name: "Spinte su Panca Inclinata",
        alt: "con manubri",
        muscles: ["Pettorali alti", "Spalle"],
        sets: 3,
        reps: "10-12",
        rest: 75,
        restLabel: "75 sec",
        note: "Controlla la discesa dei manubri fino all'altezza del petto."
      },
      {
        id: "dumbbell-row",
        name: "Rematore con Manubrio",
        alt: "su panca",
        muscles: ["Dorsali", "Braccia"],
        sets: 3,
        reps: "10-12 per lato",
        rest: 60,
        restLabel: "60 sec",
        note: "Appoggia una mano e un ginocchio sulla panca per proteggere la zona lombare."
      },
      {
        id: "reverse-lunge",
        name: "Affondi Inversi",
        alt: "Reverse Lunges",
        muscles: ["Glutei", "Quadricipiti", "StabilitÃ "],
        sets: 3,
        reps: "10 per gamba",
        rest: 75,
        restLabel: "75 sec",
        note: "Fare il passo indietro stressa molto meno le ginocchia rispetto agli affondi avanti."
      },
      {
        id: "lateral-raise",
        name: "Alzate Laterali",
        alt: "con manubri leggeri",
        muscles: ["Deltoide laterale"],
        sets: 3,
        reps: "12-15",
        rest: 60,
        restLabel: "60 sec",
        note: "Alza i gomiti fino all'altezza delle spalle senza slanciare."
      },
      {
        id: "dead-bug",
        name: "Dead Bug",
        alt: "su tappetino",
        muscles: ["Addome profondo", "Lombari"],
        sets: 3,
        reps: "10 per lato",
        rest: 45,
        restLabel: "45-60 sec",
        note: "Mantieni la zona lombare sempre ben schiacciata a terra mentre muovi arti opposti."
      }
    ]
  },
  {
    id: 6,
    weekday: "Sabato",
    short: "Sab",
    type: "rest",
    name: "Riposo",
    focus: "Recupero muscolare",
    restTitle: "Ricarica le energie",
    restText: "Dedica il fine settimana al recupero muscolare: Ã¨ il momento in cui i muscoli si ricostruiscono e il corpo assimila il lavoro fatto. Evita allenamenti intensi e concediti una passeggiata leggera se ti va."
  },
  {
    id: 7,
    weekday: "Domenica",
    short: "Dom",
    type: "rest",
    name: "Riposo",
    focus: "Fine settimana Â· Rigenerazione",
    restTitle: "Giornata di riposo",
    restText: "Una giornata di riposo completa aiuta a ridurre lo stress articolare e a ricaricare le energie per la settimana successiva. Dormi bene, bevi acqua e preparati a ripartire."
  }
];

/* ============================================================
   Media dimostrativi
   Immagini locali (disponibili anche offline) e, dove presente,
   un video remoto wger.de riproducibile quando sei online.
   Le immagini sono abbinate all'id dell'esercizio in PROGRAM.
   ============================================================ */

const EXERCISE_MEDIA = {
  "chest-press": {
    images: ["./assets/exercises/chest-press-1.webp", "./assets/exercises/chest-press-2.webp"],
    credit: "wger.de · roneydya / community (line art redrawn)",
    source: "https://wger.de/en/exercise/129/view/"
  },
  "lat-machine": {
    images: ["./assets/exercises/lat-machine-1.webp"],
    video: "https://wger.de/media/exercise-video/158/ba7c85db-40f6-4dde-87f2-c44bc4ff2616.mp4",
    credit: "wger.de · Franpol (line art redrawn)",
    source: "https://wger.de/en/exercise/158/view/"
  },
  "shoulder-press": {
    images: ["./assets/exercises/shoulder-press-1.webp", "./assets/exercises/shoulder-press-2.webp"],
    video: "https://wger.de/media/exercise-video/567/ba7c85db-40f6-4dde-87f2-c44bc4ff2616.mp4",
    credit: "wger.de · Everkinetic Âxa0Â video Goulart (line art redrawn)",
    source: "https://wger.de/en/exercise/567/view/"
  },
  "pulley-basso": {
    images: ["./assets/exercises/pulley-basso-1.webp"],
    video: "https://wger.de/media/exercise-video/1117/164a6d0d-dacf-44f3-81f1-8e74a35b0300.mp4",
    credit: "wger.de · Franpol Âxa0Â video Goulart (line art redrawn)",
    source: "https://wger.de/en/exercise/1117/view/"
  },
  "curl-manubri": {
    images: ["./assets/exercises/curl-manubri-1.webp", "./assets/exercises/curl-manubri-2.webp"],
    credit: "wger.de · Lynn_McIntyre (line art redrawn)",
    source: "https://wger.de/en/exercise/1225/view/"
  },
  "push-down": {
    images: ["./assets/exercises/push-down-1.webp", "./assets/exercises/push-down-2.webp"],
    video: "https://wger.de/media/exercise-video/1900/f7a3e1ae-0cc7-4988-a82e-58e7a5a8e215.MP4",
    credit: "wger.de · nishant0712 Âxa0Â video Goulart (line art redrawn)",
    source: "https://wger.de/en/exercise/1900/view/"
  },
  "plank": {
    images: ["./assets/exercises/plank-1.webp", "./assets/exercises/plank-2.webp"],
    credit: "wger.de · community (line art redrawn)",
    source: "https://wger.de/en/exercise/1307/view/"
  },
  "leg-press": {
    images: ["./assets/exercises/leg-press-1.webp"],
    video: "https://wger.de/media/exercise-video/371/bbc36231-27d3-4038-97eb-29c8c28b4c42.mp4",
    credit: "wger.de · community Âxa0Â video Goulart (line art redrawn)",
    source: "https://wger.de/en/exercise/371/view/"
  },
  "leg-curl": {
    images: ["./assets/exercises/leg-curl-1.webp", "./assets/exercises/leg-curl-2.webp"],
    video: "https://wger.de/media/exercise-video/366/b230ec0b-1c08-4578-9d27-7e7fd5ff6392.mp4",
    credit: "wger.de · Everkinetic Âxa0Â video Goulart (line art redrawn)",
    source: "https://wger.de/en/exercise/366/view/"
  },
  "glute-bridge": {
    images: ["./assets/exercises/glute-bridge-1.webp", "./assets/exercises/glute-bridge-2.webp"],
    credit: "wger.de · community (line art redrawn)",
    source: "https://wger.de/en/exercise/265/view/"
  },
  "leg-extension": {
    images: ["./assets/exercises/leg-extension-1.webp"],
    credit: "wger.de · community (line art redrawn)",
    source: "https://wger.de/en/exercise/369/view/"
  },
  "abductor": {
    images: ["./assets/exercises/abductor-1.webp"],
    video: "https://wger.de/media/exercise-video/1748/a98aa4e6-59be-44f0-83a6-f389e7395d8a.mp4",
    credit: "wger.de · community Âxa0Â video Goulart (line art redrawn)",
    source: "https://wger.de/en/exercise/1748/view/"
  },
  "hyperextension": {
    images: ["./assets/exercises/hyperextension-1.webp", "./assets/exercises/hyperextension-2.webp"],
    credit: "wger.de · Everkinetic (line art redrawn)",
    source: "https://wger.de/en/exercise/301/view/"
  },
  "bird-dog": {
    images: ["./assets/exercises/bird-dog-1.webp"],
    credit: "wger.de · Settebello (line art redrawn)",
    source: "https://wger.de/en/exercise/1572/view/"
  },
  "goblet-squat": {
    images: ["./assets/exercises/goblet-squat.gif"],
    credit: "wger.de · community",
    source: "https://wger.de/en/exercise/203/view/"
  },
  "incline-press": {
    images: ["./assets/exercises/incline-press-1.webp", "./assets/exercises/incline-press-2.webp"],
    video: "https://wger.de/media/exercise-video/537/e8987644-a057-43e4-a404-b9794dfe23ad.mp4",
    credit: "wger.de · Everkinetic Âxa0Â video Goulart (line art redrawn)",
    source: "https://wger.de/en/exercise/537/view/"
  },
  "dumbbell-row": {
    images: ["./assets/exercises/dumbbell-row-1.webp"],
    video: "https://wger.de/media/exercise-video/81/e77555c7-8165-44c9-904d-2007471d8232.mp4",
    credit: "wger.de · Franpol Âxa0Â video Goulart (line art redrawn)",
    source: "https://wger.de/en/exercise/81/view/"
  },
  "reverse-lunge": {
    images: ["./assets/exercises/reverse-lunge-1.webp"],
    credit: "wger.de · philip (line art redrawn)",
    source: "https://wger.de/en/exercise/999/view/"
  },
  "lateral-raise": {
    images: ["./assets/exercises/lateral-raise-1.webp", "./assets/exercises/lateral-raise-2.webp"],
    video: "https://wger.de/media/exercise-video/348/db747ec0-6f38-4735-a0e4-5e5048a7536c.mp4",
    credit: "wger.de · Everkinetic Âxa0Â video Goulart (line art redrawn)",
    source: "https://wger.de/en/exercise/348/view/"
  },
  "dead-bug": {
    images: ["./assets/exercises/dead-bug-1.webp", "./assets/exercises/dead-bug-2.webp"],
    credit: "free-exercise-db Âxa0Unlicense (line art redrawn)",
    source: "https://github.com/yuhonas/free-exercise-db"
  }
};

