// Akte Sinnesorgane (Biologie, NRW Sek I – Kl. 7/8 und 9/10): Auge, Akkommodation & Sehfehler, Ohr & Lärmschutz, Haut & Tastsinn.
// Krimi-Stil: Augenzeugin unter Druck, Betrug mit Billigbrillen, Club ohne Lautstärkebegrenzer, Safeknacker mit geschliffenen Fingerkuppen.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Sinnesorgane', 'sinne'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('sinne');
const at = (id) => W.KURS[id];

export const QS = {
  su1: q(B, 'Wo liegen im Auge die Lichtsinneszellen?', ['*In der Netzhaut', 'In der Linse', 'In der Iris'], 'Stäbchen (hell/dunkel) und Zapfen (Farben) wandeln Licht in Nervensignale um.'),
  su2: q(B, 'Was macht die Pupille im Dunkeln?', ['*Sie wird weiter, damit mehr Licht einfällt.', 'Sie wird enger.', 'Sie schließt sich.'], 'Die Iris regelt die Pupillengröße – der Pupillenreflex.'),
  su3: q(B, 'Warum sehen wir den blinden Fleck normalerweise nicht?', ['*Das Gehirn ergänzt die Lücke, und das andere Auge deckt sie ab.', 'Weil er sehr klein ist und nichts fehlt.', 'Weil er nur nachts da ist.'], 'Am blinden Fleck verlässt der Sehnerv das Auge – dort gibt es keine Sinneszellen.'),
  su4: q(P, 'Warum sieht man in der Dämmerung kaum Farben?', ['*Nur die lichtempfindlichen Stäbchen arbeiten noch – die Zapfen für Farben brauchen mehr Licht.', 'Weil die Farben nachts verschwinden.', 'Weil die Linse trüb wird.'], '„Nachts sind alle Katzen grau.“'),
  su5: q(P, 'Wie ist das Bild auf der Netzhaut?', ['*Umgekehrt und verkleinert – das Gehirn dreht es um.', 'Aufrecht und vergrößert', 'Aufrecht und gleich groß'], 'Hornhaut und Linse wirken zusammen wie eine Sammellinse.'),
  su4_k: q(Kl, 'Welche Aufgabe hat die Linse im Auge?', ['*Sie bricht das Licht, damit ein scharfes Bild auf der Netzhaut entsteht.', 'Sie färbt das Auge.', 'Sie produziert Tränen.'], 'Zusammen mit der Hornhaut bündelt sie das Licht.'),
  su5_k: q(Kl, 'Was leitet die Signale vom Auge zum Gehirn?', ['*Der Sehnerv', 'Die Tränendrüse', 'Die Iris'], 'Gesehen wird eigentlich im Gehirn.'),
  sf1: q(B, 'Was ist Akkommodation?', ['*Die Anpassung der Linse an nahe und ferne Gegenstände', 'Die Anpassung der Pupille an Helligkeit', 'Das Schließen der Augenlider'], 'Für die Nähe wird die Linse runder und bricht stärker.'),
  sf2: q(B, 'Wie wird Kurzsichtigkeit korrigiert?', ['*Mit einer Zerstreuungslinse', 'Mit einer Sammellinse', 'Gar nicht'], 'Das Bild entsteht vor der Netzhaut – die Zerstreuungslinse verschiebt es nach hinten.'),
  sf3: q(B, 'Wer kurzsichtig ist, sieht …', ['*in der Ferne unscharf.', 'in der Nähe unscharf.', 'nur schwarz-weiß.'], 'Meist ist der Augapfel etwas zu lang.'),
  sf4: q(P, 'Was passiert bei der Nah-Akkommodation?', ['*Der Ziliarmuskel kontrahiert, die Zonulafasern entspannen sich, die Linse wird runder.', 'Der Ziliarmuskel entspannt sich, die Linse wird flacher.', 'Die Pupille wird weiter.'], 'Die elastische Linse nimmt von selbst eine rundere Form an.'),
  sf5: q(P, 'Warum brauchen viele Menschen ab etwa 45 eine Lesebrille?', ['*Die Linse verliert an Elastizität und kann sich nicht mehr genug runden.', 'Der Augapfel wird länger.', 'Die Netzhaut wird dünner.'], 'Alterssichtigkeit – korrigiert mit einer Sammellinse für die Nähe.'),
  sf4_k: q(Kl, 'Wie wird Weitsichtigkeit korrigiert?', ['*Mit einer Sammellinse', 'Mit einer Zerstreuungslinse', 'Mit einer Sonnenbrille'], 'Das Bild entsteht ohne Brille hinter der Netzhaut.'),
  sf5_k: q(Kl, 'Was tut gut gegen müde Augen am Handy?', ['*Öfter in die Ferne schauen, damit sich die Augenmuskeln entspannen', 'Das Handy näher halten', 'Die Helligkeit maximal stellen'], 'Faustregel: alle 20 Minuten 20 Sekunden in die Ferne schauen.'),
  so1: q(B, 'Wo liegen die Hörsinneszellen?', ['*In der Schnecke im Innenohr', 'Im Trommelfell', 'In der Ohrmuschel'], 'Haarsinneszellen wandeln die Schwingung in Nervensignale um.'),
  so2: q(B, 'Welche Aufgabe haben Hammer, Amboss und Steigbügel?', ['*Sie übertragen und verstärken die Schwingung des Trommelfells.', 'Sie halten das Gleichgewicht.', 'Sie schützen vor Wasser.'], 'Es sind die kleinsten Knochen des Körpers.'),
  so3: q(B, 'Warum ist Lärm über 85 dB auf Dauer gefährlich?', ['*Die Haarsinneszellen werden geschädigt – sie wachsen nicht nach.', 'Das Trommelfell wird dicker.', 'Das ist nur unangenehm, nicht gefährlich.'], 'Folgen: Schwerhörigkeit, Tinnitus (Ohrgeräusche).'),
  so4: q(P, 'Bei 85 dB gelten 8 Stunden als noch vertretbar. Wie lange bei 100 dB?', ['*Etwa 15 Minuten', 'Etwa 4 Stunden', 'Etwa 2 Stunden'], 'Pro +3 dB halbiert sich die Zeit: 88 → 4 h, 91 → 2 h, 94 → 1 h, 97 → 30 min, 100 → 15 min.'),
  so5: q(P, 'Welches Organ im Innenohr ist für das Gleichgewicht zuständig?', ['*Die Bogengänge (und Vorhofsäckchen)', 'Die Schnecke', 'Die Ohrtrompete'], 'In den Bogengängen bewegt sich Flüssigkeit bei Drehbewegungen.'),
  so4_k: q(Kl, 'Wofür ist die Ohrtrompete da?', ['*Sie gleicht den Druck zwischen Mittelohr und Rachen aus.', 'Sie macht Töne lauter.', 'Sie produziert Ohrenschmalz.'], 'Darum hilft Schlucken im Flugzeug gegen Druck auf den Ohren.'),
  so5_k: q(Kl, 'Was schützt im lauten Club das Gehör am besten?', ['*Ohrstöpsel und Pausen weit weg von den Boxen', 'Watte aus dem Badezimmer', 'Laut mitsingen'], 'Ohrstöpsel dämpfen um 20–30 dB, die Musik bleibt trotzdem gut hörbar.'),
  sh1: q(B, 'Was kann die Haut wahrnehmen?', ['*Druck und Berührung, Temperatur und Schmerz', 'Nur Schmerz', 'Licht und Töne'], 'Dafür gibt es verschiedene Sinneszellen (Rezeptoren) in der Haut.'),
  sh2: q(B, 'Warum spürt man mit den Fingerspitzen viel feiner als am Rücken?', ['*An den Fingerspitzen liegen viel mehr Tastkörperchen dicht beieinander.', 'Weil die Haut dort dicker ist.', 'Weil der Rücken weiter vom Gehirn weg ist.'], 'Zweipunktschwelle: Fingerspitze ≈ 2–3 mm, Rücken ≈ 40–60 mm.'),
  sh3: q(B, 'Du hältst eine Hand in kaltes, die andere in warmes Wasser – dann beide in lauwarmes. Was spürst du?', ['*Die „kalte“ Hand empfindet es als warm, die „warme“ als kalt.', 'Beide empfinden es gleich.', 'Beide empfinden es als heiß.'], 'Temperatursinn misst Veränderungen, nicht absolute Temperaturen.'),
  sh4: q(P, 'Wie wird eine Berührung zur Empfindung?', ['*Rezeptoren erzeugen Nervensignale, die über Rückenmark und Thalamus zur Körperfühlrinde (Großhirn) laufen.', 'Die Haut selbst empfindet die Berührung.', 'Das Signal geht direkt in den Muskel.'], 'In der Körperfühlrinde haben Hände und Lippen besonders große Areale.'),
  sh5: q(P, 'Warum spürt man eine Uhr am Handgelenk nach einiger Zeit nicht mehr?', ['*Die Rezeptoren adaptieren: Bei gleichbleibendem Reiz sinkt ihre Aktivität.', 'Die Uhr wird leichter.', 'Die Haut wird taub.'], 'Viele Tastrezeptoren melden vor allem Veränderungen.'),
  sh4_k: q(Kl, 'Aus welchen Schichten besteht die Haut?', ['*Oberhaut, Lederhaut und Unterhaut', 'Nur aus einer Schicht', 'Aus Muskeln und Knochen'], 'Die meisten Tastkörperchen liegen in der Lederhaut.'),
  sh5_k: q(Kl, 'Wofür ist Schmerz eigentlich gut?', ['*Er warnt vor Verletzungen und Gefahren.', 'Für gar nichts.', 'Er macht stärker.'], 'Menschen ohne Schmerzempfinden verletzen sich oft schwer, ohne es zu merken.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const SINNE = [
  { id: 'sauge', key: 'k_sauge', name: 'Die Augenzeugin', reward: 3000,
    giver: { name: 'Augenärztin Dr. Selin Kaya', x: at('sauge').g[0], z: at('sauge').g[1], rot: 0, cols: COLS('#ffffff', '#e0ac69', '#111111', '#1d3557'), o: { longHair: true, clipboard: true } },
    intro: ['Meine Patientin hat einen Raubüberfall beobachtet. Jetzt behauptet der Anwalt des Täters: „Bei dem Licht konnte sie gar nichts erkennen.“ Sie wird unter Druck gesetzt.',
      'Fotografier den Tatort, damit wir Licht und Abstände kennen. Dann zeige ich dir in meiner Praxis, was ein Auge wirklich leistet – fürs Gericht.'],
    startOpt: 'Ich fotografiere den Tatort.',
    steps: [
      { x: at('sauge').s[0][0], z: at('sauge').s[0][1], sign: ['TATORT', 'Kiosk'], label: 'Tatort fotografieren', goal: 'Fotografiere den Tatort des Überfalls',
        doc: 'Der Anwalt hat eine Grafik vom Auge eingereicht – völlig durcheinander. Ordne die Teile ihren Aufgaben zu.',
        pz: () => assign('Wer macht was im Auge?', 'RÄTSEL · AUGE', 'Ordne die Aufgabe zu.', ['Licht brechen', 'Lichtmenge regeln', 'Licht in Signale umwandeln', 'Signale weiterleiten'],
          kl() ? [['Hornhaut', 1], ['Linse', 1], ['Iris mit Pupille', 2], ['Netzhaut', 3], ['Sehnerv', 4]]
            : [['Hornhaut', 1], ['Linse mit Ziliarmuskel', 1], ['Iris (Pupillenreflex)', 2], ['Stäbchen und Zapfen', 3], ['Sehnerv', 4], ['Ganglienzellen der Netzhaut (bündeln die Signale)', 4]],
          'Richtig! Und für Licht im Dämmerlicht sind die Stäbchen da – die Zeugin konnte den Täter erkennen.', 'Netzhaut = Sinneszellen.') },
      { x: at('sauge').s[1][0], z: at('sauge').s[1][1], sign: ['AUGENPRAXIS', 'Dr. Kaya'], label: 'In die Praxis', goal: 'Untersuche in der Augenpraxis das Augenmodell',
        doc: 'Dr. Kaya: „Fürs Gutachten: Welchen Weg nimmt das Licht durchs Auge?“',
        pz: () => order('Der Weg des Lichts', 'RÄTSEL · SEHEN', 'Bring die Stationen in die richtige Reihenfolge.', kl()
          ? ['Hornhaut', 'Pupille', 'Linse', 'Glaskörper', 'Netzhaut', 'Sehnerv zum Gehirn']
          : ['Hornhaut (stärkste Brechung)', 'Vordere Augenkammer', 'Pupille', 'Linse (Feineinstellung)', 'Glaskörper', 'Netzhaut: Stäbchen und Zapfen', 'Sehnerv zum Sehzentrum'],
          ['Trommelfell'], 'Richtig! Das Gutachten ist eindeutig – die Zeugin hat richtig gesehen.', 'Vorne beginnt es mit der Hornhaut.') },
    ],
    back: 'Hält die Aussage meiner Patientin?', backOpt: 'Absolut. Hören Sie zu …',
    quiz: { profi: ['su1', 'su2', 'su3', 'su4', 'su5'], klein: ['su1', 'su2', 'su3', 'su4_k', 'su5_k'] },
    outro: 'Das Gericht hat meiner Patientin geglaubt – der Täter ist verurteilt. Und du verstehst jetzt besser als mancher Anwalt, wie ein Auge funktioniert.',
    after: () => K.askTrack('sinne'),
    merk: { profi: ['Hornhaut und Linse brechen das Licht → umgekehrtes, verkleinertes Bild auf der Netzhaut.', 'Stäbchen: Hell-Dunkel-Sehen, sehr lichtempfindlich; Zapfen: Farbsehen (drei Typen), im gelben Fleck.',
      'Pupillenreflex: Iris regelt den Lichteinfall.', 'Blinder Fleck: Austritt des Sehnervs, keine Sinneszellen.'],
    klein: ['Weg des Lichts: Hornhaut → Pupille → Linse → Glaskörper → Netzhaut.', 'In der Netzhaut liegen die Lichtsinneszellen.',
      'Die Pupille wird im Dunkeln weit, im Hellen eng.', 'Der Sehnerv leitet die Signale zum Gehirn.'] } },
  { id: 'sseh', key: 'k_sseh', name: 'Brillen-Bert', reward: 3200,
    giver: { name: 'Busfahrer Walter', x: at('sseh').g[0], z: at('sseh').g[1], rot: 0, cols: COLS('#457b9d', '#f1c27d', '#adb5bd', '#1d3557'), o: {} },
    intro: ['„Brillen-Bert“ verkauft auf dem Markt Brillen für 10 Dollar – „passen jedem!“. Ich hab eine gekauft und beinahe einen Unfall gebaut. Seitdem sehe ich doppelt so schlecht.',
      'Schnapp dir Bert. Und im Optikerladen lässt du dir zeigen, warum jede Brille zum Auge passen muss.'],
    startOpt: 'Ich hol mir Bert.',
    steps: [
      { x: at('sseh').s[0][0], z: at('sseh').s[0][1], sign: ['BRILLEN-BERT', 'Marktstand'], label: 'Bert stellen', goal: 'Schnapp dir Brillen-Bert',
        doc: 'An Berts Stand hängt ein Schild: „Kurz- oder weitsichtig? Egal!“ Ordne richtig zu.',
        pz: () => assign('Kurz- oder weitsichtig?', 'RÄTSEL · SEHFEHLER', 'Was passt?', ['kurzsichtig', 'weitsichtig'],
          kl() ? [['Sieht in der Ferne unscharf', 1], ['Sieht in der Nähe unscharf', 2], ['Augapfel zu lang', 1], ['Augapfel zu kurz', 2], ['Brille mit Zerstreuungslinse', 1], ['Brille mit Sammellinse', 2]]
            : [['Bild entsteht vor der Netzhaut', 1], ['Bild entsteht hinter der Netzhaut', 2], ['Augapfel zu lang', 1], ['Augapfel zu kurz', 2], ['Brille mit negativen Dioptrien', 1], ['Brille mit positiven Dioptrien', 2]],
          'Richtig! Eine Brille für alle gibt es nicht.', 'Kurzsichtig = in der Nähe gut.') },
      { x: at('sseh').s[1][0], z: at('sseh').s[1][1], sign: ['OPTIKER', 'Brillen & Kontaktlinsen'], label: 'Zum Optiker', goal: 'Korrigiere beim Optiker die Sehfehler',
        doc: 'Die Optikerin: „Und so stellt ein gesundes Auge von der Ferne auf die Nähe um – schreib’s auf.“',
        pz: () => order('Vom Horizont aufs Handy', 'RÄTSEL · AKKOMMODATION', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Du schaust vom Horizont auf dein Handy', 'Ein Ringmuskel im Auge spannt sich an', 'Die Linse wird runder und dicker', 'Sie bricht das Licht stärker', 'Das Handy ist scharf']
          : ['Blickwechsel von der Ferne in die Nähe', 'Der Ziliarmuskel kontrahiert', 'Die Zonulafasern entspannen sich', 'Die elastische Linse wird runder und brechkräftiger', 'Das nahe Bild liegt scharf auf der Netzhaut'],
          ['Der Augapfel wird länger'], 'Richtig! Berts Billigbrillen hätten das völlig durcheinandergebracht.', 'Erst der Blickwechsel.') },
    ],
    back: 'Was ist mit Berts Brillen?', backOpt: 'Gefährlich. Hören Sie zu …',
    quiz: { profi: ['sf1', 'sf2', 'sf3', 'sf4', 'sf5'], klein: ['sf1', 'sf2', 'sf3', 'sf4_k', 'sf5_k'] },
    outro: 'Bert ist aus dem Geschäft, seine Brillen sind beschlagnahmt. Ich hab jetzt eine richtige Brille vom Optiker – und sehe wieder jede Haltestelle. Danke, Kumpel!',
    merk: { profi: ['Akkommodation: Ziliarmuskel kontrahiert → Zonulafasern entspannen → Linse runder → Nahsicht.', 'Kurzsichtigkeit: Bild vor der Netzhaut → Zerstreuungslinse (− dpt).',
      'Weitsichtigkeit: Bild hinter der Netzhaut → Sammellinse (+ dpt).', 'Alterssichtigkeit: Linse verliert Elastizität → Lesebrille.'],
    klein: ['Für die Nähe wird die Linse runder.', 'Kurzsichtig: Ferne unscharf → Zerstreuungslinse.', 'Weitsichtig: Nähe unscharf → Sammellinse.', 'Brillen müssen zum Auge passen.'] } },
  { id: 'sohr', key: 'k_sohr', name: 'Der Lärm-Club', reward: 3400,
    giver: { name: 'HNO-Ärztin Dr. Ruth Okafor', x: at('sohr').g[0], z: at('sohr').g[1], rot: 0, cols: COLS('#2a9d8f', '#5c3a21', '#111111', '#264653'), o: { longHair: true, clipboard: true } },
    intro: ['Jedes Wochenende sitzen Jugendliche mit Pfeifen im Ohr in meiner Praxis. Alle waren im „Bass Cave“. Der Besitzer hat den Lautstärkebegrenzer ausgebaut – 115 dB auf der Tanzfläche.',
      'Sammel die Messwerte der Schallpegel-Sensoren rund um den Club. In meiner Praxis zeige ich dir, was das mit dem Ohr macht.'],
    startOpt: 'Ich sammel die Messwerte.',
    steps: [
      { x: at('sohr').s[0][0], z: at('sohr').s[0][1], sign: ['BASS CAVE', 'Club · ab 16'], label: 'Messwerte sammeln', goal: 'Sammel die Messwerte rund um den Club',
        doc: 'Im Club hängt ein Plakat vom Ohr – mit falsch zugeordneten Teilen. Wo liegt was?',
        pz: () => assign('Außen-, Mittel- oder Innenohr?', 'RÄTSEL · OHR', 'Ordne die Teile zu.', ['Außenohr', 'Mittelohr', 'Innenohr'],
          kl() ? [['Ohrmuschel', 1], ['Gehörgang', 1], ['Hammer', 2], ['Amboss', 2], ['Steigbügel', 2], ['Schnecke', 3]]
            : [['Ohrmuschel', 1], ['Gehörgang', 1], ['Gehörknöchelchen', 2], ['Ohrtrompete (Verbindung zum Rachen)', 2], ['Schnecke mit Haarsinneszellen', 3], ['Bogengänge (Gleichgewicht)', 3]],
          'Richtig! Der Schaden durch Lärm entsteht ganz innen – in der Schnecke.', 'Gehörknöchelchen = Mittelohr.') },
      { x: at('sohr').s[1][0], z: at('sohr').s[1][1], sign: ['HNO-PRAXIS', 'Dr. Okafor'], label: 'In die Praxis', goal: 'Untersuche in der HNO-Praxis das Ohrmodell',
        doc: 'Dr. Okafor: „Für den Bericht ans Ordnungsamt: Wie gelangt der Bass bis ins Gehirn?“',
        pz: () => order('Vom Bass zum Gehirn', 'RÄTSEL · HÖREN', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Schallwellen gelangen durch den Gehörgang', 'Das Trommelfell schwingt', 'Die Gehörknöchelchen übertragen die Schwingung', 'Die Flüssigkeit in der Schnecke gerät in Bewegung', 'Haarsinneszellen erzeugen Nervensignale', 'Der Hörnerv leitet zum Gehirn']
          : ['Schallwellen im Gehörgang', 'Trommelfell schwingt mit', 'Gehörknöchelchen verstärken die Schwingung (ca. 20-fach)', 'Steigbügel überträgt auf das ovale Fenster: Wanderwelle in der Schnecke', 'Haarsinneszellen werden abgebogen und erregt', 'Hörnerv leitet die Signale zum Hörzentrum'],
          ['Der Schall geht direkt durch den Schädelknochen ins Gehirn'], 'Richtig! Und genau die Haarsinneszellen wachsen nicht nach.', 'Es beginnt im Gehörgang.') },
    ],
    back: 'Wie schlimm ist es im Bass Cave?', backOpt: '115 dB. Hören Sie zu …',
    quiz: { profi: ['so1', 'so2', 'so3', 'so4', 'so5'], klein: ['so1', 'so2', 'so3', 'so4_k', 'so5_k'] },
    outro: 'Das Ordnungsamt hat den Club geschlossen, bis der Begrenzer wieder drin ist. Und an der Tür gibt es jetzt Gratis-Ohrstöpsel. Danke – meine Wartezimmer werden leerer!',
    merk: { profi: ['Außenohr (Ohrmuschel, Gehörgang) – Mittelohr (Trommelfell, Gehörknöchelchen, Ohrtrompete) – Innenohr (Schnecke, Bogengänge).', 'Haarsinneszellen in der Schnecke wandeln Schwingungen in Nervensignale; sie regenerieren nicht.',
      'Lärmdosis: ab 85 dB; pro +3 dB halbiert sich die zulässige Zeit.', 'Bogengänge und Vorhof: Gleichgewichtssinn.'],
    klein: ['Das Ohr hat Außen-, Mittel- und Innenohr.', 'Trommelfell und Gehörknöchelchen übertragen den Schall.',
      'In der Schnecke sitzen die Hörsinneszellen.', 'Zu laute Musik schädigt das Gehör dauerhaft – Ohrstöpsel schützen.'] } },
  { id: 'shaut', key: 'k_shaut', name: 'Der Safeknacker', reward: 3600,
    giver: { name: 'Tresorbauer Meister Kowalski', x: at('shaut').g[0], z: at('shaut').g[1], rot: 0, cols: COLS('#6c757d', '#f1c27d', '#adb5bd', '#343a40'), o: { clipboard: true } },
    intro: ['Ein Safeknacker namens „Feinfinger“ öffnet meine Zahlenschlösser ohne Werkzeug. Er schleift sich die Fingerkuppen dünn und spürt, wie die Zahnräder einrasten.',
      'Fahr seine Route durch die Stadt ab – wir wissen, wo er zuletzt war. Und in meiner Werkstatt zeige ich dir, wie fein unsere Haut wirklich ist.'],
    startOpt: 'Ich fahr die Route ab.',
    steps: [
      { x: at('shaut').s[0][0], z: at('shaut').s[0][1], sign: ['FEINFINGER', 'Letzter Tatort'], label: 'Route abfahren', goal: 'Fahr die Route von Feinfinger ab',
        doc: 'In Feinfingers Versteck: Notizen über die Haut. Was spürt man womit?',
        pz: () => assign('Welcher Hautsinn?', 'RÄTSEL · HAUT', 'Was wird wahrgenommen?', ['Druck & Berührung', 'Temperatur', 'Schmerz'],
          kl() ? [['Eine Feder streicht über den Arm', 1], ['Die Herdplatte ist heiß', 2], ['Ein Dorn sticht in den Finger', 3], ['Das Zahlenrad rastet ein', 1], ['Ein Eiswürfel auf der Haut', 2]]
            : [['Tastkörperchen in der Lederhaut', 1], ['Lamellenkörperchen (Vibration)', 1], ['Kälte- und Wärmerezeptoren', 2], ['Freie Nervenendigungen bei Gewebeschaden', 3], ['Drei-Schalen-Versuch mit lauwarmem Wasser', 2]],
          'Richtig! Feinfinger trainiert vor allem Druck- und Vibrationssinn.', 'Feder = Berührung.') },
      { x: at('shaut').s[1][0], z: at('shaut').s[1][1], sign: ['TRESORBAU', 'Kowalski & Söhne'], label: 'In die Werkstatt', goal: 'Teste in der Werkstatt den Tastsinn',
        doc: 'Kowalski: „Für die Polizei: Wie wird aus dem Klicken im Schloss ein Gefühl im Kopf?“',
        pz: () => order('Vom Klick zum Gefühl', 'RÄTSEL · TASTSINN', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Die Fingerspitze berührt das Zahlenrad', 'Tastkörperchen in der Haut werden zusammengedrückt', 'Sie erzeugen Nervensignale', 'Nerven leiten die Signale zum Gehirn', 'Im Gehirn entsteht das Gefühl „Klick“']
          : ['Das Zahlenrad vibriert beim Einrasten', 'Mechanorezeptoren in der Lederhaut werden verformt', 'Sie bilden Aktionspotenziale', 'Sensible Nerven leiten über Rückenmark und Thalamus', 'Die Körperfühlrinde im Großhirn verarbeitet die Empfindung'],
          ['Die Haut selbst empfindet den Klick'], 'Richtig! Mit dem Wissen bauen wir jetzt Schlösser, die nicht mehr fühlbar klicken.', 'Am Anfang steht die Berührung.') },
    ],
    back: 'Kriegen wir Feinfinger?', backOpt: 'Er hat Spuren hinterlassen. Hören Sie zu …',
    quiz: { profi: ['sh1', 'sh2', 'sh3', 'sh4', 'sh5'], klein: ['sh1', 'sh2', 'sh3', 'sh4_k', 'sh5_k'] },
    outro: 'Feinfinger ist gefasst – seine Fingerabdrücke waren zwar abgeschliffen, aber die Kamera nicht. Meine neuen Schlösser klicken nicht mehr. Du hast die ganze Akte „Sinnesorgane“ geschafft!',
    merk: { profi: ['Hautsinne: Mechanorezeptoren (Druck, Berührung, Vibration), Thermorezeptoren, Nozizeptoren (Schmerz).', 'Zweipunktschwelle: klein bei hoher Rezeptordichte (Fingerspitze, Lippen), groß am Rücken.',
      'Weg: Rezeptor → Aktionspotenziale → Rückenmark → Thalamus → Körperfühlrinde.', 'Adaptation und relative Temperaturwahrnehmung (Drei-Schalen-Versuch).'],
    klein: ['Die Haut spürt Druck, Temperatur und Schmerz.', 'Fingerspitzen haben besonders viele Tastkörperchen.',
      'Der Temperatursinn vergleicht – lauwarm kann sich warm oder kalt anfühlen.', 'Schmerz warnt vor Verletzungen.'] } },
];
