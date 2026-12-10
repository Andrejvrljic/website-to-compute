// Akte Mechanik: Kraftwandler (eigene Akte neben „Bewegung & Kraft“) (Physik, VISION PHY-KRF-01, PHY-HEB-01, PHY-FLZ-01, PHY-ARB-01; Profi Kl. 9/10, Klein Kl. 7/8)
// Krimi-Stil: manipulierte Federwaagen, Brechstange, Tresor mit dem Flaschenzug, Fahrraddieb in der Halfpipe.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Physik · Mechanik', 'kraftw'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('kraftw');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Kräfte & Hookesches Gesetz
  wk1: q(B, 'In welcher Einheit misst man Kräfte?', ['*Newton (N)', 'Kilogramm (kg)', 'Joule (J)'], 'Benannt nach Isaac Newton. Auf der Erde wirkt auf 100 g etwa 1 N Gewichtskraft.'),
  wk2: q(B, 'Woran erkennst du, dass eine Kraft wirkt?', ['*Ein Körper ändert seine Bewegung oder seine Form.', 'Ein Körper wird wärmer.', 'Ein Körper wird leichter.'], 'Kräfte beschleunigen, bremsen, lenken um oder verformen.'),
  wk3: q(B, 'Ein Astronaut hat auf der Erde 80 kg. Wie ist es auf dem Mond?', ['*Die Masse bleibt 80 kg, die Gewichtskraft ist etwa sechsmal kleiner.', 'Die Masse sinkt auf etwa 13 kg.', 'Masse und Gewichtskraft bleiben gleich.'], 'Masse ist überall gleich; die Gewichtskraft hängt vom Ortsfaktor ab (Erde 9,81 N/kg, Mond 1,62 N/kg).'),
  wk4: q(P, 'Eine Feder dehnt sich bei 2 N um 4 cm. Wie weit bei 5 N (Hookesches Gesetz)?', ['*10 cm', '8 cm', '20 cm'], 'F = D · s mit D = 0,5 N/cm. Das gilt nur im elastischen Bereich.'),
  wk5: q(P, 'Was beschreibt das Wechselwirkungsprinzip (Kraft und Gegenkraft)?', ['*Übt A eine Kraft auf B aus, übt B eine gleich große, entgegengesetzte Kraft auf A aus.', 'Zwei Kräfte heben sich immer auf.', 'Die größere Masse gewinnt immer.'], 'Kraft und Gegenkraft wirken auf verschiedene Körper – darum heben sie sich nicht auf.'),
  wk4_k: q(Kl, 'Wie zeichnet man eine Kraft?', ['*Als Pfeil: Anfang am Angriffspunkt, Richtung der Kraft, Länge zeigt die Stärke.', 'Als Kreis', 'Als Zahl ohne Bild'], 'Der Kraftpfeil zeigt Angriffspunkt, Richtung und Betrag.'),
  wk5_k: q(Kl, 'Womit misst man Kräfte?', ['*Mit dem Federkraftmesser', 'Mit dem Thermometer', 'Mit dem Lineal allein'], 'Die Feder dehnt sich umso mehr, je größer die Kraft ist.'),
  // 2 · Hebel
  wh1: q(B, 'Wie heißt der Punkt, um den sich ein Hebel dreht?', ['*Drehpunkt', 'Kraftpunkt', 'Wendepunkt'], 'Der Abstand vom Drehpunkt heißt Kraftarm bzw. Lastarm.'),
  wh2: q(B, 'Warum fasst man eine Brechstange möglichst weit hinten an?', ['*Ein langer Kraftarm bedeutet: Man braucht weniger Kraft.', 'Damit man sich nicht schmutzig macht.', 'Weil sie hinten leichter ist.'], 'Hebelgesetz: Kraft · Kraftarm = Last · Lastarm.'),
  wh3: q(B, 'Spart ein Hebel Arbeit?', ['*Nein – man spart Kraft, muss dafür aber einen längeren Weg zurücklegen.', 'Ja, die Hälfte.', 'Ja, man braucht gar keine Arbeit mehr.'], 'Goldene Regel der Mechanik: Was man an Kraft spart, muss man an Weg zusetzen.'),
  wh4: q(P, 'Auf einer Wippe sitzt links ein 40-kg-Kind 1,5 m vom Drehpunkt. Wo muss ein 30-kg-Kind rechts sitzen?', ['*2 m vom Drehpunkt', '1,5 m vom Drehpunkt', '1,125 m vom Drehpunkt'], '40 · 1,5 = 30 · a → a = 2 m (Gewichtskräfte kürzen sich mit g heraus).'),
  wh5: q(P, 'Welcher Hebel ist ein einseitiger Hebel?', ['*Die Schubkarre – Last und Kraft greifen auf derselben Seite des Drehpunkts an.', 'Die Wippe', 'Die Schere'], 'Beim zweiseitigen Hebel liegen Last und Kraft auf verschiedenen Seiten des Drehpunkts.'),
  wh4_k: q(Kl, 'Wo sitzt das schwerere Kind auf der Wippe, damit sie im Gleichgewicht ist?', ['*Näher am Drehpunkt', 'Weiter weg vom Drehpunkt', 'Ganz egal'], 'Schwer und nah gleicht leicht und weit aus.'),
  wh5_k: q(Kl, 'Welches Werkzeug ist ein Hebel?', ['*Kneifzange, Schere, Flaschenöffner', 'Lineal', 'Bleistift'], 'Überall dort, wo sich etwas um einen Drehpunkt dreht, steckt ein Hebel.'),
  // 3 · Flaschenzug
  wf1: q(B, 'Was macht eine feste Rolle?', ['*Sie ändert nur die Richtung der Kraft – man spart keine Kraft.', 'Sie halbiert die Kraft.', 'Sie verdoppelt die Last.'], 'Man kann nach unten ziehen statt nach oben heben – das ist bequemer.'),
  wf2: q(B, 'Ein Flaschenzug hat 4 tragende Seilstücke. Wie groß ist die Zugkraft für 400 N Last (ohne Reibung)?', ['*100 N', '400 N', '1600 N'], 'F = G : n. Dafür muss man 4-mal so viel Seil ziehen.'),
  wf3: q(B, 'Du willst den Tresor 1 m anheben, der Flaschenzug hat 4 tragende Seilstücke. Wie viel Seil musst du ziehen?', ['*4 m', '1 m', '25 cm'], 'Zugweg = Anzahl der tragenden Seilstücke · Hubhöhe.'),
  wf4: q(P, 'Warum ist die gemessene Zugkraft am echten Flaschenzug größer als G : n?', ['*Reibung in den Rollen und das Gewicht der losen Rollen kommen dazu.', 'Weil das Seil länger wird.', 'Weil die Last schwerer wird.'], 'Darum ist der Wirkungsgrad eines echten Flaschenzugs kleiner als 100 %.'),
  wf5: q(P, 'Wie viel Arbeit verrichtest du, wenn du 600 N Last mit einem Flaschenzug 2 m hochziehst (ohne Reibung)?', ['*1200 J – egal, wie viele Rollen der Flaschenzug hat', '300 J bei 4 Seilstücken', '4800 J bei 4 Seilstücken'], 'W = F · s = G · h. Der Flaschenzug verteilt sie nur anders auf Kraft und Weg.'),
  wf4_k: q(Kl, 'Was ist eine lose Rolle?', ['*Eine Rolle, die mit der Last mitwandert – sie halbiert die Kraft.', 'Eine Rolle, die herunterfällt', 'Eine Rolle ohne Seil'], 'An ihr tragen zwei Seilstücke die Last.'),
  wf5_k: q(Kl, 'Wo braucht man im Alltag Flaschenzüge?', ['*Bei Kränen auf der Baustelle und auf Segelbooten', 'Im Kühlschrank', 'Beim Fahrradklingeln'], 'Ein Baukran hat oft viele Rollen – so hebt er tonnenschwere Lasten.'),
  // 4 · Arbeit, Energie, Leistung
  wa1: q(B, 'Welche Energie hat ein Skater ganz oben auf der Halfpipe?', ['*Lageenergie', 'Nur Bewegungsenergie', 'Gar keine'], 'Beim Hinunterfahren wird sie in Bewegungsenergie umgewandelt.'),
  wa2: q(B, 'Warum kommt ein Pendel nie ganz wieder so hoch wie am Anfang?', ['*Durch Reibung wird ein Teil der Energie in innere Energie (Wärme) umgewandelt.', 'Weil Energie verschwindet.', 'Weil die Erde es anzieht.'], 'Energie bleibt erhalten – sie wird nur entwertet.'),
  wa3: q(B, 'Wer hat die größere Leistung: Wer dieselbe Treppe schneller hochläuft?', ['*Ja – gleiche Arbeit in kürzerer Zeit bedeutet mehr Leistung.', 'Nein, beide gleich.', 'Wer langsamer läuft.'], 'Leistung = Arbeit : Zeit, Einheit Watt.'),
  wa4: q(P, 'Wie groß ist die Lageenergie von 50 kg in 3 m Höhe (g ≈ 10 N/kg)?', ['*1500 J', '150 J', '15 000 J'], 'E = m · g · h = 50 · 10 · 3 J.'),
  wa5: q(P, 'Ein 60-kg-Schüler läuft in 5 s 4 m hoch (g ≈ 10 N/kg). Welche Leistung?', ['*480 W', '2400 W', '48 W'], 'P = m · g · h : t = 2400 J : 5 s.'),
  wa4_k: q(Kl, 'Was passiert mit der Energie, wenn ein Fahrrad bremst?', ['*Bewegungsenergie wird über Reibung zu Wärme in den Bremsen.', 'Sie verschwindet.', 'Sie wird zu Licht.'], 'Bremsscheiben können richtig heiß werden.'),
  wa5_k: q(Kl, 'In welcher Einheit misst man Energie?', ['*Joule (J)', 'Watt (W)', 'Newton (N)'], 'Watt ist die Einheit der Leistung, Newton die der Kraft.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const KRAFTW = [
  { id: 'kwfeder', key: 'k_kwfeder', name: 'Die gezinkte Waage', reward: 3000,
    giver: { name: 'Fischhändlerin Rosa Lima', x: at('kwfeder').g[0], z: at('kwfeder').g[1], rot: 0, cols: COLS('#48cae4', '#c68e64', '#2b1d14', '#264653'), o: { longHair: true } },
    intro: ['Der „Fisch-König“ vom Hafenmarkt verkauft mir angeblich 10 kg Thunfisch – zu Hause sind es nur 8. Seine Federwaagen sind gezinkt, da wette ich. Und wer sich beschwert, dem wird der Stand umgeworfen.',
      'Hol mir seine Waagen aus dem Lager. Im Physikraum der Schule prüfen wir dann, was mit den Federn nicht stimmt.'],
    startOpt: 'Ich hol die Waagen.',
    steps: [
      { x: at('kwfeder').s[0][0], z: at('kwfeder').s[0][1], sign: ['FISCH-KÖNIG', 'Lager'], label: 'Waagen holen', goal: 'Hol die Federwaagen aus dem Lager des Fisch-Königs',
        doc: 'Auf einem Zettel im Lager: Was bewirken Kräfte? Der Fisch-König hat für seine Leute eine Liste angelegt.',
        pz: () => kl()
          ? assign('Was bewirkt die Kraft?', 'RÄTSEL · KRÄFTE', 'Ordne zu.', ['Verformung', 'Bewegungsänderung'],
            [['Die Feder der Waage wird länger', 1], ['Der Fisch drückt die Waagschale nach unten', 1], ['Der Einkaufswagen wird angeschoben', 2], ['Der Ball wird abgelenkt', 2], ['Die Knetmasse wird plattgedrückt', 1], ['Das Fahrrad bremst ab', 2]],
            'Richtig! Eine Feder verformt sich – darum kann man mit ihr Kräfte messen.', 'Die Feder wird verformt.')
          : assign('Masse oder Gewichtskraft?', 'RÄTSEL · KRÄFTE', 'Ordne zu.', ['Masse', 'Gewichtskraft'],
            [['wird in Kilogramm angegeben', 1], ['wird in Newton angegeben', 2], ['ist auf dem Mond kleiner', 2], ['ist überall gleich', 1], ['wird mit dem Federkraftmesser gemessen', 2], ['wird mit der Balkenwaage verglichen', 1]],
            'Richtig! Eine Federwaage misst eigentlich die Gewichtskraft – und rechnet in kg um.', 'Kilogramm ist die Einheit der Masse.') },
      { x: at('kwfeder').s[1][0], z: at('kwfeder').s[1][1], sign: ['PHYSIKRAUM', 'Gesamtschule'], label: 'In den Physikraum', goal: 'Prüfe im Physikraum die Federn',
        doc: 'Die Physiklehrerin: „Bevor wir messen: In welcher Reihenfolge geht man vor?“',
        pz: () => kl()
          ? order('Kraft messen', 'RÄTSEL · KRAFTMESSER', 'Bring die Schritte in die richtige Reihenfolge.', ['Kraftmesser senkrecht aufhängen', 'Nullpunkt einstellen', 'Gewichtsstück anhängen', 'Warten, bis nichts mehr schwingt', 'Wert auf der Skala ablesen'],
            ['Kraftmesser kräftig schütteln'], 'Richtig! So misst man sauber.', 'Zuerst wird der Kraftmesser aufgehängt.')
          : order('Hookesches Gesetz prüfen', 'RÄTSEL · VERSUCH', 'Bring die Schritte in die richtige Reihenfolge.', ['Feder aufhängen und Ruhelänge markieren', 'Massestücke in gleichen Schritten anhängen', 'Jeweils die Verlängerung s messen', 'F-s-Diagramm zeichnen', 'Aus der Steigung die Federkonstante D bestimmen'],
            ['Feder bis zum Zerreißen dehnen'], 'Richtig! Eine Gerade durch den Ursprung bestätigt F = D · s.', 'Zuerst die Ruhelänge.') },
    ],
    back: 'Sind die Waagen gezinkt?', backOpt: 'Und wie. Hören Sie zu …',
    quiz: { profi: ['wk1', 'wk2', 'wk3', 'wk4', 'wk5'], klein: ['wk1', 'wk2', 'wk3', 'wk4_k', 'wk5_k'] },
    outro: 'Das Eichamt hat alle Waagen des Fisch-Königs eingezogen – Riesenstrafe. Und mein Thunfisch wiegt jetzt wieder, was er wiegt.',
    after: () => K.askTrack('kraftw'),
    merk: { profi: ['Kraft: Einheit Newton; Kraftpfeil zeigt Angriffspunkt, Richtung und Betrag.', 'Gewichtskraft F_G = m · g (Erde g = 9,81 N/kg, Mond 1,62 N/kg); Masse ist ortsunabhängig.',
      'Hookesches Gesetz: F = D · s (elastischer Bereich).', 'Wechselwirkung: Kraft und Gegenkraft sind gleich groß, entgegengesetzt und wirken auf verschiedene Körper.'],
    klein: ['Kräfte verformen Körper oder ändern ihre Bewegung.', 'Kräfte misst man in Newton mit dem Federkraftmesser.',
      'Masse (kg) ist überall gleich, die Gewichtskraft (N) nicht.', 'Eine Kraft zeichnet man als Pfeil.'] } },
  { id: 'kwhebel', key: 'k_kwhebel', name: 'Die Brechstangen-Bande', reward: 3200,
    giver: { name: 'Hehler „Dreh-Dieter“', x: at('kwhebel').g[0], z: at('kwhebel').g[1], rot: 0, cols: COLS('#6a4c93', '#e0ac69', '#555555', '#222222'), o: {} },
    intro: ['Psst. Die Lagerhalle in Hialeah ist voller gefälschter Turnschuhe – die Fälscherbande hat mich übers Ohr gehauen. Die Tür ist zugeschweißt, aber das Dachfenster hat nur ein schweres Gitter.',
      'Hier, eine Brechstange. Wer weiß, wo er anfasst, braucht kaum Kraft. Danach treffen wir uns in meiner Werkstatt – ich will verstehen, warum das so gut klappt.'],
    startOpt: 'Gib her, die Stange.',
    steps: [
      { x: at('kwhebel').s[0][0], z: at('kwhebel').s[0][1], sign: ['LAGERHALLE 7', 'Betreten verboten'], label: 'Gitter aufhebeln', goal: 'Hebel die Kisten der Fälscherbande auf',
        doc: 'In der Halle hängt ein Plakat „Hebel im Alltag“. Ein- oder zweiseitig?',
        pz: () => assign('Ein- oder zweiseitiger Hebel?', 'RÄTSEL · HEBEL', 'Ordne zu.', ['einseitiger Hebel', 'zweiseitiger Hebel'],
          kl() ? [['Wippe', 2], ['Schubkarre', 1], ['Schere', 2], ['Flaschenöffner', 1], ['Brechstange am Gitter', 2]]
            : [['Wippe', 2], ['Schubkarre', 1], ['Schere', 2], ['Flaschenöffner', 1], ['Unterarm beim Heben (Ellenbogen als Drehpunkt)', 1], ['Brechstange über einem Stein', 2]],
          'Richtig! Bei der Brechstange liegt der Drehpunkt zwischen Kraft und Last.', 'Die Wippe hat den Drehpunkt in der Mitte.') },
      { x: at('kwhebel').s[1][0], z: at('kwhebel').s[1][1], sign: ['DIETERS WERKSTATT', 'Reparaturen'], label: 'In Dieters Werkstatt', goal: 'Teste in Dieters Werkstatt das Hebelgesetz',
        doc: 'Dieter: „Erklär mir das Hebelgesetz Schritt für Schritt – an der Hebelbank.“',
        pz: () => order('Gleichgewicht an der Hebelbank', 'RÄTSEL · HEBELGESETZ', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Hebelbank waagerecht ausrichten', 'Links ein Gewicht anhängen', 'Rechts ein anderes Gewicht anhängen', 'Rechts verschieben, bis die Bank waagerecht ist', 'Gewichte und Abstände vergleichen']
          : ['Hebelbank im Gleichgewicht ausrichten', 'Links Last und Lastarm festlegen', 'Rechts eine Kraft an einen Kraftarm hängen', 'Kraftarm verändern, bis Gleichgewicht herrscht', 'Prüfen: F₁ · a₁ = F₂ · a₂'],
          ['Die Bank festhalten, damit sie nicht kippt'], 'Richtig! Kraft mal Kraftarm gleich Last mal Lastarm.', 'Zuerst muss die Bank waagerecht sein.') },
    ],
    back: 'Wie hast du das Gitter aufgekriegt?', backOpt: 'Mit Physik. Hören Sie zu …',
    quiz: { profi: ['wh1', 'wh2', 'wh3', 'wh4', 'wh5'], klein: ['wh1', 'wh2', 'wh3', 'wh4_k', 'wh5_k'] },
    outro: 'Die Polizei hat die gefälschten Turnschuhe gefunden – anonymer Hinweis. Ich weiß von nichts. Aber die Brechstange darfst du behalten.',
    merk: { profi: ['Hebelgesetz: F₁ · a₁ = F₂ · a₂ (Kraft · Kraftarm = Last · Lastarm).', 'Einseitiger Hebel: Kraft und Last auf derselben Seite; zweiseitiger: auf verschiedenen Seiten des Drehpunkts.',
      'Hebel sind Kraftwandler: Sie sparen Kraft, aber nicht Arbeit (goldene Regel).', 'Hebel im Körper: Unterarm, Kiefer, Fuß.'],
    klein: ['Ein Hebel dreht sich um einen Drehpunkt.', 'Langer Kraftarm = wenig Kraft nötig.',
      'Wippe: schwer und nah gleicht leicht und weit aus.', 'Was man an Kraft spart, muss man an Weg zulegen.'] } },
  { id: 'kwrolle', key: 'k_kwrolle', name: 'Der Tresor im Keller', reward: 3400,
    giver: { name: 'Safeknacker „Opa Rollo“', x: at('kwrolle').g[0], z: at('kwrolle').g[1], rot: 0, cols: COLS('#8d99ae', '#f1c27d', '#ffffff', '#2b2d42'), o: {} },
    intro: ['In meinen jungen Jahren war ich der beste Safeknacker der Stadt. Jetzt hat mir ein Betrüger meine Ersparnisse abgeluchst – sie liegen im Tresor im Keller seines Strandhotels. 400 Kilo Stahl.',
      'Knacken muss man den nicht – man muss ihn nur rauskriegen. Schnapp dir die Seilwinde und bring sie ins Hotel. Danach zeige ich dir in meiner Garage, wie man 400 Kilo mit einer Hand hebt.'],
    startOpt: 'Ich hol die Winde.',
    steps: [
      { x: at('kwrolle').s[0][0], z: at('kwrolle').s[0][1], sign: ['HOTEL ATLANTIS', 'Lieferanteneingang'], label: 'Seilrollen bringen', goal: 'Bring die Seilrollen zum Hotel Atlantis',
        doc: 'Auf der Kiste mit den Rollen steht eine Anleitung – durcheinander. Was gilt wo?',
        pz: () => assign('Feste Rolle, lose Rolle, Flaschenzug', 'RÄTSEL · ROLLEN', 'Ordne zu.', ['feste Rolle', 'lose Rolle', 'Flaschenzug'],
          kl() ? [['ändert nur die Richtung der Kraft', 1], ['wandert mit der Last mit', 2], ['halbiert die Kraft', 2], ['viele Rollen zusammen', 3], ['ist an der Decke befestigt', 1]]
            : [['Zugkraft = Last', 1], ['Zugkraft = Last : 2', 2], ['Zugkraft = Last : Anzahl tragender Seilstücke', 3], ['Zugweg = Hubhöhe', 1], ['Zugweg = 2 · Hubhöhe', 2], ['Zugweg = n · Hubhöhe', 3]],
          'Richtig! Je mehr tragende Seilstücke, desto leichter – aber desto mehr Seil.', 'Die feste Rolle lenkt nur um.') },
      { x: at('kwrolle').s[1][0], z: at('kwrolle').s[1][1], sign: ['OPA ROLLOS GARAGE', 'Seile · Winden'], label: 'In Rollos Garage', goal: 'Bau in Rollos Garage den passenden Flaschenzug',
        doc: 'Rollo: „Für meine Memoiren: Wie läuft der Coup Schritt für Schritt?“',
        pz: () => order('Der Tresor-Coup', 'RÄTSEL · FLASCHENZUG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Feste Rollen an einem Deckenbalken befestigen', 'Lose Rollen am Tresor einhaken', 'Seil abwechselnd über feste und lose Rollen führen', 'Am freien Seilende ziehen', 'Der Tresor schwebt langsam nach oben']
          : ['Last bestimmen: 400 kg → etwa 4000 N', 'Maximale eigene Zugkraft schätzen: etwa 600 N', 'Nötige Zahl tragender Seilstücke berechnen: n ≥ 4000 : 600, also 7', 'Flaschenzug mit 8 Seilstücken einscheren (4 feste, 4 lose Rollen)', 'Zugweg einplanen: 8 · 2 m Hubhöhe = 16 m Seil'],
          ['Den Tresor einfach allein tragen'], 'Richtig! So bewegt man 400 kg mit Muskelkraft.', 'Zuerst wird befestigt bzw. die Last bestimmt.') },
    ],
    back: 'Hat es geklappt?', backOpt: 'Der Tresor ist draußen. Hören Sie zu …',
    quiz: { profi: ['wf1', 'wf2', 'wf3', 'wf4', 'wf5'], klein: ['wf1', 'wf2', 'wf3', 'wf4_k', 'wf5_k'] },
    outro: 'Meine Ersparnisse sind wieder bei mir – und der Hotelbesitzer muss der Polizei erklären, woher die anderen gestohlenen Sachen in seinem Tresor kommen. Ein letzter Coup für den alten Rollo.',
    merk: { profi: ['Feste Rolle: F = G, lenkt um. Lose Rolle: F = G : 2, Zugweg verdoppelt.', 'Flaschenzug mit n tragenden Seilstücken: F = G : n, s = n · h.',
      'Goldene Regel: Arbeit W = F · s bleibt gleich – Kraft wird gespart, Weg nicht.', 'Echte Flaschenzüge: Reibung und Rollengewicht erhöhen die Zugkraft (Wirkungsgrad < 100 %).'],
    klein: ['Feste Rolle: lenkt die Kraft nur um.', 'Lose Rolle: halbiert die Kraft.',
      'Flaschenzug: Kraft = Last : Anzahl der tragenden Seilstücke.', 'Dafür muss man entsprechend mehr Seil ziehen.'] } },
  { id: 'kwenergie', key: 'k_kwenergie', name: 'Der Halfpipe-Dieb', reward: 3600,
    giver: { name: 'Skaterin Kim „Ollie“ Park', x: at('kwenergie').g[0], z: at('kwenergie').g[1], rot: 0, cols: COLS('#ff006e', '#f1c27d', '#111111', '#3a86ff'), o: { longHair: true } },
    intro: ['Am Skatepark klaut einer Boards und Fahrräder – er ist sauschnell, keiner kriegt ihn. Er rast die Halfpipe runter und ist weg.',
      'Schnapp ihn dir! Und dann komm in die Skatehalle: Ich will wissen, warum man unten in der Halfpipe so schnell ist – und wie viel Power man fürs Hochlaufen braucht.'],
    startOpt: 'Den krieg ich.',
    steps: [
      { x: at('kwenergie').s[0][0], z: at('kwenergie').s[0][1], sign: ['SKATEPARK', 'Nice Beach'], label: 'Dieb schnappen', goal: 'Schnapp dir den Board-Dieb',
        doc: 'An der Rampe hängt ein Schild „Energie am Skatepark“. Welche Energieform steckt wo?',
        pz: () => assign('Welche Energieform?', 'RÄTSEL · ENERGIE', 'Ordne zu.', ['Lageenergie', 'Bewegungsenergie', 'Spannenergie', 'chemische Energie'],
          kl() ? [['Skater oben auf der Rampe', 1], ['Rollendes Skateboard', 2], ['Gespannter Bogen', 3], ['Müsliriegel', 4], ['Wasser im Stausee', 1]]
            : [['Skater oben auf der Rampe (m · g · h)', 1], ['Skater unten mit voller Fahrt (½ · m · v²)', 2], ['Zusammengedrückte Sprungfeder', 3], ['Nahrung, Benzin, Akku', 4], ['Wasser im Pumpspeichersee', 1], ['Fliegender Ball', 2]],
          'Richtig! In der Halfpipe wandeln sich Lage- und Bewegungsenergie ständig um.', 'Oben auf der Rampe steckt Lageenergie.') },
      { x: at('kwenergie').s[1][0], z: at('kwenergie').s[1][1], sign: ['SKATEHALLE', 'Indoor-Park'], label: 'In die Skatehalle', goal: 'Untersuche in der Skatehalle Energie und Leistung',
        doc: 'Kim: „Erklär mir die Energiekette einer Halfpipe-Fahrt.“',
        pz: () => order('Eine Fahrt durch die Halfpipe', 'RÄTSEL · ENERGIEUMWANDLUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Kim steht oben mit dem Board', 'Sie fährt los und wird schneller', 'Unten ist sie am schnellsten', 'Sie fährt die andere Seite hoch und wird langsamer', 'Sie kommt etwas weniger hoch als vorher']
          : ['Oben: maximale Lageenergie, Geschwindigkeit null', 'Abfahrt: Lageenergie wird zu Bewegungsenergie', 'Tiefster Punkt: maximale Bewegungsenergie', 'Aufstieg: Bewegungsenergie wird zu Lageenergie', 'Reibung entwertet einen Teil – der Umkehrpunkt liegt etwas tiefer'],
          ['Unten verschwindet die Energie'], 'Richtig! Energie geht nie verloren – sie wird nur umgewandelt und entwertet.', 'Es beginnt oben.') },
    ],
    back: 'Hast du ihn?', backOpt: 'Ja. Und noch mehr. Hören Sie zu …',
    quiz: { profi: ['wa1', 'wa2', 'wa3', 'wa4', 'wa5'], klein: ['wa1', 'wa2', 'wa3', 'wa4_k', 'wa5_k'] },
    outro: 'Alle Boards sind zurück, und der Dieb leistet jetzt sechs Wochen Sozialstunden im Skatepark. Du hast die ganze Akte „Mechanik“ geschafft!',
    merk: { profi: ['Arbeit W = F · s; Hubarbeit = Lageenergie E = m · g · h; Bewegungsenergie E = ½ · m · v².', 'Energieerhaltung: Energie wird umgewandelt, nicht vernichtet; Reibung entwertet sie zu innerer Energie.',
      'Leistung P = W : t, Einheit Watt (1 W = 1 J/s).', 'Wirkungsgrad = nutzbare Energie : eingesetzte Energie.'],
    klein: ['Energieformen: Lage-, Bewegungs-, Spann-, chemische Energie.', 'In der Halfpipe wandeln sich Lage- und Bewegungsenergie um.',
      'Durch Reibung entsteht Wärme – Energie wird entwertet.', 'Leistung: Wer dieselbe Arbeit schneller schafft, leistet mehr.'] } },
];
