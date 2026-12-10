// Fachliche Aktionen pro Missionsschritt (Schlüssel: Missions-ID + Schrittindex).
// Karten: { t: Titel, q: Frage, o: Antworten (* = richtig), x: Erklärung }. Falsch beantwortete Karten werden wiederholt.
// Kein Zeitdruck: Aktionen haben keine Zeitlimits; man kann nur scheitern, wenn man den Verdächtigen völlig aus den Augen verliert.
const V = ['*Stimmt', 'Gelogen'], L = ['Stimmt', '*Gelogen'];
const say = (who, s, ok, x) => ({ t: who, q: `„${s}“`, o: ok ? V : L, x });

export const ACTS = {
  // ================= GENETIK 4 · GRÜNER DAUMEN (Mendel) =================
  mendel_0: { type: 'collect', item: 'Erbsenschote', color: '#7cb342', goal: 'Verdes Einstellungstest: Sammle die Erbsenschoten aus dem Versuchsbeet', cards: [
    { t: 'Schote 1: Gelbe Erbsen', q: 'Verde: „Diese Pflanze hat zwei Allele für gelbe Samenfarbe (GG). Wie nennt man das?“', o: ['*Reinerbig (homozygot)', 'Mischerbig (heterozygot)', 'Rezessiv'], x: 'Zwei gleiche Allele = reinerbig (homozygot). Zwei verschiedene, z. B. Gg = mischerbig (heterozygot).' },
    { t: 'Schote 2: Gelb und grün', q: 'Verde: „Gg sieht gelb aus, obwohl das Allel für Grün auch da ist. Warum?“', o: ['*Gelb ist dominant und überdeckt das rezessive Grün.', 'Grün ist kaputt gegangen.', 'Die Pflanze hat zu wenig Licht bekommen.'], x: 'Das dominante Allel setzt sich im Erscheinungsbild durch. Das rezessive ist trotzdem vorhanden und kann vererbt werden.' },
    { t: 'Schote 3: Zwei gleich aussehende Erbsen', q: 'Verde: „GG und Gg sehen beide gelb aus. Was haben sie gemeinsam?“', o: ['*Den Phänotyp (das Aussehen)', 'Den Genotyp (die Erbanlagen)', 'Beides'], x: 'Gleicher Phänotyp, verschiedener Genotyp. Am Aussehen allein erkennt man die Erbanlagen nicht.' },
    { t: 'Schote 4: Mendels Trick', q: 'Verde: „Warum hat Mendel ausgerechnet Erbsen genommen?“', o: ['*Sie haben klar unterscheidbare Merkmale, viele Nachkommen und lassen sich gezielt bestäuben.', 'Weil sie am besten schmecken.', 'Weil Erbsen keine Gene haben.'], x: 'Klare Merkmale (gelb/grün, rund/runzlig) und viele Samen pro Kreuzung – ideal zum Zählen und für Statistik.' },
  ] },
  mendel_1: { type: 'lab_mendel', label: 'Zuchtbuch aufschlagen', goal: 'Probier am Arbeitstisch Verdes Kreuzungs-Simulator aus' },
  mendel_2: { type: 'sneak', n: 3, cols: { shirt: '#2f5d3a', skin: '#c68e64', hair: '#222222', pants: '#5c4a32' }, goal: 'Schleich dich an Verdes Gärtnern vorbei hinter das Gewächshaus', startMsg: 'Verdes Gärtner bewachen die hinteren Beete. Bleib aus ihren Blicken!', cards: [
    { t: 'Das Etikett am Beet', q: 'Auf dem Etikett steht: „Mutterpflanzen – nur reinerbig!“ Warum will Verde reinerbige Pflanzen?', o: ['*Ihre Nachkommen sind einheitlich – bei mischerbigen spalten die Merkmale wieder auf.', 'Reinerbige Pflanzen wachsen doppelt so schnell.', 'Mischerbige Pflanzen sind unfruchtbar.'], x: 'Reinerbige Eltern geben immer dasselbe Allel weiter. Bei mischerbigen Pflanzen kann in der nächsten Generation das rezessive Merkmal wieder auftauchen.' },
    { t: 'Der Notizzettel', q: 'Auf einem Zettel: „Violette Pflanze × grüne Pflanze = Test“. Was testet Verde damit?', o: ['*Ob die violette Pflanze reinerbig (VV) oder mischerbig (Vv) ist', 'Ob die Pflanze krank ist', 'Wie schnell sie wächst'], x: 'Das ist eine Testkreuzung (Rückkreuzung) mit dem reinerbig rezessiven Partner vv.' },
  ] },
  mendel_3: { type: 'photo', item: 'Beweisfoto', goal: 'Fotografiere die Hanffelder als Beweis', cards: [
    { t: 'Feld 1: violett und buschig', e: '🌿', x: 'Verdes Wunschsorte: Beide dominanten Merkmale (violett V, buschig B) zeigen sich. In der F2 von VvBb × VvBb sind das 9 von 16.' },
    { t: 'Feld 3: grün und buschig', e: '🌱', x: 'Neu kombiniert: grün (vv) mit buschig (B_). Solche Mischungen zeigen, dass beide Merkmale unabhängig voneinander vererbt werden.' },
    { t: 'Feld 5: grün und schlank', e: '🍃', x: 'Doppelt rezessiv (vvbb) – die seltenste Kombination: nur 1 von 16 in der F2.' },
  ] },
  mendel_4: { type: 'arson', scene: 'plantation', label: 'Kanister nehmen', goal: 'Tränk alle 5 Felder mit Benzin und zünde die Plantage an', fields: [[-305, 250], [-290, 250], [-275, 250], [-305, 274], [-290, 274]], fuse: [-290, 236], chaseAt: 3, chaserFrom: [-270, 232], speed: 5.4,
    startMsg: 'Verteile das Benzin auf alle 5 Felder – dann zünde es an der Zündstelle vor den Beeten an. Lass dich nicht von Verde erwischen!',
    chaseMsg: 'Don Verde: „HEY! Was machst du da mit dem Benzin?!“ – Beeil dich!', caughtMsg: 'Verde hat dich erwischt und dir den Kanister abgenommen. Hol dir im Schuppen einen neuen!',
    fireMsg: '🔥 Die Plantage brennt! Nichts wie weg vom Feuer!', cards: [
    { t: 'Kommissarin Reyes am Handy', q: 'Reyes: „Das Feuer sieht man bis Downtown! Verdes Spezialsorte ist Geschichte. Aber sag mal: Warum konnte er sie so gezielt züchten?“', o: ['*Er kannte die Mendelschen Regeln und hat nur reinerbige Mutterpflanzen behalten.', 'Er hatte einfach Glück.', 'Hanf vererbt seine Merkmale nicht.'], x: 'Mit Testkreuzungen und reinerbigen Linien lassen sich Merkmale sicher weitergeben – genau wie Mendel es mit Erbsen gezeigt hat.' },
  ] },
  // ================= GENETIK 5 · BITTERE MEDIZIN (Proteinbiosynthese) =================
  pbs_0: { type: 'photo', guardAt: 2, guardName: 'Der Nachtwächter', guardMsg: 'Nachtwächter: „Wer schleicht da ums Institut?!“ – schnell die letzten Fotos und weg!', guardCols: { shirt: '#1d3557', skin: '#c68e64', hair: '#111111', pants: '#222222' }, item: 'Spurenfoto', goal: 'Fotografiere die Einbruchsspuren am Institut', cards: [
    { t: 'Aufgehebeltes Fenster', e: '🪟', x: 'Glassplitter und ein Schuhabdruck mit dem Logo „H“. Der Täter kannte sich im Gebäude aus.' },
    { t: 'Leeres Kühlfach', e: '🧊', x: 'Etikett: „Stamm INS-7 – Humaninsulin-Produktion“. Bakterien mit eingebautem menschlichem Insulin-Gen stellen das Hormon her.' },
    { t: 'Tafelbild', e: '📋', x: 'Transkription: Die RNA-Polymerase liest den codogenen DNA-Strang und baut eine mRNA – A–U, T–A, G–C, C–G.' },
  ] },
  pbs_1: { type: 'lab_splice', label: 'Kapsel auswerten', goal: 'Werte die Kapsel im Labor der Hafenpolizei aus' },
  pbs_2: { lab: 'lab_ribosome', type: 'chase', loot: 200, lootWhy: '– Helix’ Kurier hatte Bargeld dabei', who: 'Helix’ Kurier', goal: 'Schnapp dir Helix’ Kurier an der Lagerhalle!', cols: { shirt: '#333333', skin: '#d9a77c', hair: '#111111', pants: '#222222' }, cards: [
    say('Kurier', 'Das Insulin wird direkt aus der DNA gebaut – eine mRNA braucht man dafür nicht.', false, 'Gelogen: Erst entsteht eine mRNA-Abschrift (Transkription), dann wird sie am Ribosom übersetzt (Translation).'),
    say('Kurier', 'Drei Basen der mRNA stehen für eine Aminosäure.', true, 'Stimmt: Ein Codon (Basentriplett) codiert eine Aminosäure.'),
    say('Kurier', 'Die Pens können ruhig tagelang im heißen Auto liegen.', false, 'Gelogen: Insulin ist ein Protein. Große Hitze verändert seine Form – dann wirkt es nicht mehr zuverlässig. Vorräte gehören in den Kühlschrank.'),
  ] },
  pbs_3: { type: 'sneak', n: 3, cols: { shirt: '#222222', skin: '#d9a77c', hair: '#111111', pants: '#333333' }, goal: 'Schleich dich an Helix’ Handlangern vorbei ins Sumpflabor', startMsg: 'Helix’ Handlanger bewachen die Aqua-Farm. Bleib aus ihren Blicken!', cards: [
    { t: 'Die Säcke am Eingang', q: '„Laktose – 25 kg“. Wozu braucht Helix Milchzucker für seine Bakterien?', o: ['*Laktose schaltet die Gene an, hinter die er das Insulin-Gen gesetzt hat.', 'Als Süßstoff für das Insulin', 'Um die Bakterien zu töten'], x: 'Beim lac-Operon schaltet Laktose die Gene ein – ein natürlicher Gen-Schalter, den Gentechniker nutzen.' },
  ] },
  pbs_4: { type: 'lab_operon', label: 'Steuercomputer bedienen', goal: 'Stopp am Steuercomputer die Insulin-Produktion' },
  // ================= LICHT & OPTIK (Physik) =================
  olicht_0: { type: 'photo', item: 'Beweisfoto', goal: 'Fotografiere den Tatort mit den Laternen', cards: [
    { t: 'Laterne 1', e: '💡', x: 'Eine Lichtquelle in 3 m Höhe. Ihr Licht breitet sich geradlinig in alle Richtungen aus – sie bestimmt Richtung und Länge der Schatten.' },
    { t: 'Doppelschatten an der Mauer', e: '👥', x: 'Zwei Laternen werfen zwei Schatten: Wo sie sich überlappen, ist der dunkle Kernschatten, außen der hellere Halbschatten.' },
    { t: 'Fußspuren', e: '👣', x: 'Die Spuren enden genau dort, wo laut Foto der Schatten des Täters beginnt. Abstand zur Laterne: messbar!' },
  ] },
  olicht_1: { type: 'lab_shadow', label: 'Lampe aufbauen', goal: 'Rekonstruiere im Fotolabor den Schattenwurf' },
  ospiegel_0: { type: 'sneak', n: 3, cols: { shirt: '#111111', skin: '#c68e64', hair: '#111111', pants: '#111111' }, goal: 'Schleich dich an den Türstehern vorbei in die Lüftungsräume', startMsg: 'Die Leute von Silberblick bewachen die Lüftung. Bleib aus ihren Blicken!', cards: [
    { t: 'Erster Spiegel', q: 'Ein kleiner Spiegel hängt schräg über dem Pokertisch. Licht von den Karten trifft unter 40° zum Lot auf. Unter welchem Winkel wird es reflektiert?', o: ['*40° zum Lot', '50° zum Lot', '90° zum Lot'], x: 'Reflexionsgesetz: Einfallswinkel = Reflexionswinkel.' },
    { t: 'Zweiter Spiegel', q: 'Ein zweiter Spiegel lenkt das Licht weiter zum Späher hinter der Wand. Was haben die beiden Spiegel zusammen gebaut?', o: ['*Ein Periskop', 'Eine Lupe', 'Ein Prisma'], x: 'Zwei Spiegel lenken das Licht um die Ecke – wie im U-Boot.' },
  ] },
  ospiegel_1: { type: 'lab_mirror', label: 'Laser einschalten', goal: 'Bau im Optiklabor den Spiegeltrick nach' },
  obrech_0: { type: 'chase', loot: 300, lootWhy: '– der Kurier hatte Diamanten-Geld dabei', who: 'Der Diamanten-Kurier', goal: 'Schnapp dir den Diamanten-Kurier!', cols: { shirt: '#e9ecef', skin: '#f1c27d', hair: '#6b3e26', pants: '#1d3557' }, cards: [
    say('Kurier', 'Glas und Diamant brechen das Licht genau gleich – keiner merkt den Unterschied.', false, 'Gelogen: Diamant hat eine viel höhere Brechzahl (2,42 statt 1,5) – er bricht stärker und funkelt mehr.'),
    say('Kurier', 'Im Wasser sieht man die falschen Steine schlechter.', true, 'Stimmt: Wasser (1,33) liegt näher an Glas (1,5) – an der Grenze wird weniger gebrochen und reflektiert, Glas „verschwindet“ fast.'),
    say('Kurier', 'Licht ist überall gleich schnell, auch im Stein.', false, 'Gelogen: Im Diamanten ist Licht nur etwa 124 000 km/s schnell – deshalb wird es gebrochen.'),
  ] },
  obrech_1: { type: 'lab_refract', label: 'Laser einschalten', goal: 'Prüf im Edelsteinlabor die Steine mit dem Laser' },
  olinse_0: { type: 'search', device: 'Fernglas', icon: '🔭', label: 'Fenster absuchen', foundMsg: 'Da oben blitzt etwas – eine riesige Linse im 14. Stock!', goal: 'Find mit dem Fernglas den Spion' },
  olinse_1: { type: 'lab_lens', label: 'Optische Bank aufbauen', goal: 'Stell auf der optischen Bank Bilder scharf' },
  // ================= SCHALL & WÄRME (Physik) =================
  aschall_0: { type: 'collect', guardAt: 2, guardName: 'Ein Böller-Kid', guardMsg: '„Ey, das sind unsere Böller!“ – ein Böller-Kid rennt auf dich zu!', guardCols: { shirt: '#e63946', skin: '#e0ac69', hair: '#5c4a32', pants: '#1d3557' }, item: 'Böllerrest', color: '#e63946', goal: 'Sammel die Böllerreste ein', cards: [
    { t: 'Rest 1: Papphülse', q: 'Ein Zeuge sah den Blitz und hörte den Knall 2 Sekunden später. Wie weit war er weg?', o: ['*Etwa 680 m', 'Etwa 2 km', 'Etwa 170 m'], x: '2 s · 340 m/s = 680 m. Licht kommt praktisch sofort an.' },
    { t: 'Rest 2: Zündschnur', q: 'Warum sieht man den Blitz vor dem Knall?', o: ['*Licht ist fast eine Million Mal schneller als Schall.', 'Weil der Knall später entsteht.', 'Weil das Ohr langsamer ist als das Auge.'], x: 'Licht: 300 000 km/s; Schall: 0,34 km/s.' },
    { t: 'Rest 3: Verpackung', q: 'Auf der Packung: „Knall 120 dB“. Was beschreibt diese Zahl?', o: ['*Den Schallpegel – wie laut der Knall ist', 'Die Tonhöhe', 'Die Reichweite in Metern'], x: '120 dB aus der Nähe können das Gehör sofort schädigen.' },
  ] },
  aschall_1: { type: 'lab_locate', label: 'Karte öffnen', goal: 'Orte in der Leitstelle den Abschussort' },
  afreq_0: { type: 'search', device: 'Frequenzmesser', icon: '📡', label: 'Gerät suchen', foundMsg: 'Der Frequenzmesser schlägt aus: 17 000 Hz – das Gerät hängt hier!', goal: 'Find mit dem Frequenzmesser den Störsender' },
  afreq_1: { type: 'lab_osc', label: 'Oszilloskop einschalten', goal: 'Analysiere im Tonstudio den Ton' },
  atemp_0: { type: 'sneak', n: 3, cols: { shirt: '#e0fbfc', skin: '#e0ac69', hair: '#111111', pants: '#3d5a80' }, goal: 'Schleich dich an den Kühlhaus-Arbeitern vorbei zum Thermostat', startMsg: 'Die Leute von Frozen King laden gerade aus. Bleib aus den Sichtkegeln!', cards: [
    { t: 'Am Thermostat', q: 'Im Thermostat steckt ein Streifen aus Messing und Stahl. Was passiert damit bei Erwärmung?', o: ['*Er biegt sich, weil Messing sich stärker ausdehnt als Stahl.', 'Er schmilzt.', 'Er bleibt gerade.'], x: 'Die Krümmung öffnet oder schließt einen Kontakt.' },
    { t: 'An der Stellschraube', q: 'Die Stellschraube ist mit Farbe markiert – jemand hat sie verdreht. Was ändert sie?', o: ['*Bei welcher Temperatur der Kontakt schließt', 'Die Farbe des Fisches', 'Die Stromstärke'], x: 'Je weiter der Kontakt entfernt ist, desto stärker muss sich der Streifen biegen – also desto wärmer muss es werden.' },
  ] },
  atemp_1: { type: 'lab_bimetal', label: 'Thermostat öffnen', goal: 'Teste in der Werkstatt das Bimetall-Thermostat' },
  adaemm_0: { type: 'tail', who: 'Mister Frost', car: 'van', color: '#ff70a6', goal: 'Beschatte den Eiswagen von Mister Frost und hör mit!', cards: [
    say('Mister Frost am Handy', 'Pappe dämmt genauso gut wie Styropor – merkt keiner.', false, 'Gelogen: Styropor enthält viele eingeschlossene Luftbläschen und leitet Wärme viel schlechter.'),
    say('Mister Frost am Handy', 'Meine Boxen sind weiß – die heizen sich in der Sonne weniger auf.', true, 'Stimmt: Helle Flächen reflektieren mehr Wärmestrahlung.'),
    say('Mister Frost am Handy', 'Kälte kriecht aus der Box raus.', false, 'Physikalisch falsch: Wärme fließt immer vom Warmen ins Kalte – also von außen in die Box hinein.'),
  ] },
  adaemm_1: { type: 'lab_insul', label: 'Kühlbox bauen', goal: 'Bau im Labor die beste Kühlbox' },
  // ================= SINNESORGANE (Bio) =================
  sauge_0: { type: 'photo', item: 'Tatortfoto', goal: 'Fotografiere den Tatort des Überfalls', cards: [
    { t: 'Die Straßenlaterne', e: '💡', x: 'Schwaches Licht: Jetzt arbeiten vor allem die Stäbchen der Netzhaut – Umrisse erkennt man gut, Farben kaum.' },
    { t: 'Das Fenster der Zeugin', e: '🪟', x: 'Abstand zum Tatort: 12 m. Für ein gesundes Auge kein Problem – die Linse stellt dafür flach (Fernsicht).' },
    { t: 'Die Leuchtreklame', e: '🔆', x: 'Kurz vor dem Überfall flackerte die helle Reklame. Die Pupille der Zeugin wurde dadurch eng – danach brauchte sie ein paar Sekunden zur Anpassung.' },
  ] },
  sauge_1: { type: 'lab_eye', label: 'Augenmodell öffnen', goal: 'Untersuche in der Augenpraxis das Augenmodell' },
  sseh_0: { type: 'chase', loot: 80, lootWhy: '– Berts Wechselgeld', who: 'Brillen-Bert', goal: 'Schnapp dir Brillen-Bert!', cols: { shirt: '#f4a261', skin: '#f1c27d', hair: '#adb5bd', pants: '#6c757d' }, cards: [
    say('Brillen-Bert', 'Eine Brille passt für alle – Glas ist Glas.', false, 'Gelogen: Kurzsichtige brauchen Zerstreuungslinsen, Weitsichtige Sammellinsen – in genau passender Stärke.'),
    say('Brillen-Bert', 'Wer kurzsichtig ist, sieht in der Nähe gut.', true, 'Stimmt: Nah ist scharf, fern ist verschwommen.'),
    say('Brillen-Bert', 'Eine falsche Brille macht die Augen stärker – Training!', false, 'Gelogen: Sie verursacht Kopfschmerzen und unscharfes Sehen – im Verkehr gefährlich.'),
  ] },
  sseh_1: { type: 'lab_glasses', label: 'Sehtest starten', goal: 'Korrigiere beim Optiker die Sehfehler' },
  sohr_0: { type: 'collect', guardAt: 2, guardName: 'Der Türsteher', guardMsg: 'Türsteher: „Du misst hier gar nix, Kleiner!“ – er kommt auf dich zu!', guardCols: { shirt: '#111111', skin: '#6b4226', hair: '#111111', pants: '#111111' }, item: 'Messwert', color: '#7CFF4F', goal: 'Sammel die Messwerte rund um den Club', cards: [
    { t: 'Sensor 1: Eingang', q: 'Der Sensor zeigt 95 dB. Wie lange gilt das ungefähr noch als vertretbar (85 dB = 8 h, pro +3 dB halbe Zeit)?', o: ['*Knapp 1 Stunde', '8 Stunden', '1 Minute'], x: '88 → 4 h, 91 → 2 h, 94 → 1 h. Bei 95 dB etwas weniger als eine Stunde.' },
    { t: 'Sensor 2: Tanzfläche', q: 'Hier: 115 dB. Was passiert in der Schnecke?', o: ['*Haarsinneszellen werden überlastet und können dauerhaft absterben.', 'Das Trommelfell wird trainiert.', 'Nichts – Musik ist harmlos.'], x: 'Schon wenige Minuten können Schäden machen.' },
    { t: 'Sensor 3: Nebenstraße', q: 'Draußen sind es 60 dB. Was entspricht dem?', o: ['*Einem normalen Gespräch', 'Einem Düsenjet', 'Völliger Stille'], x: 'Pro 10 dB empfinden wir etwa doppelt so laut – 115 dB sind rund 45-mal so laut wie ein Gespräch.' },
  ] },
  sohr_1: { type: 'lab_ear', label: 'Ohrmodell öffnen', goal: 'Untersuche in der HNO-Praxis das Ohrmodell' },
  shaut_0: { type: 'race', n: 5, label: 'Route abfahren', goal: 'Fahr die Route von Feinfinger ab', cards: [
    { t: 'An der Route', q: 'Feinfinger schleift sich die Hornhaut der Fingerkuppen ab. Warum spürt er dann feiner?', o: ['*Die Tastkörperchen liegen näher an der Oberfläche – feine Vibrationen kommen besser an.', 'Die Haut wird dicker.', 'Er hat mehr Finger.'], x: 'Eine dicke Hornhaut dämpft Druck und Vibration.' },
    { t: 'Handschuhe', q: 'Warum trägt er bei der Arbeit trotzdem keine Handschuhe?', o: ['*Handschuhe dämpfen den Druck- und Vibrationsreiz.', 'Damit es wärmer ist.', 'Weil sie verboten sind.'], x: 'Darum hinterlässt er aber auch Hautspuren …' },
  ] },
  shaut_1: { type: 'lab_touch', label: 'Tastversuch starten', goal: 'Teste in der Werkstatt den Tastsinn' },
  // ================= BEWEGUNG & KRAFT (Physik) =================
  mgesch_0: { type: 'race', n: 5, label: 'Strecke abfahren', goal: 'Fahr die Rennstrecke der Rápidos ab', cards: [
    { t: 'Auswertung', q: 'Die Rápidos schaffen ihre 1,2-km-Runde in 60 Sekunden. Wie schnell sind sie im Durchschnitt?', o: ['*20 m/s – also 72 km/h', '20 km/h', '1,2 km/h'], x: 'v = s : t = 1200 m : 60 s = 20 m/s; mal 3,6 = 72 km/h. In einer 50er-Zone!' },
    { t: 'Tacho-Check', q: 'Dein Tacho zeigt beim Durchfahren eines Rings 50 km/h, im Ziel ist deine Durchschnittsgeschwindigkeit aber nur 30 km/h. Wie passt das?', o: ['*Der Tacho zeigt die Momentangeschwindigkeit – mit Kurven und Bremsen ist der Durchschnitt kleiner.', 'Der Tacho ist kaputt.', 'Das ist unmöglich.'], x: 'Momentan- und Durchschnittsgeschwindigkeit sind verschiedene Größen.' },
  ] },
  mgesch_1: { type: 'lab_speed', label: 'Messung starten', goal: 'Werte in der Verkehrszentrale die Lichtschranken aus' },
  mbrems_0: { type: 'tail', who: 'Die Crash Kids', car: 'sedan', color: '#e63946', goal: 'Beschatte den Wagen der Crash Kids und hör mit!', cards: [
    say('Crash Kids am Funk', 'Am besten nehmen wir uns Raser vor. Wer doppelt so schnell fährt, braucht viermal so viel Bremsweg – der kracht garantiert rein.', true, 'Stimmt leider: Der Bremsweg wächst mit dem Quadrat der Geschwindigkeit.'),
    say('Crash Kids am Funk', 'Wer aufs Handy schaut, bremst trotzdem genauso früh.', false, 'Gelogen: Die Reaktionszeit verlängert sich deutlich – und so lange fährt das Auto ungebremst weiter.'),
    say('Crash Kids am Funk', 'Bei Regen ist es noch leichter, die Reifen greifen schlechter.', true, 'Stimmt: Auf nasser Straße ist die Bremsverzögerung kleiner, der Bremsweg länger.'),
  ] },
  mbrems_1: { type: 'lab_brake', label: 'Simulator starten', goal: 'Rechne beim Gutachter den Anhalteweg nach' },
  mkraft_0: { type: 'sneak', n: 3, cols: { shirt: '#adb5bd', skin: '#c68e64', hair: '#111111', pants: '#343a40' }, goal: 'Schleich dich an den Mechanikern vorbei in die Werkstatt', startMsg: 'Die Mechaniker von Silver Star arbeiten noch. Bleib aus ihren Blicken!', cards: [
    { t: 'An der Hebebühne', q: 'Auf einem Auto steht: „Gurtstraffer ausbauen – spart 80 Dollar.“ Was bewirkt der Gurtstraffer beim Aufprall?', o: ['*Er zieht den Gurt sofort stramm, damit der Körper früh mit abgebremst wird.', 'Er löst den Gurt.', 'Er schaltet das Radio aus.'], x: 'Jeder Zentimeter Spiel im Gurt bedeutet: Der Körper fliegt ungebremst nach vorn, bevor der Gurt greift.' },
    { t: 'Im Regal', q: 'Stahlträger mit Etikett: „Für vorne – macht das Auto stabiler.“ Was ist das Problem?', o: ['*Eine starre Front verkürzt den Bremsweg beim Aufprall – die Kräfte auf die Insassen werden viel größer.', 'Stahl rostet.', 'Gar keins.'], x: 'Die Knautschzone soll sich verformen. Stabil muss nur die Fahrgastzelle sein.' },
  ] },
  mkraft_1: { type: 'lab_crash', label: 'Test vorbereiten', goal: 'Fahr in der Crashtest-Halle den Test' },
  mdruck_0: { type: 'photo', guardAt: 2, guardName: 'Ein Tiefsee-Bandit', guardMsg: '„Keine Fotos von unserem Boot!“ – ein Tiefsee-Bandit springt an Land!', guardCols: { shirt: '#023e8a', skin: '#d9a77c', hair: '#222222', pants: '#333333' }, item: 'Beweisfoto', goal: 'Fotografiere das Boot der Tiefsee-Bande', cards: [
    { t: 'Die Ladelinie', e: '〰️', x: 'Die Markierung am Rumpf zeigt, wie tief das Boot höchstens eintauchen darf. Hier liegt sie 20 cm unter Wasser – das Boot ist überladen.' },
    { t: 'Die Bojen', e: '🟠', x: 'Luftgefüllte Bojen an Leinen: Sie haben eine viel kleinere Dichte als Wasser und erzeugen Auftrieb – damit holt die Bande versenkte Kisten wieder hoch.' },
    { t: 'Die Bleigewichte', e: '⚓', x: 'Blei (11,3 g/cm³) an den Kisten: So sinken sie sicher auf den Grund, bis jemand die Bojen-Leine kappt.' },
  ] },
  mdruck_1: { type: 'lab_float', label: 'Versuch starten', goal: 'Teste im Hafenlabor, wann ein Boot sinkt' },
  // ================= STROMKREISE (Physik) =================
  ekreis_0: { type: 'search', device: 'Leitungssucher', icon: '🔍', label: 'Kasten öffnen', foundMsg: 'Der Leitungssucher piept wie wild – hier wurde an der Leitung gepfuscht!', goal: 'Find mit dem Leitungssucher die manipulierte Leitung' },
  ekreis_1: { type: 'lab_circuit', label: 'Versuch aufbauen', goal: 'Teste in der Elektrowerkstatt Leiter und Alarmkreis' },
  eohm_0: { type: 'chase', loot: 150, lootWhy: '– Sparks Tageseinnahmen', who: 'Spark', goal: 'Schnapp dir Spark mit den Fake-Ladegeräten!', cols: { shirt: '#ffd23f', skin: '#e0ac69', hair: '#111111', pants: '#1d1d1d' }, cards: [
    say('Spark', 'Meine Ladegeräte liefern 5 Volt – genau wie die Originale.', true, 'Stimmt sogar: Die Spannung passt. Das Problem sind die viel zu dünnen Kabel innen.'),
    say('Spark', 'Dünne Kabel sind besser, da fließt der Strom schneller.', false, 'Gelogen: Dünne Drähte haben einen größeren Widerstand – sie werden heiß.'),
    say('Spark', 'Wenn’s warm wird, ist das normal. Strom macht halt Wärme.', false, 'Gelogen – bzw. gefährlich: Ein Teil der Energie wird immer zu Wärme, aber ein gutes Kabel bleibt kühl. Heiße Kabel können brennen.'),
  ] },
  eohm_1: { type: 'lab_ohm', label: 'Messplatz einschalten', goal: 'Miss im Prüflabor die Kennlinien' },
  eschalt_0: { type: 'collect', item: 'Glühbirne', color: '#ffd23f', goal: 'Sammel die rausgedrehten Birnen an der Neonmeile ein', cards: [
    { t: 'Birne 1: unter einer Palme', q: 'Eine einzige Birne fehlt – und 50 Lampen der Kette sind dunkel. Warum?', o: ['*Die Kette ist in Reihe geschaltet: Fehlt eine Birne, ist der einzige Stromweg unterbrochen.', 'Die anderen Birnen sind auch kaputt.', 'Der Strom ist weggeflossen.'], x: 'In einer Reihenschaltung gibt es nur einen Weg für den Strom.' },
    { t: 'Birne 2: im Gully', q: 'Auf der Birne steht „12 V“. Die Kette hängt an 230 V. Wie passt das?', o: ['*In Reihe teilen sich viele Birnen die Spannung: ca. 20 Birnen · 12 V ≈ 230 V.', 'Die Birne ist falsch beschriftet.', 'Jede Birne bekommt 230 V.'], x: 'Darum hatten alte Lichterketten oft genau so viele Birnen.' },
    { t: 'Birne 3: auf dem Dach', q: 'Was passiert, wenn man in die leere Fassung einen Draht steckt?', o: ['*Die Kette leuchtet wieder – aber jede Birne bekommt mehr Spannung und brennt schneller durch.', 'Nichts.', 'Die Kette leuchtet dunkler.'], x: 'Weniger Birnen teilen sich dieselbe Spannung – Vorsicht, gefährlich an 230 V!' },
  ] },
  eschalt_1: { type: 'lab_series', label: 'Schaltbrett öffnen', goal: 'Teste im Großhandel Reihen- und Parallelschaltung' },
  eleist_0: { type: 'search', loot: 250, lootWhy: '– Bargeld neben den Krypto-Rechnern', device: 'Stromzange', icon: '⚡', label: 'Halle durchsuchen', foundMsg: 'Die Stromzange zeigt über 200 Ampere – hier ist die Krypto-Farm! Neben den Rechnern liegt ein Bündel Scheine …', goal: 'Find die Krypto-Farm mit der Stromzange' },
  eleist_1: { type: 'lab_power', label: 'Stromkreis testen', goal: 'Teste auf der Feuerwache den Haushaltsstromkreis' },
  // ================= ERNÄHRUNG, ATMUNG & KREISLAUF (Bio) =================
  kverd_0: { type: 'collect', guardAt: 2, guardName: 'Mega Mikes Koch', guardMsg: 'Mega Mikes Koch: „Finger weg von meinen Burgern!“ – er kommt mit dem Pfannenwender!', guardCols: { shirt: '#ffffff', skin: '#c68e64', hair: '#222222', pants: '#555555' }, item: 'Burgerprobe', color: '#e76f51', goal: 'Sammel Proben an Mega Mike’s Food-Trucks', cards: [
    { t: 'Probe 1: Power-Burger', q: 'Mike sagt: „0 % Fett.“ Das Patty glänzt und hinterlässt Flecken auf der Serviette. Was zeigt das?', o: ['*Fett – es macht Papier durchscheinend (Fettfleckprobe).', 'Wasser.', 'Eiweiß.'], x: 'Wasserflecken verschwinden beim Trocknen, Fettflecken bleiben.' },
    { t: 'Probe 2: Power-Shake', q: 'Ein „Shake ohne Zucker“ schmeckt extrem süß. Womit könnte man Traubenzucker nachweisen?', o: ['*Mit einem Glukose-Teststreifen', 'Mit Iod-Lösung', 'Mit einem Magneten'], x: 'Iod-Lösung zeigt Stärke an, nicht Zucker.' },
    { t: 'Probe 3: Pommes', q: 'Warum sind Pommes so energiereich?', o: ['*Stärke aus der Kartoffel plus viel Frittierfett', 'Weil sie gelb sind.', 'Weil sie Eiweiß enthalten.'], x: 'Fett liefert pro Gramm mehr als doppelt so viel Energie wie Kohlenhydrate.' },
  ] },
  kverd_1: { type: 'lab_nutrient', label: 'Nachweise starten', goal: 'Weise im Lebensmittellabor die Nährstoffe nach' },
  katem_0: { type: 'tail', who: 'Der Schmuggler-Van', car: 'van', color: '#6c757d', goal: 'Beschatte den Van der Schmuggler und hör mit!', cards: [
    say('Schmuggler am Funk', 'Vapes sind harmlos, da ist ja nur Wasserdampf drin.', false, 'Gelogen: Die meisten Vapes enthalten Nikotin und weitere Stoffe, die die Atemwege reizen.'),
    say('Schmuggler am Funk', 'Wer einmal mit Nikotin anfängt, kommt schwer wieder los – das ist unser Geschäftsmodell.', true, 'Stimmt leider: Nikotin macht sehr schnell abhängig, besonders Jugendliche.'),
    say('Schmuggler am Funk', 'Mit Filter kommt kein Dreck in die Lunge.', false, 'Gelogen: Filter halten nur einen Teil des Teers zurück. Kohlenstoffmonoxid geht vollständig hindurch.'),
  ] },
  katem_1: { type: 'lab_lung', label: 'Modell öffnen', goal: 'Untersuche in der Lungenklinik Atmung und Raucherlunge' },
  kherz_0: { type: 'race', n: 5, label: 'Runde starten', goal: 'Lauf die Testrunde des Pulse Gym ab', cards: [
    { t: 'Pulsmessung', q: 'Nach der Runde zählst du am Handgelenk 32 Schläge in 15 Sekunden. Wie hoch ist dein Puls?', o: ['*128 Schläge pro Minute', '32 Schläge pro Minute', '64 Schläge pro Minute'], x: '32 · 4 = 128. Tonys Uhr hätte hier „80“ angezeigt.' },
    { t: 'Nach zwei Minuten Pause', q: 'Der Puls sinkt wieder. Warum?', o: ['*Die Muskeln brauchen weniger Sauerstoff – das Herz muss weniger Blut pumpen.', 'Das Herz ist müde.', 'Das Blut wird weniger.'], x: 'Wie schnell der Puls nach Belastung sinkt, ist ein gutes Maß für die Fitness.' },
  ] },
  kherz_1: { type: 'lab_heart', label: 'Herzmodell öffnen', goal: 'Verfolge im Herzzentrum den Weg des Blutes' },
  kblut_0: { type: 'sneak', n: 3, cols: { shirt: '#2a9d8f', skin: '#e0ac69', hair: '#111111', pants: '#2a9d8f' }, goal: 'Schleich dich an den Wachen vorbei zum Kühlschrank', startMsg: 'Die Hinterhof-Klinik wird bewacht. Bleib aus den Sichtkegeln!', cards: [
    { t: 'Am Kühlschrank', q: 'Die Beutel liegen bei 4 °C. Warum lagert man Blut gekühlt?', o: ['*Damit die Zellen langsamer altern und keine Bakterien wachsen', 'Damit es dicker wird', 'Damit es heller aussieht'], x: 'Rote Blutkörperchen halten sich gekühlt rund sechs Wochen.' },
    { t: 'Etiketten', q: 'Auf einem Beutel steht „0 positiv“, darunter ein überklebtes „AB“. Warum ist das gefährlich?', o: ['*AB-Blut würde bei Empfängern mit A, B oder 0 verklumpen.', 'Gar nicht, Blut ist Blut.', 'AB ist giftig.'], x: 'AB-Erythrozyten tragen beide Antigene – die meisten Empfänger haben Antikörper dagegen.' },
  ] },
  kblut_1: { type: 'lab_blood', label: 'Testkarte nehmen', goal: 'Teste im Blutspendezentrum die Blutgruppen' },
  // ================= GENETIK =================
  dna_0: { type: 'collect', item: 'Spur', goal: 'Sichere die Spuren am Tatort – welche taugt für einen DNA-Test?', cards: [
    { t: 'Spur: Haar mit Wurzel', q: 'Kann man aus diesem Haar DNA gewinnen?', o: ['*Ja – an der Haarwurzel sitzen Zellen mit Zellkern.', 'Nein – Haare enthalten nie DNA.', 'Nur, wenn das Haar gefärbt ist.'], x: 'Die Erbinformation liegt im Zellkern. Die Wurzel enthält lebende Zellen mit Kern; der reine Haarschaft fast nicht.' },
    { t: 'Spur: Zigarettenkippe', q: 'Woher stammt die DNA an Spiders Kippe?', o: ['*Aus Mundschleimhautzellen im Speichel.', 'Aus dem Tabak.', 'Aus dem Rauch.'], x: 'Beim Rauchen bleiben Speichel und abgelöste Mundschleimhautzellen am Filter hängen – genug für eine Analyse.' },
    { t: 'Spur: Blutstropfen', q: 'Welche Blutzellen liefern die DNA?', o: ['*Die weißen Blutkörperchen.', 'Die roten Blutkörperchen.', 'Das Blutplasma allein.'], x: 'Rote Blutkörperchen haben beim Menschen keinen Zellkern – die DNA stammt aus den weißen Blutkörperchen.' },
  ] },
  rep_1: { lab: 'lab_rep', type: 'chase', who: 'Copy-Carl', goal: 'Schnapp dir Copy-Carl und verhör ihn!', cols: { shirt: '#8d99ae', skin: '#e0ac69', hair: '#5c4a32', pants: '#2b2d42' }, cards: [
    say('Copy-Carl', 'Wenn die DNA kopiert wird, bleibt in jeder neuen Doppelhelix ein alter Strang erhalten.', true, 'Richtig: semikonservative Replikation – jede Tochter-DNA besteht aus einem alten und einem neuen Strang.'),
    say('Copy-Carl', 'Die DNA-Polymerase legt einfach los – ein Startstück braucht die nicht.', false, 'Gelogen: Die Polymerase braucht einen Primer als Startpunkt und verlängert nur in 5′→3′-Richtung.'),
    say('Copy-Carl', 'Gegenüber von A baue ich immer G ein.', false, 'Gelogen: A paart mit T, G paart mit C (komplementäre Basenpaarung).'),
  ] },
  zell_0: { type: 'collect', guardAt: 2, guardName: 'Miracles Assistent', guardMsg: '„Hey! Die Plakate haben 500 Dollar gekostet!“ – Miracles Assistent rennt dir nach!', guardCols: { shirt: '#9d4edd', skin: '#e8b894', hair: '#222222', pants: '#222222' }, item: 'Werbeplakat', goal: 'Reiß Dr. Miracles Plakate ab und entlarve die falschen Versprechen!', cards: [
    { t: 'Plakat: „Zell-Turbo verdoppelt deine Chromosomen!“', q: 'Was passiert wirklich bei der Mitose?', o: ['*Zwei Tochterzellen mit gleicher Chromosomenzahl entstehen.', 'Die Chromosomenzahl verdoppelt sich dauerhaft.', 'Die Chromosomenzahl halbiert sich.'], x: 'Mitose = erbgleiche Teilung: Die Tochterzellen bekommen denselben Chromosomensatz wie die Mutterzelle.' },
    { t: 'Plakat: „Meiose für schönere Haut!“', q: 'Wozu dient die Meiose?', o: ['*Sie bildet Keimzellen mit halbem Chromosomensatz.', 'Sie repariert Hautzellen.', 'Sie ist dasselbe wie die Mitose.'], x: 'Die Meiose (Reifeteilung) halbiert den Chromosomensatz – so entstehen Ei- und Spermienzellen.' },
    { t: 'Plakat: „Für alle 23 Chromosomen deiner Zellen!“', q: 'Wie viele Chromosomen hat eine menschliche Körperzelle?', o: ['*46 (23 Paare)', '23', '92'], x: '46 Chromosomen in Körperzellen (diploid), 23 in Keimzellen (haploid).' },
    { t: 'Plakat: „Stoppt jede Zellteilung – auch Krebs!“', q: 'Was ist bei Krebszellen gestört?', o: ['*Die Kontrolle des Zellzyklus – sie teilen sich unkontrolliert.', 'Die Meiose.', 'Gar nichts, sie sind nur größer.'], x: 'Krebszellen ignorieren die Kontrollpunkte des Zellzyklus. Eine Pille, die jede Zellteilung stoppt, würde auch Haut, Blut und Darm schädigen.' },
  ] },
  epi_0: { type: 'smash', kind: 'copcar', n: 1, h: 1.57, item: 'Streifenwagen', cardHead: 'Polizeiakte', heat: 'copsmash', goal: 'Zerleg den Streifenwagen und hol die DNA-Akte raus!',
    startMsg: 'Der Streifenwagen steht allein da – die Beamten sind drüben am Transporter. Hau die Scheiben ein und hol die Akte! (Das gibt Ärger mit der Polizei …)', cards: [
    { t: 'Die Akte im Handschuhfach', q: 'Im Bericht steht: „DNA-Profil: Treffer Vargas – Zwillinge nicht unterscheidbar.“ Warum unterscheidet ein normaler DNA-Test eineiige Zwillinge nicht?', o: ['*Ihre DNA-Basenfolge ist gleich.', 'Das Labor hat geschlampt.', 'Zwillinge haben gar keine eigene DNA.'], x: 'Eineiige Zwillinge entstehen aus einer einzigen befruchteten Eizelle – die Basenfolge ist identisch. Unterschiede gibt es nur in den epigenetischen Markierungen.' },
  ], afterCards: [
    say('Polizeifunk: Tony im Verhör', 'Mein Zwillingsbruder und ich haben dieselbe DNA – also sind wir in allem gleich.', false, 'Gelogen: Gleiche Basenfolge, aber unterschiedliche epigenetische Markierungen – Umwelt und Lebensstil prägen sie.'),
    say('Polizeifunk: Tony im Verhör', 'Methylgruppen an der DNA schalten Gene eher ab.', true, 'Stimmt: DNA-Methylierung macht Gene meist schwerer ablesbar – sie werden stillgelegt.'),
    say('Polizeifunk: Tony im Verhör', 'Epigenetik ändert die Buchstabenfolge der DNA.', false, 'Gelogen: Epigenetische Markierungen sitzen AUF der DNA bzw. den Histonen – die Basenfolge bleibt gleich.'),
  ] },
  rnai_0: { type: 'collect', item: 'Gelbtafel-Falle', color: '#ffe600', goal: 'Sammle die Insektenfallen ein und prüf das RNAi-Spray!', cards: [
    { t: 'Falle 1: Orangen-Käfer', q: 'Ein RNAi-Spray soll den Käfer stoppen. Was muss es enthalten?', o: ['*Doppelsträngige RNA, passend zu einem lebenswichtigen Käfer-Gen.', 'Ein klassisches Insektengift.', 'Fremde DNA für das Käfer-Genom.'], x: 'Die doppelsträngige RNA wird im Käfer zerschnitten; die Stücke führen die Zelle zur passenden mRNA.' },
    { t: 'Falle 2: Käfer nach dem Spray', q: 'Was wird im Käfer abgebaut?', o: ['*Die passende mRNA – das Protein wird nicht mehr gebaut.', 'Die DNA im Zellkern.', 'Die Ribosomen.'], x: 'RNA-Interferenz = Gen-Stilllegung nach der Transkription. Die DNA bleibt unverändert.' },
    { t: 'Falle 3: Eine Biene', q: 'Warum trifft das Spray die Biene kaum?', o: ['*Die RNA passt nur zur Gensequenz der Zielart.', 'Bienen haben keine RNA.', 'Bienen sind gegen alles immun.'], x: 'RNAi wirkt sequenzspezifisch: Nur passende mRNA wird erkannt. (Ganz ausgeschlossen sind Nebenwirkungen trotzdem nicht – das wird erforscht.)' },
  ] },
  klon_1: { lab: 'lab_klon', type: 'carry', item: 'Kühlbox mit Plasmid', icon: '🧊', color: '#8ecae6', restart: 'Kühlbox neu packen', goal: 'Pack die Kühlbox richtig und bring sie ins Garagenlabor!', cards: [
    { t: 'Kühlbox packen', q: 'Wie transportierst du Plasmid und Enzyme?', o: ['*Gekühlt auf Eis.', 'Warm bei 37 °C.', 'Bei 95 °C, damit nichts wächst.'], x: 'Enzyme sind Proteine – Wärme kann sie zerstören (denaturieren). Darum: kühl lagern und transportieren.' },
    { t: 'Werkzeug einpacken', q: 'Was brauchst du, um das Insulin-Gen ins Plasmid einzubauen?', o: ['*Restriktionsenzym zum Schneiden und Ligase zum Verkleben.', 'Nur Ligase.', 'Nur Antibiotikum.'], x: 'Restriktionsenzyme schneiden Plasmid und Gen an passenden Stellen; die Ligase verknüpft die Enden.' },
  ] },
  // ================= NEUROBIOLOGIE =================
  nreiz_0: { type: 'reaction', label: 'Reaktionstest machen', goal: 'Mach Titos Reaktionstest', cards: [
    { t: 'Auswertung', q: 'Reaktionszeit 1 s bei 50 km/h (≈ 14 m/s). Wie lang ist der Reaktionsweg?', o: ['*Etwa 14 m', 'Etwa 1,4 m', 'Etwa 50 m'], x: 'Reaktionsweg = Geschwindigkeit × Reaktionszeit = 14 m/s × 1 s = 14 m – erst danach beginnt das Bremsen.' },
    { t: 'Der Weg der Erregung', q: 'Welche Reihenfolge stimmt beim Bremsen?', o: ['*Auge → Nerv → Gehirn → Nerv → Beinmuskel', 'Beinmuskel → Gehirn → Auge', 'Auge → Beinmuskel, ohne Gehirn'], x: 'Reiz → Sinnesorgan → sensorische Nerven → Gehirn (Verarbeitung) → motorische Nerven → Muskel (Reaktion).' },
  ] },
  nreiz_1: { type: 'race', n: 5, label: 'Probefahrt starten', goal: 'Fahr die Probestrecke durch alle Checkpoints!', cards: [
    { t: 'Auswertung', q: 'Warum ist der Kniesehnenreflex schneller als eine Bremsreaktion?', o: ['*Der Reflexbogen läuft über das Rückenmark, nicht über das Gehirn.', 'Weil das Bein kürzer ist als der Arm.', 'Weil Reflexe über die Augen laufen.'], x: 'Reflexe werden im Rückenmark umgeschaltet – der Weg ist kürzer, es gibt keine bewusste Entscheidung.' },
    { t: 'Auswertung', q: 'Was macht Alkohol mit der Reaktionszeit?', o: ['*Sie wird länger.', 'Sie wird kürzer.', 'Sie bleibt gleich.'], x: 'Alkohol dämpft die Informationsverarbeitung im Gehirn – der Reaktionsweg wird länger.' },
  ] },
  nzelle_0: { type: 'arson', label: 'Benzin holen', props: 'crates', color: '#3d405b', what: 'Kisten', item: 'Schocker-Kiste', fields: [[-104, 247], [-112, 248], [-113, 239], [-103, 238]], fuse: [-108.4, 243.1], reach: 2.4, safe: 22, chaseAt: 3, chaserName: 'Ein Volt Brother', hat: false, chaserFrom: [-92, 243], cols: { shirt: '#ffd23f', skin: '#8d5a3b', hair: '#111111', pants: '#222222' }, heat: 'arson', goal: 'Fackel das Schocker-Lager der Volt Brothers ab', startMsg: 'Tränk alle 4 Schocker-Kisten mit Benzin – auf jeder klebt ein Fachbegriff. Dann zünde sie in der Mitte an!', chaseMsg: '„Ey! Finger weg von unseren Kisten!“ – ein Volt Brother kommt angerannt!', caughtMsg: 'Der Volt Brother hat dir den Kanister abgenommen. Hol dir neues Benzin!', fireMsg: '🔥 Das Schocker-Lager brennt! Weg da!', itemCards: [
    { t: 'Kiste 1: „Ruhepotenzial“', q: 'Wie groß ist das Ruhepotenzial einer Nervenzelle etwa?', o: ['*−70 mV', '+30 mV', '0 mV'], x: 'Innen ist die Membran im Ruhezustand negativ geladen: etwa −70 mV.' },
    { t: 'Kiste 2: „Axon“', q: 'Was macht das Axon?', o: ['*Es leitet das Signal vom Zellkörper weg.', 'Es nimmt Signale anderer Zellen auf.', 'Es speichert Erinnerungen.'], x: 'Dendriten empfangen, das Axon leitet weiter – bis zu den Endknöpfchen an der Synapse.' },
    { t: 'Kiste 3: „Myelinscheide“', q: 'Wozu dient die Myelinscheide?', o: ['*Isolation – die Erregung springt von Schnürring zu Schnürring und ist schneller.', 'Sie ernährt den Zellkern.', 'Sie erzeugt Schmerz.'], x: 'Saltatorische Erregungsleitung: bis über 100 m/s statt wenige m/s.' },
    { t: 'Kiste 4: „Aktionspotenzial“', q: 'Was strömt beim Aktionspotenzial zuerst in die Zelle?', o: ['*Natrium-Ionen (Na⁺)', 'Kalium-Ionen (K⁺)', 'Chlorid-Ionen (Cl⁻)'], x: 'Na⁺-Kanäle öffnen sich → Depolarisation. Danach strömt K⁺ aus → Repolarisation.' },
  ] },
  nsyn_0: { type: 'chase', who: 'Dr. Glow', goal: 'Schnapp dir Dr. Glow und verhör sie!', cols: { shirt: '#ff70a6', skin: '#f1c27d', hair: '#ffd166', pants: '#ffffff' }, cards: [
    say('Dr. Glow', 'Botox blockiert die Ausschüttung von Acetylcholin – darum entspannt sich der Muskel.', true, 'Stimmt: Ohne Acetylcholin im synaptischen Spalt erreicht kein Signal den Muskel.'),
    say('Dr. Glow', 'An der Synapse springt der Strom einfach über den Spalt.', false, 'Gelogen: An der chemischen Synapse übertragen Botenstoffe (Neurotransmitter) das Signal über den Spalt.'),
    say('Dr. Glow', 'Botox ist harmlos – egal wie viel man spritzt.', false, 'Gelogen: Botulinumtoxin ist eines der stärksten Gifte. Zu viel kann die Atemmuskulatur lähmen.'),
  ] },
  nsucht_1: { lab: 'lab_dopamine', type: 'tail', who: 'Candy', car: 'cabrio', color: '#ff70a6', goal: 'Beschatte Candys Cabrio und hör mit!', cards: [
    say('Candy am Telefon', 'Die Pillen lassen im Belohnungssystem richtig viel Dopamin frei.', true, 'Stimmt: Viele Drogen erhöhen die Dopaminmenge im Belohnungssystem – das Gehirn lernt: „mehr davon“.'),
    say('Candy am Telefon', 'Wer öfter nimmt, braucht immer weniger für denselben Kick.', false, 'Gelogen: Toleranz – das Gehirn passt sich an (z. B. weniger Rezeptoren), man braucht MEHR.'),
    say('Candy am Telefon', 'Wenn meine Kunden zittern und schlecht drauf sind, ist das Entzug.', true, 'Stimmt: Entzugssymptome zeigen, dass sich der Körper an die Droge angepasst hat – ein Zeichen von Abhängigkeit.'),
  ] },
  nhirn_1: { type: 'memory', label: 'Schloss knacken', title: 'Fingers’ Tresorcode', goal: 'Knack das Zahlenschloss', cards: [
    { t: 'Was ist da gerade passiert?', q: 'Wie viele Einheiten hält das Kurzzeitgedächtnis etwa?', o: ['*Etwa 7 (± 2)', 'Etwa 100', 'Unbegrenzt viele'], x: 'Darum wurde es ab 6–7 Tasten schwer. Tipp: „Chunking“ – Einheiten bündeln (z. B. 1-4-7 als ein Block).' },
    { t: 'Fürs Langzeitgedächtnis', q: 'Was hilft, Wissen dauerhaft zu speichern?', o: ['*Wiederholen, mit Bekanntem verknüpfen, genug Schlaf.', 'Einmal kurz lesen.', 'Möglichst viel Stress.'], x: 'Wiederholung und Verknüpfung festigen Synapsen; im Schlaf wird Gelerntes ins Langzeitgedächtnis übertragen.' },
  ] },
  // ================= IMMUNBIOLOGIE =================
  ierreger_1: { lab: 'lab_growth', type: 'arson', label: 'Benzin holen', props: 'crates', color: '#e9ecef', what: 'Paletten', item: 'Pillen-Palette', fields: [[124, 304], [116, 305], [125, 295]], fuse: [120, 300], reach: 2.4, safe: 22, chaseAt: 2, chaserName: 'Doc Pills’ Lagerist', hat: false, chaserFrom: [132, 300], cols: { shirt: '#ffffff', skin: '#e0ac69', hair: '#5c4a32', pants: '#3a3a3a' }, heat: 'arson', goal: 'Fackel Doc Pills’ Lager mit den Fake-Antibiotika ab', startMsg: 'Tränk die Pillen-Paletten mit Benzin – lies dabei die Etiketten. Dann zünde alles in der Mitte an!', chaseMsg: '„HEY! Das ist meine Ware!“ – Doc Pills’ Lagerist kommt angerannt!', caughtMsg: 'Der Lagerist hat dir den Kanister abgenommen. Hol dir neues Benzin!', fireMsg: '🔥 Doc Pills’ Lager brennt! Weg da!', itemCards: [
    { t: 'Palette 1: „Antibiotikum gegen Grippe“', q: 'Hilft ein Antibiotikum gegen Grippeviren?', o: ['*Nein – Antibiotika wirken nur gegen Bakterien.', 'Ja, gegen alle Erreger.', 'Nur bei hohem Fieber.'], x: 'Viren haben keinen eigenen Stoffwechsel und keine Zellwand – die Angriffspunkte der Antibiotika fehlen.' },
    { t: 'Palette 2: „Killt jedes Virus-Bakterium“', q: 'Was haben Bakterien, Viren aber nicht?', o: ['*Einen eigenen Stoffwechsel mit Ribosomen – Bakterien sind Zellen.', 'Erbinformation.', 'Eine Hülle aus Proteinen.'], x: 'Bakterien sind Lebewesen mit eigenem Stoffwechsel. Viren vermehren sich nur in fremden Zellen.' },
    { t: 'Palette 3: „Nimm einfach die halbe Packung“', q: 'Warum ist eine abgebrochene Antibiotika-Kur gefährlich?', o: ['*Überlebende, widerstandsfähige Bakterien vermehren sich – Resistenzen entstehen.', 'Die Viren werden stärker.', 'Gar nicht, die Hälfte reicht.'], x: 'Die zähesten Bakterien überleben und geben ihre Resistenz weiter – eine Selektion.' },
  ] },
  iabwehr_0: { type: 'collect', guardAt: 2, guardName: 'Der Bank-Wachmann', guardMsg: 'Bank-Wachmann: „Halt! Was machst du an den Kameras?!“', guardCols: { shirt: '#1d3557', skin: '#c68e64', hair: '#111111', pants: '#222222' }, caughtHeat: 'vandal', item: 'Überwachungskamera', color: '#3a86ff', goal: 'Finde die Kameras – jede zeigt einen Teil der Abwehr der Bank!', cards: [
    { t: 'Kamera 1: Der Türsteher', q: 'Wer gehört zur unspezifischen Abwehr?', o: ['*Fresszellen (Makrophagen)', 'Antikörper', 'Gedächtniszellen'], x: 'Fresszellen greifen jeden Eindringling sofort an – ohne ihn vorher zu kennen.' },
    { t: 'Kamera 2: Die Waffenfabrik', q: 'Wer produziert Antikörper?', o: ['*Plasmazellen (aus B-Zellen)', 'T-Killerzellen', 'Rote Blutkörperchen'], x: 'Aktivierte B-Zellen werden zu Plasmazellen und bilden massenhaft passende Antikörper.' },
    { t: 'Kamera 3: Das Sondereinsatzkommando', q: 'Was machen T-Killerzellen?', o: ['*Sie zerstören infizierte Körperzellen.', 'Sie bilden Antikörper.', 'Sie transportieren Sauerstoff.'], x: 'Viren verstecken sich in Zellen – T-Killerzellen erkennen und vernichten diese Zellen.' },
    { t: 'Kamera 4: Das Schloss', q: 'Wie passen Antikörper und Antigen zusammen?', o: ['*Wie Schlüssel und Schloss – jeder Antikörper passt nur zu seinem Antigen.', 'Jeder Antikörper passt auf alles.', 'Sie stoßen sich ab.'], x: 'Spezifität: Die Bindungsstelle des Antikörpers passt nur zu einer bestimmten Antigen-Struktur.' },
  ] },
  iimpf_1: { lab: 'lab_herd', type: 'chase', loot: 250, lootWhy: '– das Schmugglergeld', who: 'Der Schmuggler', goal: 'Schnapp dir den Schmuggler und verhör ihn!', cols: { shirt: '#2b2b2b', skin: '#c68e64', hair: '#111111', pants: '#5c4a32' }, cards: [
    say('Der Schmuggler', 'Bei der aktiven Impfung bekommt man abgeschwächte Erreger oder Teile davon – und bildet Gedächtniszellen.', true, 'Stimmt: Der Körper „übt“ ohne Krankheit und erinnert sich später schnell.'),
    say('Der Schmuggler', 'Mein Serum mit fertigen Antikörpern schützt jahrelang.', false, 'Gelogen: Passive Immunisierung wirkt sofort, aber nur Wochen – es entstehen keine Gedächtniszellen.'),
    say('Der Schmuggler', 'Wenn genug Leute geimpft sind, sind sogar Ungeimpfte besser geschützt.', true, 'Stimmt: Gemeinschaftsschutz (Herdenimmunität) – der Erreger findet kaum neue Wirte.'),
  ] },
  iallerg_1: { lab: 'lab_allergy', type: 'collect', item: 'Soßenprobe', color: '#e76f51', goal: 'Sichere die Soßenproben als Beweis!', cards: [
    { t: 'Probe 1: Erdnuss-Soße', q: 'Worauf reagiert das Immunsystem bei einer Allergie?', o: ['*Auf einen eigentlich harmlosen Stoff.', 'Auf einen gefährlichen Erreger.', 'Auf gar nichts.'], x: 'Allergie = überschießende Abwehr gegen harmlose Stoffe (Allergene) wie Erdnuss-Eiweiß oder Pollen.' },
    { t: 'Probe 2: Chili-Erdnuss', q: 'Welcher Botenstoff löst Schwellung und Juckreiz aus?', o: ['*Histamin', 'Insulin', 'Dopamin'], x: 'Mastzellen schütten Histamin aus – Gefäße weiten sich, es juckt und schwillt an.' },
    { t: 'Probe 3: Notfall-Set', q: 'Anaphylaktischer Schock – was hilft sofort?', o: ['*Adrenalin-Autoinjektor und Notruf 112.', 'Viel Wasser trinken.', 'Hinlegen und abwarten.'], x: 'Adrenalin verengt die Gefäße und erweitert die Bronchien – lebensrettend bis der Notarzt da ist.' },
  ] },
  // ================= GENTECHNIK & FORENSIK =================
  fpcr_0: { type: 'carry', item: 'Blutprobe', icon: '🩸', color: '#e63946', restart: 'Probe neu verpacken', goal: 'Verpack die Blutprobe richtig und bring sie zu Carmen!', cards: [
    { t: 'Probe verpacken', q: 'Wie behandelst du die Blutprobe für die DNA-Analyse?', o: ['*Gekühlt, sauber verschlossen, mit Handschuhen.', 'Offen in der Jackentasche.', 'Warm in der Sonne trocknen.'], x: 'Wärme und fremde DNA (z. B. von deinen Händen) können die Spur zerstören oder verunreinigen.' },
    { t: 'Carmens Einkaufsliste', q: 'Was braucht Carmen außer der Probe für die PCR?', o: ['*Primer, Nukleotide und eine hitzestabile DNA-Polymerase.', 'Restriktionsenzyme und Ligase.', 'Antikörper.'], x: 'Die PCR kopiert einen DNA-Abschnitt in Zyklen aus Erhitzen (ca. 95 °C), Abkühlen (Primer binden) und Verlängern (ca. 72 °C).' },
  ] },
  fgel_1: { type: 'chase', loot: 150, lootWhy: '– der Kurier hatte Bargeld dabei', who: 'Der Kurier', goal: 'Schnapp dir den Kurier mit dem Gelfoto!', cols: { shirt: '#ffb703', skin: '#8d5a3b', hair: '#111111', pants: '#264653' }, cards: [
    say('Der Kurier', 'Im Gel wandert die DNA zum Pluspol, weil sie negativ geladen ist.', true, 'Stimmt: Die Phosphatgruppen machen die DNA negativ – sie wandert zur Anode (+).'),
    say('Der Kurier', 'Die großen DNA-Stücke sind am schnellsten unten.', false, 'Gelogen: Kleine Fragmente schlüpfen schneller durch das Gel – große bleiben weiter oben.'),
    say('Der Kurier', 'Gleiche Banden auf gleicher Höhe heißt: gleich lange Fragmente.', true, 'Stimmt: Die Laufstrecke hängt von der Fragmentlänge ab.'),
  ] },
  ffinger_0: { type: 'collect', item: 'Vergleichsprobe', color: '#90e0ef', goal: 'Sammle die Vergleichsproben ein!', cards: [
    { t: 'Probe 1', q: 'Welche DNA-Bereiche vergleicht man beim genetischen Fingerabdruck?', o: ['*Kurze Wiederholungen (STRs), die von Mensch zu Mensch verschieden lang sind.', 'Die Gene für die Augenfarbe.', 'Das gesamte Genom, Base für Base.'], x: 'STRs liegen meist in nicht-codierenden Bereichen und variieren stark – ideal zur Unterscheidung.' },
    { t: 'Probe 2: Zwillinge', q: 'Was zeigen eineiige Zwillinge?', o: ['*Praktisch dasselbe Bandenmuster.', 'Völlig verschiedene Muster.', 'Genau die Hälfte gleicher Banden.'], x: 'Eineiige Zwillinge entstehen aus einer Zygote – ihr STR-Muster ist gleich.' },
    { t: 'Probe 3: Familie', q: 'Woher stammen die Banden eines Kindes?', o: ['*Jede Bande stammt von der Mutter oder vom Vater.', 'Nur von der Mutter.', 'Rein zufällig.'], x: 'Von jedem STR-Ort gibt es zwei Varianten: eine von der Mutter, eine vom Vater – so funktionieren Vaterschaftstests.' },
  ] },
  fcrispr_0: { type: 'collect', guardAt: 2, guardName: 'Gene Kings Security', guardMsg: 'Security: „Die Kits gehören Gene King – stehen bleiben!“', guardCols: { shirt: '#1d3557', skin: '#c68e64', hair: '#111111', pants: '#222222' }, item: 'CRISPR-Kit', color: '#06d6a0', goal: 'Stell die Kits sicher – und prüf, was sie können!', cards: [
    { t: 'Kit 1', q: 'Was bestimmt, wo Cas9 schneidet?', o: ['*Die Leit-RNA (guide RNA), die zur Ziel-DNA passt.', 'Der Zufall.', 'Die Temperatur.'], x: 'Die Leit-RNA paart sich mit der passenden DNA-Sequenz und führt Cas9 genau dorthin.' },
    { t: 'Kit 2', q: 'Was macht Cas9?', o: ['*Es schneidet beide DNA-Stränge.', 'Es klebt DNA zusammen.', 'Es kopiert DNA.'], x: 'Nach dem Doppelstrangbruch repariert die Zelle die Stelle – dabei kann ein Gen ausgeschaltet oder verändert werden.' },
    { t: 'Kit 3', q: 'Woher stammt das CRISPR-System?', o: ['*Aus Bakterien – es ist ihr Abwehrsystem gegen Viren.', 'Aus menschlichen Zellen.', 'Es wurde ohne Vorbild erfunden.'], x: 'Bakterien speichern Virus-DNA-Stücke und zerschneiden damit erneut eindringende Viren.' },
  ] },
  fethik_1: { lab: 'lab_db', type: 'carry', prop: false, item: 'Weg zum Server', icon: '💾', restart: 'Nochmal ansetzen', goal: 'Entscheide richtig und erreiche den Server!', cards: [
    { t: 'Der Hacker lädt DNA-Daten hoch', q: 'Was ist das zentrale Problem?', o: ['*Datenschutz: DNA verrät viel – auch über Verwandte, die nie zugestimmt haben.', 'Es gibt keins, Daten sind Daten.', 'Nur der Speicherplatz.'], x: 'Genetische Daten sind besonders sensibel: Krankheitsrisiken, Herkunft, Verwandtschaft.' },
    { t: 'Die Gegenseite', q: 'Welches Argument spricht FÜR eine Polizei-DNA-Datenbank?', o: ['*Verbrechen aufklären – und Unschuldige entlasten.', 'Krankheiten heilen.', 'Medizin wird billiger.'], x: 'Bewerten heißt: Argumente beider Seiten abwägen – Nutzen für die Aufklärung gegen Schutz der Privatsphäre.' },
  ] },
  // ================= RADIOAKTIVITÄT =================
  rkern_1: { lab: 'lab_nuclide', type: 'collect', item: 'Kapsel-Splitter', color: '#4cc9f0', goal: 'Sammle die Splitter mit der Zange ein!', cards: [
    { t: 'Splitter 1: α-Strahler', q: 'Woraus besteht α-Strahlung?', o: ['*Aus Heliumkernen (2 Protonen, 2 Neutronen).', 'Aus Elektronen.', 'Aus Licht (elektromagnetische Welle).'], x: 'α-Teilchen sind schwer und zweifach positiv geladen – sie geben ihre Energie schnell ab und kommen nicht weit.' },
    { t: 'Splitter 2: β-Strahler', q: 'Woraus besteht β⁻-Strahlung?', o: ['*Aus schnellen Elektronen, die im Kern entstehen.', 'Aus Heliumkernen.', 'Aus Neutronen.'], x: 'Beim β⁻-Zerfall wandelt sich ein Neutron in ein Proton und ein Elektron um; das Elektron fliegt heraus.' },
    { t: 'Splitter 3: Die Zange', q: 'Warum mit der Zange statt mit den Fingern?', o: ['*Abstand: Die Strahlung nimmt mit der Entfernung stark ab.', 'Die Zange schirmt γ-Strahlung komplett ab.', 'Damit der Splitter nicht zerbricht.'], x: 'Abstand halten ist eine der wichtigsten Schutzregeln (Abstand – Abschirmung – Aufenthaltsdauer).' },
  ] },
  rschutz_1: { type: 'shield', label: 'Abschirmung testen', goal: 'Teste im Messwagen, welche Probe welche Strahlung aussendet' },
  rhwz_0: { lab: 'lab_halflife', type: 'collect', item: 'Bodenprobe', color: '#a98467', goal: 'Nimm Bodenproben und werte sie aus!', cards: [
    { t: 'Probe 1: Cäsium-137', q: 'Halbwertszeit 30 Jahre. Wie viel ist nach 60 Jahren noch da?', o: ['*Ein Viertel', 'Die Hälfte', 'Nichts mehr'], x: '60 Jahre = 2 Halbwertszeiten: ½ · ½ = ¼.' },
    { t: 'Probe 2: Messwert', q: 'Heute 800 Impulse pro Minute. Wie viele nach 2 Halbwertszeiten?', o: ['*200', '400', '0'], x: '800 → 400 → 200. Die Aktivität halbiert sich in jeder Halbwertszeit.' },
    { t: 'Probe 3: Kocher', q: 'Kann man die Halbwertszeit durch Erhitzen verkürzen?', o: ['*Nein – sie ist eine Eigenschaft des Atomkerns.', 'Ja, Hitze beschleunigt den Zerfall.', 'Nur bei γ-Strahlern.'], x: 'Temperatur, Druck oder Chemie ändern den Kernzerfall praktisch nicht.' },
    { t: 'Probe 4: Iod oder Cäsium?', q: 'Gleich viele Atome Iod-131 (HWZ 8 Tage) und Cs-137 (30 Jahre): Welche Probe ist anfangs aktiver?', o: ['*Iod-131 – kurze Halbwertszeit heißt mehr Zerfälle pro Sekunde.', 'Cäsium-137', 'Beide gleich'], x: 'Kurzlebige Nuklide strahlen anfangs heftig, sind aber schnell weg; langlebige strahlen schwächer, dafür sehr lange.' },
  ] },
  rakw_1: { type: 'chase', who: 'Der Insider', goal: 'Schnapp dir den Insider und verhör ihn!', cols: { shirt: '#ffffff', skin: '#e0ac69', hair: '#2b1b12', pants: '#1d3557' }, cards: [
    say('Der Insider', 'Uran-235 wird am besten von superschnellen Neutronen gespalten.', false, 'Gelogen: Langsame (thermische) Neutronen spalten U-235 am besten – der Moderator (z. B. Wasser) bremst sie ab.'),
    say('Der Insider', 'Die Steuerstäbe fangen Neutronen ein und bremsen so die Kettenreaktion.', true, 'Stimmt: Steuerstäbe (z. B. aus Bor oder Cadmium) absorbieren Neutronen – eingefahren drosseln sie die Leistung.'),
    say('Der Insider', 'Wenn ich sabotiere, explodiert das AKW wie eine Atombombe.', false, 'Gelogen: Reaktor-Uran ist nur auf 3–5 % U-235 angereichert – eine nukleare Explosion ist unmöglich. Gefährlich sind aber Überhitzung, Kernschmelze und Freisetzung von Radioaktivität.'),
  ] },
  rbombe_1: { type: 'tail', who: 'General Kaboom', car: 'suv', color: '#556b2f', goal: 'Beschatte General Kaboom und hör sein Funkgespräch ab!', cards: [
    say('General Kaboom', 'Für die Bombe reicht ganz normales Reaktor-Uran mit 3 % U-235.', false, 'Gelogen: Waffenfähiges Uran ist auf etwa 90 % U-235 angereichert.'),
    say('General Kaboom', 'Erst ab der kritischen Masse läuft die Kettenreaktion lawinenartig.', true, 'Stimmt: Darunter entkommen zu viele Neutronen. Darum werden zwei unterkritische Teile schlagartig vereinigt.'),
    say('General Kaboom', 'Die Energie kommt daher, dass Masse in Energie umgewandelt wird.', true, 'Stimmt: Die Spaltprodukte sind zusammen etwas leichter (Massendefekt) – E = m·c².'),
  ] },
  rfus_0: { type: 'fusion', label: 'Reaktor testen', goal: 'Test Solanos Reaktor – was braucht echte Fusion?', cards: [
    { t: 'Auswertung', q: 'Warum klappte die Fusion erst bei rund 100 Millionen °C?', o: ['*Die positiv geladenen Kerne stoßen sich ab – nur sehr schnelle Kerne kommen nah genug zusammen.', 'Weil das Gas vorher nicht leuchtet.', 'Weil Uran erst dann schmilzt.'], x: 'Elektrische Abstoßung (Coulomb-Kraft) zwischen gleich geladenen Kernen – die Temperatur ist ein Maß für die Geschwindigkeit der Teilchen.' },
    { t: 'Auswertung', q: 'Wozu das Magnetfeld?', o: ['*Es hält das geladene Plasma von der Wand fern, sonst kühlt es sofort ab.', 'Es erzeugt die Hitze.', 'Es macht das Plasma radioaktiv.'], x: 'Kein Material hält 100 Mio. °C aus – darum schwebt das Plasma in einem magnetischen Käfig.' },
  ] },
  rfus_1: { type: 'chase', loot: 200, lootWhy: '– Anlegergeld, das Sunny dir lieber „schenkt“', who: 'Sunny Solano', goal: 'Schnapp dir Sunny Solano und verhör ihn!', cols: { shirt: '#ffd166', skin: '#e0ac69', hair: '#111111', pants: '#ffffff' }, cards: [
    say('Sunny Solano', 'Mein Reaktor verschmilzt Uran – deshalb ist er so stark.', false, 'Gelogen: Uran ist ein schwerer Kern – er wird gespalten. Fusioniert werden leichte Kerne wie Deuterium und Tritium.'),
    say('Sunny Solano', 'Die Sonne macht ihre Energie auch durch Kernfusion.', true, 'Stimmt: Im Sonnenkern verschmilzt Wasserstoff zu Helium – bei etwa 15 Mio. °C und riesigem Druck.'),
    say('Sunny Solano', 'Ein Fusionsreaktor kann wie ein AKW durchgehen und explodieren.', false, 'Gelogen: Bei der Fusion gibt es keine Kettenreaktion. Bei einer Störung kühlt das Plasma ab und die Fusion erlischt von selbst.'),
  ] },
  rend_0: { type: 'collect', item: 'Fass', color: '#ffd23f', goal: 'Birg die Fässer aus dem Sumpf – mit Abstand und Handschuhen!', cards: [
    { t: 'Fass 1: Etikett „Cs-137“', q: 'Cäsium-137 sendet β- und γ-Strahlung aus. Wie schützt du dich beim Bergen am besten?', o: ['*Abstand halten, kurz arbeiten, Abschirmung nutzen.', 'Schnell mit bloßen Händen anfassen.', 'Ein Blatt Papier davorhalten.'], x: 'Die drei A: Abstand, Aufenthaltsdauer, Abschirmung. Papier stoppt nur α-Strahlung.' },
    { t: 'Fass 2: rostig und undicht', q: 'Was ist das größte Risiko eines undichten Fasses im Sumpf?', o: ['*Radioaktive Stoffe gelangen ins Wasser und in die Nahrungskette.', 'Das Fass wird schwerer.', 'Gar keins, Wasser schirmt alles ab.'], x: 'Aufgenommene (inkorporierte) Stoffe strahlen im Körper – dort wirkt sogar α-Strahlung stark.' },
    { t: 'Fass 3: Etikett „Pu-239“', q: 'Plutonium-239 hat eine Halbwertszeit von etwa 24 000 Jahren. Was heißt das?', o: ['*Nach 24 000 Jahren ist erst die Hälfte zerfallen.', 'Nach 24 000 Jahren ist alles weg.', 'Es strahlt nur 24 000 Sekunden.'], x: 'Nach 2 Halbwertszeiten (48 000 Jahre) ist noch ¼ übrig, nach 10 Halbwertszeiten noch rund ein Tausendstel.' },
  ] },
  rend_1: { type: 'decay', label: 'Zeitmaschine starten', goal: 'Simuliere im Gutachterbüro, wie lange der Abfall strahlt', cards: [
    { t: 'Fazit', q: 'Warum fordert das Gesetz in Deutschland Endlager-Sicherheit für eine Million Jahre?', o: ['*Langlebige Stoffe wie Plutonium brauchen hunderttausende Jahre, bis sie weitgehend abgeklungen sind.', 'Weil Fässer so lange halten.', 'Das ist eine zufällige Zahl.'], x: 'Kein Behälter hält so lange – darum muss das Gestein selbst die Stoffe einschließen.' },
  ] },
  // ================= HORMONE =================
  hstress_0: { type: 'smash', kind: 'crate', color: '#ff006e', item: 'Shot-Kiste', cardHead: 'In den Scherben', goal: 'Zerschlag die Shot-Kisten in der Garage der Pulsos', startMsg: 'Die Pulsos sind kurz weg. Zerschlag ihre Shot-Kisten – schnell!', cards: [
    { t: 'Kiste 1: „PURE ADRENALIN“', e: '🧃', x: 'Laut Etikett: Koffein, Taurin, viel Zucker. Echtes Adrenalin ist ein Hormon aus dem Nebennierenmark – getrunken würde es im Verdauungstrakt sowieso abgebaut.' },
    { t: 'Kiste 2: Der Lieferschein', e: '📦', x: '500 Flaschen an Schulkioske. Viel Koffein auf einmal lässt das Herz rasen – genau wie bei den Kids in Lolas Rettungswagen.' },
    { t: 'Kiste 3: Der Werbeflyer', e: '📄', x: '„Mehr Puls = mehr Power!“ Falsch: Ein dauernd rasendes Herz ist Stress für den Körper. In echter Gefahr schüttet der Körper Adrenalin nur kurz aus.' },
  ] },
  hstress_1: { lab: 'lab_stress', type: 'escape', n: 3, cols: { shirt: '#ff006e', skin: '#c68e64', hair: '#111111', pants: '#111111' }, speed: 5.8, goal: 'Die Pulsos jagen dich – flieh zu Lolas Rettungswache!', startMsg: '„Hey! Wer hat unsere Kisten zerlegt?!“ Die Pulsos haben dich gesehen – renn zur Rettungswache!', cards: [
    { t: 'Was hat dein Körper gerade gemacht?', q: 'Dein Herz rast, du rennst schneller als je zuvor. Welches Hormon war das?', o: ['*Adrenalin aus dem Nebennierenmark', 'Insulin aus der Bauchspeicheldrüse', 'Melatonin aus der Zirbeldrüse'], x: 'Adrenalin wird in Sekunden ausgeschüttet und versetzt den Körper in „Kampf oder Flucht“.' },
    { t: 'Was hat dein Körper gerade gemacht?', q: 'Woher hatten deine Beinmuskeln plötzlich so viel Energie?', o: ['*Adrenalin lässt die Leber Glykogen abbauen – der Blutzucker steigt.', 'Aus der Luft.', 'Aus dem Insulin.'], x: 'Mehr Glukose und Sauerstoff (weite Bronchien, schneller Puls) für die Muskeln – die Verdauung wird solange gedrosselt.' },
  ] },
  hzucker_0: { type: 'collect', loot: 50, lootWhy: '– vom Tresen der Sugar Kings', guardAt: 2, guardName: 'Der Kiosk-Boss', guardMsg: 'Kiosk-Boss der Sugar Kings: „Die Drinks sind nicht zum Mitnehmen!“', guardCols: { shirt: '#ff70a6', skin: '#e0ac69', hair: '#111111', pants: '#222222' }, item: '„Zero“-Drink', color: '#ff70a6', goal: 'Sichere drei Drink-Proben am Kiosk der Sugar Kings', cards: [
    { t: 'Dose 1: „Zero Rush“', q: 'Ein Junge mit Diabetes trinkt die Dose und sein Blutzucker steigt auf 400 mg/dl. Was ist normal (nüchtern)?', o: ['*Etwa 70–100 mg/dl', 'Etwa 400 mg/dl', 'Etwa 1000 mg/dl'], x: 'Bei Gesunden steigt der Wert nach dem Essen kurz an, aber selten über 140 mg/dl – die Bauchspeicheldrüse regelt sofort nach.' },
    { t: 'Dose 2: „Zero Max“', q: 'Welches Hormon würde bei einem Gesunden jetzt ausgeschüttet?', o: ['*Insulin', 'Glukagon', 'Adrenalin'], x: 'Insulin lässt die Zellen Glukose aufnehmen – der Blutzucker sinkt.' },
    { t: 'Dose 3: „Zero Night“', q: 'Was macht die Leber mit dem überschüssigen Zucker?', o: ['*Sie speichert ihn als Glykogen.', 'Sie wirft ihn weg.', 'Sie verwandelt ihn in Insulin.'], x: 'Bei Bedarf (Hunger, Sport) baut die Leber das Glykogen wieder ab – gesteuert durch Glukagon.' },
  ] },
  hzucker_1: { type: 'glucose', label: 'Simulation starten', goal: 'Steuere mit Dr. Fuentes einen Tag lang den Blutzucker', cards: [
    { t: 'Fazit', q: 'Was ist bei einem Menschen mit Diabetes Typ 1 anders?', o: ['*Die Bauchspeicheldrüse bildet kein Insulin mehr – er muss es selbst spritzen, wie du gerade „gedrückt“ hast.', 'Er braucht nie Insulin.', 'Sein Blutzucker ist immer zu niedrig.'], x: 'Menschen mit Typ-1-Diabetes übernehmen jeden Tag selbst die Aufgabe, die du gerade in der Simulation hattest.' },
  ] },
  hdiab_0: { type: 'tail', who: 'El Dulce', car: 'van', color: '#f15bb5', goal: 'Beschatte den Lieferwagen von El Dulce bis zu ihrem Lager', cards: [
    say('El Dulce am Funk', 'Insulin kann man auch schlucken – wir verkaufen bald Insulin-Bonbons!', false, 'Gelogen: Insulin ist ein Eiweiß. Im Magen würde es verdaut wie ein Steak – darum wird es gespritzt.'),
    say('El Dulce am Funk', 'Typ-1-Diabetiker brauchen das Zeug jeden Tag – die zahlen jeden Preis.', true, 'Stimmt leider: Ohne Insulin ist Typ-1-Diabetes lebensgefährlich. Genau das nutzt die Gang aus.'),
    say('El Dulce am Funk', 'Insulin muss man bei 30 Grad im Auto lagern, sonst wird es schlecht.', false, 'Gelogen: Vorräte lagert man im Kühlschrank bei 2–8 °C, nie eingefroren und nie in der Hitze.'),
  ] },
  hdiab_1: { lab: 'lab_diabetes', type: 'carry', item: 'Insulin-Kühltasche', icon: '💉', color: '#90e0ef', restart: 'Kühltasche neu packen', goal: 'Pack das Insulin richtig ein und bring es zu Mateo', cards: [
    { t: 'Kühltasche packen', q: 'Wie transportierst du Mateos Insulin?', o: ['*Gekühlt, aber nicht eingefroren – in einer Kühltasche.', 'Im Eisfach, damit es lange hält.', 'Im Handschuhfach in der Sonne.'], x: 'Eingefroren oder überhitzt zerfällt das Eiweiß Insulin – es wirkt dann nicht mehr.' },
  ] },
  hdoping_0: { type: 'smash', kind: 'fridge', item: 'Doping-Kühlschrank', cardHead: 'Zwischen den Trümmern', heat: 'vandal', r: 3.5, goal: 'Zerleg die Doping-Kühlschränke im Iron Gold Gym', startMsg: 'Im Hinterzimmer stehen die Kühlschränke mit der Doping-Ware. Mach sie platt!', cards: [
    { t: 'Ampullen „Testo Gold“', e: '💉', x: 'Anabolika – künstliche Abkömmlinge von Testosteron. Muskelaufbau ja, aber auch Leberschäden, Akne, Herzprobleme. Für Jugendliche besonders gefährlich.' },
    { t: 'Kühlschrank „Blut-Booster“', e: '🧊', x: 'EPO. Eigentlich ein Hormon der Niere, das rote Blutkörperchen nachbilden lässt. Als Doping macht es das Blut gefährlich dick – das war Diegos Problem.' },
    { t: 'Kundenliste', e: '📋', x: 'Mehrere Kunden sind unter 18. Der Verkauf an Jugendliche macht die Sache für den Gym-Besitzer richtig teuer.' },
  ] },
  hdoping_1: { type: 'feedback', label: 'Simulation starten', goal: 'Simuliere bei Dr. Okafor, was Anabolika im Körper anrichten' },
  // ================= ENERGIEVERSORGUNG (Physik) =================
  eind_0: { type: 'chase', loot: 100, lootWhy: '– Sparkys Kasse', who: 'Sparky', goal: 'Schnapp dir Sparky und verhör ihn!', cols: { shirt: '#ffd23f', skin: '#c68e64', hair: '#111111', pants: '#1d3557' }, cards: [
    say('Sparky', 'In jedem Dynamo steckt eine kleine Batterie – deshalb klau ich die ja.', false, 'Gelogen: Ein Dynamo hat keine Batterie. Ein Magnet dreht sich vor einer Spule – die Änderung des Magnetfelds induziert eine Spannung.'),
    say('Sparky', 'Je schneller man fährt, desto heller leuchtet die Lampe.', true, 'Stimmt: Schnellere Drehung = schnellere Änderung des Magnetfelds = größere Induktionsspannung.'),
    say('Sparky', 'Mit eingeschaltetem Dynamo fährt es sich genauso leicht wie ohne.', false, 'Gelogen: Die elektrische Energie stammt aus deiner Bewegungsenergie – du musst etwas stärker treten.'),
  ] },
  eind_1: { type: 'lab_induct', label: 'Versuch aufbauen', goal: 'Untersuche in Kofis Werkstatt die Induktion' },
  egen_0: { type: 'sneak', n: 3, cols: { shirt: '#495057', skin: '#e0ac69', hair: '#111111', pants: '#212529' }, goal: 'Schleich dich an den Saboteuren vorbei in die Generatorhalle', startMsg: 'Die Saboteure bewachen die Halle. Bleib aus ihren Blicken!', cards: [
    { t: 'In der Generatorhalle', q: 'Der riesige Generator steht still. Was muss sich drehen, damit er Strom liefert?', o: ['*Der Läufer mit den Magneten – angetrieben von der Wasserturbine', 'Nur das Kabel', 'Die Lampen in der Halle'], x: 'Turbine und Läufer sitzen auf einer Welle. Dreht sich der Magnet in den Spulen, wird Spannung induziert.' },
  ] },
  egen_1: { type: 'lab_gen', label: 'Steuerung übernehmen', goal: 'Halte in der Leitwarte die Netzfrequenz bei 50 Hz' },
  etrafo_0: { type: 'search', device: 'Magnetfeld-Sensor', icon: '🧲', label: 'Trafo sichern', foundMsg: 'Der Sensor schlägt voll aus – hier brummt der geklaute Trafo! Den holst du dir zurück.', goal: 'Find den geklauten Trafo mit dem Magnetfeld-Sensor' },
  etrafo_1: { type: 'lab_trafo', label: 'Werkbank benutzen', goal: 'Stell in der Werkstatt die Ersatz-Trafos ein' },
  enetz_0: { type: 'tail', who: 'Dark Hour', car: 'van', color: '#212529', goal: 'Beschatte den Transporter von Dark Hour und hör mit!', cards: [
    say('Dark Hour am Funk', 'Wenn wir den Hochspannungstrafo überbrücken, läuft die Leitung mit 10 kV statt 380 kV – dann fließt fast 40-mal so viel Strom.', true, 'Stimmt: Gleiche Leistung bei kleinerer Spannung → I = P/U wird viel größer. Die Verluste wachsen mit I² – die Leitung überhitzt.'),
    say('Dark Hour am Funk', 'Strom fließt bei Hochspannung schneller, deshalb nehmen die das.', false, 'Gelogen: Es geht nicht um Geschwindigkeit, sondern um kleinere Stromstärke und damit geringere Verluste.'),
    say('Dark Hour am Funk', 'Das Umspannwerk macht die Spannung für die Häuser wieder klein.', true, 'Stimmt: Transformatoren in Umspannwerken und Ortsnetzstationen setzen die Spannung stufenweise herab.'),
  ] },
  enetz_1: { type: 'lab_grid', label: 'Netzsimulator starten', goal: 'Zeig am Netzsimulator, warum Hochspannung nötig ist' },
  ekraft_0: { type: 'photo', guardAt: 2, guardName: 'Mr. Joules Werkschutz', guardMsg: 'Werkschutz: „Hier wird nicht fotografiert!“ – er rennt auf dich zu!', guardCols: { shirt: '#1d3557', skin: '#c68e64', hair: '#111111', pants: '#222222' }, item: 'Beweisfoto', goal: 'Fotografiere Mr. Joules Kraftwerk', cards: [
    { t: 'Die Solarpaneele', e: '☀️', x: 'Echte Solarzellen: Sie wandeln Licht direkt in elektrische Energie um – ohne Turbine, aber nur mit ca. 20 % Wirkungsgrad.' },
    { t: 'Der Ölkessel dahinter', e: '🛢️', x: 'Hier wird Öl verbrannt: chemische Energie → Wärme → Dampf → Turbine → Generator. Kein Ökostrom!' },
    { t: 'Der Kühlturm', e: '🌫️', x: 'Der Dampf aus dem Kühlturm ist Abwärme – Energie, die nicht als Strom genutzt wird.' },
  ] },
  ekraft_1: { type: 'lab_sankey', label: 'Energielabor öffnen', goal: 'Vergleiche im Energielabor die Kraftwerke' },
  // ================= STOFFWECHSEL =================
  swenz_0: { type: 'collect', guardAt: 2, guardName: 'Ein Clean King', guardMsg: '„Was schnüffelst du in unserem Lager?!“ – ein Clean King kommt angerannt!', guardCols: { shirt: '#ffffff', skin: '#8d5a3b', hair: '#111111', pants: '#90e0ef' }, item: 'Pulverprobe', color: '#90e0ef', goal: 'Sichere Pulverproben im Lager der Clean Kings', cards: [
    { t: 'Sack 1: „Super-Enzym 95 °C“', q: 'Was sind Enzyme eigentlich?', o: ['*Biokatalysatoren – Proteine, die Reaktionen beschleunigen', 'Seifen', 'Bleichmittel'], x: 'Im Waschmittel spalten sie Flecken in kleine, wasserlösliche Bruchstücke.' },
    { t: 'Sack 2: „Entfernt ALLE Flecken“', q: 'Kann ein einzelnes Enzym jeden Fleck entfernen?', o: ['*Nein – jedes Enzym passt nur zu einem bestimmten Stoff (Schlüssel-Schloss).', 'Ja, Enzyme können alles.', 'Nur bei Vollmond.'], x: 'Darum enthalten echte Waschmittel mehrere Enzyme: Protease, Amylase, Lipase.' },
    { t: 'Sack 3: Lieferschein', q: 'Woraus bestehen die meisten Enzyme?', o: ['*Aus Proteinen (Eiweißen)', 'Aus Zucker', 'Aus Metall'], x: 'Darum sind sie hitzeempfindlich – wie Eiweiß beim Kochen.' },
  ] },
  swenz_1: { type: 'enzyme', label: 'Versuch aufbauen', goal: 'Teste im Labor die Enzymaktivität' },
  sfoto_0: { type: 'search', device: 'Wärmebildkamera', icon: '🌡️', label: 'Gewächshaus betreten', foundMsg: 'Leuchtend warm auf dem Wärmebild – das Gewächshaus! Mal sehen, was da drin so wächst …', goal: 'Find das versteckte Gewächshaus mit der Wärmebildkamera' },
  sfoto_1: { type: 'photosynthesis', label: 'Versuch starten', goal: 'Mach im Pflanzenlabor den Wasserpest-Versuch' },
  satmung_0: { type: 'sneak', n: 3, cols: { shirt: '#ffffff', skin: '#e0ac69', hair: '#5c4a32', pants: '#ffffff' }, goal: 'Schleich dich an den Bäckern vorbei in die Backstube', startMsg: 'Die Dough Boyz arbeiten in Nachtschicht. Bleib aus ihren Blicken!', cards: [
    { t: 'In der Backstube', q: 'Auf dem Tisch: ein Kanister „Für Pepes Hefe: kochendes Wasser“. Was bewirkt das?', o: ['*Die Hitze tötet die Hefepilze – der Teig geht nicht mehr auf.', 'Die Hefe wird stärker.', 'Gar nichts.'], x: 'Hefe ist ein lebender Pilz. Seine Enzyme werden bei großer Hitze zerstört.' },
  ] },
  satmung_1: { type: 'yeast', label: 'Versuch aufbauen', goal: 'Mach im Labor das Ballon-Experiment' },
  smuskel_0: { type: 'race', n: 5, label: 'Strecke abfahren', goal: 'Fahr die Marathonstrecke ab', cards: [
    { t: 'Auswertung', q: 'Woher bekommen Tomás’ Muskeln bei einem Marathon die meiste Energie?', o: ['*Aus der aeroben Zellatmung von Zucker und Fett', 'Aus der Milchsäuregärung', 'Aus dem ATP-Vorrat allein'], x: 'Der ATP-Vorrat reicht nur Sekunden – der Rest muss ständig nachproduziert werden.' },
  ] },
  smuskel_1: { type: 'lactate', label: 'Stufentest starten', goal: 'Bestimme im Sportlabor die Laktatschwelle' },
  // ================= INFORMATIONSÜBERTRAGUNG (Physik) =================
  dwelle_0: { type: 'search', device: 'Funkpeilgerät', icon: '📻', label: 'Sender abschalten', foundMsg: 'Rauschen ohrenbetäubend laut – hier ist der Sender! Zeit, DJ Static den Saft abzudrehen.', goal: 'Peil den Piratensender an' },
  dwelle_1: { type: 'spectrum', label: 'Messgerät einschalten', goal: 'Fahr an der Funkmessstelle durch das Spektrum' },
  dfunk_0: { type: 'photo', item: 'Beweisfoto', goal: 'Fotografiere den falschen Funkmast', cards: [
    { t: 'Die Antenne', e: '📡', x: 'Eine echte Mobilfunkantenne, aber falsch angemeldet: Jeder Sender braucht eine Frequenzzuteilung – sonst stört er andere Dienste.' },
    { t: 'Der Schaltkasten', e: '🗄️', x: 'Darin ein Laptop, der sich als Funkzelle ausgibt. Handys verbinden sich mit der stärksten Zelle in der Nähe – das nutzt die Bande aus.' },
    { t: 'Die Alu-Taschen', e: '👜', x: 'Ein Stapel Taschen aus Alufolie: Darin verschwinden geklaute Handys vom Netz.' },
  ] },
  dfunk_1: { type: 'faraday', label: 'Test starten', goal: 'Teste im Funklabor, was Funkwellen abschirmt' },
  ddigital_0: { type: 'chase', loot: 200, lootWhy: '– der Kurier hatte Bargeld dabei', who: 'Der Kurier', goal: 'Schnapp dir den Kurier mit dem USB-Stick!', cols: { shirt: '#3a86ff', skin: '#e0ac69', hair: '#111111', pants: '#1d1d1d' }, cards: [
    say('Der Kurier', 'Auf so einen kleinen Stick passt doch kaum was – höchstens ein paar Sprachnachrichten.', false, 'Gelogen: Ein USB-Stick speichert heute oft 64 GB und mehr – das sind Tausende Stunden Sprache.'),
    say('Der Kurier', 'Wenn man die Datei kopiert, wird sie jedes Mal ein bisschen schlechter.', false, 'Gelogen: Digitale Daten lassen sich Bit für Bit exakt kopieren – im Gegensatz zu einer Kassette.'),
    say('Der Kurier', 'Alles auf dem Stick sind nur Nullen und Einsen.', true, 'Stimmt: Text, Bilder und Töne werden als Bitfolgen gespeichert.'),
  ] },
  ddigital_1: { type: 'sampling', label: 'Analyse starten', goal: 'Analysiere im Rechenzentrum die Sprachnachricht' },
  dglas_0: { type: 'sneak', n: 3, cols: { shirt: '#ff7b00', skin: '#c68e64', hair: '#111111', pants: '#3a3a3a' }, goal: 'Schleich dich an den Saboteuren vorbei in den Kabelschacht', startMsg: 'Los Cortadores bewachen den Schacht. Bleib aus den Sichtkegeln!', cards: [
    { t: 'Im Schacht', q: 'Aus einer durchtrennten Faser leuchtet rotes Licht. Was transportiert die Faser?', o: ['*Lichtpulse – Licht an und aus steht für 1 und 0.', 'Elektrischen Strom.', 'Warme Luft.'], x: 'Milliarden Pulse pro Sekunde – darum ist Glasfaser so schnell.' },
  ] },
  dglas_1: { type: 'fiber', label: 'Laser einschalten', goal: 'Untersuche in der Netzzentrale die Totalreflexion' },
  dnetz_0: { type: 'tail', who: 'Der Lieferwagen', car: 'van', color: '#e9c46a', goal: 'Beschatte den Lieferwagen und hör den Funk ab', cards: [
    say('Bande am Funk', 'Wir schicken die Daten per Satellit, da verfolgt uns keiner.', false, 'Gelogen – oder ahnungslos: Der allermeiste Datenverkehr zwischen Kontinenten läuft über Seekabel am Meeresgrund.'),
    say('Bande am Funk', 'Die Datei wird in Pakete zerlegt, die können verschiedene Wege nehmen.', true, 'Stimmt: So funktioniert Paketvermittlung im Internet.'),
    say('Bande am Funk', 'Mit https kann keiner mitlesen, da sind wir sicher.', true, 'Stimmt teilweise: Verschlüsselung schützt den Inhalt unterwegs. Aber Absender, Ziel und Datenmenge bleiben sichtbar – und genau damit kommt Pixel ihnen auf die Spur.'),
  ] },
  dnetz_1: { type: 'packets', label: 'Pakete umleiten', goal: 'Leite in der Kabelstation die Datenpakete um' },
  // ================= ÖKOLOGIE =================
  onetz_0: { type: 'collect', item: 'Python', color: '#6b8e23', goal: 'Fang die Pythons – jede gefangene Schlange zählt!', cards: [
    { t: 'Python 1: 4 Meter lang', q: 'Woher kommen die Tigerpythons in Florida?', o: ['*Aus Südostasien – als Haustiere eingeschleppt, ausgesetzt oder entkommen.', 'Sie leben dort seit der Dinosaurierzeit.', 'Sie sind aus dem Zoo gewandert.'], x: 'Eine invasive Art: Sie hat hier keine natürlichen Feinde, die sie in Schach halten.' },
    { t: 'Python 2: dicker Bauch', q: 'Im Magen: ein Sumpfkaninchen. Welche Rolle hat die Python im Nahrungsnetz?', o: ['*Sie ist ein Fleischfresser (Endkonsument) ganz oben.', 'Sie ist ein Produzent.', 'Sie ist ein Destruent.'], x: 'Selbst junge Alligatoren stehen auf ihrem Speiseplan – und umgekehrt.' },
    { t: 'Python 3: Weibchen mit Eiern', q: 'Ein Weibchen legt oft Dutzende Eier. Warum ist das hier ein Problem?', o: ['*Ohne Feinde überleben viele Jungtiere – die Population wächst rasant.', 'Gar keins, die Eier schlüpfen nie.', 'Die Eier sind giftig.'], x: 'Deshalb fängt Florida die Schlangen jedes Jahr bei der „Python Challenge“.' },
  ] },
  onetz_1: { type: 'foodweb', label: 'Simulation starten', goal: 'Simuliere mit Dr. Thompson das Nahrungsnetz' },
  omangrove_0: { type: 'smash', kind: 'machine', item: 'Bagger', cardHead: 'Am Bagger', heat: 'vandal', r: 7, goal: 'Leg Delgados Bagger lahm', startMsg: 'Delgados Bagger stehen nachts unbewacht am Strand. Zeit, sie lahmzulegen!', cards: [
    { t: 'Bagger im Mangrovenwald', e: '🚜', x: 'Frische Spuren in den Stelzwurzeln. In Florida stehen Mangroven unter Schutz – wer sie ohne Genehmigung fällt, zahlt hohe Strafen.' },
    { t: 'Stelzwurzeln mit Jungfischen', e: '🐟', x: 'Zwischen den Wurzeln wimmelt es von Jungfischen und Krabben – hier sind sie vor großen Räubern geschützt.' },
    { t: 'Plakat „Delgado Luxury Marina“', e: '🛥️', x: '120 Bootsliegeplätze – genau dort, wo jetzt noch der Mangrovengürtel die Küste vor Sturmfluten schützt.' },
  ] },
  omangrove_1: { type: 'tolerance', label: 'Testbecken starten', goal: 'Teste im Meereslabor die Salztoleranz' },
  oklima_0: { type: 'chase', who: 'Kyle Freeze', goal: 'Schnapp dir Kyle Freeze und mach den Faktencheck!', cols: { shirt: '#90e0ef', skin: '#f1c27d', hair: '#ffd166', pants: '#ffffff' }, cards: [
    say('Kyle Freeze', 'CO₂ ist nur ein Spurengas – so wenig kann gar nichts bewirken.', false, 'Gelogen: Schon wenige Moleküle absorbieren Wärmestrahlung. Der CO₂-Gehalt stieg von etwa 280 auf über 420 ppm – messbar und mit messbarer Wirkung.'),
    say('Kyle Freeze', 'Ohne Treibhauseffekt wäre es auf der Erde eiskalt.', true, 'Stimmt – der natürliche Treibhauseffekt hält die Erde bei etwa +15 °C statt −18 °C. Das Problem ist die Verstärkung durch den Menschen.'),
    say('Kyle Freeze', 'Der Meeresspiegel steigt doch gar nicht – Miami hat nur schlechte Gullys.', false, 'Gelogen: Weltweit stieg der Meeresspiegel seit 1900 um gut 20 cm. Miami Beach baut deshalb Pumpen und höhere Straßen.'),
  ] },
  oklima_1: { type: 'greenhouse', label: 'Modell starten', goal: 'Lass dir in der Klimastation den Treibhauseffekt zeigen' },
  ostoff_0: { type: 'tail', who: 'Der Dünger-Lkw', car: 'pickup', color: '#6a994e', goal: 'Beschatte den GreenGrow-Lkw bis zur Einleitstelle', cards: [
    say('Fahrer am Funk', 'Phosphat ist Dünger – mehr Dünger im See macht alles grüner und gesünder!', false, 'Gelogen: Zu viel Phosphat führt zu Algenblüten – und wenn die Algen absterben, kippt der See um.'),
    say('Fahrer am Funk', 'Die grüne Brühe ist für Hunde gefährlich, hab ich gehört.', true, 'Stimmt: Manche Blaualgen (Cyanobakterien) bilden Giftstoffe – gefährlich für Hunde, Fische und Menschen.'),
    say('Fahrer am Funk', 'Im Sumpf merkt keiner was – das Phosphat verschwindet einfach.', false, 'Gelogen: Phosphat reichert sich an. In den Everglades verdrängen dann Rohrkolben das heimische Sägegras.'),
  ] },
  ostoff_1: { type: 'lake', label: 'Simulation starten', goal: 'Simuliere im Wasserlabor, wie der See umkippt' },
  // ================= EVOLUTION =================
  evsel_0: { type: 'collect', item: 'Echse', color: '#5fbf3a', goal: 'Fang die entlaufenen Echsen – jede ist ein Beweisstück!', cards: [
    { t: 'Echse 1: braun mit Muster', q: 'Kein Tier gleicht dem anderen – selbst Geschwister nicht. Woher kommen die Unterschiede?', o: ['*Aus Mutationen und der Neukombination der Gene bei der Fortpflanzung.', 'Aus dem Training der Eltern.', 'Aus dem Futter allein.'], x: 'Diese Variation ist das Rohmaterial der Evolution.' },
    { t: 'Echse 2: Grüner Anolis', q: 'Grüne Anolis sind in Florida heimisch. Seit braune Anolis eingeschleppt wurden, leben die grünen höher in den Bäumen – und haben in nur ca. 20 Generationen größere Haftpolster. Warum?', o: ['*Auf dünnen, hohen Ästen überlebten Tiere mit größeren Haftpolstern besser und hatten mehr Nachkommen.', 'Die Echsen haben ihre Füße trainiert und das vererbt.', 'Die braunen Anolis haben ihnen die Haftpolster gegeben.'], x: 'Evolution live in Florida (Stuart u. a., Science 2014) – gerichtete Selektion.' },
    { t: 'Echse 3: „Wunder-Chamäleon“', q: 'Das Etikett sagt: „Lernt jede Farbe und vererbt sie!“ Was stimmt?', o: ['*Gelernte oder antrainierte Eigenschaften verändern die Gene der Keimzellen nicht – sie werden nicht so vererbt.', 'Stimmt – so funktioniert Evolution.', 'Stimmt nur bei Reptilien.'], x: 'Das ist Lamarcks Idee. Chamäleons können zwar ihre Farbe wechseln – aber das ist eine angeborene Fähigkeit, kein vererbtes Training.' },
  ] },
  evsel_1: { type: 'predator', label: 'Falken-Simulation starten', goal: 'Spiel an der Naturschutzstation selbst den Fressfeind' },
  evart_0: { type: 'search', device: 'Vogelsender-Peilgerät', icon: '🐦', label: 'Voliere öffnen', foundMsg: 'Piep-piep-piep! Hier ist die Voliere!', goal: 'Folge dem Sendersignal zu Pajaritos versteckter Voliere' },
  evart_1: { type: 'islands', label: 'Inselsimulator starten', goal: 'Simuliere mit Dr. Ortega, wie aus einer Art zwei werden' },
  evbeleg_0: { type: 'sneak', n: 3, cols: { shirt: '#a98467', skin: '#e0ac69', hair: '#5c4a32', pants: '#3a3a3a' }, goal: 'Schleich dich in das Hinterzimmer von Rex Fossils', startMsg: 'Rex’ Leute bewachen die Ware. Schleich dich vorbei!', cards: [
    { t: 'Im Hinterzimmer', q: 'Auf dem Tisch liegt ein Gipsabguss von Archaeopteryx. Warum ist das Original so berühmt?', o: ['*Er zeigt Merkmale von Reptilien (Zähne, Schwanzwirbel) und Vögeln (Federn) zugleich.', 'Er war der erste Vogel, der fliegen konnte, ohne Vorfahren.', 'Er ist eine Fälschung.'], x: 'Solche Mosaikformen belegen, dass Vögel von Dinosauriern abstammen.' },
  ] },
  evbeleg_1: { type: 'dating', label: 'Datierung starten', goal: 'Bestimme im Museumslabor das Alter des „T-Rex-Zahns“' },
  evmensch_0: { type: 'tail', who: 'Die Diebe', car: 'van', color: '#3a3a3a', goal: 'Beschatte den Fluchtwagen der Diebe und hör ihr Telefonat ab!', cards: [
    say('Die Diebe', 'Lucy ist eine Million Jahre alt – das bringt richtig Kohle!', false, 'Gelogen – und schlecht recherchiert: Lucy ist etwa 3,2 Millionen Jahre alt. Und sie haben ohnehin nur einen Abguss.'),
    say('Die Diebe', 'Lucy ist ein Affe, aus dem dann der Schimpanse wurde.', false, 'Gelogen: Lucy (Australopithecus afarensis) gehört zur Menschenlinie. Schimpansen sind eine eigene Linie mit gemeinsamen Vorfahren.'),
    say('Die Diebe', 'Lucy konnte schon aufrecht gehen.', true, 'Stimmt: Becken und Beine zeigen den aufrechten Gang – ihr Gehirn war aber kaum größer als das eines Schimpansen.'),
  ] },
  evmensch_1: { type: 'skulls', label: 'Schädel vermessen', goal: 'Bestimme mit Prof. Abebe die drei Schädel' },
  // ======= v8: zweite Aktion pro Mission – jede Mission hat jetzt zwei Erlebnisse =======
  dna_1: { lab: 'lab_dna', type: 'escape', goal: 'Spiders Leute sind hinter dir her – bring die Kippe zu Doc!', startMsg: 'Spiders Jungs haben dich mit der Kippe gesehen! Lauf zu Doc in den Hinterhof!', cards: [
    { t: 'Docs Frage', q: 'Doc grinst: „Warum hat es sich gelohnt, für eine Kippe zu rennen?“', o: ['*Die DNA darauf ist bei jedem Menschen einzigartig (außer bei eineiigen Zwillingen).', 'Weil Kippen wertvoll sind.', 'Weil man daran das Alter ablesen kann.'], x: 'Die Basenfolge unterscheidet sich von Mensch zu Mensch – darum ist DNA ein so starkes Beweismittel.' },
  ] },
  rep_0: { type: 'collect', loot: 40, lootWhy: '– Kleingeld zwischen dem Müll', guardAt: 2, guardName: 'Der Hausmeister von Copy King', guardMsg: 'Hausmeister: „Raus aus meinen Mülltonnen!“ – er kommt mit dem Besen!', guardCols: { shirt: '#6c757d', skin: '#e8b894', hair: '#adb5bd', pants: '#343a40' }, item: 'Mülltonne', color: '#6c757d', goal: 'Durchwühl die Mülltonnen hinter der Copy-King-Druckerei', cards: [
    { t: 'Tonne 1', e: '💵', x: 'Fehldrucke: Bei einem Schein fehlt ein Stück vom Muster. Carl kopiert schlampig – die Natur nicht: Die DNA-Polymerase liest Korrektur, dazu kommen Reparatursysteme – am Ende bleibt nur etwa ein Fehler pro Milliarde Basen.' },
    { t: 'Tonne 2', e: '🧾', x: 'Eine Quittung: „1 Druckplatte – Original“. Carl braucht immer ein Original als Vorlage. Bei der Replikation ist jeder alte DNA-Strang die Vorlage für einen neuen.' },
    { t: 'Tonne 3', e: '📓', x: 'Das Notizbuch! Auf dem Umschlag: „Copy-Carl – Geheimrezept“. Volltreffer.' },
  ] },
  zell_1: { lab: 'lab_mitosis', type: 'smash', loot: 60, lootWhy: '– aus Miracles Kasse', kind: 'stand', item: 'Verkaufsstand', cardHead: 'In den Trümmern', r: 4, heat: 'vandal', goal: 'Zerleg Dr. Miracles Verkaufsstände und durchsuch die Trümmer', startMsg: 'Miracle ist abgehauen – seine Stände stehen noch. Zeit für etwas Kleinholz!', cards: [
    { t: 'Die Pillendose', e: '💊', x: '„Zell-Turbo – verdoppelt die Zellteilung!“ Inhalt laut Labor: Zucker und Koffein. Zellteilung lässt sich nicht einfach „turbo“ schalten – sie wird streng kontrolliert.' },
    { t: 'Das Werbeplakat', e: '🪧', x: 'Eine Zeichnung soll die Mitose zeigen – aber mit nur EINER Tochterzelle. Falsch: Aus einer Zelle werden zwei erbgleiche Tochterzellen.' },
    { t: 'Die Kasse', e: '💰', x: '12.000 Dollar in einer Woche. Für die Anzeige wegen Betrugs reicht das.' },
  ] },
  epi_1: { type: 'methyl', label: 'Probe scannen', goal: 'Analysiere die Probe mit Dr. Kim' },
  rnai_1: { lab: 'lab_rnai', type: 'search', device: 'GPS-Sender', icon: '📡', label: 'Lieferwagen durchsuchen', foundMsg: 'Da ist der Lieferwagen!', goal: 'Folge dem GPS-Signal zum gekaperten Lieferwagen in Downtown' },
  klon_0: { type: 'sneak', n: 3, goal: 'Schleich dich an La Brujas Leuten vorbei zur Kühlbox am Steg', startMsg: 'La Brujas Leute bewachen den Steg. Bleib aus ihren Sichtkegeln!', cards: [
    { t: 'Was ist in der Kühlbox?', q: 'Wozu braucht La Bruja das Bakterium E. coli?', o: ['*Es soll das Plasmid aufnehmen und das Insulin-Gen bei jeder Teilung vermehren und ablesen.', 'Als Futter für die Fische.', 'Um das Plasmid zu zerstören.'], x: 'Bakterien teilen sich schnell – jedes neue Bakterium trägt das Plasmid und produziert das Protein mit.' },
  ] },
  nzelle_1: { type: 'ap', label: 'Messgerät einschalten', goal: 'Lies im Testlabor das Oszilloskop aus' },
  nsyn_1: { lab: 'lab_synapse', type: 'sneak', n: 3, goal: 'Schleich dich in Dr. Frosts Lager', startMsg: 'Dr. Frosts Wachleute patrouillieren. Bleib aus den roten Sichtkegeln!', cards: [
    { t: 'Im Kühlschrank', q: 'Ein Fläschchen trägt die Aufschrift „Curare – Pfeilgift“. Wie wirkt es?', o: ['*Es blockiert die Acetylcholin-Rezeptoren am Muskel – der Muskel bleibt schlaff.', 'Es erhöht die Acetylcholin-Menge.', 'Es wirkt nur auf das Gehirn.'], x: 'Curare besetzt die Rezeptoren, ohne sie zu öffnen. Botox dagegen verhindert schon die Ausschüttung von Acetylcholin.' },
  ] },
  nsucht_0: { type: 'smash', loot: 80, lootWhy: '– aus Candys Kasse', kind: 'crate', color: '#ff70a6', item: 'Pillenkiste', cardHead: 'In den Trümmern', goal: 'Zerleg Candys Versteck am Nordstrand – seine Ware gehört ins Meer', startMsg: 'Candys Kisten stehen in der Strandhütte. Mach Kleinholz draus!', cards: [
    { t: 'Die Tütchen', e: '🍬', x: '„Neon Candy“ steht drauf. Candy verkauft sie als harmlose Partydroge – das sind sie nicht: Sie überschwemmen das Belohnungssystem mit Dopamin.' },
    { t: 'Das Notizbuch', e: '📒', x: '„Kommen immer wieder. Brauchen immer mehr.“ Candy beschreibt genau, wie Sucht entsteht: Toleranz und Kontrollverlust.' },
    { t: 'Der Flyer', e: '📄', x: 'Ein Flyer einer Suchtberatung: „Hilfe ist kostenlos und vertraulich.“ Jemand wollte vielleicht aussteigen.' },
  ] },
  nhirn_0: { lab: 'lab_brain', type: 'sneak', n: 2, cols: { shirt: '#ffffff', skin: '#e0ac69', hair: '#5c4a32', pants: '#ffffff' }, goal: 'Schleich dich an den Pflegern vorbei in Dr. Brains Praxis', startMsg: 'In der Praxis laufen Pfleger herum. Lass dich nicht erwischen!', caughtMsg: '„Hallo? Haben Sie einen Termin?“ – Du ziehst dich zurück. Neuer Versuch!', cards: [
    { t: 'Auf dem Schreibtisch', q: 'Fingers hatte ein Schädel-Hirn-Trauma. Welche Gedächtnisform fällt dabei oft aus?', o: ['*Die Erinnerung an die Zeit kurz vor dem Unfall (Amnesie).', 'Das Wissen, wie man läuft.', 'Gar nichts, das Gehirn ist geschützt.'], x: 'Frische Inhalte sind noch nicht ins Langzeitgedächtnis übertragen – ein Schlag kann sie löschen.' },
  ] },
  ierreger_0: { type: 'search', device: 'Spürhund Rex', icon: '🐕', label: 'Apotheke betreten', foundMsg: 'Rex bellt – hier ist die Hinterhof-Apotheke!', goal: 'Lass Spürhund Rex die Hinterhof-Apotheke in Coral Gables erschnüffeln' },
  iabwehr_1: { lab: 'lab_immune', type: 'sneak', n: 3, cols: { shirt: '#3a86ff', skin: '#8d5a3b', hair: '#111111', pants: '#1d3557' }, goal: 'Schleich dich in die ImmunGuard-Sicherheitszentrale', startMsg: 'Die Sicherheitsleute von ImmunGuard sind wie Fresszellen: Wer auffällt, fliegt raus.', cards: [
    { t: 'Geschafft!', q: 'Die Wachen erkennen jeden, der „fremd“ aussieht. Welche Abwehrzellen machen das im Körper?', o: ['*Fresszellen und Lymphozyten – sie unterscheiden „selbst“ von „fremd“.', 'Rote Blutkörperchen.', 'Nervenzellen.'], x: 'Das Immunsystem erkennt fremde Oberflächenmerkmale (Antigene).' },
  ] },
  iimpf_0: { type: 'photo', guardAt: 2, guardName: 'Der Hafenwächter', guardMsg: 'Hafenwächter: „Container 7 ist gesperrt!“ – er hat dich gesehen!', guardCols: { shirt: '#1d3557', skin: '#c68e64', hair: '#111111', pants: '#222222' }, item: 'Beweisfoto', goal: 'Fotografiere die Ware in Container 7', cards: [
    { t: 'Die Kisten', e: '📦', x: '„Vaxx Pro – Super-Antikörper, schützen lebenslang!“ Fertige Antikörper (passive Immunisierung) wirken aber nur wenige Wochen, dann sind sie abgebaut.' },
    { t: 'Das Kühlaggregat', e: '🧊', x: 'Ausgeschaltet. Echte Impfstoffe müssen gekühlt werden, sonst werden sie unwirksam. Diese Ware ist sowieso Schrott.' },
    { t: 'Die Frachtpapiere', e: '📑', x: 'Absender: eine Briefkastenfirma. Kein Zulassungsstempel – echte Impfstoffe werden streng geprüft und zugelassen.' },
  ] },
  iallerg_0: { type: 'collect', item: 'Zutat', color: '#e9c46a', goal: 'Prüf die Zutaten in Ramóns Küche', cards: [
    { t: 'Erdnussöl', e: '🥜', x: 'Im Soßentopf: Erdnussöl. Schon winzige Mengen können bei einer Erdnussallergie lebensgefährlich sein.' },
    { t: 'Speisekarte', e: '📋', x: 'Auf der Karte fehlt der Hinweis „enthält Erdnuss“. In der EU müssen 14 Hauptallergene gekennzeichnet werden – auch im Restaurant.' },
    { t: 'Lieferschein', e: '🚚', x: 'Von „Big Burrito Catering“. Ramón hat die Soße gar nicht selbst gemacht – jemand anderes hat das Öl hineingemischt!' },
  ] },
  fpcr_1: { type: 'pcr', label: 'Thermocycler zeigen', goal: 'Zeig dem Polizeichef am Tatort, wie die PCR funktioniert' },
  fgel_0: { type: 'gel', label: 'Gelkammer testen', goal: 'Teste Volts alte Gelkammer in seiner Wohnung' },
  ffinger_1: { lab: 'lab_str', type: 'escape', n: 2, cols: { shirt: '#111111', skin: '#e0ac69', hair: '#2b1b12', pants: '#111111' }, goal: 'Luckys Leute wollen das Gutachten – bring es ins Gericht!', startMsg: 'Luckys Leute wollen dein Gutachten! Bring es ins Gericht nach Coral Gables!', cards: [
    { t: 'Vor dem Gerichtssaal', q: 'Warum ist ein genetischer Fingerabdruck allein noch kein Beweis für eine Tat?', o: ['*Er zeigt nur, dass die DNA am Tatort war – nicht, wann und wie sie dorthin kam.', 'Weil DNA-Tests immer falsch sind.', 'Weil Richter keine Biologie verstehen.'], x: 'DNA kann auch übertragen worden sein. Gerichte prüfen darum alle Beweise zusammen.' },
  ] },
  fcrispr_1: { lab: 'lab_crispr', type: 'photo', item: 'Beweisfoto', goal: 'Fotografiere Gene Kings Werbeversprechen', cards: [
    { t: 'Schild „Superkräfte zum Mitnehmen“', e: '🦸', x: 'CRISPR verändert Gene in einzelnen Zellen. „Superkräfte“ für Erwachsene aus der Spritze sind reine Fantasie.' },
    { t: 'Kit „Nie wieder krank“', e: '🧪', x: 'Echte CRISPR-Therapien gibt es – z. B. gegen die Sichelzellkrankheit. Sie werden aber in Kliniken jahrelang getestet, nicht am Ocean Drive verkauft.' },
    { t: 'Plakat „Designer-Babys“', e: '👶', x: 'Eingriffe in Keimzellen und Embryonen würden an alle Nachkommen vererbt. In Deutschland verbietet das Embryonenschutzgesetz solche Eingriffe.' },
  ] },
  fethik_0: { type: 'sneak', n: 3, cols: { shirt: '#06d6a0', skin: '#f1c27d', hair: '#111111', pants: '#2b2d42' }, goal: 'Schleich dich bei MyRoots ins Aktenarchiv', startMsg: 'MyRoots hat Wachpersonal. Schleich dich ins Archiv!', cards: [
    { t: 'Im Archiv', q: 'Auf einer Akte steht „Rote Gentechnik“. Was ist damit gemeint?', o: ['*Gentechnik in der Medizin, z. B. Insulin aus Bakterien.', 'Gentechnik bei Pflanzen.', 'Gentechnik in der Industrie.'], x: 'Rot = Medizin, Grün = Landwirtschaft/Pflanzen, Weiß = Industrie (z. B. Enzyme für Waschmittel).' },
  ] },
  rkern_0: { type: 'photo', item: 'Beweisfoto', goal: 'Dokumentiere den Tatort in der verlassenen Klinik', cards: [
    { t: 'Das aufgebrochene Gerät', e: '🔧', x: 'Ein altes Bestrahlungsgerät aus der Krebstherapie. Darin saß eine Cäsium-137-Quelle – sie sendet Gamma-Strahlung aus.' },
    { t: 'Das Warnschild', e: '☢', x: 'Das Strahlenwarnzeichen (Trefoil): Die Diebe haben es ignoriert. Wer die Kapsel öffnet, verteilt radioaktiven Staub.' },
    { t: 'Fußspuren', e: '👣', x: 'Spuren führen zum Hafen. Die Diebe wussten nicht, was sie da tragen – oder es war ihnen egal.' },
  ] },
  rhwz_1: { type: 'escape', n: 2, cols: { shirt: '#6c757d', skin: '#e0ac69', hair: '#111111', pants: '#3a3a3a' }, goal: 'Big Als Leute jagen dich – bring den Bericht ins Strahlenlabor!', startMsg: 'Big Als Schrottplatz-Jungs wollen die Proben zurück! Ab ins Strahlenlabor!', cards: [
    { t: 'Laborchefin', q: '„Big Al sagt, das Zeug strahlt ja nur noch halb so stark wie früher – also ungefährlich.“ Stimmt das?', o: ['*Nein – halb so stark kann immer noch gefährlich viel sein.', 'Ja, nach einer Halbwertszeit ist alles harmlos.', 'Ja, Strahlung hört nach einem Jahr auf.'], x: 'Nach einer Halbwertszeit ist die Hälfte noch da. Ob es gefährlich ist, hängt von der Aktivität und der Strahlungsart ab.' },
  ] },
  rakw_0: { type: 'reactor', label: 'Reaktor steuern', goal: 'Bring den Reaktor im Leitstand wieder auf Leistung' },
  rbombe_0: { lab: 'lab_chain', type: 'photo', item: 'Beweisfoto', goal: 'Fotografiere Kabooms „Beweise“ im Museum', cards: [
    { t: 'Vitrine „Trinity“', e: '🏜', x: 'Am 16. Juli 1945 zündeten die USA in New Mexico die erste Atombombe („Trinity“). Kaboom behauptet, er habe „Originalteile“ – sie sind aus Plastik.' },
    { t: 'Tafel „Hiroshima und Nagasaki“', e: '🕊', x: 'Am 6. und 9. August 1945 zerstörten zwei Atombomben die japanischen Städte. Bis Ende 1945 starben weit über 100.000 Menschen – viele später an den Strahlenfolgen.' },
    { t: 'Kabooms „Uran-Kanister“', e: '🛢', x: 'Gelb angemalt, mit Aufkleber „Waffen-Uran“. Der Geigerzähler zeigt nur Hintergrundstrahlung. Fälschung.' },
  ] },
  // ================= ZELLBIOLOGIE (Bio) =================
  zmikro_0: { type: 'collect', guardAt: 2, guardName: 'Der Koch', guardMsg: 'Der Koch von Green Patty: „Raus aus meiner Küche!“ – er kommt mit dem Pfannenwender auf dich zu!', guardCols: { shirt: '#ffffff', skin: '#c68e64', hair: '#111111', pants: '#2b2d42' }, item: 'Burger-Probe', color: '#8ac926', goal: 'Hol drei Burger-Proben aus der Küche von Green Patty', cards: [
    { t: 'Probe 1: Patty aus dem Kühlhaus', q: 'Auf der Packung steht „Spinat & Kartoffel“. Welche Zellbestandteile müsstest du in Spinatzellen sehen?', o: ['*Zellwände und grüne Chloroplasten', 'Nur Zellkerne', 'Muskelfasern'], x: 'Spinatblätter sind voller Chloroplasten – die machen sie grün.' },
    { t: 'Probe 2: Hackmasse aus der Schüssel', q: 'In der Masse ist eine rosa Faser. Was wäre der Beweis, dass es Fleisch ist?', o: ['*Zellen ohne Zellwand, z. B. lange Muskelfasern mit mehreren Zellkernen', 'Zellen mit dicker Zellwand', 'Grüne Chloroplasten'], x: 'Tierzellen haben keine Zellwand. Muskelfasern sind riesige Zellen mit vielen Kernen.' },
    { t: 'Probe 3: Kartoffelpüree', q: 'Kartoffelzellen enthalten viele Körnchen, die sich mit Iodlösung blau-schwarz färben. Was ist das?', o: ['*Stärke – der Speicherstoff der Pflanze', 'Fett', 'Eiweiß'], x: 'Iod-Kaliumiodid-Lösung ist der Nachweis für Stärke.' },
  ] },
  zmikro_1: { type: 'lab_micro', label: 'Mikroskop einschalten', goal: 'Untersuche die Proben unter dem Mikroskop' },
  zorgan_0: { type: 'sneak', n: 3, cols: { shirt: '#3d405b', skin: '#e0ac69', hair: '#111111', pants: '#222222' }, goal: 'Schleich dich an Don Golgis Lagerarbeitern vorbei in die Halle', startMsg: 'Die Lagerarbeiter von Golgi Logistics schieben Wache. Bleib aus ihren Blicken!', cards: [
    { t: 'Das Schild am Kraftraum', q: 'Am Generatorraum steht „MITO“. Warum passt der Codename?', o: ['*Mitochondrien liefern die Energie der Zelle – wie ein Kraftwerk.', 'Mitochondrien lagern Abfall.', 'Mitochondrien steuern die Zelle.'], x: 'In den Mitochondrien läuft die Zellatmung: Aus Nährstoffen und Sauerstoff wird nutzbare Energie (ATP).' },
    { t: 'Das Chefbüro', q: 'Über Don Golgis Büro steht „NUKLEUS – hier liegen alle Pläne“. Welcher Zellbestandteil ist gemeint?', o: ['*Der Zellkern mit der DNA', 'Die Vakuole', 'Die Zellwand'], x: 'Im Zellkern liegen die Baupläne (Gene) für alle Proteine der Zelle.' },
  ] },
  zorgan_1: { type: 'lab_cell', label: 'Zellplan auswerten', goal: 'Rekonstruiere im Zollbüro den Weg durch die Zelle' },
  zmembran_0: { type: 'chase', loot: 120, lootWhy: '– Ricks CellPass-Einnahmen', who: 'Slick Rick', goal: 'Schnapp dir Slick Rick!', cols: { shirt: '#ffbe0b', skin: '#f1c27d', hair: '#e0c068', pants: '#3a86ff' }, cards: [
    { t: 'Slick Rick', q: '„CellPass schießt direkt durch die Zellmembran – wie durch Luft!“', o: ['Stimmt', '*Gelogen'], x: 'Gelogen: Die Membran ist eine Lipid-Doppelschicht. Große Eiweiße kommen nicht einfach hindurch.' },
    { t: 'Slick Rick', q: '„Sauerstoff kommt ganz von allein in deine Zellen.“', o: ['*Stimmt', 'Gelogen'], x: 'Stimmt: O₂ ist klein und ungeladen und diffundiert direkt durch die Lipidschicht.' },
    { t: 'Slick Rick', q: '„Die Zellmembran ist eine feste Mauer, durch die gar nichts geht.“', o: ['Stimmt', '*Gelogen'], x: 'Gelogen: Sie ist selektiv permeabel – manche Stoffe kommen durch, andere nur über Transportproteine.' },
  ] },
  zmembran_1: { type: 'lab_membrane', label: 'Membranmodell bauen', goal: 'Bau in der Apotheke ein Membranmodell' },
  zosmose_0: { type: 'smash', loot: 70, lootWhy: '– aus der Kasse der Salz-Brüder', kind: 'crate', color: '#caf0f8', n: 3, item: 'Salzwasser-Kanister', cardHead: 'In der Salzpfütze', heat: 'vandal', goal: 'Zerleg die Salzwasser-Kanister der Salz-Brüder', startMsg: 'Die Salz-Brüder sind beim Mittagessen. Ihre Sprühkanister stehen hinter dem Stand – zerleg sie! (Das gibt Ärger mit der Polizei …)', cards: [
    { t: 'Kanister 1', q: 'Auf dem Etikett: „5 % Salz“. In Salatzellen sind deutlich weniger Teilchen gelöst. Wohin wandert das Wasser?', o: ['*Aus den Salatzellen nach außen', 'Von außen in die Salatzellen', 'Gar nicht'], x: 'Wasser strömt durch die Membran zur Seite mit mehr gelösten Teilchen – Osmose.' },
    { t: 'Kanister 2', q: 'Ein Salz-Bruder hat notiert: „Mit Zucker klappt’s auch.“ Stimmt das?', o: ['*Ja – jede konzentrierte Lösung entzieht den Zellen Wasser.', 'Nein, nur Salz wirkt.', 'Nein, Zucker macht den Salat knackiger.'], x: 'Entscheidend ist die Konzentration gelöster Teilchen, nicht welcher Stoff es ist.' },
    { t: 'Kanister 3', q: 'Kann Mama Lupe ihren schlappen Salat retten?', o: ['*Ja – in frischem Wasser nehmen die Zellen wieder Wasser auf und werden prall.', 'Nein, der Salat ist für immer kaputt.', 'Nur mit noch mehr Salz.'], x: 'Solange die Zellen leben, ist der Wasserverlust umkehrbar.' },
  ] },
  zosmose_1: { type: 'lab_osmosis', label: 'Osmose-Versuch starten', goal: 'Untersuche im Strandlabor die Osmose' },
  // ================= STATIONEN DES LEBENS (Bio) =================
  lniere_0: { type: 'tail', who: 'Der Organvermittler', car: 'sedan', color: '#111111', goal: 'Beschatte den Wagen des Organvermittlers und hör mit!', cards: [
    say('Der Vermittler am Handy', 'Die Dialyse-Leute sind perfekte Kunden – die Niere filtert nicht mehr, die sind verzweifelt.', true, 'Leider wahr: Ohne funktionierende Nieren reichern sich Giftstoffe wie Harnstoff im Blut an – Dialyse ist anstrengend und zeitaufwendig.'),
    say('Der Vermittler am Handy', 'Wer eine Niere verkauft, merkt gar nichts – man hat ja zwei.', false, 'Gelogen: Eine gesunde Niere reicht zwar zum Leben, aber eine Organentnahme ist eine große Operation. Auf dem Schwarzmarkt gibt es weder Voruntersuchung noch Nachsorge.'),
    say('Der Vermittler am Handy', 'Passt doch jede Niere – Niere ist Niere.', false, 'Gelogen: Blutgruppe und Gewebemerkmale müssen passen, sonst stößt das Immunsystem das Organ ab.'),
  ] },
  lniere_1: { type: 'lab_kidney', label: 'Nierenmodell öffnen', goal: 'Untersuche im Nierenzentrum das Nierenmodell' },
  lhandel_0: { type: 'photo', guardAt: 2, guardName: 'Ein Wachmann der Bande', guardMsg: 'Wachmann: „Hier wird nicht fotografiert!“ – er kommt auf dich zu!', guardCols: { shirt: '#222222', skin: '#d9a77c', hair: '#111111', pants: '#222222' }, item: 'Beweisfoto', goal: 'Fotografiere die illegale Container-Klinik', cards: [
    { t: 'Der „Wartebereich“', e: '🪑', x: 'Pritschen und eine Liste mit Namen und Blutgruppen. Bei legalen Spenden prüft ein Labor Blutgruppe, Gewebemerkmale und Krankheiten – hier wird nur kassiert.' },
    { t: 'Der Kühlcontainer', e: '🧊', x: 'Leere Transportboxen und ein Stromaggregat. Organe überstehen gekühlt nur Stunden: Eine Niere etwa 24–36 Stunden, ein Herz nur wenige Stunden.' },
    { t: 'Die Kasse', e: '💵', x: 'Quittungen: Käufer zahlen 80.000 $, „Spender“ bekommen 5.000 $. Den Rest kassiert die Bande. Organhandel ist Ausbeutung – und in Deutschland strafbar.' },
  ] },
  lhandel_1: { lab: 'lab_match', type: 'escape', n: 2, cols: { shirt: '#222222', skin: '#d9a77c', hair: '#111111', pants: '#222222' }, speed: 5.4, goal: 'Die Wachleute sind hinter dir her – flieh zum Transplantationszentrum!', startMsg: '„Da ist der mit der Kamera!“ Die Wachleute haben dich gesehen – renn zum Transplantationszentrum!', cards: [
    { t: 'Was hast du gesehen?', q: 'Auf der Kundenliste der Bande: „Blutgruppe egal“. Warum ist das lebensgefährlich?', o: ['*Bei unpassender Blutgruppe greift das Immunsystem das Organ sofort an.', 'Weil Blutgruppen nur bei Kindern wichtig sind.', 'Es ist nicht gefährlich.'], x: 'Antikörper gegen fremde Blutgruppenmerkmale führen zu einer heftigen Abstoßung.' },
  ] },
  ltod_0: { type: 'collect', guardAt: 2, guardName: 'Ein Flyer-Verteiler', guardMsg: '„Finger weg von unseren Plakaten!“ – ein Flyer-Verteiler der Bande stürmt auf dich zu!', guardCols: { shirt: '#6a4c93', skin: '#e0ac69', hair: '#111111', pants: '#222222' }, item: 'Fake-Flyer', color: '#ffbe0b', goal: 'Reiß die Fake-Flyer von Dr. Ersatzteil ab', cards: [
    { t: 'Flyer 1', q: '„Wer einen Organspendeausweis hat, wird im Krankenhaus nicht mehr gerettet!“ Stimmt das?', o: ['Stimmt', '*Gelogen'], x: 'Gelogen: Ziel jeder Behandlung ist immer, das Leben zu retten. Erst wenn der Hirntod festgestellt ist, wird überhaupt über eine Spende gesprochen.' },
    { t: 'Flyer 2', q: '„Ärzte erklären Koma-Patienten einfach für tot!“ Stimmt das?', o: ['Stimmt', '*Gelogen'], x: 'Gelogen: Koma und Hirntod sind etwas völlig anderes. Der Hirntod wird nach strengen Richtlinien von zwei unabhängigen Fachärzten festgestellt.' },
    { t: 'Flyer 3', q: '„Der Hirntod ist endgültig – niemand wacht daraus auf.“ Moment – dieser Satz stimmt ja!', o: ['*Stimmt', 'Gelogen'], x: 'Stimmt – und genau deshalb ist der Hirntod als Tod des Menschen anerkannt. Die Bande hat den Satz wohl aus Versehen gedruckt.' },
  ] },
  ltod_1: { type: 'lab_braindeath', label: 'Diagnostik starten', goal: 'Lerne auf der Intensivstation die Hirntoddiagnostik kennen' },
  lspende_0: { type: 'chase', loot: 150, lootWhy: '– Dr. Ersatzteils „Anzahlungen“ (gehen an die Opferhilfe)', who: 'Dr. Ersatzteil', goal: 'Schnapp dir Dr. Ersatzteil!', cols: { shirt: '#ffffff', skin: '#f1c27d', hair: '#d0d0d0', pants: '#111111' }, cards: [
    say('Dr. Ersatzteil', 'Die Warteliste ist manipuliert – da kommen nur Promis dran.', false, 'Gelogen: Eurotransplant vergibt Organe nach festen medizinischen Regeln (Dringlichkeit, Passung, Wartezeit). Nach Skandalen um 2012 wurden die Kontrollen deutlich verschärft.'),
    say('Dr. Ersatzteil', 'In Deutschland warten über 8.000 Menschen auf ein Organ.', true, 'Stimmt – und genau diesen Mangel nutzen Organhändler aus.'),
    say('Dr. Ersatzteil', 'Meine „Spender“ machen das freiwillig – die wollen das Geld.', false, 'Gelogen: Wer aus Armut ein Organ verkauft, entscheidet nicht frei. Darum ist Organhandel verboten – zum Schutz der Schwächsten.'),
  ] },
  lspende_1: { type: 'lab_donation', label: 'Infoabend starten', goal: 'Besuch die Infoveranstaltung zur Organspende' },
  // ================= PFLANZEN & BLÜTEN (Bio) =================
  pbau_0: { type: 'collect', guardAt: 2, guardName: 'Ein Gärtner von Los Raíces', guardMsg: '„Finger weg von unserer Ware!“ – ein Gärtner von Los Raíces kommt mit der Heckenschere auf dich zu!', guardCols: { shirt: '#606c38', skin: '#a0704a', hair: '#111111', pants: '#283618' }, item: 'Jungpflanze', color: '#52b788', goal: 'Hol die geklauten Jungpflanzen aus dem Lager zurück', cards: [
    { t: 'Pflanze 1: Zwergpalme', q: 'Die Wurzeln wurden abgeschnitten, die Blätter hängen. Warum?', o: ['*Ohne Wurzeln kann die Pflanze kein Wasser mehr aufnehmen.', 'Weil die Palme müde ist.', 'Weil Palmen keine Wurzeln brauchen.'], x: 'Die Blätter verdunsten weiter Wasser – aber es kommt keines mehr nach.' },
    { t: 'Pflanze 2: Bonsai', q: 'Auf dem Etikett: „Täglich gießen, aber nicht in Staunässe stellen.“ Warum schadet Staunässe?', o: ['*Die Wurzeln bekommen keinen Sauerstoff mehr und faulen.', 'Weil Wasser die Blätter verbrennt.', 'Staunässe schadet nicht.'], x: 'Auch Wurzelzellen atmen – sie brauchen Luft im Boden.' },
    { t: 'Pflanze 3: Fächerpalme', q: 'Die Bande hat sie in einen dunklen Container gestellt. Was fehlt ihr dort?', o: ['*Licht für die Fotosynthese', 'Wind für die Blüten', 'Nichts'], x: 'Ohne Licht kann die Pflanze keinen Traubenzucker herstellen.' },
  ] },
  pbau_1: { type: 'lab_xylem', label: 'Selleriestangen-Versuch', goal: 'Untersuche im Gewächshaus den Wassertransport' },
  pbluete_0: { type: 'sneak', n: 3, cols: { shirt: '#4361ee', skin: '#f1c27d', hair: '#5a3825', pants: '#222222' }, goal: 'Schleich dich an Rosas Gärtnern vorbei hinter das Gewächshaus', startMsg: 'Rosas Gärtner laufen zwischen den Beeten herum. Bleib aus ihren Blicken!', cards: [
    { t: 'Die Wanne hinter dem Gewächshaus', q: 'Hinter dem Gewächshaus stehen Wannen mit blauer Flüssigkeit, darin weiße Rosen. Was ist hier los?', o: ['*Die Rosen saugen gefärbtes Wasser auf – die Farbe gelangt in die Blüten.', 'Die Rosen werden gewaschen.', 'Das ist Dünger für blaue Blüten.'], x: 'Blaue Rosen gibt es in der Natur nicht – Rosen fehlt das Gen für blauen Farbstoff.' },
    { t: 'Der Lieferschein', q: '„500 weiße Rosen, frisch angeschnitten.“ Warum müssen die Stiele frisch angeschnitten sein?', o: ['*Sonst sind die Leitbündel verstopft und die Rose saugt schlecht.', 'Damit sie besser riechen.', 'Damit sie schneller blühen.'], x: 'Darum schneiden Floristen Blumen schräg unter Wasser an.' },
  ] },
  pbluete_1: { type: 'lab_flower', label: 'Rose zerlegen', goal: 'Zerlege in Graces Laden eine der blauen Rosen' },
  pbestaeub_0: { type: 'smash', kind: 'drone', n: 3, r: 5, item: 'Sprühdrohne', cardHead: 'An der Drohne', heat: 'vandal', goal: 'Leg die Sprühdrohnen von AgroMax lahm', startMsg: 'Die Drohnen von AgroMax stehen startklar auf dem Gelände. Hau sie kaputt, bevor sie losfliegen! (Das gibt Ärger mit der Polizei …)', cards: [
    { t: 'Drohne 1: der Tank', q: 'Auf dem Tank steht „Neonikotinoid – verboten“. Was bewirkt das Gift bei Bienen?', o: ['*Es schädigt ihr Nervensystem – sie verlieren Orientierung und finden nicht zum Stock zurück.', 'Es macht sie stärker.', 'Gar nichts.'], x: 'Darum sind mehrere dieser Mittel in der EU im Freiland verboten.' },
    { t: 'Drohne 2: die Flugroute', q: 'Die Drohne sprüht genau zur Apfelblüte. Warum ist das besonders schlimm?', o: ['*Dann sind die meisten Bienen unterwegs, um die Blüten zu bestäuben.', 'Weil die Äpfel dann schon reif sind.', 'Weil im Frühling keine Bienen fliegen.'], x: 'Ohne Bestäubung bleiben die Blüten unfruchtbar.' },
    { t: 'Drohne 3: der Auftrag', q: 'Im Bordcomputer: „Wildblumen am Feldrand mitbesprühen.“ Warum ist das ein Problem?', o: ['*Wildblumen sind Nahrung für Wildbienen, Hummeln und Schmetterlinge.', 'Wildblumen brauchen Gift zum Wachsen.', 'Wildblumen sind Unkraut ohne Nutzen.'], x: 'Blühstreifen helfen Bestäubern – und damit auch den Bauern.' },
  ] },
  pbestaeub_1: { type: 'lab_pollen', label: 'Bienenflug starten', goal: 'Untersuche am Lehrbienenstand die Bestäubung' },
  psamen_0: { type: 'tail', who: 'Mister Seed', car: 'van', color: '#8ac926', goal: 'Beschatte den Lieferwagen von Mister Seed und hör mit!', cards: [
    say('Mister Seed am Handy', 'Mein Super-Saatgut keimt ganz ohne Wasser.', false, 'Gelogen: Ohne Wasseraufnahme (Quellung) beginnt keine Keimung.'),
    say('Mister Seed am Handy', 'Das Zeug liegt schon fünf Jahre im heißen Lager – egal.', false, 'Gelogen, dass das egal ist: Hitze und lange Lagerung können den Keimling im Samen absterben lassen.'),
    say('Mister Seed am Handy', 'Bohnen brauchen zum Keimen eigentlich kein Licht.', true, 'Stimmt – Wasser, Wärme und Sauerstoff reichen. Licht braucht erst die junge Pflanze.'),
  ] },
  psamen_1: { type: 'lab_germ', label: 'Keimschalen ansetzen', goal: 'Teste im Strandlabor die Keimung' },
  // ================= MECHANIK (Physik) =================
  kwfeder_0: { type: 'collect', guardAt: 2, guardName: 'Ein Fischträger', guardMsg: '„Finger weg von den Waagen!“ – ein Fischträger des Fisch-Königs kommt auf dich zu!', guardCols: { shirt: '#0077b6', skin: '#c68e64', hair: '#111111', pants: '#ffffff' }, item: 'Federwaage', color: '#ffd23f', goal: 'Hol drei Federwaagen aus dem Lager des Fisch-Königs', cards: [
    { t: 'Waage 1', q: 'Auf der Skala steht „kg“ – aber eine Federwaage misst eigentlich …', o: ['*die Gewichtskraft in Newton – die kg-Skala ist umgerechnet.', 'direkt die Masse.', 'die Temperatur.'], x: 'Die Feder dehnt sich durch die Gewichtskraft. Für die kg-Skala rechnet man mit g = 9,81 N/kg um.' },
    { t: 'Waage 2', q: 'Die Feder in dieser Waage ist ausgeleiert und dehnt sich zu leicht. Was zeigt sie an?', o: ['*Mehr Kilogramm, als wirklich daliegen', 'Weniger Kilogramm', 'Genau richtig'], x: 'Eine zu weiche Feder dehnt sich zu weit – der Zeiger rutscht zu weit.' },
    { t: 'Waage 3', q: 'Was zeigt ein Kraftpfeil an der Waage an?', o: ['*Angriffspunkt, Richtung und Stärke der Kraft', 'Nur die Farbe der Kraft', 'Die Temperatur'], x: 'Die Pfeillänge steht für den Betrag der Kraft.' },
  ] },
  kwfeder_1: { type: 'lab_spring', label: 'Federn prüfen', goal: 'Prüfe im Physikraum die Federn' },
  kwhebel_0: { type: 'smash', loot: 90, lootWhy: '– aus der Portokasse der Fälscher', kind: 'crate', color: '#f4a261', n: 3, item: 'Kiste mit Fälschungen', cardHead: 'An der Kiste', heat: 'vandal', goal: 'Hebel die Kisten der Fälscherbande auf', startMsg: 'Drin! Drei Kisten mit gefälschten Turnschuhen. Hebel sie auf – das ist Beweismaterial. (Das gibt Ärger mit der Polizei …)', cards: [
    { t: 'Kiste 1', q: 'Der Deckel klemmt. Wo setzt du die Brechstange an?', o: ['*Das kurze Ende unter den Deckel, Druck aufs lange Ende', 'Das lange Ende unter den Deckel', 'In die Mitte'], x: 'Kurzer Lastarm, langer Kraftarm – so brauchst du wenig Kraft.' },
    { t: 'Kiste 2', q: 'Ein Kumpel hält eine kürzere Stange. Muss er mehr oder weniger drücken?', o: ['*Mehr', 'Weniger', 'Gleich viel'], x: 'Kürzerer Kraftarm → größere Kraft nötig.' },
    { t: 'Kiste 3', q: 'Die Stange spart Kraft. Spart sie auch Arbeit?', o: ['*Nein – das lange Ende muss einen längeren Weg gehen.', 'Ja, die Hälfte.', 'Ja, alles.'], x: 'Goldene Regel der Mechanik: Kraft sparen kostet Weg.' },
  ] },
  kwhebel_1: { type: 'lab_lever', label: 'Hebelbank aufbauen', goal: 'Teste in Dieters Werkstatt das Hebelgesetz' },
  kwrolle_0: { type: 'carry', item: 'Seilrollen', icon: '⛓️', color: '#adb5bd', goal: 'Bring die Seilrollen zum Hotel Atlantis', startMsg: 'Rollen und Seil sind gepackt – ab zum Hotel Atlantis!', cards: [
    { t: 'Rollen einpacken', q: 'Wie viele Seilstücke müssten den 4000-N-Tresor mindestens tragen, wenn du 600 N schaffst?', o: ['*7 – also baust du einen Flaschenzug mit 8', '2', '1'], x: '4000 N : 600 N ≈ 6,7 → mindestens 7 tragende Seilstücke.' },
    { t: 'Seil abmessen', q: 'Der Tresor soll 2 m hoch, 8 Seilstücke tragen. Wie viel Seil musst du ziehen?', o: ['*16 m', '2 m', '4 m'], x: 'Zugweg = 8 · 2 m.' },
  ] },
  kwrolle_1: { type: 'lab_pulley', label: 'Flaschenzug einscheren', goal: 'Bau in Rollos Garage den passenden Flaschenzug' },
  kwenergie_0: { type: 'chase', loot: 60, lootWhy: '– der Dieb hatte noch Bargeld', who: 'Der Board-Dieb', goal: 'Schnapp dir den Board-Dieb!', cols: { shirt: '#2b2d42', skin: '#e0ac69', hair: '#ffd23f', pants: '#8d99ae' }, cards: [
    say('Der Board-Dieb', 'Unten in der Halfpipe bin ich am schnellsten – da kriegt mich keiner!', true, 'Stimmt: Unten ist die Lageenergie vollständig in Bewegungsenergie umgewandelt.'),
    say('Der Board-Dieb', 'Wenn ich schwerer wäre, wäre ich unten viel schneller.', false, 'Gelogen: Ohne Reibung ist die Geschwindigkeit unten unabhängig von der Masse.'),
    say('Der Board-Dieb', 'Meine Bremsen werden heiß, weil Energie verschwindet.', false, 'Gelogen: Die Bewegungsenergie wird in Wärme umgewandelt – sie verschwindet nicht.'),
  ] },
  kwenergie_1: { type: 'lab_energy', label: 'Halfpipe-Modell starten', goal: 'Untersuche in der Skatehalle Energie und Leistung' },
  // ================= HAUS- UND NUTZTIERE (Bio) =================
  thund_0: { type: 'tail', who: 'Der Welpen-Händler', car: 'van', color: '#bc6c25', goal: 'Beschatte den Welpen-Transporter und hör mit!', cards: [
    say('Der Händler am Handy', 'Die Welpen sind 8 Wochen alt und kommen aus dem Ausland – passt schon, merkt keiner.', false, 'Illegal: Welpen aus dem Ausland dürfen erst mit etwa 15 Wochen einreisen – nach Tollwutimpfung plus 21 Tagen.'),
    say('Der Händler am Handy', 'Die Käufer wollen Rassehunde. Rassen sind nur durch Zucht entstanden.', true, 'Stimmt: Der Mensch hat Tiere mit gewünschten Merkmalen gezielt verpaart.'),
    say('Der Händler am Handy', 'Hunde sehen wir als Haustier, aber eigentlich stammen sie vom Fuchs ab.', false, 'Falsch: Alle Hunde stammen vom Wolf ab.'),
  ] },
  thund_1: { type: 'lab_dog', label: 'Zucht-Simulator starten', goal: 'Züchte im Tierheim-Simulator aus Wölfen zahme Hunde' },
  trind_0: { type: 'sneak', n: 3, cols: { shirt: '#ffffff', skin: '#e0ac69', hair: '#333333', pants: '#1d3557' }, goal: 'Schleich dich an den Molkerei-Arbeitern vorbei zum Milchtank', startMsg: 'Arbeiter der Molkerei patrouillieren auf dem Hof. Bleib aus ihren Blicken!', cards: [
    { t: 'Der Wasserschlauch', q: 'Am Milchtank hängt ein Wasserschlauch. Wie kann man gestreckte Milch nachweisen?', o: ['*Über die Dichte – Wasser ist leichter als Milch.', 'Am Geruch', 'Gar nicht'], x: 'Mit einer Milchspindel (Aräometer) misst man die Dichte.' },
    { t: 'Der Stallplan', q: 'Auf dem Plan steht: „Kühe ohne Kalb – keine Milch“. Stimmt das?', o: ['*Ja – eine Kuh gibt erst nach der Geburt eines Kalbs Milch.', 'Nein, Kühe geben immer Milch.', 'Nur Bio-Kühe brauchen ein Kalb.'], x: 'Wie bei allen Säugetieren ist die Milch eigentlich für das Junge gedacht.' },
  ] },
  trind_1: { type: 'lab_rumen', label: 'Kuh-Modell öffnen', goal: 'Verfolge bei der Tierärztin das Gras und teste die Milch' },
  thuhn_0: { type: 'collect', guardAt: 2, guardName: 'Der Lagerarbeiter', guardMsg: '„He! Die Kartons bleiben hier!“ – der Lagerarbeiter kommt auf dich zu!', guardCols: { shirt: '#e76f51', skin: '#c68e64', hair: '#111111', pants: '#264653' }, item: 'Eierkarton', color: '#fefae0', goal: 'Hol drei Eierkartons aus dem Lager des Großhändlers', cards: [
    { t: 'Karton 1', q: 'Auf dem Karton steht „Bio“, auf dem Lieferschein „Haltungsform 3“. Was heißt 3?', o: ['*Käfig- bzw. Kleingruppenhaltung', 'Bio', 'Freiland'], x: '0 Bio, 1 Freiland, 2 Boden, 3 Käfig/Kleingruppe.' },
    { t: 'Karton 2', q: 'Kann man ein Bio-Ei an der Farbe der Schale erkennen?', o: ['*Nein – die Schalenfarbe hängt von der Hühnerrasse ab.', 'Ja, Bio-Eier sind braun.', 'Ja, Bio-Eier sind weiß.'], x: 'Weiße und braune Eier gibt es in jeder Haltungsform.' },
    { t: 'Karton 3', q: 'Gibt es im Lager einen Hahn?', o: ['*Wohl nicht nötig – Hennen legen auch ohne Hahn Eier.', 'Ja, ohne Hahn keine Eier.', 'Nur für braune Eier.'], x: 'Ohne Hahn sind die Eier unbefruchtet.' },
  ] },
  thuhn_1: { type: 'lab_egg', label: 'Eier untersuchen', goal: 'Untersuche die Eier im Eierlabor' },
  // ================= HUMANGENETIK (Bio) =================
  hgstamm_0: { type: 'chase', loot: 120, lootWhy: '– Rico hatte Vorschuss-Geld dabei', who: 'Rico „Alvarez“', goal: 'Schnapp dir Rico, bevor er abhaut!', cols: { shirt: '#e9c46a', skin: '#c68e64', hair: '#111111', pants: '#2b2d42' }, cards: [
    say('Rico', 'Ich habe die Augenfarbe von Don – das beweist alles!', false, 'Gelogen: Augenfarbe wird von vielen Genen bestimmt und ist in der Bevölkerung häufig – das beweist gar nichts.'),
    say('Rico', 'Ein Kind bekommt die Hälfte seiner Chromosomen von der Mutter, die andere vom Vater.', true, 'Stimmt: je 23 Chromosomen aus Eizelle und Spermium.'),
    say('Rico', 'Wenn Don die Strähne hat, muss jedes seiner Kinder sie auch haben.', false, 'Falsch: Ist Don mischerbig (Aa), bekommt jedes Kind die Strähne nur mit 50 % Wahrscheinlichkeit.'),
  ] },
  hgstamm_1: { type: 'lab_pedigree', label: 'Stammbaum ausrollen', goal: 'Untersuche im Notariat den Stammbaum der Alvarez' },
  hgkaryo_0: { type: 'sneak', n: 3, cols: { shirt: '#7209b7', skin: '#e0ac69', hair: '#222222', pants: '#111111' }, goal: 'Schleich dich an den GenoMagic-Leuten vorbei zum Aktenschrank', startMsg: 'Die „Berater“ von GenoMagic laufen durchs Büro. Bleib aus ihren Blicken!', cards: [
    { t: 'Der Werbeflyer', q: '„Unser Test zeigt Ihr Talent für Fußball!“ Geht das mit einem Karyogramm?', o: ['*Nein – ein Karyogramm zeigt Zahl und Form der Chromosomen, keine Talente.', 'Ja, auf Chromosom 10.', 'Ja, am Y-Chromosom.'], x: 'Talente hängen von sehr vielen Genen und vor allem von Übung und Umwelt ab.' },
    { t: 'Die Kundenliste', q: 'Alle 300 Kunden haben „46,XX“ bekommen – auch Männer. Was ist daran verdächtig?', o: ['*Männer haben XY – der Befund kann nicht stimmen.', 'Nichts.', 'Männer haben 48 Chromosomen.'], x: 'Ein echtes Labor würde bei Männern XY finden.' },
  ] },
  hgkaryo_1: { type: 'lab_karyo', label: 'Karyogramme auswerten', goal: 'Werte im Genetik-Labor die echten Karyogramme aus' },
  hgerb_0: { type: 'carry', item: 'Wundersamen', icon: '🌸', color: '#ffafcc', goal: 'Bring die Wundersamen ins Gewächshaus', startMsg: 'Die Samen sind eingepackt – ab ins Gewächshaus!', cards: [
    { t: 'Packung lesen', q: 'Auf der Packung steht: „Aus Rosa × Rosa – garantiert reinerbig“. Was stimmt daran nicht?', o: ['*Aus rosa × rosa entstehen rot, rosa und weiß.', 'Rosa ist dominant.', 'Nichts.'], x: '1 : 2 : 1-Aufspaltung in der F2.' },
    { t: 'Preis prüfen', q: 'Eine Packung rot-weiß-gekreuzter Samen ergäbe auch nur rosa Blüten. Warum muss man diese jedes Jahr neu kaufen?', o: ['*Die rosa Pflanzen spalten in der nächsten Generation wieder auf.', 'Weil Samen verderben.', 'Muss man nicht.'], x: 'Genauso ist es bei vielen Hybrid-Samen im Gartenmarkt.' },
  ] },
  hgerb_1: { type: 'lab_wunder', label: 'Kreuzungsbeet anlegen', goal: 'Kreuze im Gewächshaus Wunderblumen' },
  hgmuko_0: { type: 'tail', who: 'Dr. Miracle', car: 'luxury', color: '#9d4edd', goal: 'Beschatte den Wagen von „Dr. Miracle“ und hör mit!', cards: [
    say('Dr. Miracle am Handy', 'Mein Spray spült die kaputten Gene einfach aus der Lunge.', false, 'Unsinn: Das veränderte Gen steckt in jeder Körperzelle – ein Spray kann es nicht „ausspülen“.'),
    say('Dr. Miracle am Handy', 'Die Leute sollen ihre Medikamente absetzen, sonst wirkt mein Spray nicht.', false, 'Gefährliche Lüge: Wer Therapien absetzt, riskiert schwere Lungeninfektionen.'),
    say('Dr. Miracle am Handy', 'Mukoviszidose ist angeboren – die Eltern sind meist selbst gesund.', true, 'Stimmt: Meist sind beide Eltern gesunde Überträger.'),
  ] },
  hgmuko_1: { type: 'lab_sweat', label: 'Schweißtest starten', goal: 'Teste in der Ambulanz Schweiß und „Heilsalz“' },
  // ================= BEWEGUNGSAPPARAT (Bio) =================
  bskel_0: { type: 'chase', loot: 80, lootWhy: '– der Kurier hatte Bargeld dabei', who: 'Der Röntgen-Kurier', goal: 'Schnapp dir den Kurier mit den gefälschten Bildern!', cols: { shirt: '#adb5bd', skin: '#e0ac69', hair: '#5c4a32', pants: '#212529' }, cards: [
    say('Der Kurier', 'Ein Knochen ist doch nur totes Kalkzeug.', false, 'Falsch: Knochen sind lebendes Gewebe mit Zellen, Blutgefäßen und Nerven – darum können sie heilen.'),
    say('Der Kurier', 'Der Schädel schützt das Gehirn – darum kauft keiner einen Schädelbruch ohne Bild.', true, 'Stimmt: Schutz ist eine Hauptaufgabe des Skeletts.'),
    say('Der Kurier', 'Ein gebrochener Knochen braucht zum Heilen nur einen Tag.', false, 'Gelogen: Ein Knochenbruch braucht meist mehrere Wochen.'),
  ] },
  bskel_1: { type: 'lab_xray', label: 'Röntgenbilder auflegen', goal: 'Prüf in der Radiologie die Röntgenbilder' },
  bgelenk_0: { type: 'tail', who: 'Robo-Copy', car: 'van', color: '#6c757d', goal: 'Beschatte den Lieferwagen von Robo-Copy und hör mit!', cards: [
    say('Der Fahrer am Handy', 'Die Schulter der Prothese bauen wir als einfaches Scharnier – reicht doch.', false, 'Reicht nicht: Ein Scharnier kann nur auf und zu. Die Schulter braucht ein Kugelgelenk.'),
    say('Der Fahrer am Handy', 'In ein echtes Gelenk gehört Schmiere – sonst reibt Knochen auf Knochen.', true, 'Stimmt: Gelenkschmiere und Knorpel verringern die Reibung.'),
    say('Der Fahrer am Handy', 'Bänder verbinden Muskeln mit Knochen.', false, 'Falsch: Das machen Sehnen. Bänder verbinden Knochen mit Knochen.'),
  ] },
  bgelenk_1: { type: 'lab_joint', label: 'Gelenkmodelle testen', goal: 'Teste in der Werkstatt die Gelenke' },
  bmuskel_0: { type: 'collect', guardAt: 2, guardName: 'Iron Ivans Türsteher', guardMsg: '„Raus hier!“ – Iron Ivans Türsteher kommt auf dich zu!', guardCols: { shirt: '#111111', skin: '#c68e64', hair: '#111111', pants: '#111111' }, item: 'Wettschein', color: '#ffd23f', goal: 'Hol drei Wettscheine aus Iron Ivans Hinterzimmer', cards: [
    { t: 'Schein 1', q: 'Auf dem Schein: „Ivan gewinnt in 3 Sekunden“. Welcher Muskel arbeitet beim Armdrücken vor allem?', o: ['*Der Bizeps (Beuger) – zusammen mit Schulter- und Unterarmmuskeln', 'Der Wadenmuskel', 'Gar keiner'], x: 'Beim Armdrücken versucht man, den Arm des Gegners wegzudrücken – dazu beugt man im Ellenbogen und dreht in der Schulter.' },
    { t: 'Schein 2', q: 'Am Rand notiert: „Polster unter den Ellenbogen!“ Was verändert sich dadurch?', o: ['*Der Drehpunkt – und damit die Hebelverhältnisse', 'Die Muskelfarbe', 'Nichts'], x: 'Ein anderer Drehpunkt verändert Kraft- und Lastarm.' },
    { t: 'Schein 3', q: 'Big Mo hat Muskelkater. Was steckt dahinter?', o: ['*Winzige Verletzungen in den Muskelfasern nach ungewohnter Belastung', 'Ein gebrochener Knochen', 'Ein ausgekugeltes Gelenk'], x: 'Die Fasern reparieren sich in ein paar Tagen.' },
  ] },
  bmuskel_1: { type: 'lab_arm', label: 'Armmodell starten', goal: 'Untersuche im Gym den Arm' },
  // ================= BIOMOLEKÜLE (Bio) =================
  bmkh_0: { type: 'collect', guardAt: 2, guardName: 'Der Lagerverwalter', guardMsg: '„Finger weg vom Honig!“ – der Lagerverwalter kommt auf dich zu!', guardCols: { shirt: '#ffb703', skin: '#e0ac69', hair: '#5c4a32', pants: '#023047' }, item: 'Honigglas', color: '#ffb703', goal: 'Hol drei Honiggläser aus dem Lager', cards: [
    { t: 'Glas 1', q: 'Auf einem Fass steht „Stärkesirup – 200 Liter“. Wozu braucht ein Honighändler das?', o: ['*Zum Strecken: Sirup ist billig und süß.', 'Zum Füttern der Bienen im Lager.', 'Zum Putzen.'], x: 'Honig ist teuer – Sirup kostet nur einen Bruchteil.' },
    { t: 'Glas 2', q: 'Welcher Nachweis zeigt Stärke?', o: ['*Iod-Kaliumiodid-Lösung (blau-schwarz)', 'Biuret (violett)', 'Fettfleck'], x: 'Echter Honig enthält keine Stärke.' },
    { t: 'Glas 3', q: 'Honig ist so dickflüssig, weil …', o: ['*… er sehr viel gelösten Zucker und wenig Wasser enthält.', '… Bienen Klebstoff zugeben.', '… er Fett enthält.'], x: 'Honig enthält nur etwa 17–20 % Wasser.' },
  ] },
  bmkh_1: { type: 'lab_sugar', label: 'Reagenzgläser aufstellen', goal: 'Untersuche den Honig mit Nachweisreaktionen' },
  bmfett_0: { type: 'tail', who: 'Der Öl-Laster', car: 'pickup', color: '#606c38', goal: 'Beschatte den Öl-Laster und hör mit!', cards: [
    say('Der Fahrer am Handy', 'Wir kippen grünen Farbstoff ins Sonnenblumenöl – dann sieht es aus wie Olivenöl.', false, 'Betrug: Die Farbe kommt bei echtem Olivenöl von Chlorophyll und Carotinoiden, nicht aus der Flasche.'),
    say('Der Fahrer am Handy', 'Öle sind flüssig, weil ihre Fettsäuren Knicke haben.', true, 'Stimmt: Ungesättigte Fettsäuren mit Doppelbindungen haben Knicke.'),
    say('Der Fahrer am Handy', 'Fett und Wasser mischen sich, wenn man lange genug rührt.', false, 'Falsch: Fett ist wasserabweisend (hydrophob) – ohne Emulgator trennt es sich wieder.'),
  ] },
  bmfett_1: { type: 'lab_fat', label: 'Molekülbaukasten öffnen', goal: 'Baue Fette und teste die Öle' },
  bmprot_0: { type: 'chase', loot: 150, lootWhy: '– Einnahmen aus dem Pulververkauf', who: 'Der MegaMuscle-Dealer', goal: 'Schnapp dir den MegaMuscle-Verkäufer!', cols: { shirt: '#ef476f', skin: '#c68e64', hair: '#111111', pants: '#073b4c' }, cards: [
    say('Der Verkäufer', 'Ohne Pulver wachsen bei Jugendlichen keine Muskeln.', false, 'Falsch: Training und normale, ausgewogene Ernährung reichen fast immer.'),
    say('Der Verkäufer', 'Eiweiß besteht aus Aminosäuren.', true, 'Stimmt: 20 verschiedene Aminosäuren bilden unsere Proteine.'),
    say('Der Verkäufer', 'Je mehr Eiweiß, desto besser – das Zuviel wird einfach zu Muskeln.', false, 'Falsch: Überschüssiges Eiweiß wird abgebaut und zur Energiegewinnung genutzt oder in Fett umgewandelt.'),
  ] },
  bmprot_1: { type: 'lab_biuret', label: 'Biuret-Test starten', goal: 'Teste das Pulver im Labor' },
  bmglyk_0: { type: 'sneak', n: 3, cols: { shirt: '#ffffff', skin: '#e0ac69', hair: '#333333', pants: '#ffffff' }, goal: 'Schleich dich an den Bäckern vorbei ins Zutatenlager', startMsg: 'Nachtschicht in der Großbäckerei – die Bäcker dürfen dich nicht sehen!', cards: [
    { t: 'Ein Sack Süßstoff', q: 'Auf einem Sack Süßstoff klebt ein Zettel „Für Wolters“. Warum ist das Sabotage?', o: ['*Hefe kann Süßstoff nicht vergären – der Teig geht nicht auf.', 'Süßstoff ist verboten.', 'Gar nicht.'], x: 'Süßstoffe liefern keine verwertbare Energie für Hefe.' },
    { t: 'Der Gärschrank', q: 'Der Gärschrank steht auf 35 °C. Warum?', o: ['*Hefe arbeitet bei etwa 30–35 °C am besten.', 'Damit der Teig trocknet.', 'Damit die Hefe stirbt.'], x: 'Zu heiß (über ca. 50 °C) stirbt die Hefe, zu kalt arbeitet sie langsam.' },
  ] },
  bmglyk_1: { type: 'lab_yeast', label: 'Gärversuch aufbauen', goal: 'Teste in der Backstube, was die Hefe frisst' },
  // ================= DRUCK & FLIEGEN (Physik) =================
  dluft_0: { type: 'chase', loot: 100, lootWhy: '– der Kletterer hatte einen Vorschuss dabei', who: 'Der Saugnapf-Kletterer', goal: 'Schnapp dir den Fassadenkletterer!', cols: { shirt: '#111111', skin: '#e0ac69', hair: '#111111', pants: '#111111' }, cards: [
    say('Der Kletterer', 'Mein Saugnapf saugt sich an der Scheibe fest wie ein Staubsauger.', false, 'Falsch: Der Saugnapf saugt nicht – der äußere Luftdruck drückt ihn an.'),
    say('Der Kletterer', 'Je größer der Saugnapf, desto besser hält er.', true, 'Stimmt: F = Δp · A – größere Fläche, größere Kraft.'),
    say('Der Kletterer', 'Oben auf dem Dach ist mehr Luftdruck, da hält es noch besser.', false, 'Falsch: Mit der Höhe nimmt der Luftdruck ab (auf 100 m aber nur um gut 1 %).'),
  ] },
  dluft_1: { type: 'lab_suction', label: 'Saugnapf-Prüfstand starten', goal: 'Teste im Labor, ob die Saugnäpfe halten' },
  dhydro_0: { type: 'sneak', n: 3, cols: { shirt: '#f77f00', skin: '#c68e64', hair: '#333333', pants: '#3d405b' }, goal: 'Schleich dich an Crusher Carls Leuten vorbei zur Presse', startMsg: 'Carls Leute laufen über den Schrottplatz. Bleib aus ihren Blicken!', cards: [
    { t: 'Das Typenschild', q: 'Auf der Presse steht „Presskraft 1 000 000 N“. Warum braucht man dafür nur eine kleine Pumpe?', o: ['*Hydraulik: Der Druck im Öl wirkt auf einen riesigen Kolben – die Kraft wird vervielfacht.', 'Weil Autos weich sind.', 'Die Pumpe ist riesig.'], x: 'F₂ = F₁ · A₂ : A₁.' },
    { t: 'Der Ölfleck', q: 'Unter der Presse tropft Öl. Was passiert, wenn das ganze Öl ausläuft?', o: ['*Die Presse verliert ihren Druck und kann nicht mehr drücken.', 'Sie wird stärker.', 'Nichts.'], x: 'Ohne Flüssigkeit keine Kraftübertragung.' },
  ] },
  dhydro_1: { type: 'lab_hydraulic', label: 'Presse und Tauchtank öffnen', goal: 'Untersuche Presse und Wasserdruck' },
  dfall_0: { type: 'collect', guardAt: 2, guardName: 'Ein Kurier der Schmuggler', guardMsg: '„Das Paket gehört uns!“ – ein Kurier der Schmuggler kommt auf dich zu!', guardCols: { shirt: '#6a994e', skin: '#8d5524', hair: '#111111', pants: '#386641' }, item: 'Fallschirm-Paket', color: '#c9a46a', goal: 'Sammle drei abgeworfene Pakete ein', cards: [
    { t: 'Paket 1', q: 'Das Paket hängt am Fallschirm und ist heil. Warum?', o: ['*Der Schirm hat es auf etwa 5 m/s abgebremst.', 'Es war leer.', 'Pakete sind unzerbrechlich.'], x: 'Ohne Schirm wäre es mit etwa 50 m/s aufgeschlagen.' },
    { t: 'Paket 2', q: 'Dieses Paket hat einen zerrissenen Schirm und ist kaputt. Was ist passiert?', o: ['*Kaum Luftwiderstand – es fiel fast ungebremst.', 'Es war zu leicht.', 'Es ist nach oben geflogen.'], x: 'Die Fläche des Schirms bestimmt den Luftwiderstand.' },
    { t: 'Paket 3', q: 'Ein Etikett: „Abwurf aus 500 m“. Wie lange bräuchte ein Paket ohne Luftwiderstand etwa bis zum Boden?', o: ['*etwa 10 s', 'etwa 1 s', 'etwa 100 s'], x: 's = ½ · g · t² → t = √(2 · 500 m : 10 m/s²) = 10 s.' },
  ] },
  dfall_1: { type: 'lab_fall', label: 'Fallversuch starten', goal: 'Vergleiche den Fall mit und ohne Fallschirm' },
  dflug_0: { type: 'smash', kind: 'drone', n: 3, r: 5, item: 'Lastdrohne', cardHead: 'An der Drohne', heat: 'vandal', goal: 'Leg die Schmuggel-Drohnen lahm', startMsg: 'Die Lastdrohnen stehen startklar auf dem Dach. Mach sie flugunfähig, bevor sie abheben! (Das gibt Ärger mit der Polizei …)', cards: [
    { t: 'Drohne 1: die Rotoren', q: 'Warum hebt eine Drohne ab, wenn sich die Rotoren schneller drehen?', o: ['*Die Rotorblätter drücken mehr Luft nach unten – der Auftrieb wird größer als das Gewicht.', 'Weil sie leichter wird.', 'Weil Luft warm wird.'], x: 'Rotorblätter sind kleine, drehende Flügel.' },
    { t: 'Drohne 2: die Ladung', q: 'Auf dem Etikett: „Max. Zuladung 10 kg – geladen: 18 kg“. Was ist das Problem?', o: ['*Der Auftrieb reicht nicht sicher – die Drohne kann abstürzen.', 'Gar keins.', 'Sie fliegt dann schneller.'], x: 'Überladene Drohnen sind eine Gefahr – besonders über Häusern und Flughäfen.' },
    { t: 'Drohne 3: die Flugroute', q: 'Die Route führt über die Landebahn. Warum ist das gefährlich?', o: ['*Eine Drohne kann ein Triebwerk oder Cockpitfenster schwer beschädigen.', 'Weil Flugzeuge Drohnen anziehen.', 'Das ist ungefährlich.'], x: 'Darum gibt es Flugverbotszonen um Flughäfen.' },
  ] },
  dflug_1: { type: 'lab_wing', label: 'Flugsimulator starten', goal: 'Teste im Flugsimulator den Auftrieb' },
  // ================= WETTER, ERDE & WELTALL =================
  wjahr_0: { type: 'collect', guardAt: 2, guardName: 'Der Reisebüro-Chef', guardMsg: '„Hey! Die Flyer bleiben hier!“ – der Reisebüro-Chef kommt auf dich zu!', guardCols: { shirt: '#ffb703', skin: '#e0ac69', hair: '#5c4a32', pants: '#023047' }, item: 'Reise-Flyer', color: '#ffb703', goal: 'Hol drei Flyer aus dem Reisebüro', cards: [
    { t: 'Flyer 1', q: '„Sydney im Juli: 35 °C!“ Welche Jahreszeit ist im Juli in Sydney?', o: ['*Winter', 'Sommer', 'Frühling'], x: 'Sydney liegt auf der Südhalbkugel.' },
    { t: 'Flyer 2', q: '„Im Juli ist die Erde der Sonne am nächsten – darum ist es überall heiß!“ Stimmt das?', o: ['*Nein – am nächsten ist sie Anfang Januar, und der Abstand ist nicht die Ursache.', 'Ja.', 'Nur in Australien.'], x: 'Die Jahreszeiten entstehen durch die schräge Erdachse.' },
    { t: 'Flyer 3', q: '„Weihnachten am Strand von Sydney!“ Ist das plausibel?', o: ['*Ja – im Dezember ist dort Sommer.', 'Nein, dort schneit es an Weihnachten.', 'Es gibt dort kein Weihnachten.'], x: 'Viele Australier grillen an Weihnachten am Strand.' },
  ] },
  wjahr_1: { type: 'lab_season', label: 'Planetarium starten', goal: 'Untersuche im Planetarium die Jahreszeiten' },
  wwetter_0: { type: 'tail', who: 'Der Wetter-Hacker', car: 'van', color: '#8ecae6', goal: 'Beschatte den Wetter-Hacker und hör mit!', cards: [
    say('Der Hacker am Handy', 'Ich trag einfach −5 °C und Schnee in die Daten ein – merkt doch keiner.', false, 'Doch: Im kältesten Monat hat Nice City im Mittel etwa 20 °C – Schnee passt nicht zum Klima.'),
    say('Der Hacker am Handy', 'Der Luftdruck fällt? Dann kommt oft schlechtes Wetter.', true, 'Stimmt: Fallender Luftdruck kündigt oft ein Tief mit Regen an.'),
    say('Der Hacker am Handy', 'Wetter und Klima ist doch dasselbe.', false, 'Falsch: Wetter ist jetzt, Klima ist der Durchschnitt über viele Jahre.'),
  ] },
  wwetter_1: { type: 'lab_climate', label: 'Klimadiagramme auflegen', goal: 'Vergleiche im Wetteramt die Klimadiagramme' },
  wsturm_0: { type: 'chase', loot: 120, lootWhy: '– Geld aus den Fake-Spenden', who: 'Der SMS-Betrüger', goal: 'Schnapp dir den SMS-Betrüger!', cols: { shirt: '#6c757d', skin: '#c68e64', hair: '#111111', pants: '#212529' }, cards: [
    say('Der Betrüger', 'Bei einem Hurrikan schickt die Feuerwehr SMS: „Tür offen lassen!“', false, 'Gelogen: Keine Behörde verlangt, dass man die Haustür offen lässt.'),
    say('Der Betrüger', 'Ein Hurrikan holt sich seine Energie aus warmem Meerwasser.', true, 'Stimmt: Über warmem Wasser verdunstet viel, das treibt den Sturm an.'),
    say('Der Betrüger', 'Im Auge des Hurrikans ist der Wind am stärksten.', false, 'Falsch: Im Auge ist es fast windstill – die stärksten Winde toben in der Wand um das Auge.'),
  ] },
  wsturm_1: { type: 'lab_storm', label: 'Sturm-Simulator starten', goal: 'Untersuche im Hurrikan-Zentrum Gewitter und Hurrikane' },
  wvulkan_0: { type: 'carry', item: 'Seismometer', icon: '📈', color: '#bc6c25', goal: 'Bring das Seismometer ins Geo-Labor', startMsg: 'Das Seismometer ist eingepackt – vorsichtig ins Geo-Labor!', cards: [
    { t: 'Kiste anheben', q: 'Was misst ein Seismometer?', o: ['*Bodenerschütterungen, z. B. durch Erdbeben', 'Die Temperatur', 'Den Luftdruck'], x: 'Moderne Seismometer spüren Beben auf der anderen Seite der Erde.' },
    { t: 'Unterwegs', q: 'Das Orakel sagt: „Am 13. um 14 Uhr bebt es.“ Was sagt die Wissenschaft?', o: ['*Den genauen Zeitpunkt kann niemand vorhersagen.', 'Das stimmt genau.', 'Erdbeben gibt es nur nachts.'], x: 'Man kennt Gefährdungsgebiete, nicht Termine.' },
  ] },
  wvulkan_1: { type: 'lab_quake', label: 'Plattenmodell und Seismogramm öffnen', goal: 'Werte im Geo-Labor Platten und Seismogramm aus' },
  wmond_0: { type: 'sneak', n: 3, cols: { shirt: '#3a0ca3', skin: '#e0ac69', hair: '#222222', pants: '#111111' }, goal: 'Schleich dich an den Verkäufern vorbei zum Aktenschrank', startMsg: 'Die Verkäufer von Lunar Estates telefonieren mit Kunden. Bleib aus ihren Blicken!', cards: [
    { t: 'Die Urkunde', q: '„Grundbuchamt Mond“ steht auf der Urkunde. Gibt es so etwas?', o: ['*Nein – der Mond gehört keinem Staat und hat kein Grundbuch.', 'Ja, in Houston.', 'Ja, auf dem Mond selbst.'], x: 'Weltraumvertrag 1967: keine Aneignung von Himmelskörpern.' },
    { t: 'Der Werbeprospekt', q: '„Meerblick auf das Meer der Ruhe!“ Gibt es dort Wasser?', o: ['*Nein – die „Meere“ sind dunkle Ebenen aus erstarrter Lava.', 'Ja, Salzwasser.', 'Ja, gefroren als Eisberg.'], x: 'Frühe Astronomen hielten sie für Meere – der Name blieb.' },
  ] },
  wmond_1: { type: 'lab_moon', label: 'Teleskop und Mondmodell öffnen', goal: 'Beobachte in der Sternwarte die Mondphasen' },
  // ================= ELEKTRONIK & CODES (Physik) =================
  ediode_0: { type: 'tail', who: 'Die Ampel-Hacker', car: 'van', color: '#ff9f1c', goal: 'Beschatte den Wagen der Ampel-Hacker und hör mit!', cards: [
    say('Der Fahrer am Handy', 'Wir drehen einfach die LEDs um – dann bleibt die Ampel dunkel.', true, 'Stimmt leider: In Sperrrichtung lässt eine LED keinen Strom durch.'),
    say('Der Fahrer am Handy', 'Eine LED kann man direkt an jede Steckdose hängen.', false, 'Falsch und gefährlich: LEDs brauchen eine passende Spannung und einen Vorwiderstand bzw. ein Netzteil.'),
    say('Der Fahrer am Handy', 'LED-Ampeln verbrauchen mehr Strom als alte Glühlampen-Ampeln.', false, 'Falsch: LED-Ampeln brauchen nur einen Bruchteil der Energie.'),
  ] },
  ediode_1: { type: 'lab_diode', label: 'LED-Prüfstand öffnen', goal: 'Teste in der Werkstatt die LED-Schaltung' },
  etrans_0: { type: 'sneak', n: 3, cols: { shirt: '#111111', skin: '#c68e64', hair: '#111111', pants: '#111111' }, goal: 'Schleich dich an den Wachleuten vorbei zum Sensorkasten', startMsg: 'Wachleute patrouillieren im Garten der Villa. Bleib aus ihren Blicken!', cards: [
    { t: 'Der Sensorkasten', q: 'Im Kasten sitzt ein LDR. Was misst er?', o: ['*Die Helligkeit – sein Widerstand ändert sich mit dem Licht.', 'Die Temperatur', 'Bewegungen'], x: 'LDR = Light Dependent Resistor (lichtabhängiger Widerstand).' },
    { t: 'Die Spuren', q: 'Vor dem Sensor liegt eine Taschenlampe. Was hatte der Einbrecher vor?', o: ['*Den Sensor anleuchten, damit die Elektronik „Tag“ meldet und die Lampen ausgehen', 'Den Weg beleuchten', 'Die Lampen reparieren'], x: 'Ein einfacher Trick gegen einen einfachen Sensor.' },
  ] },
  etrans_1: { type: 'lab_transistor', label: 'Schaltung aufbauen', goal: 'Teste den Dämmerungsschalter' },
  emorse_0: { type: 'chase', loot: 90, lootWhy: '– Botenlohn der Schmuggler', who: 'Der Kurier mit dem Notizbuch', goal: 'Schnapp dir den Kurier mit dem Notizbuch!', cols: { shirt: '#2a9d8f', skin: '#e0ac69', hair: '#5c4a32', pants: '#264653' }, cards: [
    say('Der Kurier', 'Morsecode ist geheim – den kann keiner lesen.', false, 'Falsch: Der Morsecode ist öffentlich bekannt. Codieren ist nicht verschlüsseln.'),
    say('Der Kurier', 'Kurz-kurz-kurz, lang-lang-lang, kurz-kurz-kurz ist SOS.', true, 'Stimmt: Das internationale Notsignal.'),
    say('Der Kurier', 'Beim Morsen sind alle Buchstaben gleich lang.', false, 'Falsch: E ist nur ein Punkt, andere Buchstaben haben bis zu vier Zeichen.'),
  ] },
  emorse_1: { type: 'lab_morse', label: 'Funkgerät einschalten', goal: 'Entschlüssle im Funkraum die Lichtsignale' },
  espeaker_0: { type: 'collect', guardAt: 2, guardName: 'Der Hausmeister', guardMsg: '„Was suchst du da?!“ – der Hausmeister kommt auf dich zu!', guardCols: { shirt: '#6c757d', skin: '#e0ac69', hair: '#888888', pants: '#495057' }, item: 'Wanze', color: '#111111', goal: 'Finde drei Wanzen im Rathaus', cards: [
    { t: 'Wanze 1 (in der Lampe)', q: 'Was braucht eine Wanze außer dem Mikrofon noch?', o: ['*Einen Sender (und eine Batterie), um das Signal zu übertragen', 'Einen Lautsprecher', 'Nichts'], x: 'Das Mikrofon macht aus Schall Strom, der Sender schickt ihn weg.' },
    { t: 'Wanze 2 (unterm Tisch)', q: 'Das Mikrofon hat einen winzigen Magneten. Wozu?', o: ['*Bewegt sich die Spule im Magnetfeld, entsteht eine Spannung (Induktion).', 'Damit es am Tisch hält.', 'Als Deko.'], x: 'Dynamisches Mikrofon.' },
    { t: 'Wanze 3 (im Telefon)', q: 'Ist heimliches Abhören erlaubt?', o: ['*Nein – das ist in Deutschland eine Straftat (§ 201 StGB).', 'Ja, im Rathaus schon.', 'Ja, wenn man nichts weitererzählt.'], x: 'Die Vertraulichkeit des Wortes ist geschützt.' },
  ] },
  espeaker_1: { type: 'lab_speaker', label: 'Lautsprecher aufschrauben', goal: 'Untersuche im Tonstudio den Lautsprecher' },
  // ================= ERWACHSENWERDEN (behutsam: keine Wache, keine Fahndung) =================
  epub_0: { type: 'collect', item: 'Gerüchte-Zettel', color: '#ffd6a5', goal: 'Sammle drei Gerüchte-Zettel ein', cards: [
    { t: 'Zettel 1', q: '„Wer Pickel hat, wäscht sich nicht.“ Stimmt das?', o: ['*Nein – Hormone regen die Talgdrüsen an.', 'Ja.', 'Nur bei Jungen.'], x: 'Pickel haben fast alle in der Pubertät.' },
    { t: 'Zettel 2', q: '„Mit 11 muss die Pubertät angefangen haben, sonst stimmt was nicht.“', o: ['*Falsch – der Beginn liegt meist irgendwo zwischen 8 und 14 Jahren.', 'Richtig.', 'Sie beginnt erst mit 18.'], x: 'Jeder Körper hat sein eigenes Tempo.' },
    { t: 'Zettel 3', q: '„Über so was redet man nicht.“', o: ['*Doch – Fragen sind normal, und es gibt gute Ansprechpartner.', 'Stimmt, nie.', 'Nur im Internet.'], x: 'Eltern, Lehrkräfte, Schulsozialarbeit, Ärztin oder Arzt.' },
  ] },
  epub_1: { type: 'lab_puberty', label: 'Gerüchte-Check starten', goal: 'Prüfe im Jugendzentrum die Gerüchte' },
  ezyklus_0: { type: 'carry', item: 'Info-Broschüren', icon: '📚', color: '#ff99c8', goal: 'Bring die Info-Broschüren zur Schule', startMsg: 'Die Broschüren sind eingepackt – ab zur Schule!', cards: [
    { t: 'Broschüre aufschlagen', q: 'Wie lange dauert die Periode meistens?', o: ['*etwa 3 bis 7 Tage', 'einen Monat', 'eine Stunde'], x: 'Danach beginnt der Aufbau der Schleimhaut von Neuem.' },
    { t: 'Rückseite', q: '„SafeDays“ verspricht „100 % sichere Tage“. Was stimmt?', o: ['*Kein Kalender kann das versprechen – der Zyklus schwankt.', 'Das stimmt.', 'Nur am Wochenende.'], x: 'Deshalb ist diese Werbung irreführend.' },
  ] },
  ezyklus_1: { type: 'lab_cycle', label: 'Zyklus-Modell öffnen', goal: 'Untersuche das Zyklus-Modell' },
  everhuet_0: { type: 'carry', item: 'beschlagnahmter Karton', icon: '📦', color: '#adb5bd', goal: 'Bring den Karton zum Gesundheitsamt', startMsg: 'Der Karton ist im Kofferraum – ab zum Gesundheitsamt!', cards: [
    { t: 'Etikett lesen', q: 'Auf dem Karton fehlt jedes Prüfzeichen. Warum ist das ein Problem?', o: ['*Ohne Prüfung weiß niemand, ob das Material hält.', 'Gar kein Problem.', 'Weil der Karton hässlich ist.'], x: 'Medizinprodukte müssen geprüft sein (CE-Kennzeichnung).' },
    { t: 'Unterwegs', q: 'Wovor schützt ein (echtes) Kondom?', o: ['*Vor Schwangerschaft und vor vielen sexuell übertragbaren Infektionen', 'Nur vor Schwangerschaft', 'Vor gar nichts'], x: 'Als einzige Verhütungsmethode auch vor Infektionen.' },
  ] },
  everhuet_1: { type: 'lab_contra', label: 'Vergleich starten', goal: 'Vergleiche im Beratungszentrum die Methoden' },
  // ================= ERGÄNZUNGSKAPITEL =================
  iresist_0: { type: 'chase', loot: 100, lootWhy: '– Einnahmen aus dem Pillenverkauf', who: 'Der Pillen-Händler', goal: 'Schnapp dir den Pillen-Händler!', cols: { shirt: '#9d0208', skin: '#e0ac69', hair: '#5c4a32', pants: '#212529' }, cards: [
    say('Der Händler', 'Antibiotika helfen gegen jede Erkältung.', false, 'Falsch: Erkältungen werden fast immer von Viren ausgelöst – Antibiotika wirken nur gegen Bakterien.'),
    say('Der Händler', 'Wenn es besser geht, kann man die Tabletten weglassen.', false, 'Gefährlich: Dann überleben die widerstandsfähigsten Bakterien.'),
    say('Der Händler', 'Bakterien vermehren sich durch Teilung – manche in 20 Minuten.', true, 'Stimmt: Darum breiten sich Resistenzen so schnell aus.'),
  ] },
  iresist_1: { type: 'lab_resist', label: 'Petrischale ansetzen', goal: 'Untersuche, wie Resistenzen entstehen' },
  evsynth_0: { type: 'sneak', n: 3, cols: { shirt: '#ff006e', skin: '#c68e64', hair: '#111111', pants: '#111111' }, goal: 'Schleich dich an den GeneGym-Trainern vorbei ins Büro', startMsg: 'Die Trainer von GeneGym laufen durchs Studio. Bleib aus ihren Blicken!', cards: [
    { t: 'Das Werbeplakat', q: '„Deine Muskeln – die Gene deiner Kinder!“ Was ist daran falsch?', o: ['*Durch Training erworbene Eigenschaften werden nicht vererbt.', 'Nichts.', 'Nur Mädchen erben Muskeln.'], x: 'Vererbt wird nur, was in den Keimzellen steckt.' },
    { t: 'Der Ordner „Wissenschaft“', q: 'Darin ein Bild einer Giraffe, die sich streckt. Wessen Idee ist das?', o: ['*Lamarck', 'Darwin', 'Mendel'], x: 'Darwin erklärte den langen Hals durch Variation und Selektion.' },
  ] },
  evsynth_1: { type: 'lab_drift', label: 'Simulation starten', goal: 'Simuliere die Evolution einer Population' },
  owald_0: { type: 'tail', who: 'Der Zoo-Transporter', car: 'van', color: '#bc6c25', goal: 'Beschatte den Transporter des Privatzoos und hör mit!', cards: [
    say('Der Fahrer am Handy', 'Ein Polarfuchs mit Riesenohren – das glaubt uns jeder.', false, 'Nicht jeder: Polarfüchse haben kleine Ohren – große Ohren hat der Wüstenfuchs (Fennek).'),
    say('Der Fahrer am Handy', 'In der Kälte verlieren große Ohren viel Wärme.', true, 'Stimmt: Darum haben Tiere in kalten Gebieten oft kleine Ohren (Allensche Regel).'),
    say('Der Fahrer am Handy', 'Tiere aus dem Ausland darf man einfach mitbringen.', false, 'Falsch: Für viele Arten gelten Artenschutzregeln (Washingtoner Artenschutzabkommen) und Einfuhrverbote.'),
  ] },
  owald_1: { type: 'lab_allen', label: 'Modelltier bauen', goal: 'Vergleiche Tiere aus Kälte und Hitze' },
  scalvin_0: { type: 'collect', guardAt: 2, guardName: 'Der Lagerist', guardMsg: '„Finger weg von den Lampen!“ – der Lagerist kommt auf dich zu!', guardCols: { shirt: '#2dc653', skin: '#e0ac69', hair: '#333333', pants: '#1b4332' }, item: 'grüne Lampe', color: '#2dc653', goal: 'Hol drei Lampen aus dem Lager von Mega Grow', cards: [
    { t: 'Lampe 1', q: '„Pflanzen sind grün – also lieben sie grünes Licht.“ Stimmt das?', o: ['*Nein – grünes Licht wird zurückgeworfen, darum sehen Blätter grün aus.', 'Ja.', 'Nur Kakteen.'], x: 'Genutzt wird vor allem rotes und blaues Licht.' },
    { t: 'Lampe 2', q: 'Welcher Farbstoff fängt das Licht ein?', o: ['*Chlorophyll', 'Hämoglobin', 'Melanin'], x: 'Er sitzt in den Chloroplasten.' },
    { t: 'Lampe 3', q: 'Was stellt die Pflanze mit der Lichtenergie her?', o: ['*Zucker (Glucose) – und dabei entsteht Sauerstoff', 'Wasser', 'Erde'], x: 'Fotosynthese.' },
  ] },
  scalvin_1: { type: 'lab_lightspec', label: 'Lichtversuch aufbauen', goal: 'Teste verschiedene Lichtfarben' },
  ateilchen_0: { type: 'chase', loot: 70, lootWhy: '– Geld für das geklaute Trockeneis', who: 'Der Trockeneis-Dieb', goal: 'Schnapp dir den Trockeneis-Dieb!', cols: { shirt: '#caf0f8', skin: '#c68e64', hair: '#111111', pants: '#023e8a' }, cards: [
    say('Der Dieb', 'Trockeneis ist gefrorenes Wasser.', false, 'Falsch: Trockeneis ist festes Kohlenstoffdioxid (−78 °C).'),
    say('Der Dieb', 'Es wird nicht nass, sondern direkt zu Gas.', true, 'Stimmt: Das heißt Sublimation.'),
    say('Der Dieb', 'Den Nebel kann man in einem kleinen Raum ohne Fenster gefahrlos machen.', false, 'Gefährlich: CO₂ verdrängt den Sauerstoff – nur bei guter Lüftung!'),
  ] },
  ateilchen_1: { type: 'lab_particles', label: 'Teilchen-Simulator öffnen', goal: 'Beobachte die Teilchen in verschiedenen Zuständen' },
  emagnet_0: { type: 'sneak', n: 3, cols: { shirt: '#3d405b', skin: '#e0ac69', hair: '#555555', pants: '#22223b' }, goal: 'Schleich dich an den Wachleuten vorbei zu den Messfühlern', startMsg: 'Nachts patrouillieren Wachleute in der Steuerzentrale. Bleib aus ihren Blicken!', cards: [
    { t: 'Der Magnet am Fühler', q: 'Warum stört ein starker Magnet den Messfühler?', o: ['*Viele Sensoren messen mit Magnetfeldern – ein fremdes Feld verfälscht die Werte.', 'Magnete machen Geräte nass.', 'Gar nicht.'], x: 'Darum werden empfindliche Sensoren magnetisch abgeschirmt.' },
    { t: 'Die Notiz', q: '„Windkraft liefert nur, wenn der Wind weht.“ Was folgt daraus?', o: ['*Man braucht einen Mix aus Quellen, Speicher und Netzausbau.', 'Windkraft ist nutzlos.', 'Man muss Wind herstellen.'], x: 'Kein einzelnes Kraftwerk läuft immer – auch Kohle- und Atomkraftwerke nicht.' },
  ] },
  emagnet_1: { type: 'lab_energymix', label: 'Netzplanung öffnen', goal: 'Plane einen Tag mit Sonne und Wind' },
};
