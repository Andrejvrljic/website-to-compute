// Akte Bewegungsapparat (Biologie Sek I, VISION BIO-SKE-01, BIO-GEL-01, BIO-MUS-01; Profi Kl. 7/8, Klein Kl. 5/6)
// Krimi-Stil: gefälschte Röntgenbilder (Versicherungsbetrug), gestohlener Roboterarm, manipulierte Armdrück-Wetten.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Bewegungsapparat', 'bewap'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('bewap');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Skelett & Knochen
  bwk1: q(B, 'Wie viele Knochen hat ein erwachsener Mensch ungefähr?', ['*etwa 206', 'etwa 50', 'etwa 1000'], 'Babys haben mehr – einige Knochen wachsen später zusammen, z. B. im Schädel.'),
  bwk2: q(B, 'Welche Aufgaben hat das Skelett?', ['*Stützen, Schützen und zusammen mit den Muskeln Bewegen', 'Nur Bewegen', 'Nur Verdauen'], 'Der Schädel schützt das Gehirn, der Brustkorb Herz und Lunge.'),
  bwk3: q(B, 'Welcher Knochen ist der längste im Körper?', ['*Der Oberschenkelknochen', 'Das Schienbein', 'Der Oberarmknochen'], 'Er trägt beim Stehen und Gehen das ganze Körpergewicht.'),
  bwk4: q(P, 'Was macht Knochen gleichzeitig fest und biegsam?', ['*Kalksalze machen sie hart, Kollagenfasern machen sie elastisch.', 'Nur Kalk', 'Das Knochenmark'], 'Versuch: Ein Knochen in Essig wird gummiartig (Kalk gelöst), ein ausgeglühter Knochen spröde (Kollagen verbrannt).'),
  bwk5: q(P, 'Wozu dient das rote Knochenmark?', ['*Hier werden Blutzellen gebildet.', 'Es speichert Wasser.', 'Es macht die Knochen hart.'], 'Bei Erwachsenen v. a. in platten Knochen wie Brustbein und Becken.'),
  bwk4_k: q(Kl, 'Warum ist die Wirbelsäule doppelt-S-förmig?', ['*Sie federt Stöße beim Gehen und Springen ab.', 'Damit wir größer aussehen.', 'Sie ist eigentlich gerade.'], 'Zwischen den Wirbeln liegen außerdem Bandscheiben als Puffer.'),
  bwk5_k: q(Kl, 'Was hilft, damit Knochen stark bleiben?', ['*Bewegung und kalziumreiche Ernährung (z. B. Milchprodukte)', 'Viel Cola', 'Möglichst wenig bewegen'], 'Knochen werden durch Belastung stabiler.'),
  // 2 · Gelenke
  bwg1: q(B, 'Welches Gelenk ist das Kniegelenk (vereinfacht)?', ['*Ein Scharniergelenk', 'Ein Kugelgelenk', 'Ein Sattelgelenk'], 'Es lässt vor allem Beugen und Strecken zu – in einer Ebene.'),
  bwg2: q(B, 'Welches Gelenk erlaubt Bewegungen in alle Richtungen?', ['*Das Kugelgelenk, z. B. Schulter und Hüfte', 'Das Scharniergelenk', 'Das Drehgelenk'], 'Der Gelenkkopf sitzt in einer Gelenkpfanne.'),
  bwg3: q(B, 'Wozu dienen Knorpel und Gelenkschmiere?', ['*Sie verringern die Reibung, damit die Knochen glatt gleiten.', 'Sie machen das Gelenk steif.', 'Sie bilden Blut.'], 'Knorpel ist glatt und elastisch, die Gelenkschmiere wirkt wie Öl.'),
  bwg4: q(P, 'Welches Gelenk erlaubt dem Daumen, den anderen Fingern gegenüberzustehen?', ['*Das Sattelgelenk am Daumengrund', 'Ein Kugelgelenk', 'Ein Scharniergelenk'], 'Zwei Bewegungsachsen – darum können wir greifen wie kaum ein anderes Tier.'),
  bwg5: q(P, 'Was passiert bei einer Verrenkung (Luxation)?', ['*Der Gelenkkopf springt aus der Gelenkpfanne.', 'Der Knochen bricht.', 'Der Muskel reißt.'], 'Ein Arzt renkt das Gelenk wieder ein; Bänder halten das Gelenk normalerweise zusammen.'),
  bwg4_k: q(Kl, 'Was hält die Knochen im Gelenk zusammen?', ['*Bänder und die Gelenkkapsel', 'Klebstoff', 'Nur die Haut'], 'Bänder sind sehr zugfest.'),
  bwg5_k: q(Kl, 'Welches Gelenk ermöglicht dir, den Kopf zu drehen („nein“ schütteln)?', ['*Ein Drehgelenk zwischen den obersten Halswirbeln', 'Das Kniegelenk', 'Ein Sattelgelenk'], 'Der zweite Halswirbel hat einen Zapfen, um den sich der erste dreht.'),
  // 3 · Muskeln & Sehnen
  bwm1: q(B, 'Ein Muskel kann …', ['*… sich nur zusammenziehen, nicht von selbst strecken.', '… schieben und ziehen.', '… sich nur strecken.'], 'Darum braucht jede Bewegung einen Gegenspieler.'),
  bwm2: q(B, 'Was passiert beim Beugen des Arms?', ['*Der Bizeps zieht sich zusammen, der Trizeps wird gedehnt.', 'Beide ziehen sich zusammen.', 'Der Trizeps zieht sich zusammen.'], 'Beim Strecken ist es umgekehrt – Gegenspielerprinzip.'),
  bwm3: q(B, 'Was verbindet Muskeln mit Knochen?', ['*Sehnen', 'Bänder', 'Nerven'], 'Die Achillessehne ist die stärkste Sehne des Körpers.'),
  bwm4: q(P, 'Der Bizeps setzt 4 cm vom Ellenbogen an, eine 5-kg-Hantel (50 N) liegt 32 cm entfernt. Welche Kraft muss der Bizeps aufbringen?', ['*400 N', '50 N', '6,25 N'], 'Hebelgesetz: F · 4 cm = 50 N · 32 cm → F = 400 N. Der Arm ist ein Hebel, der Weg statt Kraft spart.'),
  bwm5: q(P, 'Warum kann eine Armdrück-Maschine einen Wettkampf manipulieren, obwohl sie „nur“ den Ellenbogen stützt?', ['*Wer den Drehpunkt verschiebt, verändert die Hebelarme und damit die nötige Kraft.', 'Gar nicht.', 'Sie macht die Muskeln dicker.'], 'Physik und Biologie hängen hier eng zusammen.'),
  bwm4_k: q(Kl, 'Was passiert mit einem Muskel, wenn man regelmäßig trainiert?', ['*Die Muskelfasern werden dicker – der Muskel wird stärker.', 'Er wird zu Knochen.', 'Nichts.'], 'Ohne Training baut er sich wieder ab.'),
  bwm5_k: q(Kl, 'Warum soll man sich vor dem Sport aufwärmen?', ['*Warme Muskeln und Sehnen sind dehnbarer und verletzen sich seltener.', 'Damit man schwitzt.', 'Das ist egal.'], 'Auch die Gelenkschmiere wird besser verteilt.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const BEWAP = [
  { id: 'bskel', key: 'k_bskel', name: 'Die Röntgen-Fälscher', reward: 3000,
    giver: { name: 'Versicherungsdetektivin Ines Barros', x: at('bskel').g[0], z: at('bskel').g[1], rot: 0, cols: COLS('#264653', '#e0ac69', '#111111', '#1b263b'), o: { longHair: true } },
    intro: ['Seit Wochen melden Leute Knochenbrüche – und kassieren Tausende von der Versicherung. Alle mit Röntgenbildern aus derselben „Praxis“. Ich glaube, die Bilder sind gefälscht.',
      'Ein Kurier bringt heute neue Bilder raus. Schnapp ihn dir! Danach prüfen wir in der Klinik, ob die Knochen auf den Bildern überhaupt stimmen.'],
    startOpt: 'Ich schnapp ihn mir.',
    steps: [
      { x: at('bskel').s[0][0], z: at('bskel').s[0][1], sign: ['PRAXIS DR. BONE', 'Röntgen'], label: 'Kurier stellen', goal: 'Stell den Kurier an der Praxis „Dr. Bone“',
        doc: 'In der Tasche des Kuriers: ein Skelett-Poster mit leeren Feldern. Ordne die Knochen den Körperteilen zu.',
        pz: () => assign('Wo liegt der Knochen?', 'RÄTSEL · SKELETT', 'Ordne zu.', ['Kopf & Rumpf', 'Arm', 'Bein'],
          kl() ? [['Schädel', 1], ['Rippen', 1], ['Oberarmknochen', 2], ['Elle und Speiche', 2], ['Oberschenkelknochen', 3], ['Schienbein', 3]]
            : [['Brustbein', 1], ['Wirbelsäule', 1], ['Schlüsselbein und Schulterblatt (Schultergürtel)', 2], ['Elle und Speiche', 2], ['Kniescheibe', 3], ['Waden- und Schienbein', 3]],
          'Richtig! Du kennst das Skelett.', 'Der Schädel gehört zum Kopf.') },
      { x: at('bskel').s[1][0], z: at('bskel').s[1][1], sign: ['UNIKLINIK', 'Radiologie'], label: 'In die Radiologie', goal: 'Prüf in der Radiologie die Röntgenbilder',
        doc: 'Der Radiologe: „Bevor wir die Bilder anschauen – wie heilt eigentlich ein echter Bruch?“',
        pz: () => order('Ein Knochenbruch heilt', 'RÄTSEL · KNOCHENHEILUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Der Knochen bricht', 'Arzt richtet den Knochen und gipst ihn ein', 'Am Bruch bildet sich neues, weiches Gewebe', 'Das Gewebe verkalkt', 'Nach einigen Wochen ist der Knochen wieder fest']
          : ['Bruch: Blutgefäße reißen, ein Bluterguss entsteht', 'Ruhigstellung (Gips, Schiene oder Operation)', 'Knochenhaut und Zellen bilden weichen Kallus', 'Kallus verkalkt zu Geflechtknochen', 'Umbau zu festem Lamellenknochen über Monate'],
          ['Der Knochen klebt sich sofort wieder zusammen'], 'Richtig! Knochen sind lebendes Gewebe.', 'Zuerst bricht der Knochen.') },
    ],
    back: 'Sind die Bilder echt?', backOpt: 'Gefälscht. Hören Sie zu …',
    quiz: { profi: ['bwk1', 'bwk2', 'bwk3', 'bwk4', 'bwk5'], klein: ['bwk1', 'bwk2', 'bwk3', 'bwk4_k', 'bwk5_k'] },
    outro: 'Die „Praxis Dr. Bone“ hatte nie einen Arzt – nur einen Drucker. Die Versicherung holt sich das Geld zurück. Gute Arbeit!',
    after: () => K.askTrack('bewap'),
    merk: { profi: ['Skelett: Stütze, Schutz, Bewegung, Blutbildung (rotes Knochenmark), Mineralspeicher.', 'Röhrenknochen: Knochenhaut, Kompakta, Spongiosa (Bälkchen), Markhöhle.',
      'Kalksalze → Härte, Kollagen → Elastizität.', 'Bruchheilung: Bluterguss → Kallus → Verkalkung → Umbau.'],
    klein: ['Der Mensch hat etwa 206 Knochen.', 'Das Skelett stützt, schützt und ermöglicht Bewegung.',
      'Die doppelt-S-förmige Wirbelsäule federt Stöße ab.', 'Knochen sind lebendig und können heilen.'] } },
  { id: 'bgelenk', key: 'k_bgelenk', name: 'Der Roboterarm-Klau', reward: 3200,
    giver: { name: 'Ingenieurin Priya Nair', x: at('bgelenk').g[0], z: at('bgelenk').g[1], rot: 0, cols: COLS('#ff9f1c', '#8d5524', '#111111', '#2b2d42'), o: { longHair: true } },
    intro: ['Unser Start-up baut Armprothesen, die sich bewegen wie ein echter Arm. Heute Nacht wurde unser Prototyp geklaut – ein Konkurrent will ihn nachbauen.',
      'Häng dich an seinen Lieferwagen! Danach erkläre ich dir in der Werkstatt, warum es so schwer ist, die Gelenke des Menschen nachzubauen.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('bgelenk').s[0][0], z: at('bgelenk').s[0][1], sign: ['ROBO-COPY', 'Lager'], label: 'Wagen beschatten', goal: 'Beschatte den Wagen von Robo-Copy',
        doc: 'Im Wagen: ein Bauplan mit Gelenken. Ordne zu, welches Gelenk wo sitzt.',
        pz: () => assign('Welcher Gelenktyp?', 'RÄTSEL · GELENKE', 'Ordne zu.', kl() ? ['Kugelgelenk', 'Scharniergelenk', 'Drehgelenk'] : ['Kugelgelenk', 'Scharniergelenk', 'Sattelgelenk', 'Drehgelenk'],
          kl() ? [['Schulter', 1], ['Hüfte', 1], ['Knie', 2], ['Fingergelenke', 2], ['oberste Halswirbel', 3]]
            : [['Schulter', 1], ['Hüfte', 1], ['Ellenbogen (Oberarm–Elle)', 2], ['Fingermittelgelenke', 2], ['Daumengrundgelenk', 3], ['Speiche–Elle am Ellenbogen (Unterarm drehen)', 4], ['erster/zweiter Halswirbel', 4]],
          'Richtig! Jeder Gelenktyp kann andere Bewegungen.', 'Die Schulter ist ein Kugelgelenk.') },
      { x: at('bgelenk').s[1][0], z: at('bgelenk').s[1][1], sign: ['PROTHESEN-LAB', 'Nair & Co.'], label: 'In die Werkstatt', goal: 'Teste in der Werkstatt die Gelenke',
        doc: 'Priya: „Aus welchen Teilen besteht ein echtes Gelenk – von außen nach innen?“',
        pz: () => order('Aufbau eines Gelenks', 'RÄTSEL · GELENKAUFBAU', 'Von außen nach innen.', kl()
          ? ['Bänder halten alles zusammen', 'Gelenkkapsel umhüllt das Gelenk', 'Gelenkschmiere im Gelenkspalt', 'Glatter Knorpel auf dem Knochen', 'Knochen (Gelenkkopf und -pfanne)']
          : ['Bänder (Verstärkung außen)', 'Gelenkkapsel (fasrige Hülle)', 'Gelenkinnenhaut, bildet Gelenkschmiere', 'Gelenkspalt mit Gelenkschmiere', 'Gelenkknorpel auf Gelenkkopf und -pfanne'],
          ['Muskel im Gelenkspalt'], 'Richtig! So baut man reibungsarme Gelenke.', 'Außen liegen die Bänder.') },
    ],
    back: 'Wo ist unser Arm?', backOpt: 'Gefunden. Hören Sie zu …',
    quiz: { profi: ['bwg1', 'bwg2', 'bwg3', 'bwg4', 'bwg5'], klein: ['bwg1', 'bwg2', 'bwg3', 'bwg4_k', 'bwg5_k'] },
    outro: 'Der Prototyp ist zurück, Robo-Copy hat eine Anzeige am Hals. Und unsere neue Hand bekommt ein Sattelgelenk für den Daumen – damit man wirklich greifen kann.',
    merk: { profi: ['Gelenktypen: Kugel- (3 Achsen), Sattel- (2), Scharnier- und Drehgelenk (1 Achse).', 'Aufbau: Gelenkkopf, Gelenkpfanne, Knorpel, Gelenkspalt mit Gelenkschmiere, Kapsel, Bänder.',
      'Daumen-Sattelgelenk ermöglicht den Präzisionsgriff.', 'Verletzungen: Verstauchung (Bänder überdehnt), Verrenkung (Luxation).'],
    klein: ['Gelenke verbinden Knochen beweglich.', 'Kugelgelenk: alle Richtungen (Schulter); Scharniergelenk: auf und zu (Knie).',
      'Knorpel und Gelenkschmiere verringern die Reibung.', 'Bänder halten das Gelenk zusammen.'] } },
  { id: 'bmuskel', key: 'k_bmuskel', name: 'Die Armdrück-Mafia', reward: 3400,
    giver: { name: 'Armdrück-Legende „Big Mo“', x: at('bmuskel').g[0], z: at('bmuskel').g[1], rot: 0, cols: COLS('#d62828', '#8d5524', '#111111', '#003049'), o: {} },
    intro: ['Am Boardwalk wird um viel Geld armgedrückt. Seit Wochen gewinnt immer derselbe Typ, „Iron Ivan“ – gegen alle. Sogar gegen mich. Da stimmt was nicht.',
      'In seinem Hinterzimmer liegen die Wettscheine – hol sie. Danach zeige ich dir im Gym, wie ein Arm wirklich funktioniert. Dann verstehst du den Trick.'],
    startOpt: 'Ich hol die Scheine.',
    steps: [
      { x: at('bmuskel').s[0][0], z: at('bmuskel').s[0][1], sign: ['IRON IVAN', 'Wettbüro'], label: 'Wettscheine holen', goal: 'Hol drei Wettscheine aus Iron Ivans Hinterzimmer',
        doc: 'An der Wand: ein Poster zum Armmuskel. Was passiert beim Beugen, was beim Strecken?',
        pz: () => assign('Beuger und Strecker', 'RÄTSEL · GEGENSPIELER', 'Ordne zu.', ['beim Beugen', 'beim Strecken'],
          [['Bizeps zieht sich zusammen', 1], ['Trizeps wird gedehnt', 1], ['Trizeps zieht sich zusammen', 2], ['Bizeps wird gedehnt', 2]].concat(kl() ? [['Unterarm geht nach oben', 1]] : [['Unterarm wird zur Schulter gezogen', 1], ['Ellenbogenwinkel wird größer', 2]]),
          'Richtig! Das ist das Gegenspielerprinzip.', 'Beim Beugen arbeitet der Bizeps.') },
      { x: at('bmuskel').s[1][0], z: at('bmuskel').s[1][1], sign: ['GOLD GYM', 'Boardwalk'], label: 'Ins Gym', goal: 'Untersuche im Gym, wie der Arm funktioniert',
        doc: 'Big Mo: „Was passiert, wenn du einen Muskel anspannst? Bring die Kette in die richtige Reihenfolge.“',
        pz: () => order('Vom Gehirn zur Bewegung', 'RÄTSEL · MUSKELARBEIT', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Das Gehirn gibt den Befehl', 'Nerven leiten ihn zum Muskel', 'Der Muskel zieht sich zusammen', 'Die Sehne zieht am Knochen', 'Der Arm bewegt sich im Gelenk']
          : ['Motorischer Nerv überträgt Signal an die Muskelfaser', 'Muskelfasern verkürzen sich (Aktin und Myosin gleiten ineinander)', 'Muskelbauch wird kürzer und dicker', 'Sehne überträgt Zug auf den Knochen', 'Knochen dreht sich im Gelenk – Gegenspieler wird gedehnt'],
          ['Der Muskel drückt den Knochen weg'], 'Richtig!', 'Am Anfang steht der Nerv.') },
    ],
    back: 'Wie schummelt Ivan?', backOpt: 'Mit einem Hebeltrick. Hören Sie zu …',
    quiz: { profi: ['bwm1', 'bwm2', 'bwm3', 'bwm4', 'bwm5'], klein: ['bwm1', 'bwm2', 'bwm3', 'bwm4_k', 'bwm5_k'] },
    outro: 'Ivans Tisch hatte ein verstecktes Ellenbogenpolster, das seinen Drehpunkt verschob. Alle Wetten sind ungültig, ich bin wieder Champion. Du hast die Akte „Bewegungsapparat“ geschafft!',
    merk: { profi: ['Muskeln können nur ziehen → Gegenspielerprinzip (Beuger/Strecker, Bizeps/Trizeps).', 'Sehnen verbinden Muskel und Knochen; Bänder verbinden Knochen mit Knochen.',
      'Unterarm = einarmiger Hebel: kurzer Kraftarm (Bizeps-Ansatz), langer Lastarm → große Muskelkraft, großer Weg.', 'Muskelaufbau: Muskel → Faserbündel → Muskelfaser → Myofibrillen (Aktin, Myosin).'],
    klein: ['Muskeln können sich nur zusammenziehen.', 'Bizeps beugt, Trizeps streckt – sie sind Gegenspieler.',
      'Sehnen verbinden Muskeln mit Knochen.', 'Training macht Muskeln stärker; Aufwärmen schützt vor Verletzungen.'] } },
];
