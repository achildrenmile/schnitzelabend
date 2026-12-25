(function () {
  const LEVELS = [
    {
      num: 1,
      title: '1. CLUBABEND',
      subtitle: 'Der ruhige Stammtisch',
      youngCount: 1,
      difficultyStars: 1,
      youngPitchInterval: 5.8,
      youngPitchDuration: 3.9,
      youngActivityGain: 13,
      youngCoffeeChance: 0,
      oldActionInterval: 4.8,
      herbertInterval: 11.5,
      oldDamageMult: 0.85,
      startActivityOld: 22,
      startMotivationOld: 88,
      startActivityYoung: 10,
      startMotivationYoung: 100
    },
    {
      num: 2,
      title: '2. CLUBABEND',
      subtitle: 'Field Day im Anmarsch',
      youngCount: 1,
      difficultyStars: 2,
      youngPitchInterval: 4.9,
      youngPitchDuration: 3.5,
      youngActivityGain: 15,
      youngCoffeeChance: 0.1,
      oldActionInterval: 4.2,
      herbertInterval: 9.8,
      oldDamageMult: 1.0,
      startActivityOld: 28,
      startMotivationOld: 95,
      startActivityYoung: 8,
      startMotivationYoung: 95
    },
    {
      num: 3,
      title: '3. CLUBABEND',
      subtitle: 'Contest-Fieber im Gasthaus',
      youngCount: 1,
      difficultyStars: 3,
      youngPitchInterval: 4.2,
      youngPitchDuration: 3.2,
      youngActivityGain: 17,
      youngCoffeeChance: 0.18,
      oldActionInterval: 3.7,
      herbertInterval: 8.6,
      oldDamageMult: 1.15,
      startActivityOld: 34,
      startMotivationOld: 100,
      startActivityYoung: 6,
      startMotivationYoung: 92
    },
    {
      num: 4,
      title: '4. CLUBABEND',
      subtitle: 'Die Yagi-Offensive',
      youngCount: 1,
      difficultyStars: 4,
      youngPitchInterval: 3.7,
      youngPitchDuration: 2.9,
      youngActivityGain: 18,
      youngCoffeeChance: 0.24,
      oldActionInterval: 3.3,
      herbertInterval: 7.6,
      oldDamageMult: 1.28,
      startActivityOld: 38,
      startMotivationOld: 100,
      startActivityYoung: 5,
      startMotivationYoung: 88
    },
    {
      num: 5,
      title: '5. CLUBABEND',
      subtitle: 'Jahreshauptversammlung!',
      youngCount: 1,
      difficultyStars: 5,
      youngPitchInterval: 3.2,
      youngPitchDuration: 2.6,
      youngActivityGain: 20,
      youngCoffeeChance: 0.3,
      oldActionInterval: 2.9,
      herbertInterval: 6.7,
      oldDamageMult: 1.4,
      startActivityOld: 42,
      startMotivationOld: 100,
      startActivityYoung: 4,
      startMotivationYoung: 85
    }
  ];

  function getLevelConfig(num) {
    if (num <= LEVELS.length) {
      return LEVELS[num - 1];
    }
    const extra = num - LEVELS.length;
    return {
      num,
      title: `${num}. CLUBABEND`,
      subtitle: extra % 2 === 1 ? 'Eskalation am Stammtisch!' : 'Mega-SOTA-Notstand!',
      youngCount: 1,
      difficultyStars: Math.min(5 + extra, 8),
      youngPitchInterval: Math.max(2.1, 3.2 - extra * 0.25),
      youngPitchDuration: Math.max(2.0, 2.6 - extra * 0.14),
      youngActivityGain: Math.min(28, 20 + extra * 2),
      youngCoffeeChance: Math.min(0.45, 0.3 + extra * 0.04),
      oldActionInterval: Math.max(2.0, 2.9 - extra * 0.22),
      herbertInterval: Math.max(4.8, 6.7 - extra * 0.45),
      oldDamageMult: 1.4 + extra * 0.15,
      startActivityOld: Math.min(55, 42 + extra * 3),
      startMotivationOld: 100,
      startActivityYoung: 0,
      startMotivationYoung: Math.max(70, 85 - extra * 3)
    };
  }

  const QUOTES = {
    manfredSchnitzel: [
      'Mmmh, knusprig! Das Wichtigste am Amateurfunk ist die Panier!',
      'Zitrone drüber und Ruhe im Karton! Das ist echter Verein!',
      'Wozu ein Berg, wenn’s hier Wiener Schnitzel mit Erdäpfelsalat gibt?',
      'Kein QSO der Welt schlägt ein g’scheites Schweinsschnitzel!',
      'Schau her, so goldbraun muss eine Endstufe glühen — nicht deine Antenne!',
      'Mit leerem Magen funkt man nicht! Und mit vollem Magen erst recht nicht!',
      'Preiselbeeren dazu, herrlich! Das ist unser wahres Vereinsziel!',
      'Der Wirt hat heute extra große Teller — da hat kein Funkgerät mehr Platz!',
      'Panier statt Propagation! Das war schon immer mein Motto!',
      'Erst wenn das Schnitzel verdaut ist, reden wir vielleicht... nein, auch dann nicht!'
    ],
    manfredBeer: [
      'Prost! Noch a Seidel — erst dann kommt der richtige Weitblick!',
      'Hopfen und Malz, da läuft das 80m-Band gleich viel geschmeidiger!',
      'Ah, das zischt! Jetzt erklär ich euch mal, wie die Welt wirklich läuft!',
      'Die Schaumkrone steht besser als jeder Gittermast!',
      'Nach dem dritten Krügel hab ich auch schon DX nach Australien gehört!',
      'Kellner! Noch eins für den Vorstand und eins gegen die Jugend!',
      'Bier ist der beste Tiefpassfilter gegen neumodische Ideen!',
      'Wer kein Stammtisch-Bier trinkt, versteht auch die Satzung nicht!',
      'Zischhh! Das nennt man flüssige Betriebsart!'
    ],
    manfredAmateurfunker: [
      'Ihr seid doch nur Amateurfunker, keine richtigen FUNKAMATEURE!',
      'Hört mir auf! Ein echter Funkamateur hat 40 Jahre nur gemorst!',
      'Du mit deinem Spielzeugfunkgerät — Amateurfunker, sag ich ja!',
      'Mach erst mal ein richtiges QSO, bevor du am Stammtisch mitredest!',
      'SOTA?! Aufn Berg laufen?! Bleib sitzen, du Amateurfunker!',
      'Mit so einem Plastik-Handfunkgerät bist du höchstens ein Walkie-Talkie-Fan!',
      'Amateurfunker! Ihr wisst ja nicht mal mehr, wie man eine Röhre abstimmt!',
      'Heutzutage kriegt doch jeder Amateurfunker die Lizenz im Überraschungsei!',
      'Kein eigenes Lötgerät gebaut, aber groß reden — typisch Amateurfunker!',
      'Das heißt FUNKAMATEUR, nicht „ich drück mal aufs Knöpfchen“-Amateurfunker!',
      'Früher musste man 12 Wörter pro Minute morsen! Ihr schafft nicht mal 12 Minuten still sitzen!',
      'Wenn du so weitermachst, streichen wir dir das Schnitzel-Abo, Amateurfunker!',
      'Mit deinem Handy-App-Quatsch bist du kein Funkamateur, sondern ein Tourist!'
    ],
    manfredPolitics: [
      'Die da oben machen eh alles kaputt! Iss lieber dein Schnitzel!',
      'Früher war alles besser! Kein FT8, kein Internet, und wir haben gar nix gemacht!',
      'Typisch die Jugend von heute — will immer was tun! Wo kommen wir da hin?',
      'Wieder so ein neumodischer Blödsinn aus Brüssel! Wir bleiben sitzen!',
      'Ich sag’s euch im Vertrauen: früher war selbst der Frequenzbereich ordentlicher!',
      'Alles nur Geldmacherei und Show! Am Stammtisch herrscht noch Ordnung!',
      'Wenn sich was ändert, wird’s nur schlechter — also rühren wir keinen Finger!',
      'Wozu ein Verein? Damit man am Donnerstag in Ruhe über alles schimpfen kann!',
      'Die sollen uns in Ruh lassen mit ihrer Aktivität — wir zahlen eh unseren Beitrag!',
      'Damals 1983 hat auch keiner einen Field Day gebraucht, und alle waren glücklich!',
      'Immer diese Hektik! Genau wegen Leuten wie dir geht das Abendland unter!',
      'Ich bin grundsätzlich dagegen! Worum geht’s überhaupt? Egal, dagegen!'
    ],
    manfredIntro: [
      'Also gut, Herbert. Schauen wir, dass hier heute bloß nix passiert!',
      'Ah, wieder Clubabend! Schnitzel her — und wehe einer will funken!',
      'Servus beinand! Heute wird gegessen, getrunken und nix beschlossen!',
      'Auf geht’s, Herbert — halt den Aktenkoffer griffbereit, die Jugend kommt!'
    ],
    manfredLowMotivation: [
      'Ha! Jetzt schaut er schon ganz traurig in sein Spezi!',
      'Siehst du? Schnitzel bestellen ist halt doch vernünftiger!',
      'Noch ein Spruch und der packt sein Handfunkgerät freiwillig ein!',
      'Genau so muss das! Ruhe am Stammtisch wie in alten Zeiten!'
    ],
    manfredHighActivity: [
      'Herbert!! Mach was! Der will wirklich auf einen Berg steigen!',
      'Das darf nicht wahr sein! Ein Field Day im Schnitzelverein?!',
      'Mir bleibt das Schnitzel im Hals stecken — so viel Betrieb hier!',
      'Skandal! Wo bleibt die gute alte Stammtisch-Lethargie?!'
    ],
    manfredParried: [
      'Unerhört! Früher hätt’s so eine Widerrede nicht gegeben!',
      'Red nicht so gescheit daher, du Amateurfunker!',
      'Pah! Glück gehabt — beim nächsten Spruch sitzt du wieder still!'
    ],
    herbertTelegraph: [
      'Moment mal! Ich öffne meinen Aktenkoffer...',
      'STOPP! Paragrafen-Alarm! Da muss ich SOFORT nachsehen!',
      'Hast du dafür überhaupt eine Genehmigung?! Akten raus!',
      'Halt! Mein juristisches Bauchgefühl schlägt Alarm!',
      'Sekunde! Ich blättere gerade im Telekommunikationsgesetz!',
      'Das riecht nach einer Ordnungswidrigkeit! Koffer auf!'
    ],
    herbertSlam: [
      'Akten auf den Tisch! Laut Telekommunikationsgesetz § 74 ist das ILLEGAL!',
      'Weißt du, wie GEFÄHRLICH das ist?! Blitzschlag! Hochspannung! Haftung!',
      'Hast du eine Standortbescheinigung?! Das melde ich der Behörde!',
      'Nach Amateurfunkverordnung Absatz 3 ist dein Handfunkgerät ein Risiko!',
      'Schwarz auf weiß im Aktenkoffer — das gibt eine fette Anzeige!',
      'HF-Strahlung! Schrittspannung! Ohne dreifachen Durchschlag geht gar nix!',
      'Paragraph 12 Absatz 4: Wer am Berg funkt, gefährdet den Luftverkehr!',
      'Hast du überhaupt eine schriftliche Erlaubnis vom Grundstückseigentümer?!',
      'Ein Field Day ohne Notfallplan und Feuerlöscher-Prüfplakette? UNVERANTWORTLICH!',
      'Laut EMV-Richtlinie störst du damit sämtliche Herzschrittmacher im Tal!',
      'Das ist grobe Fahrlässigkeit! Ich habe hier 400 Seiten Beweismaterial!',
      'Ohne Stempel vom Landesverband ist deine Antenne ein Schwarzbau!'
    ],
    herbertParried: [
      'Unmöglich! Ich hab doch extra alle Paragrafen gelb markiert!',
      'Was?! Du kennst die aktuelle Verordnung besser als mein Aktenkoffer?!',
      'Das... das prüfe ich im Nachtrag noch einmal ganz genau nach!'
    ],
    youngSota: [
      'Auf geht’s zur SOTA-Wanderung! Funken vom Gipfel mit 5 Watt!',
      'Sonne, Bergluft, Dipol im Baum — SOTA macht endlich wieder Spaß!',
      'Wer kommt mit auf den Hausberg? Wir aktivieren OE/XX-001!',
      'QRP vom Gipfelkreuz! 4 Kontakte im Log und der Gipfel zählt!',
      'Rucksack gepackt, EFHW ausgerollt — frische Luft statt Wirtshausmief!',
      'Vom Gipfel aus hört man halb Europa — ganz ohne Stammtisch-Gejammer!',
      'SOTA-Log ist offen! Schon drei Stationen aus Italien gearbeitet!'
    ],
    youngFieldDay: [
      'Lasst uns endlich wieder einen Field Day im Grünen organisieren!',
      'Stromgenerator, Zelt, Gulasch — ein echter Schnitzelverein-Field-Day!',
      'Draußen funken statt nur Schnitzel essen! Field Day jetzt!',
      'Portabelmast aufstellen, Koaxkabel ziehen — das schweißt den Verein zusammen!',
      'Bei Sonnenschein auf der Wiese im Logbuch blättern — so geht Hobby!',
      'Wir testen Notfunk unter freiem Himmel — sinnvoll und macht Laune!'
    ],
    youngContest: [
      'CQ CQ Contest! Wir holen den Schnitzelfunkverein endlich in die Wertung!',
      'Multiband-Betrieb, volle Energie — wir rocken den nächsten Contest!',
      'Logbuch auf, Headset rauf — die Punkte warten nicht im Gasthaus!',
      '599 001! Der Pileup läuft, ein Multiplikator nach dem anderen!',
      'Der Schnitzelfunkverein mischt wieder vorne mit — das Rufzeichen lebt!',
      '20m ist offen wie ein Scheunentor! CQ Contest!'
    ],
    youngBastel: [
      'Wer baut mit mir eine 2m-Yagi? Jugend-Funkkurs am Samstag!',
      'Kaffee her! Gemeinsam löten, lernen und motiviert bleiben!',
      'Neue Mitglieder, frische Ideen — dafür gibt’s den Funkverein!',
      'Mit dem NanoVNA messen wir heute alle Antennen gemeinsam ein!',
      'Lötkolben anheizen! Ein eigener Morse-Keyer für die Jugendgruppe!'
    ],
    youngParryManfred: [
      'Wir haben die gleiche CEPT-Lizenz — wir sind FUNKAMATEURE!',
      'Und nach dem SOTA-Gipfel schmeckt das Schnitzel erst recht!',
      'Reden darfst du, Manfred — aber unser Verein lebt von Aktivität!',
      'Keine Sorge, wir nehmen auch eine Jause mit auf den Berg!',
      'Zwischen Tradition und Funkbetrieb passt beides — pack mit an!',
      'Wir wollen ja nicht das Schnitzel abschaffen, nur endlich wieder funken!'
    ],
    youngParryHerbert: [
      'Alles legal! Ich hab TKG & Blitzschutznorm ausgedruckt dabei!',
      'Unter 10 Watt ERP — voll im Gesetz! Netter Versuch, Herbert!',
      'Die Behörde grüßt zurück: Betrieb ist 100% vorschriftsgemäß!',
      'Genehmigung vom Grundeigentümer liegt vor — sogar unterschrieben!',
      'Sicherheit wird bei uns großgeschrieben, Herbert — aber Angst lähmt nur!',
      'Paragraph gelesen, verstanden und eingehalten! Weiter geht’s!'
    ],
    youngIntro: [
      'Heute bringe ich endlich echten Funkbetrieb in den Schnitzelverein!',
      'Tief durchatmen... Schnitzel ignorieren, SOTA & Field Day durchziehen!',
      'Handfunke eingepackt, Argumente parat — auf in den Clubabend!',
      'Mal schauen, ob ich heute am Stammtisch was bewegen kann!'
    ],
    youngLowMotivation: [
      'Puh... dieser Stammtisch zerrt echt an meinen Nerven...',
      'Nicht aufgeben! Gleich nach dem Clubabend fahr ich auf den Berg!',
      'Tief durchatmen — ich mach das für den Spaß am Funken!'
    ],
    youngHighActivity: [
      'Jawohl! Der Verein erwacht endlich zum Leben!',
      'Noch ein bisschen Einsatz und der Schnitzelverein funkt wieder richtig!',
      'SOTA, Field Day, Contest — so fühlt sich ein lebendiger Club an!'
    ],
    youngStunned: [
      'Äh... Paragraf 74? Wo war noch mal mein Lizenzschein?!',
      'Uff, diese Aktenwand hat mich komplett aus dem Konzept gebracht!',
      'Hilfe, so viele gelbe Klebezettel in einem einzigen Koffer!'
    ]
  };

  const YOUNG_VARIANTS = [
    { name: 'Lukas (Jung-OM)', capColor: '#2d936c', shirtColor: '#3a7ca5', hairColor: '#5c3a21', role: 'SOTA' }
  ];

  const ACTIONS_OLD = [
    { key: '1', id: 'schnitzel', label: 'Schnitzel', sub: '+32 Energie', cost: 0, icon: 'schnitzel', color: '#d48d28' },
    { key: '2', id: 'beer', label: 'Bier', sub: '+1 Pegel', cost: 0, icon: 'beer', color: '#e6b83a' },
    { key: '3', id: 'amateurfunker', label: 'Runtermachen', sub: '-15 Energie', cost: 15, icon: 'rant', color: '#c84b31' },
    { key: '4', id: 'politics', label: 'Politisieren', sub: '-25 Energie', cost: 25, icon: 'politics', color: '#9c2f4f' },
    { key: '5', id: 'tkg', label: 'Aktenkoffer!', sub: 'TKG-Keule', cost: 0, icon: 'briefcase', color: '#5c4b8a' }
  ];

  const ACTIONS_YOUNG = [
    { key: '1', id: 'sota', label: 'SOTA-Tour', sub: '+14 Aktiv.', cooldown: 2.6, icon: 'mountain', color: '#2d936c' },
    { key: '2', id: 'fieldday', label: 'Field Day', sub: '+22 Aktiv.', cooldown: 5.0, icon: 'tent', color: '#e07a24' },
    { key: '3', id: 'contest', label: 'Contest!', sub: '+32 Aktiv.', cooldown: 8.2, icon: 'antenna', color: '#3a7ca5' },
    { key: '4', id: 'bastel', label: 'Funkkurs', sub: '+20 Motiv.', cooldown: 6.4, icon: 'wrench', color: '#7b5ea7' },
    { key: '5', id: 'parry', label: 'Konter!', sub: 'SPACE / 5', cooldown: 1.1, icon: 'shield', color: '#28a745' }
  ];

  // Shuffle-bag picker so lines never repeat immediately until all variants are used!
  const bagMap = new WeakMap();
  function pick(arr) {
    if (!arr || arr.length === 0) return '';
    if (arr.length === 1) return arr[0];
    let bag = bagMap.get(arr);
    if (!bag || bag.length === 0) {
      bag = arr.slice();
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = bag[i];
        bag[i] = bag[j];
        bag[j] = tmp;
      }
      bagMap.set(arr, bag);
    }
    return bag.pop();
  }

  window.GAME_CONTENT = {
    LEVELS,
    getLevelConfig,
    QUOTES,
    YOUNG_VARIANTS,
    ACTIONS_OLD,
    ACTIONS_YOUNG,
    pick
  };
})();
