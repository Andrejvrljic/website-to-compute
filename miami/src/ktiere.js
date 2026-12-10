// Akte Haus- und Nutztiere (Biologie Sek I, VISION BIO-PET-01, BIO-CAT-01, BIO-CHK-01; Profi Kl. 7/8, Klein Kl. 5/6)
// Krimi-Stil: illegaler Welpenhandel, gepanschte Milch, falsch gestempelte Eier.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Haus- und Nutztiere', 'tiere'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('tiere');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Vom Wolf zum Hund
  th1: q(B, 'Von welchem Wildtier stammen alle Hunde ab?', ['*Vom Wolf', 'Vom Fuchs', 'Vom Schakal'], 'Vor mehr als 15.000 Jahren begannen Menschen, Wölfe zu zähmen und zu züchten.'),
  th2: q(B, 'Wie entstanden so verschiedene Hunderassen wie Dackel und Dogge?', ['*Durch Zucht: Menschen ließen immer die Tiere mit den gewünschten Merkmalen Junge bekommen.', 'Durch Training', 'Durch besonderes Futter'], 'Das nennt man Zuchtwahl oder künstliche Selektion.'),
  th3: q(B, 'Warum dürfen Welpen nicht zu früh von der Mutter getrennt werden?', ['*Sie brauchen Muttermilch, Wärme und lernen von Mutter und Geschwistern das Hundeverhalten.', 'Weil sie sonst zu groß werden.', 'Das ist egal.'], 'Händler, die Welpen zu früh verkaufen, nehmen kranke und verhaltensgestörte Tiere in Kauf.'),
  th4: q(P, 'Warum dürfen Welpen aus dem Ausland in der EU erst mit etwa 15 Wochen eingeführt werden?', ['*Die Tollwutimpfung ist frühestens mit 12 Wochen möglich und wirkt erst 21 Tage später.', 'Weil sie vorher nicht laufen können.', 'Wegen der Zollgebühren.'], 'Viel jüngere Welpen aus dem Ausland sind fast immer illegal gehandelt.'),
  th5: q(P, 'Welches Merkmal verrät, dass der Hund ein Raubtier ist?', ['*Das Gebiss mit Fangzähnen und scharfen Reißzähnen', 'Die Ringelschwanz-Form', 'Das Fell'], 'Hunde sind Zehengänger und ausdauernde Hetzjäger – wie ihre Vorfahren, die Wölfe.'),
  th4_k: q(Kl, 'Warum kann ein Hund viel besser riechen als ein Mensch?', ['*Er hat viel mehr Riechzellen in seiner Nase.', 'Weil seine Nase nass ist.', 'Weil er schneller atmet.'], 'Ein Hund hat über 200 Millionen Riechzellen, ein Mensch nur etwa 5 Millionen.'),
  th5_k: q(Kl, 'Ein Hund klemmt den Schwanz ein und legt die Ohren an. Was zeigt er?', ['*Angst oder Unterwerfung', 'Freude', 'Angriffslust'], 'Hunde verständigen sich viel über Körpersprache – wie Wölfe im Rudel.'),
  // 2 · Das Rind
  tr1: q(B, 'Warum nennt man Rinder Wiederkäuer?', ['*Sie würgen gefressenes Gras wieder hoch und kauen es ein zweites Mal.', 'Weil sie immer wieder dasselbe fressen.', 'Weil sie zweimal am Tag fressen.'], 'In Ruhe liegen Kühe oft stundenlang und käuen wieder.'),
  tr2: q(B, 'Wie viele Mägen hat ein Rind?', ['*Vier Magenabschnitte: Pansen, Netzmagen, Blättermagen, Labmagen', 'Einen', 'Zwei'], 'Der Pansen ist riesig – darin arbeiten Milliarden Mikroorganismen.'),
  tr3: q(B, 'Wann gibt eine Kuh Milch?', ['*Nachdem sie ein Kalb bekommen hat', 'Immer, von Geburt an', 'Nur wenn sie Gras frisst'], 'Milchkühe bekommen darum regelmäßig Kälber.'),
  tr4: q(P, 'Welche Rolle spielen die Mikroorganismen im Pansen?', ['*Sie spalten die Cellulose aus dem Gras, die das Rind selbst nicht verdauen kann.', 'Sie machen die Milch weiß.', 'Sie verursachen nur Krankheiten.'], 'Dabei entsteht auch Methan – ein Treibhausgas, das Kühe ausrülpsen.'),
  tr5: q(P, 'Wie verrät die Dichte gepanschte Milch?', ['*Wasser hat eine geringere Dichte als Milch – gewässerte Milch ist „leichter“.', 'Gepanschte Milch ist schwerer.', 'Gar nicht.'], 'Vollmilch hat etwa 1,03 g/cm³, Wasser 1,00 g/cm³.'),
  tr4_k: q(Kl, 'Wie sieht das Gebiss eines Rindes aus?', ['*Oben keine Schneidezähne, sondern eine Hornplatte; breite Mahlzähne', 'Lange Eckzähne wie beim Hund', 'Gar keine Zähne'], 'Rinder reißen das Gras mit der Zunge ab und zermahlen es.'),
  tr5_k: q(Kl, 'Was fressen Rinder hauptsächlich?', ['*Gras und Heu – sie sind Pflanzenfresser.', 'Fleisch', 'Insekten'], 'Im Winter bekommen sie Heu und Silage.'),
  // 3 · Huhn und Ei
  te1: q(B, 'Was bedeutet die erste Ziffer im Stempel auf dem Ei?', ['*Die Haltungsform: 0 Bio, 1 Freiland, 2 Boden, 3 Käfig/Kleingruppe', 'Das Gewicht', 'Das Legedatum'], 'Danach folgen das Land (z. B. DE) und die Nummer des Betriebs.'),
  te2: q(B, 'Braucht eine Henne einen Hahn, um Eier zu legen?', ['*Nein – ohne Hahn legt sie unbefruchtete Eier, aus denen keine Küken schlüpfen.', 'Ja, immer.', 'Nur im Winter.'], 'Unsere Supermarkteier sind unbefruchtet.'),
  te3: q(B, 'Ein Ei schwimmt in Wasser oben. Was bedeutet das?', ['*Es ist alt – die Luftkammer ist groß geworden.', 'Es ist besonders frisch.', 'Es ist ein Bio-Ei.'], 'Frische Eier sinken und liegen flach am Boden.'),
  te4: q(P, 'Wozu dienen die Hagelschnüre im Ei?', ['*Sie halten den Dotter in der Mitte, sodass die Keimscheibe geschützt oben liegt.', 'Sie füttern das Küken.', 'Sie bilden die Schale.'], 'Aus der Keimscheibe entwickelt sich bei einem befruchteten Ei das Küken (Brutdauer 21 Tage).'),
  te5: q(P, 'Warum ist Eier-Etikettenschwindel für Verbraucher schwer zu erkennen?', ['*Äußerlich unterscheiden sich Eier aus Bio- und Käfighaltung nicht – man muss dem Stempel vertrauen.', 'Bio-Eier sind immer braun.', 'Käfig-Eier sind kleiner.'], 'Darum gibt es Kontrollen und hohe Strafen für falsche Stempel.'),
  te4_k: q(Kl, 'Welcher Teil des Eis wird bei einem befruchteten Ei zum Küken?', ['*Die Keimscheibe auf dem Dotter', 'Die Schale', 'Die Luftkammer'], 'Der Dotter ist der Nahrungsvorrat für das Küken.'),
  te5_k: q(Kl, 'Von welchem Wildvogel stammt das Haushuhn ab?', ['*Vom Bankivahuhn aus Südostasien', 'Vom Adler', 'Von der Taube'], 'Wie der Hund wurde das Huhn vom Menschen gezähmt und gezüchtet.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const TIERE = [
  { id: 'thund', key: 'k_thund', name: 'Die Welpen-Mafia', reward: 3000,
    giver: { name: 'Tierheimleiterin Jule Brandt', x: at('thund').g[0], z: at('thund').g[1], rot: 0, cols: COLS('#2a9d8f', '#f1c27d', '#c9a46a', '#264653'), o: { longHair: true } },
    intro: ['Jede Woche bringen Leute kranke Welpen ins Tierheim – gekauft über Kleinanzeigen, viel zu jung, ohne Impfung. Ein Transporter liefert sie nachts aus dem Ausland an.',
      'Häng dich an den Transporter! Wir brauchen den Lagerplatz. Danach zeige ich dir im Tierheim, wie aus dem Wolf überhaupt der Hund wurde.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('thund').s[0][0], z: at('thund').s[0][1], sign: ['WELPEN-TAXI', 'Lieferung'], label: 'Transporter beschatten', goal: 'Beschatte den Welpen-Transporter',
        doc: 'Im Transporter liegt ein Zettel „Hund oder Wolf?“ – die Händler wollen Käufern Wolfsmischlinge andrehen. Ordne zu.',
        pz: () => assign('Wolf oder Hund?', 'RÄTSEL · DOMESTIKATION', 'Ordne zu.', ['typisch Wolf', 'typisch Haushund', 'beide'],
          kl() ? [['lebt wild im Rudel', 1], ['bellt viel', 2], ['Raubtiergebiss', 3], ['sehr feine Nase', 3], ['gibt es in hunderten Rassen', 2]]
            : [['meidet Menschen', 1], ['sehr unterschiedliche Größen durch Zucht', 2], ['Fangzähne und Reißzähne', 3], ['Zehengänger', 3], ['folgt Zeigegesten des Menschen', 2], ['jagt im Rudel große Beute', 1]],
          'Richtig! Der Hund ist ein gezähmter, gezüchteter Wolf.', 'Das Raubtiergebiss haben beide.') },
      { x: at('thund').s[1][0], z: at('thund').s[1][1], sign: ['TIERHEIM', 'Pfotenglück'], label: 'Ins Tierheim', goal: 'Lerne im Tierheim, wie aus dem Wolf der Hund wurde',
        doc: 'Jule: „Erklär mir den Weg vom Wolf zum Hund.“',
        pz: () => order('Vom Wolf zum Hund', 'RÄTSEL · ZUCHT', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Wölfe streifen um die Lager der Menschen', 'Zahme Wölfe bleiben in der Nähe und bekommen Reste', 'Menschen behalten die zahmsten Tiere', 'Ihre Jungen sind noch zahmer', 'Nach vielen Generationen entsteht der Hund']
          : ['Wolfspopulation mit unterschiedlich zahmen Tieren (Variation)', 'Menschen wählen zahme, nützliche Tiere zur Fortpflanzung aus', 'Die Merkmale werden an die Nachkommen vererbt', 'Über viele Generationen wird die Zahmheit häufiger', 'Gezielte Zucht auf Größe, Fell, Aufgabe führt zu Rassen'],
          ['Ein Wolf wird durch Training zum Dackel'], 'Richtig! Das ist künstliche Selektion.', 'Am Anfang stehen die Wölfe.') },
    ],
    back: 'Wo ist der Lagerplatz?', backOpt: 'Gefunden. Hören Sie zu …',
    quiz: { profi: ['th1', 'th2', 'th3', 'th4', 'th5'], klein: ['th1', 'th2', 'th3', 'th4_k', 'th5_k'] },
    outro: 'Der Zoll hat 40 Welpen befreit – sie werden jetzt gesund gepflegt und an gute Familien vermittelt. Und du weißt jetzt, worauf man beim Hundekauf achten muss.',
    after: () => K.askTrack('tiere'),
    merk: { profi: ['Der Haushund stammt vom Wolf ab: Domestikation vor mehr als 15.000 Jahren.', 'Künstliche Selektion (Zuchtwahl): Der Mensch wählt Tiere mit gewünschten Merkmalen zur Fortpflanzung aus.',
      'Hund: Raubtiergebiss (Fang-, Reißzähne), Zehengänger, Hetzjäger, sehr feiner Geruchssinn, Rudelverhalten.', 'Welpenhandel: Einfuhr in die EU frühestens mit ca. 15 Wochen (Tollwutimpfung + 21 Tage).'],
    klein: ['Alle Hunde stammen vom Wolf ab.', 'Menschen haben Hunde gezähmt und gezüchtet – so entstanden die Rassen.',
      'Hunde haben ein Raubtiergebiss und eine sehr feine Nase.', 'Welpen brauchen lange ihre Mutter.'] } },
  { id: 'trind', key: 'k_trind', name: 'Die Milch-Panscher', reward: 3200,
    giver: { name: 'Bäuerin Gerda Hofmann', x: at('trind').g[0], z: at('trind').g[1], rot: 0, cols: COLS('#606c38', '#f1c27d', '#a0522d', '#283618'), o: { longHair: true } },
    intro: ['Die Molkerei „Weiße Wolke“ zahlt mir kaum noch was für meine Milch – weil sie selbst Milch verkauft, die viel billiger ist. Ich wette, die strecken ihre Milch mit Wasser!',
      'Schleich dich auf ihren Hof und hol eine Probe. Danach zeigt dir die Tierärztin, warum eine Kuh überhaupt so viel Milch geben kann – vier Mägen und ein ganzer Zoo im Bauch.'],
    startOpt: 'Ich hol die Probe.',
    steps: [
      { x: at('trind').s[0][0], z: at('trind').s[0][1], sign: ['MOLKEREI', 'Weiße Wolke'], label: 'Milchprobe holen', goal: 'Schleich dich in die Molkerei „Weiße Wolke“',
        doc: 'An der Stallwand: ein Plakat „Unser Rind“. Ordne die Körperteile zu.',
        pz: () => assign('Körperbau des Rindes', 'RÄTSEL · RIND', 'Wozu dient das?', kl() ? ['Fressen', 'Verdauen', 'Milch geben'] : ['Nahrungsaufnahme', 'Verdauung', 'Milchbildung'],
          kl() ? [['breite Mahlzähne', 1], ['Hornplatte statt oberer Schneidezähne', 1], ['Pansen', 2], ['Labmagen', 2], ['Euter', 3]]
            : [['raue Zunge, die Gras umschlingt', 1], ['Mahlzähne mit Schmelzfalten', 1], ['Pansen mit Mikroorganismen', 2], ['Labmagen mit Verdauungssäften', 2], ['Euter mit Milchdrüsen', 3], ['Hormone nach der Geburt eines Kalbs', 3]],
          'Richtig! Das Rind ist ein Pflanzenfresser-Spezialist.', 'Mit den Mahlzähnen frisst es.') },
      { x: at('trind').s[1][0], z: at('trind').s[1][1], sign: ['TIERARZTPRAXIS', 'Dr. Okafor'], label: 'Zur Tierärztin', goal: 'Untersuche bei der Tierärztin den Weg des Grases',
        doc: 'Die Tierärztin: „Welchen Weg nimmt das Gras durch die Kuh?“',
        pz: () => order('Der Weg des Grases', 'RÄTSEL · WIEDERKÄUER', 'Bring die Stationen in die richtige Reihenfolge.', kl()
          ? ['Die Kuh rupft Gras ab', 'Das Gras landet im Pansen', 'Die Kuh würgt es wieder hoch und kaut es noch einmal', 'Der Brei wandert in die weiteren Mägen', 'Im Darm werden die Nährstoffe aufgenommen']
          : ['Grob gekautes Gras gelangt in Pansen und Netzmagen', 'Mikroorganismen spalten Cellulose', 'Wiederkäuen: Futterbrei wird hochgewürgt und fein zerkaut', 'Blättermagen entzieht Wasser', 'Labmagen verdaut mit Säure und Enzymen – dann Darm'],
          ['Das Gras geht direkt in den Euter'], 'Richtig! Ein raffiniertes System für schwer verdauliches Gras.', 'Am Anfang wird gefressen.') },
    ],
    back: 'Panschen sie?', backOpt: 'Eindeutig. Hören Sie zu …',
    quiz: { profi: ['tr1', 'tr2', 'tr3', 'tr4', 'tr5'], klein: ['tr1', 'tr2', 'tr3', 'tr4_k', 'tr5_k'] },
    outro: 'Die Lebensmittelkontrolle hat bei „Weiße Wolke“ 20 % Wasser in der Milch gefunden. Die Molkerei ist dicht – und meine Kühe bekommen wieder einen fairen Preis für ihre Milch.',
    merk: { profi: ['Rind = Wiederkäuer: Pansen, Netzmagen, Blättermagen, Labmagen.', 'Mikroorganismen im Pansen spalten Cellulose; dabei entsteht Methan.',
      'Pflanzenfressergebiss: oben Hornplatte statt Schneidezähnen, Mahlzähne mit Schmelzfalten.', 'Milch erst nach der Geburt eines Kalbs; Dichte Vollmilch ≈ 1,03 g/cm³.'],
    klein: ['Rinder sind Pflanzenfresser und Wiederkäuer.', 'Sie haben vier Mägen.',
      'Oben haben sie keine Schneidezähne, sondern eine Hornplatte.', 'Kühe geben Milch, nachdem sie ein Kalb bekommen haben.'] } },
  { id: 'thuhn', key: 'k_thuhn', name: 'Der Eier-Schwindel', reward: 3400,
    giver: { name: 'Marktmeister Paolo Ricci', x: at('thuhn').g[0], z: at('thuhn').g[1], rot: 0, cols: COLS('#e9c46a', '#e0ac69', '#555555', '#3a5a40'), o: { clipboard: true } },
    intro: ['Ein Großhändler verkauft auf meinem Markt „Bio-Eier“ für 50 Cent das Stück. Bio für 50 Cent? Nie im Leben. Ich glaube, er stempelt Käfig-Eier einfach um.',
      'Hol ein paar Eierkartons aus seinem Lager am Strand – aber pass auf seinen Lagerarbeiter auf. Die Lebensmittelkontrolle schaut sich die Eier dann ganz genau an.'],
    startOpt: 'Ich hol die Eier.',
    steps: [
      { x: at('thuhn').s[0][0], z: at('thuhn').s[0][1], sign: ['EI-GROSSHANDEL', 'Lager'], label: 'Eierkartons holen', goal: 'Hol drei Eierkartons aus dem Lager des Großhändlers',
        doc: 'An der Wand des Lagers: eine Tafel zu den Haltungsformen. Ordne die Stempelziffern zu.',
        pz: () => assign('Was bedeutet die Ziffer?', 'RÄTSEL · EIERCODE', 'Ordne zu.', ['0', '1', '2', '3'],
          kl() ? [['Bio – Auslauf, Bio-Futter', 1], ['Freiland – Auslauf im Freien', 2], ['Bodenhaltung – im Stall', 3], ['Käfig bzw. Kleingruppe', 4]]
            : [['ökologische Erzeugung, Auslauf, Bio-Futter', 1], ['Freilandhaltung mit Auslauf', 2], ['Bodenhaltung im Stall, kein Auslauf', 3], ['Kleingruppenhaltung (ausgestalteter Käfig) – in Deutschland nur noch übergangsweise erlaubt', 4]],
          'Richtig! Die erste Ziffer verrät die Haltung.', '0 steht für Bio.') },
      { x: at('thuhn').s[1][0], z: at('thuhn').s[1][1], sign: ['LEBENSMITTELKONTROLLE', 'Eierlabor'], label: 'Ins Eierlabor', goal: 'Untersuche die Eier im Labor der Lebensmittelkontrolle',
        doc: 'Die Kontrolleurin: „Bevor wir prüfen: Wie entsteht ein Ei überhaupt? Bring das in die richtige Reihenfolge.“',
        pz: () => order('Vom Huhn bis zum Ei', 'RÄTSEL · EIBILDUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Im Eierstock reift der Dotter', 'Der Dotter wandert in den Eileiter', 'Eiklar legt sich darum', 'Die Kalkschale entsteht', 'Die Henne legt das Ei']
          : ['Dotter mit Keimscheibe löst sich aus dem Eierstock', 'Im Eileiter: ggf. Befruchtung durch Spermien des Hahns', 'Eiklar und Hagelschnüre werden angelagert', 'Schalenhäute und Kalkschale bilden sich', 'Ablage nach etwa 24 Stunden – die Luftkammer entsteht beim Abkühlen'],
          ['Die Schale entsteht zuerst'], 'Richtig! Etwa ein Ei pro Tag schafft eine Legehenne.', 'Am Anfang steht der Dotter.') },
    ],
    back: 'Sind die Eier echt Bio?', backOpt: 'Nein. Hören Sie zu …',
    quiz: { profi: ['te1', 'te2', 'te3', 'te4', 'te5'], klein: ['te1', 'te2', 'te3', 'te4_k', 'te5_k'] },
    outro: 'Der Großhändler hat Käfig-Eier mit einer „0“ überstempelt – Betrug. Seine Eier sind vom Markt, und er zahlt eine saftige Strafe. Du hast die Akte „Haus- und Nutztiere“ geschafft!',
    merk: { profi: ['Eiercode: Haltungsform (0 Bio, 1 Freiland, 2 Boden, 3 Käfig/Kleingruppe) – Land – Betriebsnummer.', 'Aufbau: Schale, Schalenhaut, Luftkammer, Eiklar, Hagelschnüre, Dotter, Keimscheibe.',
      'Frischetest: frisch sinkt und liegt flach; alt stellt sich auf oder schwimmt (Luftkammer wächst).', 'Vorfahr: Bankivahuhn; Hennen legen auch ohne Hahn (unbefruchtete) Eier; Brutdauer 21 Tage.'],
    klein: ['Die erste Ziffer auf dem Ei zeigt die Haltung: 0 Bio, 1 Freiland, 2 Boden, 3 Käfig.', 'Aus der Keimscheibe wird bei befruchteten Eiern das Küken.',
      'Frische Eier sinken im Wasser, alte schwimmen.', 'Das Haushuhn stammt vom Bankivahuhn ab.'] } },
];
