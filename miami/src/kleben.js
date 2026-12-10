// Akte „Stationen des Lebens“ (Biologie): Niere, Transplantation & Organhandel, Hirntod, Organspende.
// Rahmenhandlung: Ein Organhändler-Ring („Dr. Ersatzteil“) nutzt die lange Warteliste aus. Im Unterricht dient das als konkretes
// Problem: Ein legales, faires Spendesystem mit genug Spenderinnen und Spendern entzieht dem Schwarzmarkt die Nachfrage.
// Darstellung: Niemand wird operiert oder verletzt gezeigt – es geht um Beweise, Betrug, Gerüchte und Entscheidungen.
// Die Entscheidung für oder gegen eine Organspende bleibt frei: Das Spiel bewertet nie die persönliche Entscheidung.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Stationen des Lebens', 'leben'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('leben');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Niere
  ln1: q(B, 'Welche Hauptaufgabe haben die Nieren?', ['*Sie filtern das Blut und scheiden Abfallstoffe wie Harnstoff mit dem Urin aus.', 'Sie pumpen das Blut durch den Körper.', 'Sie verdauen die Nahrung.'], 'Außerdem regeln sie den Wasser- und Salzhaushalt und den Blutdruck.'),
  ln2: q(B, 'Rund 180 Liter Primärharn entstehen pro Tag – wie viel Urin wird ausgeschieden?', ['*Etwa 1,5 Liter', 'Etwa 180 Liter', 'Etwa 50 Liter'], 'Über 99 % des Wassers holen die Nierenkanälchen ins Blut zurück.'),
  ln3: q(B, 'Was passiert, wenn beide Nieren versagen?', ['*Ohne Dialyse („Blutwäsche“) oder eine neue Niere vergiftet sich der Körper.', 'Nichts, die Leber übernimmt die Aufgabe.', 'Man muss nur mehr trinken.'], 'Dialyse heißt meist: dreimal pro Woche für mehrere Stunden an die Maschine.'),
  ln4: q(P, 'Wie wirkt das Hormon ADH (Adiuretin) in der Niere?', ['*Es baut Wasserkanäle (Aquaporine) ins Sammelrohr ein – mehr Wasser wird zurückgeholt, der Harn wird konzentrierter.', 'Es erhöht die Filtration im Glomerulus.', 'Es lässt Glukose in den Harn übertreten.'], 'Bei Wassermangel wird mehr ADH ausgeschüttet – ein Regelkreis.'),
  ln5: q(P, 'Warum findet man bei einem Gesunden keine Glukose im Urin?', ['*Sie wird im Glomerulus zwar filtriert, im proximalen Tubulus aber vollständig zurückresorbiert.', 'Sie wird im Glomerulus nicht filtriert.', 'Sie wird in der Blase abgebaut.'], 'Erst bei sehr hohem Blutzucker (Diabetes) reicht die Transportkapazität nicht mehr.'),
  ln4_k: q(Kl, 'Wie viele Nieren braucht ein Mensch mindestens zum Leben?', ['*Eine gesunde Niere reicht.', 'Man braucht beide.', 'Man braucht drei.'], 'Deshalb ist eine Lebendspende einer Niere an nahe Angehörige möglich.'),
  ln5_k: q(Kl, 'Was bleibt beim Filtern in der Niere im Blut?', ['*Blutzellen und große Eiweiße', 'Wasser und Salz', 'Harnstoff'], 'Der Filter in den Nierenkörperchen ist zu fein für sie.'),
  // 2 · Transplantation & Organhandel
  lh1: q(B, 'Warum braucht man nach einer Transplantation lebenslang Medikamente?', ['*Das Immunsystem erkennt das Organ als fremd und würde es abstoßen.', 'Damit das Organ schneller wächst.', 'Gegen Schmerzen.'], 'Diese Immunsuppressiva schwächen allerdings auch die Abwehr gegen Krankheitserreger.'),
  lh2: q(B, 'Ist Organhandel in Deutschland erlaubt?', ['*Nein – Kauf und Verkauf von Organen sind verboten und strafbar.', 'Ja, wenn beide einverstanden sind.', 'Ja, ab 18 Jahren.'], 'Transplantationsgesetz: Organhandel wird mit Freiheitsstrafe bestraft – auch für Empfänger.'),
  lh3: q(B, 'Warum sind Organe vom Schwarzmarkt besonders gefährlich?', ['*Spender und Organ werden nicht geprüft – Blutgruppe, Gewebe und Krankheiten passen oft nicht.', 'Weil sie teurer sind.', 'Weil sie kleiner sind.'], 'Dazu kommen ausgebeutete „Spender“, die oft arm sind und über Risiken belogen werden.'),
  lh4: q(P, 'Welche Merkmale werden bei der Nierenvergabe besonders auf Übereinstimmung geprüft?', ['*Blutgruppe (AB0) und Gewebemerkmale (HLA)', 'Haarfarbe und Größe', 'Nur das Alter'], 'Je mehr HLA-Merkmale übereinstimmen, desto geringer ist das Abstoßungsrisiko.'),
  lh5: q(P, 'Unter welchen Bedingungen ist eine Lebendspende in Deutschland erlaubt?', ['*Nur an nahe Angehörige oder eng verbundene Personen; eine Kommission prüft Freiwilligkeit und dass kein Organhandel vorliegt.', 'An jeden, der dafür bezahlt.', 'Gar nicht.'], 'So soll verhindert werden, dass Menschen aus Geldnot ein Organ verkaufen.'),
  lh4_k: q(Kl, 'Ein Mensch mit Blutgruppe A braucht eine Niere. Welche Spenderblutgruppen passen?', ['*A oder 0', 'Nur B', 'Jede Blutgruppe'], 'Wie bei Bluttransfusionen: Blutgruppe 0 passt zu allen.'),
  lh5_k: q(Kl, 'Wer wird bei einer legalen Organspende zuerst versorgt?', ['*Wer am dringendsten krank ist und gut zum Organ passt – nicht, wer am meisten zahlt.', 'Wer am meisten Geld hat.', 'Wer zuerst anruft.'], 'Die Vergabe läuft über Eurotransplant nach festen Regeln.'),
  // 3 · Tod und Hirntod
  lt1: q(B, 'Was bedeutet „Hirntod“?', ['*Das gesamte Gehirn – Großhirn, Kleinhirn und Hirnstamm – hat endgültig und unumkehrbar aufgehört zu arbeiten.', 'Der Mensch schläft sehr tief.', 'Nur ein kleiner Teil des Gehirns ist geschädigt.'], 'Fachlich: irreversibler Hirnfunktionsausfall. Er ist in Deutschland Voraussetzung für eine Organspende nach dem Tod.'),
  lt2: q(B, 'Warum kann bei einem hirntoten Menschen das Herz noch schlagen?', ['*Das Herz hat einen eigenen Taktgeber; Beatmungsgerät und Medikamente halten den Kreislauf künstlich aufrecht.', 'Weil der Mensch noch lebt.', 'Weil das Gehirn das Herz weiter steuert.'], 'Ohne Beatmung käme es sofort zum Herz-Kreislauf-Stillstand – das Atemzentrum im Hirnstamm ist ausgefallen.'),
  lt3: q(B, 'Ist ein Koma dasselbe wie der Hirntod?', ['*Nein – im Koma arbeitet das Gehirn noch, man kann wieder aufwachen. Der Hirntod ist endgültig.', 'Ja, das ist dasselbe.', 'Ja, aber nur bei älteren Menschen.'], 'Darum wird der Hirntod mit strengen Untersuchungen festgestellt.'),
  lt4: q(P, 'Wer stellt in Deutschland den irreversiblen Hirnfunktionsausfall fest?', ['*Zwei erfahrene Fachärzte unabhängig voneinander, die nicht am Transplantationsteam beteiligt sind', 'Ein einzelner Arzt des Transplantationsteams', 'Die Angehörigen'], 'So wird verhindert, dass ein Interesse an den Organen die Diagnose beeinflusst.'),
  lt5: q(P, 'Welche Ursachen müssen vor der Hirntoddiagnostik ausgeschlossen werden?', ['*Vergiftungen, Medikamentenwirkungen (z. B. Narkose) und starke Unterkühlung', 'Hunger und Durst', 'Ein niedriger Puls'], 'Sie können einen Ausfall der Hirnfunktion nur vortäuschen.'),
  lt4_k: q(Kl, 'Wie viele Ärztinnen oder Ärzte müssen den Hirntod feststellen?', ['*Zwei, unabhängig voneinander', 'Einer reicht.', 'Zehn'], 'Sie dürfen nichts mit der Organentnahme zu tun haben.'),
  lt5_k: q(Kl, 'Welcher Test zeigt, dass das Atemzentrum ausgefallen ist?', ['*Die Beatmung wird kurz pausiert – der Mensch atmet nicht von selbst.', 'Man misst das Fieber.', 'Man misst die Körpergröße.'], 'Das heißt Apnoe-Test (Apnoe = Atemstillstand).'),
  // 4 · Organspende
  ls1: q(B, 'Welche Regel gilt in Deutschland (Stand Ende 2026) für die Organspende nach dem Tod?', ['*Die Entscheidungslösung: Organe dürfen nur entnommen werden, wenn man zugestimmt hat oder die Angehörigen zustimmen.', 'Jeder ist automatisch Spender.', 'Organspende ist verboten.'], 'Über eine Widerspruchslösung („Spender, wenn man nicht widersprochen hat“) berät der Bundestag gerade.'),
  ls2: q(B, 'Wo kann man seine Entscheidung festhalten?', ['*Im Organspendeausweis, im Online-Register oder in einer Patientenverfügung', 'Nur beim Hausarzt', 'Gar nicht'], 'Wichtig ist auch, mit der Familie darüber zu sprechen.'),
  ls3: q(B, 'Kann man im Organspendeausweis auch „Nein“ ankreuzen?', ['*Ja – auch ein Nein ist eine gültige Entscheidung und entlastet die Angehörigen.', 'Nein, der Ausweis ist nur für Ja.', 'Nur mit Begründung.'], 'Man kann auch einzelne Organe ausschließen oder die Entscheidung einer Vertrauensperson übertragen.'),
  ls4: q(P, 'Ab welchem Alter kann man in Deutschland einer Organspende zustimmen bzw. widersprechen?', ['*Zustimmen ab 16, widersprechen ab 14 Jahren', 'Beides erst ab 18', 'Beides ab 12'], 'So regelt es das Transplantationsgesetz.'),
  ls5: q(P, 'Welches Argument verbindet Organspende und Kampf gegen Organhandel?', ['*Je mehr Organe legal und fair vergeben werden, desto weniger Kranke sind verzweifelt genug, beim Schwarzmarkt zu kaufen.', 'Organhandel wird durch Organspende erlaubt.', 'Es gibt keinen Zusammenhang.'], 'Organhandel lebt vom Mangel. Gegenargumente in der Debatte: Selbstbestimmung, Vertrauen, Aufklärung statt Druck.'),
  ls4_k: q(Kl, 'Wie viele Menschen standen Ende 2025 in Deutschland auf der Warteliste für ein Spenderorgan?', ['*Rund 8.200', 'Rund 80', 'Rund 800.000'], 'Ihnen standen 2025 nur 985 Menschen gegenüber, die nach ihrem Tod Organe gespendet haben.'),
  ls5_k: q(Kl, 'Was ist das Wichtigste beim Thema Organspende?', ['*Sich zu informieren, selbst zu entscheiden und die Entscheidung festzuhalten – egal ob Ja oder Nein', 'Möglichst schnell Ja zu sagen', 'Nicht darüber zu reden'], 'Niemand darf zu einer Organspende gedrängt werden.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const LEBEN = [
  { id: 'lniere', key: 'k_lniere', name: 'Die Wartezimmer-Haie', reward: 3000,
    giver: { name: 'Nephrologin Dr. Leyla Aydın', x: at('lniere').g[0], z: at('lniere').g[1], rot: 0, cols: COLS('#ffffff', '#c68e64', '#111111', '#1d3557'), o: { longHair: true, clipboard: true } },
    intro: ['Mein Patient Tomás hängt seit acht Jahren dreimal die Woche an der Dialyse. Gestern hat ihn vor meinem Zentrum ein Typ angesprochen: „Eine neue Niere in zwei Wochen. 80.000 Dollar. Keine Fragen.“',
      'Das ist die Bande von „Dr. Ersatzteil“ – Organhändler. Häng dich an den Wagen ihres Vermittlers und hör mit. Danach zeige ich dir, was eine Niere leistet – damit du verstehst, warum Menschen so verzweifelt sind.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('lniere').s[0][0], z: at('lniere').s[0][1], sign: ['DIALYSE-ZENTRUM', 'Parkplatz'], label: 'Vermittler beschatten', goal: 'Beschatte den Wagen des Organvermittlers',
        doc: 'Im Handschuhfach des Vermittlers liegt ein Werbezettel für „Spender“ – voller Fehler. Wer macht was im Harnsystem?',
        pz: () => kl()
          ? assign('Der Weg des Urins', 'RÄTSEL · NIERE', 'Ordne die Aufgabe zu.', ['Blut filtern', 'Urin weiterleiten', 'Urin sammeln'],
            [['Niere', 1], ['Nierenkörperchen', 1], ['Harnleiter', 2], ['Harnröhre', 2], ['Harnblase', 3]],
            'Richtig! Und genau diese Filterleistung fehlt Tomás.', 'Die Niere filtert.')
          : assign('Bau des Nephrons', 'RÄTSEL · NEPHRON', 'Ordne die Aufgabe zu.', ['Filtration', 'Rückresorption', 'Harnkonzentrierung'],
            [['Glomerulus mit Bowman-Kapsel', 1], ['Proximaler Tubulus (Glukose, Salze, Wasser zurück)', 2], ['Henle-Schleife (Gegenstromprinzip)', 3], ['Sammelrohr mit ADH-gesteuerten Aquaporinen', 3], ['Distaler Tubulus (Feinregulation der Salze)', 2]],
            'Richtig! Ein Nephron – und davon hat jede Niere rund eine Million.', 'Der Glomerulus filtert.') },
      { x: at('lniere').s[1][0], z: at('lniere').s[1][1], sign: ['NIERENZENTRUM', 'Dr. Aydın'], label: 'Ins Nierenzentrum', goal: 'Untersuche im Nierenzentrum das Nierenmodell',
        doc: 'Dr. Aydın: „Erklär mir den Weg des Blutes durch die Niere – Schritt für Schritt.“',
        pz: () => kl()
          ? order('Von der Niere zur Toilette', 'RÄTSEL · HARNSYSTEM', 'Bring die Stationen in die richtige Reihenfolge.', ['Blut kommt über die Nierenarterie', 'Die Niere filtert das Blut', 'Der Urin fließt durch den Harnleiter', 'Die Harnblase sammelt ihn', 'Über die Harnröhre verlässt er den Körper'],
            ['Der Urin fließt zurück ins Herz'], 'Richtig! So einfach – und doch lebenswichtig.', 'Am Anfang kommt das Blut.')
          : order('Vom Blut zum Urin', 'RÄTSEL · HARNBILDUNG', 'Bring die Stationen in die richtige Reihenfolge.', ['Blut strömt in den Glomerulus', 'Druckfiltration: Primärharn in der Bowman-Kapsel', 'Proximaler Tubulus: Glukose, Aminosäuren, Salze, Wasser zurück', 'Henle-Schleife: Aufbau eines Salzgradienten im Nierenmark', 'Sammelrohr: ADH steuert die Wasserrückresorption', 'Endharn fließt über Nierenbecken und Harnleiter zur Blase'],
            ['Blutzellen werden in die Bowman-Kapsel filtriert'], 'Richtig! 180 Liter rein, 1,5 Liter raus.', 'Es beginnt im Glomerulus.') },
    ],
    back: 'Verstehst du jetzt, warum Tomás in Versuchung ist?', backOpt: 'Ja. Hören Sie zu …',
    quiz: { profi: ['ln1', 'ln2', 'ln3', 'ln4', 'ln5'], klein: ['ln1', 'ln2', 'ln3', 'ln4_k', 'ln5_k'] },
    outro: 'Tomás hat dem Vermittler abgesagt – er bleibt auf der offiziellen Warteliste. Aber Dr. Ersatzteils Leute sind noch da draußen. Wir müssen herausfinden, woher ihre Nieren kommen.',
    after: () => K.askTrack('leben'),
    merk: { profi: ['Nephron: Glomerulus + Bowman-Kapsel (Filtration, ~180 l Primärharn/Tag) → Tubulus (Rückresorption) → Sammelrohr.', 'Proximaler Tubulus: Glukose und Aminosäuren vollständig, Salze und Wasser größtenteils zurück.',
      'Henle-Schleife: Gegenstromprinzip, Salzgradient im Mark; ADH baut Aquaporine ins Sammelrohr ein → konzentrierter Harn.', 'Nierenversagen: Dialyse oder Transplantation – Wartezeit auf eine Niere in Deutschland oft viele Jahre.'],
    klein: ['Die Nieren filtern das Blut und bilden Urin.', 'Weg: Niere → Harnleiter → Harnblase → Harnröhre.', 'Blutzellen und Eiweiße bleiben im Blut, fast alles Wasser wird zurückgeholt.',
      'Bei Nierenversagen: Dialyse oder eine Spenderniere. Eine gesunde Niere reicht zum Leben.'] } },
  { id: 'lhandel', key: 'k_lhandel', name: 'Die Container-Klinik', reward: 3200,
    giver: { name: 'Kommissarin Nadia Petrović (LKA)', x: at('lhandel').g[0], z: at('lhandel').g[1], rot: 0, cols: COLS('#343a40', '#f1c27d', '#5a3825', '#1d3557'), o: { longHair: true } },
    intro: ['Wir haben einen jungen Mann aufgegriffen: Andrei, 22. Dr. Ersatzteils Leute haben ihn mit einem Jobangebot hergelockt, dann hieß es: „Eine Niere für 5.000 Dollar – du brauchst sie eh nicht.“ Er hat Angst und ist zu uns gekommen, bevor etwas passiert ist.',
      'Die Bande betreibt in Hialeah eine illegale „Klinik“ in Schiffscontainern. Fotografier das Gelände als Beweis. Pass auf – die haben Wachleute.'],
    startOpt: 'Ich hol die Beweisfotos.',
    steps: [
      { x: at('lhandel').s[0][0], z: at('lhandel').s[0][1], sign: ['CONTAINER-HOF', 'Privatgelände'], label: 'Beweisfotos', goal: 'Fotografiere die illegale Container-Klinik',
        doc: 'In einem Ordner der Bande: Listen mit „Kunden“ und „Spendern“. Was ist legal, was ist Organhandel?',
        pz: () => assign('Legal oder Organhandel?', 'RÄTSEL · TRANSPLANTATIONSGESETZ', 'Ordne zu.', ['legal', 'verboten'],
          kl() ? [['Eine Mutter spendet ihrem Sohn freiwillig eine Niere', 1], ['Ein Fremder verkauft seine Niere für Geld', 2], ['Organe einer verstorbenen Spenderin werden über Eurotransplant vergeben', 1], ['Ein reicher Patient kauft sich vorne in die Warteliste', 2], ['Jemand wird mit einem Jobangebot gelockt und soll ein Organ abgeben', 2]]
            : [['Lebendspende an den Ehepartner nach Prüfung durch die Lebendspendekommission', 1], ['Zahlung von 5.000 $ an einen „Spender“ aus dem Ausland', 2], ['Vergabe nach Dringlichkeit und Erfolgsaussicht über Eurotransplant', 1], ['Ein Arzt transplantiert eine gekaufte Niere', 2], ['„Transplantationstourismus“: Kauf eines Organs im Ausland', 2], ['Erstattung von Verdienstausfall und Fahrtkosten an Lebendspender', 1]],
          'Richtig! Organhandel ist in Deutschland strafbar – auch für Käufer und beteiligte Ärzte.', 'Spende an die eigene Familie ist erlaubt.') },
      { x: at('lhandel').s[1][0], z: at('lhandel').s[1][1], sign: ['TRANSPLANTATIONSZENTRUM', 'Uniklinik'], label: 'Zum Transplantationszentrum', goal: 'Flieh zum Transplantationszentrum',
        doc: 'Der Transplantationsmediziner: „Warum passt eine Schwarzmarkt-Niere oft gar nicht? Bring die Schritte einer legalen Transplantation in Reihenfolge.“',
        pz: () => kl()
          ? order('Der Weg einer gespendeten Niere', 'RÄTSEL · TRANSPLANTATION', 'Bring die Schritte in die richtige Reihenfolge.', ['Ein Mensch stirbt und hatte einer Organspende zugestimmt', 'Zwei Ärzte stellen den Hirntod fest', 'Eurotransplant sucht den passendsten Empfänger', 'Die Niere wird gekühlt ins Krankenhaus gebracht', 'Sie wird eingesetzt, der Empfänger bekommt Medikamente gegen Abstoßung'],
            ['Der Empfänger bezahlt die Niere'], 'Richtig! Fair, geprüft, sicher – das Gegenteil der Container-Klinik.', 'Am Anfang steht die Zustimmung.')
          : order('Von der Spende zur Transplantation', 'RÄTSEL · TRANSPLANTATION', 'Bring die Schritte in die richtige Reihenfolge.', ['Feststellung des irreversiblen Hirnfunktionsausfalls', 'Klärung der Zustimmung (Ausweis, Register oder Angehörige)', 'Typisierung: Blutgruppe, HLA-Merkmale, Spenderuntersuchung', 'Vergabe durch Eurotransplant nach Dringlichkeit, Übereinstimmung und Wartezeit', 'Transplantation und lebenslange Immunsuppression'],
            ['Versteigerung an den Höchstbietenden'], 'Richtig! Jede Stufe schützt Spender und Empfänger.', 'Am Anfang steht die Hirntoddiagnostik.') },
    ],
    back: 'Haben wir genug gegen die Container-Klinik?', backOpt: 'Fotos und Fakten. Hören Sie zu …',
    quiz: { profi: ['lh1', 'lh2', 'lh3', 'lh4', 'lh5'], klein: ['lh1', 'lh2', 'lh3', 'lh4_k', 'lh5_k'] },
    outro: 'Mit deinen Fotos hat das SEK die Container geräumt. Andrei ist in Sicherheit und sagt als Zeuge aus. Aber Dr. Ersatzteil selbst ist entkommen – und er hat einen neuen Plan.',
    merk: { profi: ['Abstoßung: Das Immunsystem erkennt fremde HLA-Merkmale → Immunsuppressiva lebenslang (Nebenwirkung: Infektanfälligkeit).', 'Vergabe: AB0-Kompatibilität, HLA-Übereinstimmung, Dringlichkeit, Wartezeit – über Eurotransplant.',
      'Lebendspende nur an Angehörige/eng Verbundene, Prüfung durch Lebendspendekommission.', 'Organhandel ist nach dem Transplantationsgesetz verboten und strafbar; Schwarzmarkt = Ausbeutung, keine Prüfung, hohes Risiko.'],
    klein: ['Nach einer Transplantation braucht man Medikamente, damit das Organ nicht abgestoßen wird.', 'Blutgruppe muss passen (z. B. A bekommt A oder 0).',
      'Organe kaufen oder verkaufen ist verboten.', 'Legal werden Organe fair nach Dringlichkeit und Passung vergeben.'] } },
  { id: 'ltod', key: 'k_ltod', name: 'Die Gerüchteküche', reward: 3400,
    giver: { name: 'Intensivpfleger Jonas Weber', x: at('ltod').g[0], z: at('ltod').g[1], rot: 0, cols: COLS('#2a9d8f', '#f1c27d', '#e0c068', '#2a9d8f'), o: { clipboard: true } },
    intro: ['Dr. Ersatzteil hat einen fiesen Trick: Überall hängen Flyer – „Krankenhäuser erklären dich für tot, um an deine Organe zu kommen!“ Seitdem tragen viele ihren Organspendeausweis nicht mehr bei sich.',
      'Je weniger Spenden, desto länger die Warteliste – und desto mehr Kunden für den Schwarzmarkt. Reiß die Flyer ab! Danach zeige ich dir auf meiner Intensivstation, wie der Hirntod wirklich festgestellt wird.'],
    startOpt: 'Ich reiß die Flyer runter.',
    steps: [
      { x: at('ltod').s[0][0], z: at('ltod').s[0][1], sign: ['FAKE-FLYER', 'Bushaltestelle'], label: 'Flyer abreißen', goal: 'Reiß die Fake-Flyer von Dr. Ersatzteil ab',
        doc: 'Auf einem Flyer stehen Behauptungen über Koma und Tod. Ordne richtig zu.',
        pz: () => assign('Koma oder Hirntod?', 'RÄTSEL · HIRNTOD', 'Was trifft zu?', ['Koma', 'Hirntod'],
          kl() ? [['Man kann wieder aufwachen', 1], ['Das Gehirn arbeitet endgültig nicht mehr', 2], ['Der Mensch atmet ohne Gerät nicht mehr', 2], ['Das Gehirn arbeitet noch', 1], ['Zwei Ärzte müssen ihn unabhängig feststellen', 2]]
            : [['Hirnstammreflexe (z. B. Pupillenreflex) können vorhanden sein', 1], ['Irreversibler Ausfall von Groß-, Kleinhirn und Hirnstamm', 2], ['Keine Spontanatmung im Apnoe-Test', 2], ['EEG zeigt noch Hirnaktivität', 1], ['Rechtlich und medizinisch: Der Mensch ist tot', 2], ['Prognose unsicher, Erholung möglich', 1]],
          'Richtig! Wer im Koma liegt, wird niemals für eine Organspende „freigegeben“.', 'Aufwachen ist nur aus dem Koma möglich.') },
      { x: at('ltod').s[1][0], z: at('ltod').s[1][1], sign: ['KLINIKUM', 'Intensivstation'], label: 'Auf die Intensivstation', goal: 'Lerne auf der Intensivstation die Hirntoddiagnostik kennen',
        doc: 'Jonas: „In welcher Reihenfolge läuft die Diagnostik ab? Das müssen alle verstehen, die den Flyern geglaubt haben.“',
        pz: () => kl()
          ? order('So wird der Hirntod festgestellt', 'RÄTSEL · DIAGNOSTIK', 'Bring die Schritte in die richtige Reihenfolge.', ['Ein Mensch hat eine schwere Hirnverletzung und liegt auf der Intensivstation', 'Die Ärzte prüfen: tiefe Bewusstlosigkeit, keine Reflexe', 'Atemtest: Er atmet ohne Gerät nicht von selbst', 'Ein zweiter Arzt prüft alles noch einmal unabhängig', 'Erst dann wird nach einer Organspende gefragt'],
            ['Das Transplantationsteam entscheidet allein'], 'Richtig! Erst die Diagnose, dann die Frage nach der Spende – nie umgekehrt.', 'Am Anfang steht die schwere Hirnschädigung.')
          : order('Irreversibler Hirnfunktionsausfall (IHA)', 'RÄTSEL · DIAGNOSTIK', 'Bring die Schritte in die richtige Reihenfolge.', ['Voraussetzungen: schwere Hirnschädigung; Vergiftung, Narkose, Unterkühlung ausgeschlossen', 'Klinische Symptome: Koma, Ausfall aller Hirnstammreflexe', 'Apnoe-Test: keine Spontanatmung', 'Nachweis der Irreversibilität: Wartezeit oder apparativ (EEG, Hirndurchblutung)', 'Unabhängige Bestätigung durch zwei Fachärzte, die nicht zum Transplantationsteam gehören'],
            ['Entnahme der Organe vor Abschluss der Diagnostik'], 'Richtig! Diese Kette ist streng geregelt – die Flyer lügen.', 'Zuerst werden die Voraussetzungen geprüft.') },
    ],
    back: 'Was sagen wir den Leuten?', backOpt: 'Die Wahrheit. Hören Sie zu …',
    quiz: { profi: ['lt1', 'lt2', 'lt3', 'lt4', 'lt5'], klein: ['lt1', 'lt2', 'lt3', 'lt4_k', 'lt5_k'] },
    outro: 'Die Flyer sind weg, und wir haben auf dem Marktplatz einen Infostand gemacht. Viele hatten echte Fragen – jetzt haben sie Antworten. Ob jemand spendet, bleibt seine Entscheidung. Aber sie soll auf Fakten beruhen, nicht auf Lügen.',
    merk: { profi: ['Tod = irreversibler Hirnfunktionsausfall (IHA): Großhirn, Kleinhirn und Hirnstamm endgültig ausgefallen.', 'Diagnostik: Voraussetzungen (keine Vergiftung, Narkose, Unterkühlung) → Koma, keine Hirnstammreflexe, Apnoe → Irreversibilitätsnachweis.',
      'Zwei unabhängige, erfahrene Fachärzte, nicht Teil des Transplantationsteams.', 'Herzschlag unter Beatmung ist kein Lebenszeichen des Gehirns; Koma ≠ Hirntod.'],
    klein: ['Hirntod: Das ganze Gehirn arbeitet endgültig nicht mehr – der Mensch ist tot.', 'Im Koma arbeitet das Gehirn noch, man kann aufwachen.',
      'Zwei Ärzte prüfen unabhängig: Bewusstlosigkeit, Reflexe, Atmung.', 'Das Herz kann durch Beatmung noch schlagen.'] } },
  { id: 'lspende', key: 'k_lspende', name: 'Dr. Ersatzteils letzter Deal', reward: 3600,
    giver: { name: 'Tomás (Dialysepatient)', x: at('lspende').g[0], z: at('lspende').g[1], rot: 0, cols: COLS('#457b9d', '#a0704a', '#2b1d14', '#264653'), o: {} },
    intro: ['Dr. Ersatzteil steht am Strand und quatscht Kranke an: „Die Warteliste ist ein Witz. Bei mir kriegst du sofort was.“ Ich weiß, wie verzweifelt man da wird – ich war kurz davor.',
      'Schnapp ihn dir! Und dann komm mit zur Infoveranstaltung im Strandhaus. Ich will verstehen, wie man dem Schwarzmarkt wirklich die Kunden wegnimmt.'],
    startOpt: 'Ich schnapp mir Dr. Ersatzteil.',
    steps: [
      { x: at('lspende').s[0][0], z: at('lspende').s[0][1], sign: ['DR. ERSATZTEIL', '„Beratung“'], label: 'Dr. Ersatzteil schnappen', goal: 'Schnapp dir Dr. Ersatzteil',
        doc: 'In Dr. Ersatzteils Tasche: Notizen über die Gesetze in verschiedenen Ländern. Ordne zu.',
        pz: () => assign('Entscheidung oder Widerspruch?', 'RÄTSEL · ORGANSPENDE', 'Welche Regelung ist gemeint?', ['Entscheidungslösung', 'Widerspruchslösung'],
          kl() ? [['Spender ist nur, wer zugestimmt hat', 1], ['Spender ist, wer nicht widersprochen hat', 2], ['Gilt zurzeit in Deutschland', 1], ['Gilt z. B. in Spanien und Österreich', 2]]
            : [['Organentnahme nur mit Zustimmung (oder Zustimmung der Angehörigen)', 1], ['Jeder gilt als Spender, wenn kein Widerspruch vorliegt', 2], ['Geltendes Recht in Deutschland (Stand Ende 2026)', 1], ['Geltendes Recht z. B. in Spanien, Österreich, Frankreich', 2], ['Im Bundestag 2026 erneut als Gesetzentwurf beraten', 2], ['2020 im Bundestag gegen die Alternative durchgesetzt', 1]],
          'Richtig! Welche Regel besser ist, wird heftig debattiert – ein Thema für euren Unterricht.', 'In Deutschland muss man bisher zustimmen.') },
      { x: at('lspende').s[1][0], z: at('lspende').s[1][1], sign: ['STRANDHAUS', 'Infoabend Organspende'], label: 'Zur Infoveranstaltung', goal: 'Besuch die Infoveranstaltung zur Organspende',
        doc: 'Die Referentin: „Warum hilft Organspende gegen Organhandel? Bring die Argumentationskette in Ordnung.“',
        pz: () => order('Mangel macht den Schwarzmarkt', 'RÄTSEL · ARGUMENTATION', 'Bring die Kette in eine logische Reihenfolge.', kl()
          ? ['Es gibt viel weniger Spenderorgane als Kranke', 'Kranke warten jahrelang', 'Manche werden verzweifelt', 'Organhändler nutzen die Verzweiflung aus', 'Mehr legale Spenden würden die Warteliste kürzen – und den Händlern die Kunden nehmen']
          : ['2025: rund 8.200 Menschen auf der Warteliste, 985 postmortale Spender', 'Lange Wartezeiten, Hunderte sterben jedes Jahr auf der Liste', 'Verzweifelte Patienten werden anfällig für Angebote vom Schwarzmarkt', 'Händler beuten arme „Spender“ aus, ohne Prüfung und Nachsorge', 'Mehr dokumentierte Entscheidungen und legale Spenden verringern den Mangel – und damit die Nachfrage'],
          ['Organhandel sollte erlaubt werden, dann gibt es mehr Organe'], 'Richtig! Das ist ein Argument – ob man selbst spendet, bleibt trotzdem eine freie Entscheidung.', 'Am Anfang steht der Mangel.') },
    ],
    back: 'Und, wie nimmt man den Händlern die Kunden weg?', backOpt: 'Mit Fakten und Entscheidungen. Hören Sie zu …',
    quiz: { profi: ['ls1', 'ls2', 'ls3', 'ls4', 'ls5'], klein: ['ls1', 'ls2', 'ls3', 'ls4_k', 'ls5_k'] },
    outro: 'Dr. Ersatzteil sitzt in U-Haft, sein Ring ist zerschlagen. Und gestern kam der Anruf: Für mich ist eine passende Niere da – legal, geprüft, über Eurotransplant. Danke, dass du drangeblieben bist. Du hast die ganze Akte „Stationen des Lebens“ geschafft!',
    merk: { profi: ['Deutschland (Stand Ende 2026): Entscheidungslösung; Widerspruchslösung im Bundestag in Beratung. Viele Nachbarländer haben die Widerspruchslösung.', 'Entscheidung festhalten: Organspendeausweis, Online-Register, Patientenverfügung – Ja, Ja mit Einschränkungen, Nein oder Übertragung an eine Person.',
      'Zustimmung ab 16, Widerspruch ab 14 Jahren.', 'Argument: Organhandel lebt vom Mangel. Gegenpositionen beachten: Selbstbestimmung, Vertrauen, Aufklärung statt Druck.'],
    klein: ['In Deutschland ist man nur Spender, wenn man (oder die Familie) zustimmt.', 'Im Organspendeausweis kann man Ja, Ja mit Ausnahmen oder Nein ankreuzen.',
      'Wenige Spender, lange Warteliste – das nutzen Organhändler aus.', 'Wichtig: informieren, selbst entscheiden, mit der Familie sprechen.'] } },
];
