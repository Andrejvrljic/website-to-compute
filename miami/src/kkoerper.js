// Akte Ernährung, Atmung & Kreislauf (Biologie, NRW Sek I: Nährstoffe & Verdauung, Atmung & Rauchen,
// Herz & Blutkreislauf, Blut & Blutgruppen; Profi-Stufe mit Fachsprache Kl. 9/10).
// Krimi-Stil: Werbebetrug, Zigarettenschmuggel an Jugendliche, gefälschte Pulsdaten, gestohlene Blutkonserven.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Körper', 'koerper'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('koerper');
const at = (id) => W.KURS[id];

export const QK = {
  // K1 Verdauung
  kv1: q(B, 'Welcher Nährstoff liefert pro Gramm am meisten Energie?', ['*Fett', 'Kohlenhydrate', 'Eiweiß'], 'Fett: rund 39 kJ/g, Kohlenhydrate und Eiweiß je rund 17 kJ/g.'),
  kv2: q(B, 'Wie weist man Stärke nach?', ['*Mit Iod-Kaliumiodid-Lösung – Stärke färbt sich blau-schwarz.', 'Mit einem Fettfleck auf Papier.', 'Mit einem Glukose-Teststreifen.'], 'Stärke ist ein Kohlenhydrat, z. B. in Brot, Nudeln und Kartoffeln.'),
  kv3: q(B, 'Wo werden die meisten Nährstoffe ins Blut aufgenommen?', ['*Im Dünndarm über die Darmzotten', 'Im Magen', 'Im Dickdarm'], 'Der Dünndarm ist mehrere Meter lang und innen stark gefaltet.'),
  kv4: q(P, 'Warum ist die Innenfläche des Dünndarms durch Falten, Zotten und Mikrovilli so stark vergrößert?', ['*Eine große Oberfläche ermöglicht eine schnelle Aufnahme der Nährstoffe (Prinzip der Oberflächenvergrößerung).', 'Damit mehr Nahrung hineinpasst.', 'Zum Schutz vor Bakterien.'], 'Insgesamt rund 30 m² – etwa so groß wie ein kleines Zimmer.'),
  kv5: q(P, 'In welche Bausteine werden Eiweiße bei der Verdauung zerlegt?', ['*Aminosäuren', 'Glukose', 'Glycerin und Fettsäuren'], 'Proteasen wie Pepsin (Magen) und Trypsin (Dünndarm) spalten die Peptidbindungen.'),
  kv4_k: q(Kl, 'Welche Aufgabe hat der Dickdarm vor allem?', ['*Er entzieht dem Nahrungsbrei Wasser.', 'Er zerkleinert die Nahrung.', 'Er stellt Galle her.'], 'Die Galle kommt aus der Leber.'),
  kv5_k: q(Kl, 'Wofür braucht der Körper Eiweiß besonders?', ['*Als Baustoff, z. B. für Muskeln, Haut und Haare', 'Nur zum Heizen', 'Gar nicht'], 'Eiweiß steckt z. B. in Fleisch, Fisch, Eiern, Milch und Hülsenfrüchten.'),
  // K2 Atmung
  ka1: q(B, 'Wo findet in der Lunge der Gasaustausch statt?', ['*In den Lungenbläschen (Alveolen)', 'In der Luftröhre', 'Im Kehlkopf'], 'Rund 300 Millionen Bläschen mit hauchdünner Wand, umgeben von Kapillaren.'),
  ka2: q(B, 'Welches Gas nimmt das Blut in der Lunge auf, welches gibt es ab?', ['*Es nimmt Sauerstoff auf und gibt Kohlenstoffdioxid ab.', 'Umgekehrt.', 'Es tauscht nur Stickstoff.'], 'In den Körperzellen läuft es umgekehrt – dort wird Sauerstoff für die Zellatmung gebraucht.'),
  ka3: q(B, 'Warum sind Raucher schneller außer Atem?', ['*Kohlenstoffmonoxid blockiert den roten Blutfarbstoff, Teer schädigt die Lungenbläschen – weniger Sauerstoff kommt an.', 'Rauch macht dick.', 'Das stimmt gar nicht.'], 'Dazu verengt Nikotin die Blutgefäße.'),
  ka4: q(P, 'Warum ist Kohlenstoffmonoxid (CO) so gefährlich?', ['*Es bindet etwa 200- bis 300-mal fester an Hämoglobin als Sauerstoff und blockiert die Bindungsstellen.', 'Es verätzt die Luftröhre.', 'Es löst die roten Blutkörperchen auf.'], 'Bei Rauchern sind oft 5–10 % des Hämoglobins mit CO besetzt.'),
  ka5: q(P, 'Wie gelangt Sauerstoff aus den Alveolen ins Blut?', ['*Durch Diffusion entlang des Konzentrationsgefälles durch die sehr dünne Wand von Alveole und Kapillare', 'Durch aktive Pumpen unter Energieverbrauch', 'Durch die Luftröhre direkt ins Herz'], 'Kurzer Weg (unter 1 µm) und riesige Fläche (ca. 100 m²) machen die Diffusion schnell.'),
  ka4_k: q(Kl, 'Was ist das Zwerchfell?', ['*Ein großer Muskel unter der Lunge, der beim Einatmen hilft', 'Ein Knochen im Brustkorb', 'Ein Teil des Magens'], 'Zieht es sich zusammen, flacht es ab – die Lunge dehnt sich, Luft strömt ein.'),
  ka5_k: q(Kl, 'Was ist Nikotin?', ['*Ein Stoff im Tabak, der sehr schnell abhängig macht', 'Ein Vitamin', 'Ein anderes Wort für Sauerstoff'], 'Auch E-Zigaretten und Vapes enthalten meist Nikotin.'),
  // K3 Herz & Kreislauf
  kh1: q(B, 'Wie ist das menschliche Herz aufgebaut?', ['*Zwei Vorhöfe und zwei Kammern', 'Eine Kammer und ein Vorhof', 'Drei Kammern'], 'Eine Scheidewand trennt die rechte (sauerstoffarm) von der linken Herzhälfte (sauerstoffreich).'),
  kh2: q(B, 'Warum spricht man von einem doppelten Blutkreislauf?', ['*Es gibt Lungen- und Körperkreislauf – das Blut fließt pro Runde zweimal durchs Herz.', 'Weil man zwei Herzen hat.', 'Weil das Blut doppelt so schnell fließt.'], 'Rechte Herzhälfte → Lunge → linke Herzhälfte → Körper → zurück.'),
  kh3: q(B, 'Warum steigt der Puls beim Sport?', ['*Die Muskeln brauchen mehr Sauerstoff und Nährstoffe – das Herz pumpt mehr Blut pro Minute.', 'Das Herz wird kleiner.', 'Das ist Zufall.'], 'Gleichzeitig atmet man schneller und tiefer.'),
  kh4: q(P, 'Warum ist die Wand der linken Herzkammer viel dicker als die der rechten?', ['*Sie muss das Blut mit hohem Druck durch den gesamten Körperkreislauf pressen.', 'Sie enthält mehr Blut.', 'Das ist reiner Zufall.'], 'Die rechte Kammer pumpt nur in den kurzen Lungenkreislauf mit niedrigem Druck.'),
  kh5: q(P, 'Herzminutenvolumen = Schlagvolumen · Herzfrequenz. Wie groß ist es bei 70 ml und 70 Schlägen pro Minute?', ['*Etwa 4,9 Liter pro Minute', '140 ml pro Minute', '49 Liter pro Minute'], '70 ml · 70 = 4900 ml ≈ 4,9 l – fast die gesamte Blutmenge pro Minute.'),
  kh4_k: q(Kl, 'Welche Aufgabe haben die Herzklappen?', ['*Sie wirken wie Ventile und lassen das Blut nur in eine Richtung fließen.', 'Sie pumpen das Blut.', 'Sie färben das Blut rot.'], 'Das „Bum-Bum“ des Herzschlags ist das Schließen der Klappen.'),
  kh5_k: q(Kl, 'Wie hoch ist der Ruhepuls bei Jugendlichen ungefähr?', ['*Etwa 60–90 Schläge pro Minute', '10–20 Schläge pro Minute', '200–250 Schläge pro Minute'], 'Bei Ausdauersportlern liegt er oft niedriger – ihr Herz schafft mehr pro Schlag.'),
  // K4 Blut
  kb1: q(B, 'Welche Aufgabe haben die roten Blutkörperchen?', ['*Sie transportieren Sauerstoff mit dem roten Blutfarbstoff Hämoglobin.', 'Sie wehren Krankheitserreger ab.', 'Sie verschließen Wunden.'], 'Abwehr: weiße Blutkörperchen. Wundverschluss: Blutplättchen.'),
  kb2: q(B, 'Warum können Menschen mit Blutgruppe 0 rote Blutkörperchen an alle AB0-Gruppen spenden?', ['*Ihre roten Blutkörperchen tragen weder Antigen A noch B – sie werden nicht verklumpt.', 'Weil 0 „kein Blut“ bedeutet.', 'Weil Blutgruppe 0 am häufigsten ist.'], 'Ganz „universal“ ist nur 0 Rhesus-negativ.'),
  kb3: q(B, 'Was passiert, wenn jemand Blut einer unpassenden Blutgruppe bekommt?', ['*Antikörper verklumpen die fremden roten Blutkörperchen – das ist lebensgefährlich.', 'Nichts.', 'Das Blut wird nur dünner.'], 'Darum wird vor jeder Transfusion getestet.'),
  kb4: q(P, 'Eine Mutter hat Blutgruppe A, ihr Kind Blutgruppe 0. Welchen Genotyp hat die Mutter?', ['*A0 (mischerbig)', 'AA', 'AB'], 'Das Kind ist 00 und hat von jedem Elternteil ein 0-Allel bekommen. A ist dominant über 0.'),
  kb5: q(P, 'Ein Mensch mit Blutgruppe A hat Antikörper gegen B, obwohl er nie fremdes Blut bekam. Woher?', ['*Sie bilden sich schon im Säuglingsalter – vermutlich durch ähnliche Antigene auf Darmbakterien.', 'Sie stammen aus den roten Blutkörperchen.', 'Das ist unmöglich.'], 'Gegen Rhesus-Antigen bilden sich Antikörper dagegen erst nach Kontakt (z. B. Schwangerschaft, Transfusion).'),
  kb4_k: q(Kl, 'Welche Blutbestandteile helfen, eine Wunde zu verschließen?', ['*Die Blutplättchen (Thrombozyten)', 'Die roten Blutkörperchen', 'Die weißen Blutkörperchen'], 'Sie verkleben und lösen die Blutgerinnung aus.'),
  kb5_k: q(Kl, 'Wie viel Blut hat ein Erwachsener ungefähr?', ['*5–6 Liter', '1 Liter', '20 Liter'], 'Bei einer Blutspende gibt man etwa einen halben Liter.'),
};
M.addQuestions(QK);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const KOERPER = [
  { id: 'kverd', key: 'k_kverd', name: 'Der Burger-Schwindel', reward: 3000,
    giver: { name: 'Food-Bloggerin Mia Sol', x: at('kverd').g[0], z: at('kverd').g[1], rot: 0, cols: COLS('#e76f51', '#f1c27d', '#6b3e26', '#264653'), o: { longHair: true } },
    intro: ['„Mega Mike’s“ verkauft den „Power-Burger“: angeblich „0 % Fett, 0 % Zucker, nur Protein“ – mit Werbung direkt vor den Schulen. Ich hab die Kalorien nachgerechnet. Das kann nicht stimmen.',
      'Hol Proben von seinen Food-Trucks. Im Lebensmittellabor weisen wir dann nach, was wirklich drin ist.'],
    startOpt: 'Ich hol die Proben.',
    steps: [
      { x: at('kverd').s[0][0], z: at('kverd').s[0][1], sign: ['MEGA MIKE’S', 'Power-Burger'], label: 'Proben holen', goal: 'Sammel Proben an Mega Mike’s Food-Trucks',
        doc: 'Auf dem Truck klebt Mikes „Nährstoff-Tabelle“. Ordne richtig zu, welcher Nährstoff in den Zutaten vor allem steckt.',
        pz: () => assign('Welcher Nährstoff?', 'RÄTSEL · NÄHRSTOFFE', kl() ? 'Was steckt vor allem drin?' : 'Welcher Nährstoff ist gemeint?', ['Kohlenhydrate', 'Fette', 'Eiweiße'],
          kl() ? [['Burger-Brötchen', 1], ['Butter', 2], ['Hähnchenbrust', 3], ['Traubenzucker', 1], ['Pommes-Frittierfett', 2], ['Quark', 3]]
            : [['Wird zu Glukose abgebaut, Speicherform Glykogen', 1], ['Rund 39 kJ pro Gramm', 2], ['Aus Aminosäuren aufgebaut', 3], ['Abbau beginnt im Mund durch Amylase', 1], ['Wird in Glycerin und Fettsäuren gespalten', 2], ['Baustoff für Enzyme und Muskeln', 3]],
          'Richtig! Mikes Tabelle ist falsch – und das Brötchen allein ist schon voller Kohlenhydrate.', 'Brot = Kohlenhydrate, Butter = Fett, Fleisch = Eiweiß.') },
      { x: at('kverd').s[1][0], z: at('kverd').s[1][1], sign: ['LEBENSMITTELLABOR', 'Verbraucherschutz'], label: 'Ins Labor', goal: 'Weise im Lebensmittellabor die Nährstoffe nach',
        doc: 'Die Laborantin: „Für die Broschüre an den Schulen: Was passiert mit dem Burger im Körper? Schreib den Weg auf.“',
        pz: () => order('Der Weg des Burgers', 'RÄTSEL · VERDAUUNG', 'Bring die Stationen in die richtige Reihenfolge.', kl()
          ? ['Mund: Zähne zerkleinern, Speichel', 'Speiseröhre', 'Magen: Magensaft', 'Dünndarm: Nährstoffe gehen ins Blut', 'Dickdarm: Wasser wird entzogen', 'Enddarm und After']
          : ['Mund: Zerkleinern, Amylase beginnt mit dem Stärkeabbau', 'Speiseröhre: Transport durch Muskelwellen', 'Magen: Salzsäure, Pepsin spaltet Eiweiße', 'Dünndarm: Enzyme aus Bauchspeicheldrüse, Galle; Aufnahme über Zotten', 'Dickdarm: Wasserentzug, Darmbakterien', 'Enddarm und After'],
          ['Lunge'], 'Richtig! Mikes Power-Burger landet als Fett und Zucker im Blut – nicht als „reines Protein“.', 'Es beginnt im Mund.') },
    ],
    back: 'Und? Was steckt drin?', backOpt: 'Jede Menge Fett und Zucker. Hören Sie zu …',
    quiz: { profi: ['kv1', 'kv2', 'kv3', 'kv4', 'kv5'], klein: ['kv1', 'kv2', 'kv3', 'kv4_k', 'kv5_k'] },
    outro: 'Mein Video hat schon eine Million Klicks. Mega Mike muss seine Werbung zurückziehen, die Plakate vor den Schulen sind weg. Danke – du bist mein Held der Woche!',
    after: () => K.askTrack('koerper'),
    merk: { profi: ['Nährstoffe: Kohlenhydrate (17 kJ/g), Fette (39 kJ/g), Eiweiße (17 kJ/g); dazu Vitamine, Mineralstoffe, Ballaststoffe, Wasser.', 'Nachweise: Stärke – Iod-Kaliumiodid (blau-schwarz); Eiweiß – Biuret (violett); Fett – Fettfleck; Glukose – Teststreifen.',
      'Verdauung: Enzyme zerlegen Stärke → Glukose, Eiweiße → Aminosäuren, Fette → Glycerin + Fettsäuren.', 'Resorption im Dünndarm; Oberflächenvergrößerung durch Falten, Zotten, Mikrovilli.'],
    klein: ['Nährstoffe: Kohlenhydrate und Fette liefern Energie, Eiweiße sind Baustoffe.', 'Stärke färbt sich mit Iod-Lösung blau-schwarz; Fett macht einen Fettfleck.',
      'Weg der Nahrung: Mund → Speiseröhre → Magen → Dünndarm → Dickdarm → After.', 'Im Dünndarm gelangen die Nährstoffe ins Blut.'] } },
  { id: 'katem', key: 'k_katem', name: 'Die Zigaretten-Schmuggler', reward: 3200,
    giver: { name: 'Schulärztin Dr. Amara Osei', x: at('katem').g[0], z: at('katem').g[1], rot: 0, cols: COLS('#ffffff', '#5c3a21', '#111111', '#3a5a40'), o: { longHair: true, clipboard: true } },
    intro: ['Vor den Schulen verkaufen Typen billige Schmuggel-Zigaretten und bunte Vapes an Kinder. Drei meiner Schüler haben schon nach einer Woche Husten. Die Ware kommt mit einem grauen Van.',
      'Häng dich an den Van und hör mit. Danach zeig ich dir in der Lungenklinik, was Rauch in der Lunge anrichtet – damit du es den Kids erklären kannst.'],
    startOpt: 'Ich häng mich an den Van.',
    steps: [
      { x: at('katem').s[0][0], z: at('katem').s[0][1], sign: ['SCHMUGGLER-VAN', 'Parkplatz'], label: 'Beschatten', goal: 'Beschatte den Van der Schmuggler',
        doc: 'Im Van liegt ein „Werbeflyer“ der Schmuggler – mit einer Grafik zum Atmen. Die Beschriftung haben sie durcheinandergebracht.',
        pz: () => assign('Einatmen oder ausatmen?', 'RÄTSEL · ATMUNG', 'Was passiert wann?', ['Einatmen', 'Ausatmen'],
          kl() ? [['Das Zwerchfell zieht sich zusammen und flacht ab', 1], ['Der Brustkorb hebt sich', 1], ['Luft strömt in die Lunge', 1], ['Das Zwerchfell entspannt sich und wölbt sich nach oben', 2], ['Die Lunge wird kleiner', 2]]
            : [['Zwerchfell kontrahiert und flacht ab', 1], ['Äußere Zwischenrippenmuskeln heben die Rippen', 1], ['Druck in der Lunge sinkt unter den Außendruck', 1], ['Zwerchfell erschlafft, Lunge zieht sich elastisch zusammen', 2], ['Druck in der Lunge steigt über den Außendruck', 2], ['Luft mit mehr CO₂ verlässt die Lunge', 2]],
          'Richtig! Und bei Rauchern verliert die Lunge diese Elastizität.', 'Beim Einatmen wird der Brustraum größer.') },
      { x: at('katem').s[1][0], z: at('katem').s[1][1], sign: ['LUNGENKLINIK', 'Pneumologie'], label: 'In die Klinik', goal: 'Untersuche in der Lungenklinik die Raucherlunge',
        doc: 'Dr. Osei: „Für die Schulstunde: Welchen Weg nimmt die Luft – und damit der Rauch?“',
        pz: () => order('Der Weg der Luft', 'RÄTSEL · ATEMWEGE', 'Bring die Stationen in die richtige Reihenfolge.',
          ['Nase oder Mund', 'Rachen', 'Kehlkopf', 'Luftröhre', 'Bronchien', 'Lungenbläschen'],
          ['Speiseröhre'], 'Richtig! Bis in die Bläschen – genau dort setzt sich der Teer ab.', 'Es beginnt an Nase und Mund.') },
    ],
    back: 'Hast du den Van?', backOpt: 'Und die Lungen-Bilder. Hören Sie zu …',
    quiz: { profi: ['ka1', 'ka2', 'ka3', 'ka4', 'ka5'], klein: ['ka1', 'ka2', 'ka3', 'ka4_k', 'ka5_k'] },
    outro: 'Die Polizei hat den Van mit 20 000 Packungen erwischt. Und deine Raucherlunge aus dem Labor hängt jetzt in unserer Aula. Wirkt besser als jeder Vortrag. Danke!',
    merk: { profi: ['Atemwege: Nase/Mund → Rachen → Kehlkopf → Luftröhre → Bronchien → Bronchiolen → Alveolen.', 'Zwerchfell- und Rippenatmung: Volumenvergrößerung → Unterdruck → Luft strömt ein.',
      'Gasaustausch durch Diffusion an ca. 100 m² Alveolenoberfläche.', 'Rauchen: CO blockiert Hämoglobin, Teer zerstört Flimmerhärchen und Alveolenwände, Nikotin macht abhängig.'],
    klein: ['Luftweg: Nase/Mund → Luftröhre → Bronchien → Lungenbläschen.', 'Beim Einatmen zieht sich das Zwerchfell zusammen, die Lunge dehnt sich.',
      'In den Lungenbläschen geht Sauerstoff ins Blut, Kohlenstoffdioxid hinaus.', 'Rauch bringt Teer und Kohlenstoffmonoxid in die Lunge; Nikotin macht süchtig.'] } },
  { id: 'kherz', key: 'k_kherz', name: 'Der Puls-Betrug', reward: 3400,
    giver: { name: 'Ex-Boxer Rocco', x: at('kherz').g[0], z: at('kherz').g[1], rot: 0, cols: COLS('#e63946', '#c68e64', '#111111', '#1d1d1d'), o: {} },
    intro: ['Das „Pulse Gym“ verkauft „Herz-Booster“-Pillen und manipuliert die Smartwatches seiner Kunden, damit der Puls beim Training super aussieht. Mein Kumpel Tony ist beim Training umgekippt – seine Uhr zeigte 80.',
      'Lauf die Testrunde des Gyms und miss deinen echten Puls. Und im Herzzentrum erklären sie dir, was ein Herz wirklich leistet.'],
    startOpt: 'Ich lauf die Runde.',
    steps: [
      { x: at('kherz').s[0][0], z: at('kherz').s[0][1], sign: ['PULSE GYM', 'Testrunde'], label: 'Testrunde starten', goal: 'Lauf die Testrunde des Pulse Gym ab',
        doc: 'Im Gym hängt ein Plakat über Blutgefäße – mit vertauschten Schildern.',
        pz: () => assign('Arterie, Vene oder Kapillare?', 'RÄTSEL · BLUTGEFÄSSE', 'Welches Blutgefäß ist gemeint?', ['Arterie', 'Vene', 'Kapillare'],
          kl() ? [['Führt Blut vom Herzen weg', 1], ['Führt Blut zum Herzen hin', 2], ['Hier fühlt man den Puls', 1], ['Hat Venenklappen', 2], ['Haarfein, hier gibt das Blut Sauerstoff ab', 3]]
            : [['Dicke, elastische, muskulöse Wand, hoher Druck', 1], ['Taschenklappen verhindern Rückfluss, niedriger Druck', 2], ['Wand nur eine Zellschicht dick', 3], ['Stoffaustausch mit dem Gewebe', 3], ['Muskelpumpe der Beine schiebt das Blut', 2], ['Lungenarterie: führt sauerstoffarmes Blut', 1]],
          'Richtig! Arterien führen vom Herzen weg – egal ob das Blut sauerstoffreich ist oder nicht.', 'Arterie: weg vom Herzen.') },
      { x: at('kherz').s[1][0], z: at('kherz').s[1][1], sign: ['HERZZENTRUM', 'Kardiologie'], label: 'Ins Herzzentrum', goal: 'Verfolge im Herzzentrum den Weg des Blutes',
        doc: 'Die Kardiologin: „Für Tonys Akte: So läuft ein Herzschlag ab.“',
        pz: () => order('Ein Herzschlag', 'RÄTSEL · HERZ', 'Bring die Phasen in die richtige Reihenfolge.', kl()
          ? ['Blut strömt in die Vorhöfe', 'Die Vorhöfe ziehen sich zusammen, Blut fließt in die Kammern', 'Die Kammern ziehen sich zusammen, die Segelklappen schließen', 'Blut wird in Aorta und Lungenarterie gepresst', 'Die Taschenklappen schließen, die Kammern entspannen sich']
          : ['Diastole: Vorhöfe und Kammern füllen sich', 'Vorhofkontraktion füllt die Kammern vollständig', 'Systole beginnt: Segelklappen schließen (1. Herzton)', 'Taschenklappen öffnen, Auswurf in Aorta und Truncus pulmonalis', 'Kammern erschlaffen, Taschenklappen schließen (2. Herzton)'],
          ['Blut fließt aus der Kammer zurück in den Vorhof'], 'Richtig! Tonys Herz hatte bei 190 Schlägen keine Pause mehr – die Uhr log.', 'Erst füllen, dann pumpen.') },
    ],
    back: 'Was hast du rausgefunden?', backOpt: 'Die Uhren lügen. Hören Sie zu …',
    quiz: { profi: ['kh1', 'kh2', 'kh3', 'kh4', 'kh5'], klein: ['kh1', 'kh2', 'kh3', 'kh4_k', 'kh5_k'] },
    outro: 'Das Pulse Gym ist dicht, die Pillen sind beschlagnahmt. Tony geht’s besser – und er trainiert jetzt mit einem echten Pulsmesser. Danke, Champ.',
    merk: { profi: ['Herz: 2 Vorhöfe, 2 Kammern; Segelklappen zwischen Vorhof und Kammer, Taschenklappen am Ausgang.', 'Doppelter Kreislauf: rechte Kammer → Lungenarterie → Lunge → Lungenvene → linker Vorhof → linke Kammer → Aorta → Körper → Hohlvenen.',
      'Arterien (vom Herzen weg, dicke Wand), Venen (zum Herzen, Klappen), Kapillaren (Stoffaustausch).', 'Herzminutenvolumen = Schlagvolumen · Frequenz; steigt bei Belastung.'],
    klein: ['Das Herz hat zwei Vorhöfe und zwei Kammern.', 'Lungenkreislauf und Körperkreislauf bilden einen doppelten Kreislauf.',
      'Arterien führen vom Herzen weg, Venen zum Herzen hin.', 'Beim Sport schlägt das Herz schneller, weil die Muskeln mehr Sauerstoff brauchen.'] } },
  { id: 'kblut', key: 'k_kblut', name: 'Blutgruppe Null', reward: 3600,
    giver: { name: 'Blutbank-Leiterin Grace Ito', x: at('kblut').g[0], z: at('kblut').g[1], rot: 0, cols: COLS('#ffffff', '#f1c27d', '#111111', '#c1121f'), o: { longHair: true, clipboard: true } },
    intro: ['Aus unserer Blutbank wurden 40 Blutkonserven gestohlen. Eine Hinterhof-Klinik verkauft sie jetzt weiter – mit neuen Etiketten. Wenn da die falsche Blutgruppe draufsteht, stirbt jemand.',
      'Schleich dich in die Klinik und hol die Beutel zurück. Bei uns testen wir dann jeden einzelnen nach.'],
    startOpt: 'Ich hol die Beutel.',
    steps: [
      { x: at('kblut').s[0][0], z: at('kblut').s[0][1], sign: ['HINTERHOF-KLINIK', 'Privat'], label: 'Beutel holen', goal: 'Schleich dich in die Hinterhof-Klinik',
        doc: 'Im Kühlschrank der Klinik liegt ein Infoblatt über Blut – mit Fehlern. Ordne die Aufgaben richtig zu.',
        pz: () => assign('Wer macht was im Blut?', 'RÄTSEL · BLUT', 'Ordne die Aufgabe dem Bestandteil zu.', ['Rote Blutkörperchen', 'Weiße Blutkörperchen', 'Blutplättchen', 'Blutplasma'],
          kl() ? [['Transportieren Sauerstoff', 1], ['Wehren Krankheitserreger ab', 2], ['Verschließen Wunden', 3], ['Transportiert Nährstoffe und Wärme', 4], ['Geben dem Blut die rote Farbe', 1]]
            : [['Hämoglobin bindet O₂, kein Zellkern', 1], ['Phagozytose und Antikörperbildung', 2], ['Gerinnung: Fibrin-Netz', 3], ['Transport von Glukose, Hormonen und CO₂ (als Hydrogencarbonat)', 4], ['Tragen die Blutgruppen-Antigene A/B', 1], ['Enthält die Antikörper Anti-A/Anti-B', 4]],
          'Richtig! Und die Blutgruppe hängt an den roten Blutkörperchen.', 'Rot = Sauerstoff, weiß = Abwehr.') },
      { x: at('kblut').s[1][0], z: at('kblut').s[1][1], sign: ['BLUTSPENDEZENTRUM', 'Labor'], label: 'Beutel testen', goal: 'Teste im Blutspendezentrum die Blutgruppen',
        doc: 'Grace: „Und jetzt die wichtigste Frage: Wer darf wem spenden? Rote Blutkörperchen des Spenders dürfen beim Empfänger nicht verklumpen.“',
        pz: () => assign('Passt die Spende?', 'RÄTSEL · TRANSFUSION', 'Spender → Empfänger (rote Blutkörperchen)', ['passt', 'passt nicht'],
          kl() ? [['0 → A', 1], ['A → 0', 2], ['A → AB', 1], ['B → A', 2], ['0 → B', 1], ['AB → B', 2]]
            : [['0 Rh− → A Rh+', 1], ['A Rh+ → A Rh−', 2], ['B Rh− → AB Rh+', 1], ['AB Rh+ → 0 Rh+', 2], ['A Rh− → A Rh+', 1], ['B Rh+ → A Rh+', 2]],
          'Richtig! Beutel 2 (0 Rh−) passt sogar für jeden.', 'Hat der Empfänger Antikörper gegen die Antigene des Spenders?') },
    ],
    back: 'Hast du alle Beutel?', backOpt: 'Alle getestet. Hören Sie zu …',
    quiz: { profi: ['kb1', 'kb2', 'kb3', 'kb4', 'kb5'], klein: ['kb1', 'kb2', 'kb3', 'kb4_k', 'kb5_k'] },
    outro: 'Zwei Beutel waren falsch beschriftet – du hast womöglich Leben gerettet. Die Hinterhof-Klinik ist geschlossen. Du hast die ganze Akte „Ernährung, Atmung & Kreislauf“ geschafft. Und: Geh später mal Blut spenden!',
    merk: { profi: ['Blut: Erythrozyten (O₂, Hb), Leukozyten (Abwehr), Thrombozyten (Gerinnung), Plasma (Transport, Antikörper).', 'AB0-System: Antigene A/B auf Erythrozyten, Antikörper gegen fehlende Antigene im Plasma.',
      'Vererbung: A und B kodominant, beide dominant über 0 (Genotyp A0 möglich).', 'Rhesus: Anti-D bildet sich erst nach Kontakt; Universalspender für Erythrozyten: 0 Rh−.'],
    klein: ['Rote Blutkörperchen transportieren Sauerstoff, weiße wehren ab, Blutplättchen verschließen Wunden.', 'Blutgruppen: A, B, AB und 0.',
      'Passt die Blutgruppe nicht, verklumpt das Blut – lebensgefährlich.', 'Blutgruppe 0 negativ kann an alle spenden.'] } },
];
