// Akte Druck & Fliegen (Physik, VISION PHY-DRU-LUFT, PHY-DRU-HYD, PHY-FALL, PHY-FLUG; Profi Kl. 9/10, Klein Kl. 7/8)
// Krimi-Stil: Saugnapf-Fassadenkletterer, Schrottpresse, abgeworfene Fallschirm-Pakete, Schmuggel-Drohnen.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Physik · Druck & Fliegen', 'druck'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('druck');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Luftdruck
  drl1: q(B, 'Warum hält ein Saugnapf an einer glatten Scheibe?', ['*Unter dem Napf ist weniger Luft – der äußere Luftdruck presst ihn an die Scheibe.', 'Er klebt mit Leim.', 'Die Scheibe zieht ihn an.'], 'Der Saugnapf „saugt“ nicht – er wird gedrückt.'),
  drl2: q(B, 'Wie groß ist der Luftdruck auf Meereshöhe ungefähr?', ['*etwa 1 bar (1013 hPa)', 'etwa 10 bar', 'etwa 0,01 bar'], 'Das entspricht etwa 10 N auf jeden Quadratzentimeter.'),
  drl3: q(B, 'Was passiert mit dem Luftdruck, wenn man auf einen hohen Berg steigt?', ['*Er nimmt ab – über einem liegt weniger Luft.', 'Er nimmt zu.', 'Er bleibt gleich.'], 'Auf der Zugspitze (fast 3000 m) ist er nur noch etwa 0,7 bar.'),
  drl4: q(P, 'Ein Saugnapf hat 100 cm² Fläche, darunter herrscht noch 0,4 bar. Welche Kraft drückt ihn höchstens an?', ['*600 N', '1000 N', '400 N'], 'Druckdifferenz 0,6 bar = 60 000 Pa; F = Δp · A = 60 000 Pa · 0,01 m² = 600 N.'),
  drl5: q(P, 'Was zeigten die Magdeburger Halbkugeln (Otto von Guericke, 1654)?', ['*Luftdruck kann enorme Kräfte ausüben: 16 Pferde bekamen zwei luftleere Halbkugeln nicht auseinander.', 'Dass Luft nichts wiegt.', 'Dass Vakuum Dinge anzieht.'], 'Sobald man Luft einließ, fielen die Halbkugeln von selbst auseinander.'),
  drl4_k: q(Kl, 'Warum knacken die Ohren beim Fahren in einem schnellen Aufzug oder beim Fliegen?', ['*Der Luftdruck außen ändert sich, im Ohr gleicht er sich erst verzögert aus.', 'Weil es laut ist.', 'Wegen der Kälte.'], 'Schlucken oder Gähnen hilft beim Druckausgleich.'),
  drl5_k: q(Kl, 'Womit misst man den Luftdruck?', ['*Mit einem Barometer', 'Mit einem Thermometer', 'Mit einem Tachometer'], 'Wetterdienste nutzen Barometer: Fallender Druck kündigt oft schlechtes Wetter an.'),
  // 2 · Schweredruck & Hydraulik
  drh1: q(B, 'Warum tun beim Tauchen in 3 m Tiefe die Ohren weh?', ['*Das Wasser über einem drückt – je tiefer, desto größer der Druck.', 'Weil das Wasser kalt ist.', 'Weil man die Luft anhält.'], 'Alle 10 m Wassertiefe kommt etwa 1 bar dazu.'),
  drh2: q(B, 'Wie funktioniert eine hydraulische Presse?', ['*Ein kleiner Kolben drückt Öl, das Öl drückt auf einen großen Kolben – die Kraft wird vervielfacht.', 'Mit einem starken Magneten.', 'Mit Luftdruck von außen.'], 'Der Druck im Öl ist überall gleich; die größere Fläche bekommt mehr Kraft.'),
  drh3: q(B, 'Was ist der „Preis“ für die Kraftverstärkung bei der Hydraulik?', ['*Der kleine Kolben muss einen viel längeren Weg zurücklegen.', 'Es wird mehr Öl verbraucht.', 'Es gibt keinen Preis.'], 'Wie beim Hebel: Was an Kraft gewonnen wird, geht an Weg verloren.'),
  drh4: q(P, 'Kleiner Kolben 5 cm², großer Kolben 500 cm², Kraft am kleinen Kolben 200 N. Welche Kraft wirkt am großen?', ['*20 000 N', '2000 N', '200 N'], 'F₂ = F₁ · A₂ : A₁ = 200 N · 100.'),
  drh5: q(P, 'Wie groß ist der Gesamtdruck auf einen Taucher in 30 m Tiefe?', ['*etwa 4 bar (1 bar Luft + 3 bar Wasser)', 'etwa 3 bar', 'etwa 30 bar'], 'p = ρ · g · h = 1000 · 10 · 30 Pa = 3 bar, dazu der Luftdruck.'),
  drh4_k: q(Kl, 'Warum ist eine Staumauer unten dicker als oben?', ['*Unten ist der Wasserdruck am größten.', 'Damit sie schöner aussieht.', 'Weil oben mehr Wasser ist.'], 'Der Druck hängt von der Tiefe ab, nicht von der Größe des Sees.'),
  drh5_k: q(Kl, 'Wo steckt im Auto Hydraulik?', ['*In der Bremse – der Fuß drückt Bremsflüssigkeit, die die Bremsen an allen Rädern drückt.', 'Im Radio', 'Im Scheinwerfer'], 'So reicht eine kleine Fußkraft für eine große Bremskraft.'),
  // 3 · Freier Fall & Fallschirm
  drf1: q(B, 'Fallen ohne Luft eine Feder und ein Hammer gleich schnell?', ['*Ja – im Vakuum fallen alle Körper gleich schnell.', 'Nein, der Hammer ist schneller.', 'Nein, die Feder ist schneller.'], 'Astronaut David Scott zeigte das 1971 auf dem Mond.'),
  drf2: q(B, 'Wozu dient ein Fallschirm?', ['*Er vergrößert den Luftwiderstand stark – man fällt viel langsamer.', 'Er macht leichter.', 'Er hebt die Schwerkraft auf.'], 'Mit offenem Schirm landet man mit etwa 5 m/s.'),
  drf3: q(B, 'Warum fällt ein Fallschirmspringer nicht immer schneller?', ['*Der Luftwiderstand wächst mit der Geschwindigkeit, bis er so groß ist wie die Gewichtskraft.', 'Weil die Erde ihn nicht mehr anzieht.', 'Er wird immer schneller.'], 'Ohne Schirm erreicht man etwa 200 km/h als Endgeschwindigkeit.'),
  drf4: q(P, 'Ein Paket fällt (ohne Luftwiderstand) 3 s lang. Wie schnell ist es dann, und wie tief ist es gefallen? (g ≈ 10 m/s²)', ['*30 m/s und 45 m', '30 m/s und 90 m', '10 m/s und 30 m'], 'v = g · t; s = ½ · g · t².'),
  drf5: q(P, 'Wie viel größer ist der Luftwiderstand bei doppelter Geschwindigkeit (bei hohen Geschwindigkeiten)?', ['*etwa viermal so groß', 'doppelt so groß', 'gleich groß'], 'F_L ~ v² – darum steigt der Spritverbrauch beim schnellen Fahren so stark.'),
  drf4_k: q(Kl, 'Eine Münze und ein Blatt Papier fallen. Das Papier fällt langsamer. Warum?', ['*Es hat im Verhältnis zu seinem Gewicht viel mehr Luftwiderstand.', 'Weil Papier leichter von der Erde angezogen wird.', 'Weil Papier gegen die Schwerkraft fliegt.'], 'Zerknüllt man das Papier zu einer Kugel, fällt es fast so schnell wie die Münze.'),
  drf5_k: q(Kl, 'Welche Kraft zieht alles nach unten?', ['*Die Gewichtskraft (Erdanziehung)', 'Der Luftdruck', 'Die Reibung'], 'Auf der Erde wirkt auf 1 kg etwa 10 N.'),
  // 4 · Fliegen
  drw1: q(B, 'Wie entsteht der Auftrieb am Flügel?', ['*Der Flügel lenkt die Luft nach unten – dadurch wird er nach oben gedrückt; oben entsteht zusätzlich Unterdruck.', 'Durch das Gewicht des Flugzeugs.', 'Durch Wärme.'], 'Actio = Reactio: Luft nach unten, Flügel nach oben.'),
  drw2: q(B, 'Was passiert, wenn man den Flügel zu steil anstellt?', ['*Die Strömung reißt ab – der Auftrieb bricht zusammen.', 'Man fliegt schneller.', 'Nichts.'], 'Das heißt Strömungsabriss; bei vielen Flügeln ab etwa 15°.'),
  drw3: q(B, 'Welche vier Kräfte wirken auf ein fliegendes Flugzeug?', ['*Auftrieb, Gewichtskraft, Vortrieb (Schub), Luftwiderstand', 'Nur Auftrieb und Schub', 'Reibung und Magnetismus'], 'Im gleichmäßigen Geradeausflug heben sie sich paarweise auf.'),
  drw4: q(P, 'Ein Flugzeug fliegt doppelt so schnell. Wie ändert sich der Auftrieb (gleicher Anstellwinkel)?', ['*etwa viermal so groß', 'doppelt so groß', 'gleich'], 'Auftrieb ~ v². Darum landen Flugzeuge mit ausgefahrenen Klappen: mehr Auftrieb bei kleiner Geschwindigkeit.'),
  drw5: q(P, 'Warum braucht eine schwer beladene Drohne mehr Leistung?', ['*Für mehr Auftrieb müssen die Rotoren mehr Luft pro Sekunde schneller nach unten beschleunigen.', 'Weil sie mehr Luftdruck braucht.', 'Gar nicht.'], 'Darum ist die Zuladung von Drohnen eng begrenzt.'),
  drw4_k: q(Kl, 'Wie bleibt ein Hubschrauber in der Luft?', ['*Die drehenden Rotorblätter sind kleine Flügel und drücken Luft nach unten.', 'Er ist leichter als Luft.', 'Mit Magneten.'], 'Drohnen funktionieren genauso – nur mit vier oder mehr Rotoren.'),
  drw5_k: q(Kl, 'Warum starten Flugzeuge gegen den Wind?', ['*Dann strömt mehr Luft über die Flügel – sie heben früher ab.', 'Damit es nicht so laut ist.', 'Das ist egal.'], 'Wichtig ist die Geschwindigkeit gegenüber der Luft.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const DRUCK = [
  { id: 'dluft', key: 'k_dluft', name: 'Der Saugnapf-Kletterer', reward: 3400,
    giver: { name: 'Sicherheitschef Marcus Reyes', x: at('dluft').g[0], z: at('dluft').g[1], rot: 0, cols: COLS('#1b263b', '#8d5524', '#111111', '#0d1b2a'), o: {} },
    intro: ['Jemand klettert nachts an der Glasfassade unseres Juwelier-Hochhauses hoch – mit Saugnäpfen an Händen und Knien. Die Polizei sagt, das sei unmöglich. Ich sage: Physik.',
      'Er ist gerade wieder unten aufgetaucht. Schnapp ihn dir! Danach rechnen wir aus, ob ein Saugnapf einen Menschen halten kann.'],
    startOpt: 'Ich schnapp ihn mir.',
    steps: [
      { x: at('dluft').s[0][0], z: at('dluft').s[0][1], sign: ['DIAMOND TOWER', 'Juwelier'], label: 'Kletterer stellen', goal: 'Stell den Fassadenkletterer am Diamond Tower',
        doc: 'In seinem Rucksack: Notizen über Druck. Was hat mit Luftdruck zu tun?',
        pz: () => assign('Luftdruck im Alltag', 'RÄTSEL · LUFTDRUCK', 'Ordne zu.', ['Luftdruck drückt', 'hat nichts mit Luftdruck zu tun'],
          kl() ? [['Saugnapf hält an der Scheibe', 1], ['Trinken mit dem Strohhalm', 1], ['Ohren knacken im Aufzug', 1], ['Ein Magnet hält am Kühlschrank', 2], ['Ein Ball rollt bergab', 2]]
            : [['Saugnapf', 1], ['Strohhalm', 1], ['Spritze aufziehen', 1], ['Wasser kocht auf dem Berg früher', 1], ['Magnet am Kühlschrank', 2], ['Klebeband hält', 2]],
          'Richtig! Luftdruck wirkt überall.', 'Beim Saugnapf drückt die Luft.') },
      { x: at('dluft').s[1][0], z: at('dluft').s[1][1], sign: ['PHYSIK-LABOR', 'Uni Nice City'], label: 'Saugnapf testen', goal: 'Teste im Physik-Labor die Saugnäpfe',
        doc: 'Die Physikerin: „Wie funktioniert ein Saugnapf? Bring die Schritte in die richtige Reihenfolge.“',
        pz: () => order('So hält ein Saugnapf', 'RÄTSEL · SAUGNAPF', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Saugnapf auf die glatte Scheibe drücken', 'Dabei wird Luft unter dem Napf herausgedrückt', 'Der Gummi will zurückfedern', 'Unter dem Napf ist jetzt weniger Luft', 'Die Luft von außen drückt den Napf fest an']
          : ['Napf andrücken: Luft entweicht, Volumen unter dem Napf sinkt', 'Gummi federt zurück: Volumen vergrößert sich wieder', 'Druck unter dem Napf sinkt (gleiche Luftmenge, größeres Volumen)', 'Druckdifferenz zum äußeren Luftdruck entsteht', 'Haltekraft F = Δp · A'],
          ['Der Napf zieht die Scheibe an'], 'Richtig!', 'Zuerst wird angedrückt.') },
    ],
    back: 'Ist das möglich?', backOpt: 'Ja. Hören Sie zu …',
    quiz: { profi: ['drl1', 'drl2', 'drl3', 'drl4', 'drl5'], klein: ['drl1', 'drl2', 'drl3', 'drl4_k', 'drl5_k'] },
    outro: 'Der Kletterer hatte Saugnäpfe mit Pumpe – Profi-Werkzeug für Glaser. Wir haben die Fassade jetzt mit einer rauen Folie beschichtet: Da entweicht Luft, und kein Saugnapf hält mehr.',
    after: () => K.askTrack('druck'),
    merk: { profi: ['Druck p = F : A; Einheit 1 Pa = 1 N/m²; 1 bar = 100 000 Pa.', 'Luftdruck auf Meereshöhe ≈ 1013 hPa ≈ 10 N/cm²; nimmt mit der Höhe ab.',
      'Saugnapf: äußerer Luftdruck drückt; Haltekraft F = Δp · A.', 'Magdeburger Halbkugeln (Guericke 1654): Wirkung des Luftdrucks.'],
    klein: ['Die Luft drückt von allen Seiten: Luftdruck.', 'Auf Meereshöhe etwa 1 bar; auf Bergen weniger.',
      'Ein Saugnapf wird von der Luft angedrückt, er saugt nicht.', 'Luftdruck misst man mit dem Barometer.'] } },
  { id: 'dhydro', key: 'k_dhydro', name: 'Die Schrottpresse', reward: 3600,
    giver: { name: 'Kommissarin Leah Okonkwo', x: at('dhydro').g[0], z: at('dhydro').g[1], rot: 0, cols: COLS('#3d405b', '#5c3a21', '#111111', '#22223b'), o: { longHair: true } },
    intro: ['Ein Fluchtwagen ist verschwunden. Wir vermuten: Er landet heute Nacht in der Schrottpresse von „Crusher Carl“ – dann ist jede Spur weg.',
      'Schleich dich auf den Schrottplatz und schau nach. Danach erkläre ich dir, wie eine Presse ein ganzes Auto zusammendrückt – mit ein bisschen Öl.'],
    startOpt: 'Ich schleich mich rein.',
    steps: [
      { x: at('dhydro').s[0][0], z: at('dhydro').s[0][1], sign: ['CRUSHER CARL', 'Schrottplatz'], label: 'Auf den Schrottplatz', goal: 'Schleich dich auf Crusher Carls Schrottplatz',
        doc: 'Am Schaltkasten der Presse: ein Zettel mit Begriffen. Ordne zu.',
        pz: () => assign('Hydraulik', 'RÄTSEL · HYDRAULIK', 'Was gehört zum kleinen, was zum großen Kolben?', ['kleiner Kolben', 'großer Kolben'],
          kl() ? [['kleine Kraft', 1], ['langer Weg', 1], ['große Kraft', 2], ['kurzer Weg', 2]]
            : [['kleine Fläche A₁', 1], ['kleine Kraft F₁', 1], ['langer Weg s₁', 1], ['große Fläche A₂', 2], ['große Kraft F₂', 2], ['kurzer Weg s₂', 2]],
          'Richtig! Kraft gewonnen, Weg verloren.', 'Am kleinen Kolben ist die Kraft klein.') },
      { x: at('dhydro').s[1][0], z: at('dhydro').s[1][1], sign: ['POLIZEI-TECHNIK', 'Labor'], label: 'Presse untersuchen', goal: 'Untersuche das Prinzip der Presse bei der Polizeitechnik',
        doc: 'Die Kommissarin: „Wie kommt die Kraft vom Pumpenhebel bis zur Pressplatte?“',
        pz: () => order('Kraftübertragung in der Presse', 'RÄTSEL · PRESSE', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Pumpe drückt auf den kleinen Kolben', 'Das Öl wird zusammengedrückt', 'Das Öl drückt überall gleich stark', 'Der große Kolben wird mit großer Kraft hochgedrückt', 'Die Pressplatte drückt das Auto zusammen']
          : ['Kraft F₁ wirkt auf kleinen Kolben (Fläche A₁)', 'Im Öl entsteht der Druck p = F₁ : A₁', 'Druck breitet sich allseitig gleich aus (Pascal)', 'Am großen Kolben: F₂ = p · A₂', 'Pressplatte bewegt sich – kurzer Weg, große Kraft'],
          ['Das Öl verwandelt sich in Strom'], 'Richtig!', 'Am Anfang steht die Pumpe.') },
    ],
    back: 'Ist der Wagen noch da?', backOpt: 'Gerade noch. Hören Sie zu …',
    quiz: { profi: ['drh1', 'drh2', 'drh3', 'drh4', 'drh5'], klein: ['drh1', 'drh2', 'drh3', 'drh4_k', 'drh5_k'] },
    outro: 'Wir haben den Fluchtwagen beschlagnahmt, bevor die Presse loslegte. Crusher Carl redet jetzt – und zwar viel.',
    merk: { profi: ['Schweredruck p = ρ · g · h; im Wasser ≈ +1 bar pro 10 m.', 'Pascal: Druck in Flüssigkeiten breitet sich allseitig gleich aus.',
      'Hydraulik: F₁ : A₁ = F₂ : A₂; Wege: s₁ · A₁ = s₂ · A₂ (Energieerhaltung).', 'Anwendungen: Presse, Hebebühne, Bagger, Autobremse.'],
    klein: ['Je tiefer im Wasser, desto größer der Druck.', 'Hydraulik: Kleiner Kolben, kleine Kraft – großer Kolben, große Kraft.',
      'Dafür muss der kleine Kolben einen langen Weg gehen.', 'Hydraulik steckt in Bremsen, Baggern und Hebebühnen.'] } },
  { id: 'dfall', key: 'k_dfall', name: 'Pakete vom Himmel', reward: 3800,
    giver: { name: 'Zollfahnder Kenji Watanabe', x: at('dfall').g[0], z: at('dfall').g[1], rot: 0, cols: COLS('#2a9d8f', '#f1c27d', '#111111', '#264653'), o: { clipboard: true } },
    intro: ['Ein Kleinflugzeug wirft nachts Pakete mit Fallschirmen über der Stadt ab – Schmuggelware. Unten sammeln Kuriere sie ein, bevor wir da sind.',
      'Heute sind drei Pakete gelandet. Sammle sie vor den Kurieren ein! Danach berechnen wir, wo und wie schnell so ein Paket aufschlägt.'],
    startOpt: 'Ich sammle sie ein.',
    steps: [
      { x: at('dfall').s[0][0], z: at('dfall').s[0][1], sign: ['LANDEZONE', 'Pakete'], label: 'Pakete sammeln', goal: 'Sammle drei abgeworfene Pakete ein',
        doc: 'An einem Fallschirm hängt ein Etikett mit Kräften. Welche Kraft wirkt wohin?',
        pz: () => assign('Kräfte beim Fallen', 'RÄTSEL · KRÄFTE', 'Ordne zu.', ['nach unten', 'nach oben (gegen die Bewegung)'],
          kl() ? [['Gewichtskraft', 1], ['Erdanziehung', 1], ['Luftwiderstand', 2], ['Bremswirkung des Schirms', 2]]
            : [['Gewichtskraft F_G = m · g', 1], ['beschleunigt am Anfang', 1], ['Luftwiderstand F_L', 2], ['wächst mit v²', 2], ['ist bei Endgeschwindigkeit so groß wie F_G', 2]],
          'Richtig!', 'Die Gewichtskraft zieht nach unten.') },
      { x: at('dfall').s[1][0], z: at('dfall').s[1][1], sign: ['ZOLLFAHNDUNG', 'Auswertung'], label: 'Fallversuch', goal: 'Werte bei der Zollfahndung den Fall der Pakete aus',
        doc: 'Kenji: „Was passiert bei einem Fallschirmsprung? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Ein Fallschirmsprung', 'RÄTSEL · FALL', 'Bring die Phasen in die richtige Reihenfolge.', kl()
          ? ['Springer verlässt das Flugzeug', 'Er wird immer schneller', 'Der Luftwiderstand wird größer, er wird nicht mehr schneller', 'Der Fallschirm öffnet sich und bremst stark', 'Er landet langsam']
          : ['Absprung: v ≈ 0, Beschleunigung ≈ g', 'v steigt, F_L wächst mit v²', 'F_L = F_G: Endgeschwindigkeit ≈ 55 m/s', 'Schirm öffnet: F_L ≫ F_G, starke Verzögerung', 'Neue, kleine Endgeschwindigkeit ≈ 5 m/s – Landung'],
          ['Der Springer schwebt wieder nach oben'], 'Richtig!', 'Am Anfang steht der Absprung.') },
    ],
    back: 'Was ist mit den Paketen?', backOpt: 'Gesichert. Hören Sie zu …',
    quiz: { profi: ['drf1', 'drf2', 'drf3', 'drf4', 'drf5'], klein: ['drf1', 'drf2', 'drf3', 'drf4_k', 'drf5_k'] },
    outro: 'Aus Abwurfhöhe und Wind haben wir zurückgerechnet, wo das Flugzeug abgeworfen hat. Die Flugsicherung hatte es auf dem Radar – der Pilot ist gelandet und festgenommen.',
    merk: { profi: ['Freier Fall (ohne Luft): v = g · t, s = ½ · g · t², g ≈ 9,81 m/s².', 'Im Vakuum fallen alle Körper gleich schnell.',
      'Luftwiderstand F_L ~ A · v²; Endgeschwindigkeit, wenn F_L = F_G.', 'Fallschirm: große Fläche → kleine Endgeschwindigkeit (≈ 5 m/s).'],
    klein: ['Ohne Luft fallen alle Dinge gleich schnell.', 'Der Luftwiderstand bremst – besonders bei großer Fläche.',
      'Ein Springer wird nicht unendlich schnell: Irgendwann bremst die Luft so stark, wie die Erde zieht.', 'Der Fallschirm macht den Fall langsam.'] } },
  { id: 'dflug', key: 'k_dflug', name: 'Die Drohnen-Schmuggler', reward: 4000,
    giver: { name: 'Pilotin Captain Ana Lima', x: at('dflug').g[0], z: at('dflug').g[1], rot: 0, cols: COLS('#003049', '#c68e64', '#111111', '#003049'), o: { longHair: true } },
    intro: ['Schwere Lastdrohnen fliegen nachts über den Flughafen – illegal und gefährlich für die Flugzeuge. Eine Bande schmuggelt damit Waren über die Grenze.',
      'Ihre Drohnen stehen auf einem Dach startklar. Leg sie lahm! Danach zeige ich dir im Flugsimulator, warum Flügel und Rotoren überhaupt tragen.'],
    startOpt: 'Ich leg sie lahm.',
    steps: [
      { x: at('dflug').s[0][0], z: at('dflug').s[0][1], sign: ['SKYCARGO', 'Startplatz'], label: 'Drohnen stoppen', goal: 'Leg die Schmuggel-Drohnen lahm',
        doc: 'Im Steuerkoffer: ein Schaubild der Kräfte am Flugzeug. Ordne zu.',
        pz: () => assign('Kräfte beim Fliegen', 'RÄTSEL · FLUG', 'Wohin wirkt die Kraft?', ['nach oben', 'nach unten', 'nach vorne', 'nach hinten'],
          kl() ? [['Auftrieb', 1], ['Gewichtskraft', 2], ['Schub der Triebwerke', 3], ['Luftwiderstand', 4]]
            : [['Auftrieb am Flügel', 1], ['Gewichtskraft', 2], ['Schub (Vortrieb)', 3], ['Luftwiderstand', 4], ['Rotorschub einer schwebenden Drohne', 1], ['Gewicht der Zuladung', 2]],
          'Richtig! Vier Kräfte im Gleichgewicht.', 'Der Auftrieb zieht nach oben.') },
      { x: at('dflug').s[1][0], z: at('dflug').s[1][1], sign: ['FLUGSIMULATOR', 'Airport Nice City'], label: 'In den Simulator', goal: 'Teste im Flugsimulator den Auftrieb',
        doc: 'Ana: „Wie hebt ein Flugzeug ab? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Der Start', 'RÄTSEL · ABHEBEN', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Triebwerke geben Schub', 'Das Flugzeug rollt immer schneller', 'Mehr Luft strömt über die Flügel', 'Pilot hebt die Nase leicht an', 'Auftrieb wird größer als das Gewicht – es hebt ab']
          : ['Schub > Widerstand: Beschleunigung auf der Bahn', 'Auftrieb wächst mit v²', 'Rotieren: Anstellwinkel vergrößern', 'Auftrieb > Gewichtskraft: Abheben', 'Steigflug, Klappen einfahren, Widerstand sinkt'],
          ['Die Flügel schlagen wie bei einem Vogel'], 'Richtig!', 'Zuerst kommt der Schub.') },
    ],
    back: 'Sind die Drohnen gestoppt?', backOpt: 'Alle. Hören Sie zu …',
    quiz: { profi: ['drw1', 'drw2', 'drw3', 'drw4', 'drw5'], klein: ['drw1', 'drw2', 'drw3', 'drw4_k', 'drw5_k'] },
    outro: 'Die Drohnen sind lahmgelegt, die Bande ist ausgehoben. Der Luftraum ist wieder sicher. Du hast die Akte „Druck & Fliegen“ geschafft!',
    merk: { profi: ['Auftrieb: Flügel lenkt Luft nach unten (Impuls) + Unterdruck auf der Oberseite.', 'Auftrieb ~ v² und wächst mit dem Anstellwinkel – bis zum Strömungsabriss (≈ 15°).',
      'Vier Kräfte: Auftrieb, Gewichtskraft, Schub, Luftwiderstand.', 'Rotoren (Hubschrauber, Drohne) = drehende Flügel.'],
    klein: ['Flügel lenken Luft nach unten – das Flugzeug wird nach oben gedrückt.', 'Je schneller, desto mehr Auftrieb.',
      'Zu steil angestellt: Die Strömung reißt ab.', 'Hubschrauber und Drohnen haben drehende Flügel (Rotoren).'] } },
];
