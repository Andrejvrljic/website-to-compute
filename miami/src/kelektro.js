// Akte Elektronik & Codes (Physik, VISION PHY-ELK-DIO, PHY-ELK-TRA, INF-MORSE, PHY-ELK-LS; Profi Kl. 9/10, Klein Kl. 7/8)
// Binärzahlen und 5G stehen bereits in der Akte „Informationsübertragung“ (kinfo.js: ddigital, dfunk) – hier nur Querverweise.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Physik · Elektronik & Codes', 'elektro'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('elektro');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Diode & LED
  eld1: q(B, 'Was macht eine Diode?', ['*Sie lässt Strom nur in eine Richtung durch.', 'Sie speichert Strom.', 'Sie verstärkt Strom.'], 'Wie ein Ventil für elektrischen Strom.'),
  eld2: q(B, 'Eine LED leuchtet nicht. Was ist eine mögliche Ursache?', ['*Sie ist falsch herum eingebaut (Sperrrichtung).', 'Sie ist zu hell.', 'Der Strom ist zu langsam.'], 'Das kurze Bein (Kathode) gehört zum Minuspol.'),
  eld3: q(B, 'Warum braucht eine LED meist einen Vorwiderstand?', ['*Ohne ihn fließt zu viel Strom und die LED geht kaputt.', 'Damit sie bunt wird.', 'Damit sie blinkt.'], 'Der Widerstand begrenzt die Stromstärke.'),
  eld4: q(P, 'Eine rote LED (2 V, 20 mA) soll an 9 V betrieben werden. Welcher Vorwiderstand ist nötig?', ['*350 Ω (gewählt wird z. B. 390 Ω)', '450 Ω', '35 Ω'], 'R = (9 V − 2 V) : 0,02 A = 350 Ω.'),
  eld5: q(P, 'Wozu nutzt man Dioden in Netzteilen?', ['*Als Gleichrichter: Aus Wechselstrom wird (pulsierender) Gleichstrom.', 'Um die Spannung zu erhöhen.', 'Als Sicherung.'], 'Vier Dioden in einer Brückenschaltung nutzen beide Halbwellen.'),
  eld4_k: q(Kl, 'Warum sparen LEDs Strom im Vergleich zu Glühlampen?', ['*Sie wandeln mehr Energie in Licht und weniger in Wärme um.', 'Weil sie kleiner sind.', 'Weil sie seltener leuchten.'], 'Eine Glühlampe ist eigentlich eher eine Heizung.'),
  eld5_k: q(Kl, 'Woran erkennt man bei einer LED den Minuspol?', ['*Am kürzeren Bein und an der abgeflachten Seite', 'An der Farbe', 'Gar nicht'], 'Das kurze Bein heißt Kathode.'),
  // 2 · Transistor
  elt1: q(B, 'Was kann ein Transistor?', ['*Mit einem kleinen Strom einen großen Strom schalten oder verstärken', 'Strom erzeugen', 'Licht in Strom verwandeln'], 'In jedem Handy stecken Milliarden Transistoren.'),
  elt2: q(B, 'Wie heißen die drei Anschlüsse eines Transistors?', ['*Basis, Kollektor, Emitter', 'Plus, Minus, Erde', 'Anode, Kathode, Gitter'], 'Ein kleiner Basisstrom steuert den großen Kollektor-Emitter-Strom.'),
  elt3: q(B, 'Was macht ein Dämmerungsschalter?', ['*Er schaltet das Licht ein, wenn es dunkel wird.', 'Er macht es dunkel.', 'Er misst die Temperatur.'], 'Ein lichtabhängiger Widerstand (LDR) steuert einen Transistor.'),
  elt4: q(P, 'Ein Transistor hat die Stromverstärkung B = 100. Der Basisstrom ist 0,5 mA. Wie groß ist der Kollektorstrom?', ['*50 mA', '0,5 mA', '5 A'], 'I_C = B · I_B.'),
  elt5: q(P, 'Wie verhält sich ein LDR (Fotowiderstand)?', ['*Je heller, desto kleiner sein Widerstand.', 'Je heller, desto größer sein Widerstand.', 'Er reagiert nicht auf Licht.'], 'Im Spannungsteiler ändert sich dadurch die Spannung an der Basis.'),
  elt4_k: q(Kl, 'Wie hat der Einbrecher die Gartenbeleuchtung ausgetrickst?', ['*Er hat den Lichtsensor mit einer Taschenlampe angeleuchtet – der Schalter „dachte“, es sei Tag.', 'Er hat die Lampen gestohlen.', 'Er hat den Strom abgestellt.'], 'Sensoren messen nur, was bei ihnen ankommt.'),
  elt5_k: q(Kl, 'Wann wurde der Transistor erfunden?', ['*1947', '1847', '2007'], 'Er ersetzte große, heiße Elektronenröhren und machte kleine Computer möglich.'),
  // 3 · Morsen & Codes
  elm1: q(B, 'Wie lautet SOS im Morsecode?', ['*· · ·  − − −  · · ·', '− − −  · · ·  − − −', '· − · −'], 'Drei kurz, drei lang, drei kurz – leicht zu senden und zu erkennen.'),
  elm2: q(B, 'Warum haben häufige Buchstaben wie E (·) und T (−) kurze Morsezeichen?', ['*So werden Nachrichten insgesamt kürzer und schneller.', 'Zufall.', 'Weil sie am Anfang des Alphabets stehen.'], 'Morse zählte dafür die Buchstaben in einem Setzkasten einer Druckerei.'),
  elm3: q(B, 'Womit kann man morsen?', ['*Mit allem, was kurz und lang sein kann: Licht, Ton, Klopfen, Funk', 'Nur mit Funk', 'Nur mit Kabeln'], 'Schiffe morsten früher mit Lichtsignalen von Brücke zu Brücke.'),
  elm4: q(P, 'Worin unterscheidet sich Morsecode von 8-Bit-ASCII?', ['*Morse nutzt unterschiedlich lange Zeichen, ASCII hat für jedes Zeichen gleich viele Bits.', 'Es gibt keinen Unterschied.', 'ASCII ist älter.'], 'Codes mit variabler Länge sparen Platz – das nutzt man auch bei der Datenkompression.'),
  elm5: q(P, 'Warum braucht Morsecode Pausen zwischen den Buchstaben?', ['*Sonst wäre die Zeichenfolge mehrdeutig (z. B. „· ·“ = I oder E E).', 'Damit der Funker atmen kann.', 'Pausen sind unnötig.'], 'Ein Code muss eindeutig dekodierbar sein.'),
  elm4_k: q(Kl, 'Wer hat den Morsecode erfunden?', ['*Samuel Morse (mit Alfred Vail), um 1838', 'Thomas Edison', 'Albert Einstein'], 'Er wurde für den elektrischen Telegrafen entwickelt.'),
  elm5_k: q(Kl, 'Was ist ein Code?', ['*Eine Vereinbarung, wie Zeichen in andere Zeichen übersetzt werden', 'Ein Passwort', 'Ein Computervirus'], 'Morsecode, Binärcode und Blindenschrift sind Codes.'),
  // 4 · Lautsprecher & Mikrofon
  els1: q(B, 'Was bewegt die Membran eines Lautsprechers?', ['*Eine Spule im Magnetfeld – fließt Wechselstrom, wird sie hin- und hergezogen.', 'Ein kleiner Motor', 'Luftdruck aus dem Handy'], 'Die Membran schiebt die Luft an – Schall entsteht.'),
  els2: q(B, 'Was passiert, wenn die Membran schneller schwingt?', ['*Der Ton wird höher.', 'Der Ton wird lauter.', 'Der Ton wird leiser.'], 'Weiter schwingen = lauter; schneller schwingen = höher.'),
  els3: q(B, 'Wie funktioniert ein einfaches (dynamisches) Mikrofon?', ['*Wie ein umgekehrter Lautsprecher: Schall bewegt die Spule im Magnetfeld, dabei entsteht eine Spannung.', 'Es nimmt Schall in einer Flasche auf.', 'Es leuchtet bei Schall.'], 'Das ist elektromagnetische Induktion.'),
  els4: q(P, 'Welche Kraft bewegt die Schwingspule im Lautsprecher?', ['*Die Lorentzkraft auf den stromdurchflossenen Leiter im Magnetfeld', 'Die Gewichtskraft', 'Die Reibungskraft'], 'Die Richtung kehrt sich mit der Stromrichtung um – im Takt der Wechselspannung.'),
  els5: q(P, 'Warum entsteht mit Gleichstrom kein Ton im Lautsprecher?', ['*Die Membran wird nur einmal in eine Richtung ausgelenkt und bleibt dort – es entsteht keine Schwingung.', 'Weil Gleichstrom zu schwach ist.', 'Es entsteht ein sehr tiefer Ton.'], 'Man hört nur beim Ein- und Ausschalten ein Knacken.'),
  els4_k: q(Kl, 'In welchem Bereich hören Menschen Töne?', ['*etwa 20 Hz bis 20 000 Hz', 'nur 1 bis 10 Hz', 'über 1 000 000 Hz'], 'Mit dem Alter sinkt die obere Grenze.'),
  els5_k: q(Kl, 'Was ist eine „Wanze“?', ['*Ein verstecktes Mikrofon mit Sender zum Abhören', 'Ein Insekt im Lautsprecher', 'Ein Kabel'], 'Heimliches Abhören ist in Deutschland eine Straftat.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const ELEKTRO = [
  { id: 'ediode', key: 'k_ediode', name: 'Die Ampel-Hacker', reward: 3400,
    giver: { name: 'Verkehrsingenieurin Mara Lindholm', x: at('ediode').g[0], z: at('ediode').g[1], rot: 0, cols: COLS('#ff9f1c', '#f1c27d', '#e9c46a', '#264653'), o: { longHair: true, clipboard: true } },
    intro: ['Seit gestern bleiben an der Brickell Avenue die Ampeln dunkel – immer dann, wenn ein Geldtransporter vorbeikommt. Jemand hat die LED-Module manipuliert.',
      'Ein Wagen der Bande fährt gerade die Ampeln ab. Häng dich dran! Danach zeige ich dir in der Werkstatt, was die mit unseren Leuchtdioden gemacht haben.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('ediode').s[0][0], z: at('ediode').s[0][1], sign: ['AMPEL-SERVICE', 'gefälscht'], label: 'Wagen beschatten', goal: 'Beschatte den Wagen der Ampel-Hacker',
        doc: 'Im Wagen: Ersatzteile mit Schaltzeichen. Ordne zu.',
        pz: () => assign('Bauteile', 'RÄTSEL · BAUTEILE', 'Was gehört wozu?', ['Diode / LED', 'Widerstand', 'Stromquelle'],
          kl() ? [['lässt Strom nur in eine Richtung', 1], ['leuchtet, wenn Strom durchfließt', 1], ['begrenzt die Stromstärke', 2], ['Batterie', 3]]
            : [['Dreieck mit Strich im Schaltzeichen', 1], ['Anode und Kathode', 1], ['Rechteck im Schaltzeichen', 2], ['Angabe in Ohm', 2], ['langer und kurzer Strich (Pole)', 3], ['Netzteil 12 V', 3]],
          'Richtig!', 'Die Diode lässt Strom nur in eine Richtung durch.') },
      { x: at('ediode').s[1][0], z: at('ediode').s[1][1], sign: ['VERKEHRSWERKSTATT', 'Stadt'], label: 'In die Werkstatt', goal: 'Untersuche in der Werkstatt ein LED-Modul',
        doc: 'Mara: „Wie baut man ein LED-Modul richtig an? Bring die Schritte in die richtige Reihenfolge.“',
        pz: () => order('LED richtig anschließen', 'RÄTSEL · SCHALTUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Spannung der Batterie ablesen', 'Passenden Vorwiderstand wählen', 'Langes Bein der LED zum Pluspol', 'Kurzes Bein über den Widerstand zum Minuspol', 'Einschalten – die LED leuchtet']
          : ['Daten der LED nachschlagen (U_F, I_max)', 'Vorwiderstand berechnen: R = (U − U_F) : I', 'Nächsten Normwert wählen (aufrunden)', 'Anode an +, Kathode über R an −', 'Strom messen und kontrollieren'],
          ['LED direkt an 230 V anschließen'], 'Richtig!', 'Zuerst die Spannung prüfen.') },
    ],
    back: 'Was haben sie gemacht?', backOpt: 'Dioden umgedreht. Hören Sie zu …',
    quiz: { profi: ['eld1', 'eld2', 'eld3', 'eld4', 'eld5'], klein: ['eld1', 'eld2', 'eld3', 'eld4_k', 'eld5_k'] },
    outro: 'Die Bande hatte einen Umschalter eingebaut, der die LED-Module in Sperrrichtung polte. Die Ampeln funktionieren wieder – und der geplante Überfall auf den Geldtransporter ist geplatzt.',
    after: () => K.askTrack('elektro'),
    merk: { profi: ['Diode: Durchlass- und Sperrrichtung; Anode (+), Kathode (−).', 'LED: Durchlassspannung je nach Farbe ≈ 1,8–3,5 V; Vorwiderstand R = (U − U_F) : I.',
      'Gleichrichter: Dioden machen aus Wechsel- pulsierenden Gleichstrom.', 'LEDs haben einen hohen Wirkungsgrad (wenig Wärme).'],
    klein: ['Eine Diode lässt Strom nur in eine Richtung durch.', 'Langes Bein der LED an Plus, kurzes an Minus.',
      'Ein Vorwiderstand schützt die LED.', 'LEDs sparen Strom.'] } },
  { id: 'etrans', key: 'k_etrans', name: 'Der Dämmerungs-Trick', reward: 3600,
    giver: { name: 'Villenbesitzer Don Castellano', x: at('etrans').g[0], z: at('etrans').g[1], rot: 0, cols: COLS('#ffffff', '#e0ac69', '#cccccc', '#1d3557'), o: {} },
    intro: ['Meine Gartenbeleuchtung geht automatisch an, wenn es dunkel wird. Trotzdem waren letzte Nacht Einbrecher da – und die Lampen waren aus! Die Kamera zeigt nur: Jemand hat eine Taschenlampe auf einen kleinen Kasten gerichtet.',
      'Schleich dich in den Garten und finde den Kasten. Dann erkläre mir ein Fachmann, wie man so etwas austrickst.'],
    startOpt: 'Ich schau mich um.',
    steps: [
      { x: at('etrans').s[0][0], z: at('etrans').s[0][1], sign: ['VILLA CASTELLANO', 'Garten'], label: 'In den Garten', goal: 'Schleich dich in den Garten der Villa',
        doc: 'Im Kasten: eine Platine. Was macht welches Bauteil?',
        pz: () => assign('Der Dämmerungsschalter', 'RÄTSEL · TRANSISTOR', 'Ordne zu.', ['Sensor', 'Schalter / Verstärker', 'Verbraucher'],
          kl() ? [['Lichtsensor (LDR)', 1], ['Transistor', 2], ['Gartenlampe', 3], ['misst die Helligkeit', 1], ['schaltet den großen Strom', 2]]
            : [['LDR im Spannungsteiler', 1], ['Basis-Anschluss', 2], ['Kollektor-Emitter-Strecke', 2], ['Relais mit Lampenstromkreis', 3], ['Helligkeitsabhängiger Widerstand', 1], ['Gartenlampen (230 V über Relais)', 3]],
          'Richtig!', 'Der LDR ist der Sensor.') },
      { x: at('etrans').s[1][0], z: at('etrans').s[1][1], sign: ['ELEKTRO-FACHHANDEL', 'Volt & Co.'], label: 'Zum Fachhandel', goal: 'Lass dir im Fachhandel den Dämmerungsschalter erklären',
        doc: 'Der Elektriker: „Was passiert, wenn es dunkel wird? Bring die Kette in die richtige Reihenfolge.“',
        pz: () => order('Wenn es dunkel wird', 'RÄTSEL · DÄMMERUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Es wird dunkel', 'Der Lichtsensor merkt das', 'Ein kleiner Strom fließt zum Transistor', 'Der Transistor schaltet den großen Strom ein', 'Die Lampe leuchtet']
          : ['Helligkeit sinkt', 'Widerstand des LDR steigt', 'Spannung an der Basis steigt über ca. 0,7 V', 'Basisstrom fließt, Transistor schaltet durch', 'Kollektorstrom fließt, Relais schaltet die Lampe'],
          ['Die Lampe schaltet den Transistor'], 'Richtig!', 'Zuerst wird es dunkel.') },
    ],
    back: 'Wie haben sie es gemacht?', backOpt: 'Mit Licht. Hören Sie zu …',
    quiz: { profi: ['elt1', 'elt2', 'elt3', 'elt4', 'elt5'], klein: ['elt1', 'elt2', 'elt3', 'elt4_k', 'elt5_k'] },
    outro: 'Der Sensor ist jetzt unter einem Schirm versteckt und schaut nach oben in den Himmel – mit einer Taschenlampe kommt da keiner mehr ran. Die Einbrecher wurden in der nächsten Villa erwischt.',
    merk: { profi: ['Transistor: kleiner Basisstrom steuert großen Kollektorstrom; I_C = B · I_B.', 'Anwendungen: elektronischer Schalter, Verstärker; Grundbaustein von Computerchips.',
      'Dämmerungsschalter: LDR im Spannungsteiler an der Basis; Schwelle ≈ 0,7 V (Silizium).', 'LDR: Widerstand sinkt mit zunehmender Helligkeit.'],
    klein: ['Ein Transistor schaltet mit einem kleinen Strom einen großen.', 'Anschlüsse: Basis, Kollektor, Emitter.',
      'Dämmerungsschalter: Lichtsensor + Transistor + Lampe.', 'Ohne Transistoren gäbe es keine Handys und Computer.'] } },
  { id: 'emorse', key: 'k_emorse', name: 'Lichtsignale vom Frachter', reward: 3800,
    giver: { name: 'Hafenkapitän Sven Halvorsen', x: at('emorse').g[0], z: at('emorse').g[1], rot: 0, cols: COLS('#003049', '#f1c27d', '#ffffff', '#003049'), o: {} },
    intro: ['Nachts blinkt vom Frachter „Santa Lucia“ ein Licht zum Strand – kurz, lang, kurz. Ein Kurier am Ufer schreibt mit und verschwindet dann. Das ist Morsecode!',
      'Der Kurier ist gerade mit seinem Notizbuch los. Schnapp ihn dir! Danach entschlüsseln wir die Nachrichten im Funkraum.'],
    startOpt: 'Ich schnapp ihn mir.',
    steps: [
      { x: at('emorse').s[0][0], z: at('emorse').s[0][1], sign: ['BOOTSVERLEIH', 'Pier 7'], label: 'Kurier stellen', goal: 'Stell den Kurier mit dem Notizbuch',
        doc: 'Im Notizbuch: eine Morsetabelle mit Lücken. Ordne zu.',
        pz: () => assign('Morsezeichen', 'RÄTSEL · MORSECODE', 'Welcher Buchstabe?', ['E', 'T', 'S', 'O'],
          [['·', 1], ['−', 2], ['· · ·', 3], ['− − −', 4]],
          'Richtig! Damit kannst du schon SOS morsen.', 'E ist der kürzeste Buchstabe: ein Punkt.') },
      { x: at('emorse').s[1][0], z: at('emorse').s[1][1], sign: ['FUNKRAUM', 'Hafenamt'], label: 'In den Funkraum', goal: 'Entschlüssle im Funkraum die Lichtsignale',
        doc: 'Der Kapitän: „Wie wird eine Nachricht mit Licht übertragen? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Eine Nachricht morsen', 'RÄTSEL · ÜBERTRAGUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Nachricht aufschreiben', 'Jeden Buchstaben in Punkte und Striche übersetzen', 'Mit der Lampe kurz und lang blinken', 'Der Empfänger schreibt die Zeichen auf', 'Er übersetzt sie zurück in Buchstaben']
          : ['Klartext festlegen', 'Codieren: Zeichen → Morsefolge (kurz, lang, Pausen)', 'Modulieren: Licht an/aus im Takt', 'Übertragen und Empfangen (Auge oder Fotodiode)', 'Decodieren: Morsefolge → Klartext'],
          ['Die Nachricht laut rufen'], 'Richtig!', 'Zuerst braucht man die Nachricht.') },
    ],
    back: 'Was stand in den Nachrichten?', backOpt: 'Zeit und Ort. Hören Sie zu …',
    quiz: { profi: ['elm1', 'elm2', 'elm3', 'elm4', 'elm5'], klein: ['elm1', 'elm2', 'elm3', 'elm4_k', 'elm5_k'] },
    outro: 'Die Nachricht lautete „PIER 7 MITTERNACHT“. Um Mitternacht wartete am Pier die Küstenwache. Die Schmuggler hätten besser verschlüsseln sollen – Morsecode kann jeder lesen.',
    merk: { profi: ['Code: eindeutige Zuordnung von Zeichen; Morse = variable Länge, ASCII = feste Länge (8 Bit).', 'Häufige Zeichen kurz → effizient (Idee der Datenkompression).',
      'Pausen trennen Zeichen und Wörter – nötig für eindeutige Decodierung.', 'Codierung ≠ Verschlüsselung: Morse ist öffentlich bekannt. (Binärzahlen: Akte „Informationsübertragung“.)'],
    klein: ['Morsecode: Buchstaben als kurze und lange Signale.', 'SOS = · · ·  − − −  · · ·', 'Morsen geht mit Licht, Ton oder Klopfen.', 'Ein Code ist eine Übersetzungsregel.'] } },
  { id: 'espeaker', key: 'k_espeaker', name: 'Die Wanzen im Rathaus', reward: 4000,
    giver: { name: 'Bürgermeisterin Grace Okafor', x: at('espeaker').g[0], z: at('espeaker').g[1], rot: 0, cols: COLS('#6a4c93', '#5c3a21', '#111111', '#1b263b'), o: { longHair: true } },
    intro: ['Jemand weiß immer schon vorher, was wir im Stadtrat besprechen – und kauft die Grundstücke, bevor wir sie verkaufen. Ich glaube, im Rathaus sind Wanzen versteckt.',
      'Such sie! Aber Vorsicht, der Hausmeister steckt vermutlich mit drin. Danach erklärt dir unser Tontechniker, wie so ein Mikrofon funktioniert.'],
    startOpt: 'Ich suche sie.',
    steps: [
      { x: at('espeaker').s[0][0], z: at('espeaker').s[0][1], sign: ['RATHAUS', 'Nice City'], label: 'Wanzen suchen', goal: 'Finde drei versteckte Wanzen im Rathaus',
        doc: 'In einer Wanze: winzige Bauteile. Was gehört wozu?',
        pz: () => assign('Lautsprecher und Mikrofon', 'RÄTSEL · ELEKTROAKUSTIK', 'Ordne zu.', ['Lautsprecher', 'Mikrofon', 'beide'],
          kl() ? [['macht aus Strom Schall', 1], ['macht aus Schall Strom', 2], ['Magnet', 3], ['Spule', 3], ['Membran', 3]]
            : [['Wechselstrom → Lorentzkraft → Membranbewegung', 1], ['Membranbewegung → Induktionsspannung', 2], ['Permanentmagnet', 3], ['Schwingspule', 3], ['Verstärker vor dem Bauteil', 1], ['Verstärker nach dem Bauteil', 2]],
          'Richtig! Mikrofon und Lautsprecher sind fast gleich gebaut.', 'Der Lautsprecher macht aus Strom Schall.') },
      { x: at('espeaker').s[1][0], z: at('espeaker').s[1][1], sign: ['TONSTUDIO', 'Bass Factory'], label: 'Ins Tonstudio', goal: 'Untersuche im Tonstudio einen Lautsprecher',
        doc: 'Der Tontechniker: „Wie kommt die Stimme aus dem Lautsprecher? Bring die Kette in die richtige Reihenfolge.“',
        pz: () => order('Vom Strom zum Ton', 'RÄTSEL · LAUTSPRECHER', 'Bring die Kette in die richtige Reihenfolge.', kl()
          ? ['Wechselstrom fließt durch die Spule', 'Die Spule wird zum Elektromagneten', 'Sie wird vom Magneten hin- und hergezogen', 'Die Membran schwingt mit', 'Die Luft schwingt – wir hören einen Ton']
          : ['Tonfrequente Wechselspannung liegt an', 'Strom in der Schwingspule im Radialfeld des Magneten', 'Lorentzkraft wechselt im Takt die Richtung', 'Membran schwingt, verdichtet und verdünnt die Luft', 'Longitudinale Schallwelle breitet sich aus'],
          ['Der Magnet singt'], 'Richtig!', 'Zuerst fließt Wechselstrom.') },
    ],
    back: 'Wer hört mit?', backOpt: 'Der Hausmeister. Hören Sie zu …',
    quiz: { profi: ['els1', 'els2', 'els3', 'els4', 'els5'], klein: ['els1', 'els2', 'els3', 'els4_k', 'els5_k'] },
    outro: 'Der Hausmeister hat die Wanzen für einen Immobilienhai versteckt. Beide sind angezeigt. Du hast die Akte „Elektronik & Codes“ geschafft!',
    merk: { profi: ['Lautsprecher: Schwingspule im Magnetfeld, Lorentzkraft im Takt der Wechselspannung.', 'Dynamisches Mikrofon: Umkehrung – Induktionsspannung durch Membranbewegung.',
      'Frequenz → Tonhöhe, Amplitude → Lautstärke; Hörbereich ≈ 20 Hz – 20 kHz.', 'Gleichstrom: einmalige Auslenkung, kein Ton.'],
    klein: ['Lautsprecher: Strom → Schall; Mikrofon: Schall → Strom.', 'Beide haben Magnet, Spule und Membran.',
      'Schnelle Schwingung = hoher Ton, große Schwingung = lauter Ton.', 'Heimliches Abhören ist verboten.'] } },
];
