// Akte Bewegung & Kraft (Physik, NRW Sek I – Kl. 7/8 und 9/10, keine Oberstufe): Geschwindigkeit, Anhalteweg,
// Kraft & Trägheit, Dichte & Auftrieb. Krimi-Stil: Straßenrennen, Versicherungsbetrug, manipulierte Autos, Schmuggel.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Physik · Bewegung & Kraft', 'mech'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('mech');
const at = (id) => W.KURS[id];

export const QM = {
  // M1 Geschwindigkeit
  mg1: q(B, 'Wie berechnet man die Durchschnittsgeschwindigkeit?', ['*v = s : t (Weg geteilt durch Zeit)', 'v = s · t', 'v = t : s'], 'Beispiel: 100 m in 20 s → v = 5 m/s.'),
  mg2: q(B, 'Wie rechnet man eine Geschwindigkeit von m/s in km/h um?', ['*Mal 3,6', 'Geteilt durch 3,6', 'Mal 1000'], '1 m/s = 3600 m pro Stunde = 3,6 km/h. Also: 10 m/s = 36 km/h.'),
  mg3: q(B, 'Ein Auto fährt 30 Minuten lang gleichmäßig mit 60 km/h. Welche Strecke schafft es?', ['*30 km', '60 km', '120 km'], 's = v · t = 60 km/h · 0,5 h = 30 km.'),
  mg4: q(P, 'Was bedeutet eine waagerechte Linie im s-t-Diagramm?', ['*Der Körper steht still (v = 0).', 'Er fährt mit konstanter Geschwindigkeit.', 'Er wird immer schneller.'], 'Der Ort ändert sich nicht. Konstante Geschwindigkeit wäre eine schräge Gerade – je steiler, desto schneller.'),
  mg5: q(P, 'Ein Motorrad fährt 10 km mit 50 km/h und danach 10 km mit 100 km/h. Wie groß ist die Durchschnittsgeschwindigkeit?', ['*Etwa 67 km/h', '75 km/h', '50 km/h'], 'Zeit: 0,2 h + 0,1 h = 0,3 h. v = 20 km : 0,3 h ≈ 67 km/h. Der einfache Mittelwert (75) ist falsch, weil das Motorrad länger langsam fährt.'),
  mg4_k: q(Kl, 'Was bedeutet die Angabe 50 km/h?', ['*In einer Stunde würde man 50 Kilometer zurücklegen.', 'In 50 Minuten legt man 1 km zurück.', 'Man fährt 50 Meter pro Sekunde.'], '50 km/h sind knapp 14 Meter pro Sekunde.'),
  mg5_k: q(Kl, 'Was zeigt der Tacho im Auto an?', ['*Die Geschwindigkeit in genau diesem Moment', 'Die gefahrene Strecke', 'Den Benzinverbrauch'], 'Die Strecke zeigt der Kilometerzähler. Ein Blitzer misst ebenfalls die momentane Geschwindigkeit.'),
  // M2 Anhalteweg
  mb1: q(B, 'Woraus setzt sich der Anhalteweg zusammen?', ['*Reaktionsweg + Bremsweg', 'Nur aus dem Bremsweg', 'Bremsweg minus Reaktionsweg'], 'Während der Reaktionszeit fährt das Auto ungebremst weiter – erst dann beginnt der Bremsweg.'),
  mb2: q(B, 'Was passiert mit dem Bremsweg, wenn man doppelt so schnell fährt?', ['*Er wird etwa viermal so lang.', 'Er wird doppelt so lang.', 'Er bleibt gleich.'], 'Der Bremsweg wächst mit dem Quadrat der Geschwindigkeit: 2² = 4.'),
  mb3: q(B, 'Warum ist das Handy am Steuer so gefährlich?', ['*Die Reaktionszeit wird länger – das Auto fährt länger ungebremst weiter.', 'Das Handy stört die Bremsen.', 'Es ist nur verboten, aber nicht gefährlich.'], 'Schon ein Blick aufs Display kann die Reaktionszeit verdoppeln: bei 50 km/h rund 14 m mehr Weg.'),
  mb4: q(P, 'Ein Auto fährt 72 km/h (20 m/s). Reaktionszeit 1 s, Bremsverzögerung 8 m/s². Wie lang ist der Anhalteweg?', ['*45 m (20 m Reaktionsweg + 25 m Bremsweg)', '25 m', '40 m'], 's_R = v · t = 20 m; s_B = v² : (2a) = 400 : 16 = 25 m.'),
  mb5: q(P, 'Bei Glatteis sinkt die Bremsverzögerung von 8 m/s² auf 2 m/s². Wie ändert sich der Bremsweg?', ['*Er wird viermal so lang.', 'Er halbiert sich.', 'Er wird doppelt so lang.'], 's_B = v² : (2a): Ein Viertel der Verzögerung bedeutet den vierfachen Bremsweg.'),
  mb4_k: q(Kl, 'Faustformel Reaktionsweg: (Tacho : 10) · 3. Wie lang ist er bei 50 km/h?', ['*15 m', '5 m', '25 m'], '50 : 10 = 5, mal 3 = 15 m – die legt das Auto zurück, bevor überhaupt gebremst wird.'),
  mb5_k: q(Kl, 'Welche Faustregel gilt außerorts für den Sicherheitsabstand?', ['*„Halber Tacho“ in Metern – bei 100 km/h also 50 m', '5 Meter reichen immer', '„Ganzer Tacho“ in Zentimetern'], 'Als Hilfe dienen die Leitpfosten: Sie stehen 50 m auseinander.'),
  // M3 Kraft & Trägheit
  mk1: q(B, 'Was besagt das Trägheitsgesetz?', ['*Ein Körper bleibt in Ruhe oder bewegt sich gleichförmig geradeaus weiter, solange keine Kraft auf ihn wirkt.', 'Jeder Körper wird von selbst langsamer.', 'Schwere Körper bewegen sich immer schneller.'], 'Darum fliegt man beim Aufprall nach vorn: Der Körper „will“ weiterfahren.'),
  mk2: q(B, 'In welcher Einheit misst man Kräfte?', ['*Newton (N)', 'Kilogramm (kg)', 'Joule (J)'], 'Benannt nach Isaac Newton. Auf 1 kg wirkt auf der Erde eine Gewichtskraft von rund 10 N.'),
  mk3: q(B, 'Wozu hat ein Auto eine Knautschzone?', ['*Sie verlängert den Weg, auf dem die Insassen abgebremst werden – die Kräfte werden kleiner.', 'Damit das Auto leichter ist.', 'Damit es schneller fährt.'], 'Je länger der Bremsweg beim Aufprall, desto kleiner die Verzögerung und damit die Kraft.'),
  mk4: q(P, 'Ein Dummy (75 kg) wird beim Aufprall mit 100 m/s² abgebremst. Wie groß ist die Kraft auf ihn?', ['*7500 N', '75 N', '0,75 N'], 'F = m · a = 75 kg · 100 m/s² = 7500 N – etwa die Gewichtskraft von 750 kg.'),
  mk5: q(P, 'Beim Anfahren spürst du die Sitzlehne im Rücken. Was passiert physikalisch?', ['*Die Lehne übt eine Kraft nach vorn auf dich aus; du drückst gleich stark zurück (Wechselwirkung).', 'Eine Kraft zieht dich nach hinten.', 'Es wirken gar keine Kräfte.'], 'Ohne Lehne würde dein Körper wegen der Trägheit zurückbleiben. Kraft und Gegenkraft sind gleich groß und entgegengesetzt.'),
  mk4_k: q(Kl, 'Wie misst man eine Kraft im Physikunterricht?', ['*Mit einem Federkraftmesser – die Feder dehnt sich umso mehr, je größer die Kraft ist.', 'Mit einer Stoppuhr.', 'Mit einem Thermometer.'], 'Die Dehnung der Feder ist (im Rahmen) proportional zur Kraft.'),
  mk5_k: q(Kl, 'Wie groß ist die Gewichtskraft auf 1 kg auf der Erde ungefähr?', ['*Etwa 10 N (genau 9,81 N)', '1 N', '100 N'], 'Auf dem Mond wären es nur 1,6 N – die Masse bleibt aber 1 kg.'),
  // M4 Dichte & Auftrieb
  md1: q(B, 'Wann schwimmt ein Gegenstand im Wasser?', ['*Wenn seine mittlere Dichte kleiner ist als die von Wasser', 'Wenn er schwer ist', 'Wenn er rund ist'], 'Wasser: 1 g/cm³. Holz (ca. 0,6) schwimmt, Eisen (7,9) sinkt.'),
  md2: q(B, 'Wie berechnet man die Dichte?', ['*ρ = m : V (Masse geteilt durch Volumen)', 'ρ = m · V', 'ρ = V : m'], 'Einheit z. B. g/cm³ oder kg/m³.'),
  md3: q(B, 'Warum schwimmt ein riesiges Stahlschiff?', ['*Der hohle, luftgefüllte Rumpf macht seine mittlere Dichte kleiner als die von Wasser.', 'Stahl ist leichter als Wasser.', 'Die Motoren halten es oben.'], 'Der Rumpf verdrängt so viel Wasser, dass dessen Gewichtskraft die des Schiffs ausgleicht.'),
  md4: q(P, 'Ein Container verdrängt 2 m³ Meerwasser (ρ = 1025 kg/m³, g ≈ 10 N/kg). Wie groß ist die Auftriebskraft?', ['*Etwa 20 500 N', 'Etwa 2050 N', 'Etwa 205 N'], 'F_A = ρ · V · g = 1025 · 2 · 10 N = 20 500 N (Prinzip des Archimedes).'),
  md5: q(P, 'Warum liegt ein Schiff im Meer etwas höher im Wasser als im Fluss?', ['*Salzwasser hat eine größere Dichte – für denselben Auftrieb muss weniger Wasser verdrängt werden.', 'Die Wellen heben es an.', 'Im Meer ist das Schiff leichter.'], 'Darum haben Schiffe verschiedene Ladelinien für Süß- und Salzwasser.'),
  md4_k: q(Kl, 'Was ist schwerer: 1 kg Eisen oder 1 kg Federn?', ['*Beide gleich – aber die Federn brauchen viel mehr Platz (Volumen).', 'Das Eisen', 'Die Federn'], 'Gleiche Masse, unterschiedliche Dichte.'),
  md5_k: q(Kl, 'Warum schwimmt ein Eiswürfel im Wasser?', ['*Eis hat eine etwas kleinere Dichte als flüssiges Wasser.', 'Weil er kalt ist.', 'Weil er eckig ist.'], 'Wasser dehnt sich beim Gefrieren aus – deshalb schwimmen auch Eisberge (zu ca. 90 % unter Wasser).'),
};
M.addQuestions(QM);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const MECH = [
  { id: 'mgesch', key: 'k_mgesch', name: 'Die Radarfalle', reward: 3000,
    giver: { name: 'Taxi-Chefin Rosa Vega', x: at('mgesch').g[0], z: at('mgesch').g[1], rot: 0, cols: COLS('#ffd23f', '#c68e64', '#2b1b12', '#1d1d1d'), o: { longHair: true } },
    intro: ['Die „Rápidos“ rasen nachts durch die Wohnviertel. Letzte Woche haben sie eins meiner Taxis abgeschossen. Vor Gericht behaupten sie: „Wir sind nie schneller als 50 gefahren.“',
      'Fahr ihre Rennstrecke selbst ab, dann weißt du, wie die ticken. Und danach werten wir in der Verkehrszentrale die Lichtschranken-Messung aus. Zahlen lügen nicht.'],
    startOpt: 'Ich fahr die Strecke ab.',
    steps: [
      { x: at('mgesch').s[0][0], z: at('mgesch').s[0][1], sign: ['RÁPIDOS', 'Treffpunkt · Tankstelle'], label: 'Strecke abfahren', goal: 'Fahr die Rennstrecke der Rápidos ab',
        doc: 'An der Tankstelle hängt die „Bestenliste“ der Rápidos – mit Geschwindigkeiten in verschiedenen Einheiten durcheinander. Bring Ordnung rein.',
        pz: () => order('Wer ist am schnellsten?', 'RÄTSEL · GESCHWINDIGKEIT', 'Ordne von langsam nach schnell. Tipp: m/s mal 3,6 ergibt km/h.', kl()
          ? ['Fußgänger: 5 km/h', 'Radfahrer: 20 km/h', 'Auto in der Stadt: 50 km/h', 'Gepard: 100 km/h', 'Rennwagen: 300 km/h']
          : ['Fußgänger: 1,4 m/s', 'Radfahrer: 18 km/h', 'Auto in der Stadt: 50 km/h', 'Gepard: 30 m/s', 'ICE: 300 km/h'],
          ['Schnecke: 300 km/h'], 'Richtig! Mit derselben Einheit lässt sich alles vergleichen.', kl() ? 'Fang beim Fußgänger an.' : '1,4 m/s ≈ 5 km/h, 30 m/s = 108 km/h.') },
      { x: at('mgesch').s[1][0], z: at('mgesch').s[1][1], sign: ['VERKEHRSZENTRALE', 'Messstelle'], label: 'Messung auswerten', goal: 'Werte in der Verkehrszentrale die Lichtschranken aus',
        doc: 'Der Techniker: „Für das Gutachten brauche ich den Ablauf der Messung – Schritt für Schritt.“',
        pz: () => order('So misst die Lichtschranke', 'RÄTSEL · MESSUNG', 'Bring die Schritte in die richtige Reihenfolge.',
          ['Zwei Lichtschranken stehen in bekanntem Abstand s', 'Das Auto unterbricht Schranke 1 – die Uhr startet', 'Das Auto unterbricht Schranke 2 – die Uhr stoppt (Zeit t)', 'Geschwindigkeit berechnen: v = s : t', 'In km/h umrechnen: mal 3,6'],
          ['Das Auto auf eine Waage stellen'], 'Richtig! Die Rápidos sind überführt.', 'Zuerst der Aufbau.') },
    ],
    back: 'Und? Waren sie zu schnell?', backOpt: 'Viel zu schnell. Hören Sie zu …',
    quiz: { profi: ['mg1', 'mg2', 'mg3', 'mg4', 'mg5'], klein: ['mg1', 'mg2', 'mg3', 'mg4_k', 'mg5_k'] },
    outro: '80 km/h in einer 50er-Zone – das Gericht hat die Rápidos verurteilt, Führerscheine weg. Mein Taxi zahlt die Versicherung. Du hast was gut bei mir.',
    after: () => K.askTrack('mech'),
    merk: { profi: ['Durchschnittsgeschwindigkeit v = s : t; Umrechnung: 1 m/s = 3,6 km/h.', 's-t-Diagramm: Steigung = Geschwindigkeit; waagerecht = Stillstand.',
      'Durchschnittsgeschwindigkeit = Gesamtweg : Gesamtzeit (nicht der Mittelwert der Teilgeschwindigkeiten).', 'Lichtschranken-Messung: Abstand s bekannt, Zeit t messen, v berechnen.'],
    klein: ['Geschwindigkeit = Weg : Zeit (v = s : t).', 'm/s mal 3,6 ergibt km/h.', 'Mit derselben Einheit kann man Geschwindigkeiten vergleichen.', 'Blitzer und Lichtschranken messen Weg und Zeit.'] } },
  { id: 'mbrems', key: 'k_mbrems', name: 'Der Bremsweg-Betrug', reward: 3200,
    giver: { name: 'Versicherungsdetektivin Hanna Brooks', x: at('mbrems').g[0], z: at('mbrems').g[1], rot: 0, cols: COLS('#264653', '#f1c27d', '#c9a227', '#2b2d42'), o: { longHair: true, clipboard: true } },
    intro: ['Die „Crash Kids“ ziehen eine Masche ab: Sie bremsen ohne Grund scharf vor anderen Autos. Der Hintermann fährt auf, und die Versicherung zahlt den Crash Kids Tausende.',
      'Beschatte ihren Wagen und hör mit, wie sie reden. Dann rechnen wir beim Unfallgutachter nach, wer hätte stoppen können – und wer nicht.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('mbrems').s[0][0], z: at('mbrems').s[0][1], sign: ['CRASH KIDS', 'Autowerkstatt'], label: 'Beschatten', goal: 'Beschatte den Wagen der Crash Kids',
        doc: 'In der Werkstatt der Crash Kids: eine Liste mit „Tricks“. Was verlängert den Reaktionsweg, was den Bremsweg?',
        pz: () => assign('Reaktionsweg oder Bremsweg?', 'RÄTSEL · ANHALTEWEG', 'Was wird dadurch länger?', kl() ? ['Reaktionsweg', 'Bremsweg'] : ['Reaktionsweg', 'Bremsweg', 'beide'],
          kl() ? [['Handy am Steuer', 1], ['Nasse Fahrbahn', 2], ['Müdigkeit', 1], ['Abgefahrene Reifen', 2], ['Alkohol', 1], ['Glatteis', 2]]
            : [['Handy am Steuer', 1], ['Nasse Fahrbahn', 2], ['Müdigkeit', 1], ['Abgefahrene Reifen', 2], ['Alkohol', 1], ['Glatteis', 2], ['Doppelte Geschwindigkeit', 3]],
          'Richtig! Der Fahrer bestimmt den Reaktionsweg, Straße und Reifen den Bremsweg.', 'Reaktionsweg: Zeit bis zum Bremsen. Bremsweg: ab da bis zum Stillstand.') },
      { x: at('mbrems').s[1][0], z: at('mbrems').s[1][1], sign: ['UNFALLGUTACHTER', 'Sachverständigenbüro'], label: 'Zum Gutachter', goal: 'Rechne beim Unfallgutachter den Anhalteweg nach',
        doc: 'Der Gutachter: „Für das Gericht schreiben wir auf, was zwischen Gefahr und Stillstand passiert.“',
        pz: () => order('Vom Schreck bis zum Stillstand', 'RÄTSEL · ANHALTEWEG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Vorne leuchten plötzlich die Bremslichter', 'Der Fahrer erschrickt und reagiert', 'Das Auto rollt ungebremst weiter (Reaktionsweg)', 'Die Bremse greift (Bremsweg)', 'Das Auto steht']
          : ['Gefahr taucht auf (Bremslichter vorne)', 'Wahrnehmen und Entscheiden – die Reaktionszeit läuft', 'Ungebremste Fahrt: s_R = v · t_R', 'Verzögerung mit a: s_B = v² : (2a)', 'Stillstand: Anhalteweg = s_R + s_B'],
          ['Das Auto bremst ohne jede Reaktionszeit'], 'Richtig! Mit dem richtigen Abstand hätte jeder stoppen können – aber nicht bei absichtlicher Vollbremsung ohne Grund.', 'Erst die Reaktion, dann das Bremsen.') },
    ],
    back: 'Was sagt der Gutachter?', backOpt: 'Die Rechnung ist eindeutig. Hören Sie zu …',
    quiz: { profi: ['mb1', 'mb2', 'mb3', 'mb4', 'mb5'], klein: ['mb1', 'mb2', 'mb3', 'mb4_k', 'mb5_k'] },
    outro: 'Die Crash Kids sitzen. Und du weißt jetzt mehr über Bremswege als die meisten Fahrlehrer. Abstand halten, Handy weg – sonst bist du der Nächste, den sie abzocken.',
    merk: { profi: ['Anhalteweg = Reaktionsweg + Bremsweg.', 'Reaktionsweg s_R = v · t_R (t_R ≈ 1 s; länger bei Ablenkung, Müdigkeit, Alkohol).',
      'Bremsweg s_B = v² : (2a); a ≈ 8 m/s² trocken, deutlich weniger bei Nässe/Eis.', 'Doppelte Geschwindigkeit → doppelter Reaktionsweg, vierfacher Bremsweg.'],
    klein: ['Anhalteweg = Reaktionsweg + Bremsweg.', 'Faustformel Reaktionsweg: (Tacho : 10) · 3; Bremsweg: (Tacho : 10)².',
      'Doppelt so schnell → Bremsweg viermal so lang.', 'Ablenkung (Handy) verlängert den Reaktionsweg – Nässe und Eis den Bremsweg.'] } },
  { id: 'mkraft', key: 'k_mkraft', name: 'Der Crashtest', reward: 3400,
    giver: { name: 'Ingenieurin Dr. Mei Tanaka', x: at('mkraft').g[0], z: at('mkraft').g[1], rot: 0, cols: COLS('#ffffff', '#f1c27d', '#111111', '#3a3a3a'), o: { longHair: true, clipboard: true } },
    intro: ['„Silver Star Motors“ verkauft Billigautos mit gefälschten Crashtest-Urkunden. Ich hab gesehen, wie sie Gurtstraffer ausbauen und die Knautschzone mit Stahlträgern „verstärken“.',
      'Schleich dich in ihre Werkstatt und sichere Beweise. Dann fahren wir in meiner Crashtest-Halle einen Test – mit Dummy, nicht mit dir.'],
    startOpt: 'Ich schleich mich rein.',
    steps: [
      { x: at('mkraft').s[0][0], z: at('mkraft').s[0][1], sign: ['SILVER STAR', 'Werkstatt · Hintereingang'], label: 'Beweise sichern', goal: 'Schleich dich in die Werkstatt von Silver Star',
        doc: 'An der Werkstattwand: Fotos von Unfällen, darunter falsche Erklärungen. In welche Richtung bewegt sich der Körper jeweils?',
        pz: () => assign('Wohin fliegt der Körper?', 'RÄTSEL · TRÄGHEIT', 'Was passiert mit den Insassen?', ['nach vorn', 'nach hinten', 'zur Seite'],
          kl() ? [['Der Bus bremst scharf', 1], ['Der Bus fährt ruckartig an', 2], ['Das Auto fährt schnell in eine Kurve', 3], ['Frontalaufprall gegen eine Wand', 1], ['Dein Auto wird von hinten gerammt', 2]]
            : [['Der Bus bremst scharf', 1], ['Der Bus fährt ruckartig an', 2], ['Schnelle Kurvenfahrt (nach links)', 3], ['Frontalaufprall gegen eine Wand', 1], ['Heckaufprall – Kopfstütze verhindert Schleudertrauma', 2], ['Seitenaufprall von links (Körper relativ zum Auto)', 3]],
          'Richtig! Der Körper behält seine Bewegung bei – das Auto ändert seine.', 'Der Körper „will“ so weiter, wie er gerade war.') },
      { x: at('mkraft').s[1][0], z: at('mkraft').s[1][1], sign: ['CRASHTEST-HALLE', 'Prüfzentrum'], label: 'Crashtest fahren', goal: 'Fahr in der Crashtest-Halle den Test',
        doc: 'Dr. Tanaka: „Für den Bericht: Warum retten Gurt und Knautschzone Leben?“',
        pz: () => order('Gurt und Knautschzone', 'RÄTSEL · KRAFT', 'Bring die Kette in die richtige Reihenfolge.', kl()
          ? ['Das Auto prallt auf ein Hindernis', 'Der Körper will sich weiterbewegen (Trägheit)', 'Der Gurt hält den Körper fest', 'Die Knautschzone gibt nach, das Abbremsen dauert länger', 'Die Kraft auf den Körper bleibt kleiner']
          : ['Aufprall: Das Auto wird stark abgebremst', 'Der Insasse bewegt sich wegen der Trägheit weiter', 'Der Gurt koppelt ihn an das Auto', 'Die Knautschzone verlängert den Verzögerungsweg, a wird kleiner', 'Die Kraft F = m · a auf den Körper sinkt'],
          ['Der Airbag beschleunigt den Körper nach vorn'], 'Richtig! Silver Star ist geliefert.', 'Am Anfang steht der Aufprall.') },
    ],
    back: 'Wie ist der Test gelaufen?', backOpt: 'Der Dummy hätte keine Chance gehabt. Hören Sie zu …',
    quiz: { profi: ['mk1', 'mk2', 'mk3', 'mk4', 'mk5'], klein: ['mk1', 'mk2', 'mk3', 'mk4_k', 'mk5_k'] },
    outro: 'Silver Star muss alle Autos zurückrufen. Die Stahlträger in der Knautschzone hätten jeden Aufprall doppelt so hart gemacht. Gute Arbeit – und immer anschnallen.',
    merk: { profi: ['Trägheitsgesetz: Ohne Kraft bleibt ein Körper in Ruhe oder in gleichförmiger Bewegung.', 'Grundgleichung: F = m · a (Einheit Newton, 1 N = 1 kg·m/s²).',
      'Knautschzone und Gurt verlängern den Verzögerungsweg → kleinere Verzögerung → kleinere Kraft.', 'Wechselwirkung: Kraft und Gegenkraft sind gleich groß und entgegengesetzt.'],
    klein: ['Trägheit: Ein Körper will so weitermachen, wie er sich gerade bewegt.', 'Kräfte misst man in Newton (N); 1 kg wiegt auf der Erde etwa 10 N.',
      'Der Gurt hält den Körper fest, die Knautschzone macht das Abbremsen sanfter.', 'Ohne Gurt prallt der Körper mit voller Geschwindigkeit auf.'] } },
  { id: 'mdruck', key: 'k_mdruck', name: 'Das Schmugglerboot', reward: 3600,
    giver: { name: 'Hafenmeisterin Capt. Joy Marley', x: at('mdruck').g[0], z: at('mdruck').g[1], rot: 0, cols: COLS('#1d3557', '#5c3a21', '#111111', '#f1faee'), o: { shades: true } },
    intro: ['Die „Tiefsee-Bande“ schmuggelt nachts mit überladenen Booten. Letzte Woche ist eins gesunken – samt Ware. Jetzt versenken sie die Kisten absichtlich und holen sie später mit Bojen wieder hoch.',
      'Fotografier ihr Boot am Strand. Und im Hafenlabor zeig ich dir, warum ein Boot schwimmt – und ab wann es untergeht.'],
    startOpt: 'Ich hol die Fotos.',
    steps: [
      { x: at('mdruck').s[0][0], z: at('mdruck').s[0][1], sign: ['TIEFSEE-BANDE', 'Bootsanleger'], label: 'Fotos machen', goal: 'Fotografiere das Boot der Tiefsee-Bande',
        doc: 'Im Boot: eine Liste der Bande – was sie schwimmend verstecken und was sie versenken. Stimmt das?',
        pz: () => assign('Schwimmt oder sinkt?', 'RÄTSEL · DICHTE', 'Was passiert im Wasser (Dichte von Wasser: 1 g/cm³)?', ['schwimmt', 'sinkt'],
          kl() ? [['Holzkiste (leer)', 1], ['Eisenanker', 2], ['Eiswürfel', 1], ['Goldbarren', 2], ['Styroporbox', 1], ['Stein', 2]]
            : [['Kork (0,24 g/cm³)', 1], ['Aluminium (2,7 g/cm³)', 2], ['Eis (0,92 g/cm³)', 1], ['Olivenöl (0,91 g/cm³)', 1], ['Beton (2,4 g/cm³)', 2], ['Ebenholz (1,2 g/cm³)', 2]],
          'Richtig! Entscheidend ist die Dichte im Vergleich zu Wasser.', 'Kleiner als 1 g/cm³ schwimmt.') },
      { x: at('mdruck').s[1][0], z: at('mdruck').s[1][1], sign: ['HAFENLABOR', 'Küstenwache'], label: 'Ins Hafenlabor', goal: 'Teste im Hafenlabor, wann ein Boot sinkt',
        doc: 'Capt. Marley: „Für den Bericht: Warum schwimmt ein Boot aus Stahl überhaupt?“',
        pz: () => order('Warum ein Stahlboot schwimmt', 'RÄTSEL · AUFTRIEB', 'Bring die Erklärung in die richtige Reihenfolge.', kl()
          ? ['Der Rumpf ist hohl und mit Luft gefüllt', 'Das Boot drückt viel Wasser zur Seite', 'Das Wasser drückt das Boot nach oben (Auftrieb)', 'Auftrieb und Gewicht sind gleich groß – es schwimmt', 'Zu viel Ladung: Es geht unter']
          : ['Der hohle Rumpf verdrängt ein großes Wasservolumen', 'Auftriebskraft = Gewichtskraft des verdrängten Wassers (Archimedes)', 'Das Boot taucht ein, bis F_A = F_G', 'Mehr Ladung → tiefer eintauchen, mehr verdrängtes Wasser', 'Rumpf voll eingetaucht und F_G > F_A,max → es sinkt'],
          ['Stahl ist leichter als Wasser'], 'Richtig! Die Tiefsee-Bande hat ihre Boote systematisch überladen.', 'Am Anfang steht der hohle Rumpf.') },
    ],
    back: 'Was hast du rausgefunden?', backOpt: 'Viel zu viel Ladung. Hören Sie zu …',
    quiz: { profi: ['md1', 'md2', 'md3', 'md4', 'md5'], klein: ['md1', 'md2', 'md3', 'md4_k', 'md5_k'] },
    outro: 'Die Küstenwache hat die Bojen gefunden – und die Bande gleich dazu. Du hast die ganze Akte „Bewegung & Kraft“ geschafft. Respekt, Kapitän!',
    merk: { profi: ['Dichte ρ = m : V; Wasser 1 g/cm³, Meerwasser ≈ 1,025 g/cm³.', 'Archimedes: Auftriebskraft F_A = ρ_Fl · V_verdrängt · g.',
      'Schwimmen: F_A = F_G bei teilweisem Eintauchen; Sinken: F_G > F_A,max.', 'Schiffe schwimmen wegen ihrer kleinen mittleren Dichte (hohler Rumpf).'],
    klein: ['Dichte = Masse : Volumen.', 'Was eine kleinere Dichte als Wasser hat, schwimmt.', 'Wasser drückt eingetauchte Körper nach oben (Auftrieb).', 'Ein Boot schwimmt, solange es genug Wasser verdrängt – zu viel Ladung lässt es sinken.'] } },
];
