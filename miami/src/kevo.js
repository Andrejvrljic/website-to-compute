// Akte Evolution (NRW Sek I „Evolution“; Oberstufe Q-Phase „Evolution“, Profi-Stufe vertieft).
// Krimi-Stil nach den Missionsregeln: Schmuggel, Fälschung, Diebstahl – mit echten Forschungsbeispielen aus Florida und von Galápagos.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Evolution', 'evo'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('evo');
const at = (id) => W.KURS[id];

export const QE = {
  // E1 Variation & Selektion
  ev1: q(B, 'Wie erklärt Darwin die Entstehung angepasster Merkmale?', ['*Zufällige Variation und natürliche Selektion: Besser Angepasste überleben und vermehren sich häufiger.', 'Tiere verändern sich durch Gebrauch ihrer Organe und vererben das.', 'Tiere passen sich absichtlich an, wenn sie es brauchen.'], 'Die Variation entsteht zufällig – die Selektion „sortiert“ danach, wer mehr Nachkommen hat.'),
  ev2: q(B, 'Woher kommen neue Merkmalsvarianten?', ['*Durch Mutationen und Neukombination der Gene bei der Fortpflanzung', 'Durch Training', 'Durch den Willen des Tieres'], 'Mutationen sind zufällige Veränderungen der DNA. Bei der sexuellen Fortpflanzung werden Gene neu gemischt (Rekombination).'),
  ev3: q(B, 'Was bedeutet „Fitness“ in der Evolutionsbiologie?', ['*Der Fortpflanzungserfolg – wie viele Nachkommen ein Lebewesen hinterlässt', 'Wie stark ein Tier ist', 'Wie lange ein Tier lebt'], 'Ein starkes Tier ohne Nachkommen hat evolutionsbiologisch die Fitness null.'),
  ev4: q(P, 'Seit braune Anolis-Echsen in Florida eingeschleppt wurden, leben grüne Anolis höher in den Bäumen und haben in etwa 20 Generationen größere Haftpolster entwickelt. Welche Selektionsform liegt vor?', ['*Gerichtete Selektion', 'Stabilisierende Selektion', 'Gar keine – das ist Lamarckismus'], 'Ein Merkmal verschiebt sich in eine Richtung, weil Tiere mit größeren Haftpolstern auf dünnen Ästen im Vorteil sind (Studie von Stuart u. a., 2014).'),
  ev5: q(P, 'Was ist Gendrift?', ['*Zufällige Veränderung von Allelhäufigkeiten – besonders stark in kleinen Populationen', 'Gezielte Anpassung an die Umwelt', 'Ein anderes Wort für Mutation'], 'Beispiel Flaschenhals: Überleben zufällig nur wenige Tiere, bestimmen deren Gene die ganze spätere Population.'),
  ev4_k: q(Kl, 'Was behauptete Lamarck?', ['*Tiere verändern sich durch den Gebrauch ihrer Organe und vererben das (z. B. Giraffenhals durch Strecken).', 'Die Natur wählt zufällig entstandene Varianten aus.', 'Fossilien sind Fälschungen.'], 'Heute wissen wir: Antrainierte Eigenschaften ändern die DNA in den Keimzellen nicht – sie werden nicht so vererbt.'),
  ev5_k: q(Kl, 'Warum haben Giraffen nach Darwin einen langen Hals?', ['*Giraffen mit zufällig längerem Hals erreichten mehr Futter, überlebten öfter und vererbten das Merkmal.', 'Weil sie sich ihr Leben lang gestreckt haben.', 'Weil sie es sich gewünscht haben.'], 'Variation + Selektion über viele Generationen.'),
  // E2 Artbildung
  ea1: q(B, 'Was ist eine Art (biologischer Artbegriff)?', ['*Lebewesen, die sich miteinander fortpflanzen und fruchtbare Nachkommen bekommen können', 'Lebewesen, die gleich aussehen', 'Lebewesen, die am gleichen Ort leben'], 'Dackel und Dogge sehen verschieden aus, sind aber eine Art. Pferd und Esel nicht.'),
  ea2: q(B, 'Was passiert bei geografischer Isolation?', ['*Teile einer Population werden z. B. durch Meer oder Gebirge getrennt und entwickeln sich getrennt weiter.', 'Alle Tiere sterben aus.', 'Die Tiere werden größer.'], 'Ohne Austausch von Genen sammeln sich Unterschiede an – irgendwann können neue Arten entstehen.'),
  ea3: q(B, 'Warum haben die Darwinfinken so unterschiedliche Schnäbel?', ['*Sie haben sich auf verschiedenen Inseln an unterschiedliche Nahrung angepasst.', 'Das ist reiner Zufall ohne Bedeutung.', 'Menschen haben sie so gezüchtet.'], 'Dicke Schnäbel knacken harte Samen, spitze Schnäbel picken Insekten. Peter und Rosemary Grant maßen nach einer Dürre 1977, wie sich die Schnabelgröße in wenigen Generationen veränderte.'),
  ea4: q(P, 'Was ist adaptive Radiation?', ['*Aus einer Stammart entstehen in kurzer Zeit viele Arten, die verschiedene ökologische Nischen besetzen.', 'Radioaktive Strahlung verändert Tiere.', 'Eine Art breitet sich ohne Veränderung aus.'], 'Klassisches Beispiel: die Darwinfinken auf Galápagos.'),
  ea5: q(P, 'Ein Maultier (Pferd × Esel) ist unfruchtbar. Welche Isolationsform zeigt das?', ['*Postzygotische Isolation (Unfruchtbarkeit der Hybriden)', 'Präzygotische Isolation', 'Geografische Isolation'], 'Präzygotisch wirkt VOR der Befruchtung (z. B. Balz, Paarungszeit), postzygotisch DANACH.'),
  ea4_k: q(Kl, 'Pferd und Esel bekommen ein Maultier, das keine Nachkommen haben kann. Sind Pferd und Esel eine Art?', ['*Nein – ihre gemeinsamen Nachkommen sind unfruchtbar.', 'Ja – sie können ja Nachkommen bekommen.', 'Das kann man nicht sagen.'], 'Zur selben Art gehört nur, wer FRUCHTBARE Nachkommen hat.'),
  ea5_k: q(Kl, 'Was wird unterbrochen, wenn zwei Populationen durch Meer getrennt werden?', ['*Der Austausch von Genen (Genfluss)', 'Die Mutation', 'Das Wachstum'], 'Ohne Genfluss entwickeln sich die Gruppen getrennt weiter.'),
  // E3 Belege
  eb1: q(B, 'Was sind homologe Organe?', ['*Organe mit gleichem Grundbauplan aufgrund gemeinsamer Abstammung – auch bei unterschiedlicher Funktion', 'Organe mit gleicher Funktion, aber unterschiedlichem Bauplan', 'Völlig identische Organe'], 'Beispiel: Arm des Menschen, Flosse des Wals, Flügel der Fledermaus – gleiche Knochen, andere Aufgabe.'),
  eb2: q(B, 'Was sind analoge Organe?', ['*Organe mit ähnlicher Funktion durch ähnliche Lebensweise, aber verschiedenem Bauplan', 'Organe mit gleichem Bauplan aus gemeinsamer Abstammung', 'Organe, die nicht mehr gebraucht werden'], 'Beispiel: Flügel von Vogel und Schmetterling. Sie zeigen Anpassung, nicht Verwandtschaft.'),
  eb3: q(B, 'Warum ist Archaeopteryx ein so wichtiges Fossil?', ['*Er zeigt Merkmale von Reptilien (Zähne, Schwanzwirbel) und von Vögeln (Federn) – eine Mosaikform.', 'Er war das erste Säugetier.', 'Er ist eine bekannte Fälschung.'], 'Archaeopteryx lebte vor etwa 150 Millionen Jahren und verbindet Dinosaurier und Vögel.'),
  eb4: q(P, 'Warum kann man Dinosaurierknochen nicht mit der C-14-Methode datieren?', ['*Die Halbwertszeit von C-14 (5730 Jahre) ist viel zu kurz – nach rund 50 000 Jahren ist praktisch nichts mehr messbar.', 'Dinosaurier enthielten keinen Kohlenstoff.', 'C-14 zerfällt bei Kälte nicht.'], 'Dinos datiert man über langlebige Isotope in Vulkanschichten, z. B. Kalium-40 (Halbwertszeit 1,25 Mrd. Jahre).'),
  eb5: q(P, 'Was sind rudimentäre Organe?', ['*Zurückgebildete Organe ohne oder mit geringer Funktion – z. B. Beckenknochen beim Wal', 'Ganz neue Organe', 'Organe, die nur Fossilien haben'], 'Rudimente sind Spuren der Vorfahren – Wale stammen von Landsäugetieren ab.'),
  eb4_k: q(Kl, 'Was verraten Gesteinsschichten über Fossilien?', ['*Fossilien in tieferen Schichten sind meist älter.', 'Tiefere Fossilien sind jünger.', 'Gar nichts.'], 'Schichten lagern sich nacheinander ab – unten das Ältere, oben das Jüngere.'),
  eb5_k: q(Kl, 'Was ist ein Fossil?', ['*Ein im Gestein erhaltener Überrest oder eine Spur eines Lebewesens aus früherer Zeit', 'Ein besonders schöner Stein', 'Ein lebendes Tier aus alter Zeit'], 'Auch Fußspuren oder Abdrücke zählen als Fossilien.'),
  // E4 Mensch
  em1: q(B, 'Wo entstand der moderne Mensch (Homo sapiens)?', ['*In Afrika, vor rund 300 000 Jahren', 'In Europa', 'In Amerika'], 'Die ältesten Funde stammen aus Afrika (z. B. Jebel Irhoud in Marokko).'),
  em2: q(B, 'Stammt der Mensch vom Schimpansen ab?', ['*Nein – Mensch und Schimpanse haben gemeinsame Vorfahren (vor etwa 6–7 Millionen Jahren).', 'Ja, direkt.', 'Ja, vom Gorilla.'], 'Beide Linien haben sich seitdem getrennt weiterentwickelt – Schimpansen sind „Cousins“, keine Vorfahren.'),
  em3: q(B, 'Was war ein früher, entscheidender Schritt in der Menschwerdung?', ['*Der aufrechte Gang – ihn zeigt schon „Lucy“', 'Das Handy', 'Zuerst ein großes Gehirn, viel später der aufrechte Gang'], 'Erst lief der Vorfahre aufrecht, das Gehirn wuchs erst viel später stark an.'),
  em4: q(P, 'Wo liegt beim Menschen das Hinterhauptsloch und warum?', ['*Zentral unter dem Schädel – der Kopf balanciert auf der senkrechten Wirbelsäule.', 'Weit hinten am Schädel wie beim Schimpansen', 'Es fehlt beim Menschen.'], 'Die Lage des Hinterhauptslochs verrät auch bei Fossilien, ob jemand aufrecht ging.'),
  em5: q(P, 'Was zeigen Neandertaler-Gene in heutigen Menschen?', ['*Homo sapiens und Neandertaler hatten gemeinsame Nachkommen – Menschen außerhalb Afrikas tragen etwa 1–2 % Neandertaler-DNA.', 'Neandertaler sind die einzigen Vorfahren der Europäer.', 'Es gibt keine Neandertaler-DNA in heutigen Menschen.'], 'Svante Pääbo erhielt dafür 2022 den Nobelpreis.'),
  em4_k: q(Kl, 'Wie alt ist „Lucy“ ungefähr?', ['*Etwa 3,2 Millionen Jahre', 'Etwa 3200 Jahre', 'Etwa 320 Millionen Jahre'], 'Lucy (Australopithecus afarensis) wurde 1974 in Äthiopien gefunden.'),
  em5_k: q(Kl, 'Welches Merkmal ist in der Evolution des Menschen besonders stark gewachsen?', ['*Das Gehirnvolumen', 'Die Länge der Arme', 'Die Eckzähne'], 'Lucy: etwa 400–500 cm³, heutiger Mensch: etwa 1300–1400 cm³.'),
};
M.addQuestions(QE);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const EVO = [
  { id: 'evsel', key: 'k_evsel', name: 'Die Echsen-Schmuggler', reward: 2700,
    giver: { name: 'Rangerin Dakota', x: at('evsel').g[0], z: at('evsel').g[1], rot: 0, cols: COLS('#606c38', '#8d5a3b', '#2b1b12', '#283618'), o: { longHair: true, shades: true } },
    intro: ['Die Gang „Los Camaleones“ verkauft „Wunder-Echsen“: Die sollen jede Farbe lernen und die Farbe an ihre Babys vererben. 500 Dollar das Stück.',
      'Gestern ist ihr Lager in den Everglades aufgeflogen – die Kisten sind kaputt, die Echsen überall. Fang sie ein, bevor sie die heimischen Arten verdrängen. Und dann zeig ich dir, wie Anpassung wirklich funktioniert.'],
    startOpt: 'Ich fang die Echsen.',
    steps: [
      { x: at('evsel').s[0][0], z: at('evsel').s[0][1], sign: ['ECHSEN-LAGER', 'Los Camaleones'], label: 'Lager durchsuchen', goal: 'Fang die entlaufenen Echsen am Lager in den Everglades',
        doc: 'Im Lager: ein Werbeflyer. „Unsere Echsen TRAINIEREN ihre Farbe – und vererben sie!“ Daneben ein Biobuch mit einem Kapitel über Lamarck und Darwin. Die Camaleones haben nur die Hälfte gelesen.',
        pz: () => kl()
          ? assign('Lamarck oder Darwin?', 'RÄTSEL · EVOLUTIONSTHEORIEN', 'Wer würde das sagen?', ['Lamarck', 'Darwin'],
            [['Die Echse wird grün, weil sie es übt – und vererbt das', 1], ['Unter vielen Echsen sind zufällig einige besser getarnt', 2], ['Gut getarnte Echsen werden seltener gefressen und haben mehr Nachkommen', 2], ['Der Giraffenhals wurde durch Strecken länger', 1], ['Über viele Generationen wird die Tarnfarbe häufiger', 2]],
            'Richtig! Die Camaleones verkaufen Lamarck – und der liegt falsch.')
          : assign('Welcher Evolutionsfaktor?', 'RÄTSEL · EVOLUTIONSFAKTOREN', 'Welcher Faktor wirkt hier?', ['Mutation', 'Selektion', 'Gendrift'],
            [['Ein Basenaustausch im Farbgen erzeugt eine neue Hautfarbe', 1], ['Falken erbeuten auffällige Echsen häufiger', 2], ['Ein Sturm tötet zufällig die Hälfte einer kleinen Inselpopulation', 3], ['Größere Haftpolster bringen auf dünnen Ästen mehr Nachkommen', 2], ['Zufällig überleben fünf Tiere eine Schiffsreise und gründen eine neue Population', 3]],
            'Richtig! Neue Varianten entstehen zufällig – Selektion und Zufall bestimmen, welche häufiger werden.') },
      { x: at('evsel').s[1][0], z: at('evsel').s[1][1], sign: ['NATURSCHUTZSTATION', 'Coral Gables'], label: 'Zu Dakota', goal: 'Bring die Echsen zur Naturschutzstation in Coral Gables',
        doc: 'Dakota: „Gerade warst du selbst der Fressfeind. Du hast nicht entschieden, welche Echsen braun werden – du hast nur die auffälligen erwischt. Genau so arbeitet Selektion.“',
        pz: () => kl()
          ? order('So funktioniert Selektion', 'RÄTSEL · SELEKTION', 'Bring Darwins Gedanken in die richtige Reihenfolge.', ['Echsen bekommen viele Nachkommen', 'Die Nachkommen sind verschieden (z. B. in der Farbe)', 'Falken fressen vor allem die auffälligen Echsen', 'Die gut getarnten überleben und vererben ihre Farbe', 'Nach vielen Generationen sind die meisten Echsen gut getarnt'], ['Die Echsen färben sich absichtlich um'], 'Richtig! Das ist Darwins Theorie in fünf Schritten.', 'Am Anfang stehen viele unterschiedliche Nachkommen.')
          : order('Synthetische Evolutionstheorie', 'RÄTSEL · SELEKTION', 'Ordne den Ablauf.', ['Überproduktion von Nachkommen', 'Genetische Variation durch Mutation und Rekombination', 'Selektionsdruck durch Fressfeinde (Konkurrenz ums Überleben)', 'Unterschiedlicher Fortpflanzungserfolg (Fitness)', 'Verschiebung der Allelhäufigkeiten im Genpool'], ['Erwerb neuer Merkmale durch Gebrauch'], 'Richtig! Evolution = Veränderung der Allelhäufigkeiten im Genpool über Generationen.', 'Erst Nachkommen und Variation, dann Selektion, dann Genpool.') },
    ],
    back: 'Na, wie war es als Falke?', backOpt: 'Lehrreich. Hören Sie zu …',
    quiz: { profi: ['ev1', 'ev2', 'ev3', 'ev4', 'ev5'], klein: ['ev1', 'ev2', 'ev3', 'ev4_k', 'ev5_k'] },
    outro: 'Die Echsen sind gesichert, die Camaleones wegen Betrugs und Artenschmuggel angezeigt. Und du weißt jetzt mehr über Evolution als ihr ganzer Verkaufsflyer.',
    after: () => K.askTrack('evo'),
    merk: { profi: ['Synthetische Evolutionstheorie: Variation (Mutation, Rekombination) + Selektion + Gendrift + Isolation → Veränderung der Allelhäufigkeiten.', 'Fitness = relativer Fortpflanzungserfolg.',
      'Gerichtete Selektion: z. B. größere Haftpolster bei grünen Anolis in Florida nach Einwanderung brauner Anolis (ca. 20 Generationen).', 'Lamarcks Vererbung erworbener Eigenschaften ist widerlegt.'],
    klein: ['Darwin: Nachkommen sind verschieden; die besser Angepassten überleben und vererben ihre Merkmale.', 'Neue Merkmale entstehen zufällig durch Mutation.',
      'Lamarck dachte, Training wird vererbt – das stimmt nicht.', 'Fitness heißt in der Biologie: möglichst viele Nachkommen.'] } },
  { id: 'evart', key: 'k_evart', name: 'Die Finken-Wette', reward: 3000,
    giver: { name: 'Dr. Rosemary Ortega (Vogelkunde)', x: at('evart').g[0], z: at('evart').g[1], rot: 0, cols: COLS('#e9c46a', '#e0ac69', '#cccccc', '#264653'), o: { longHair: true, clipboard: true } },
    intro: ['Aus meiner Forschungsvoliere im Zoo wurden zwei Finkenarten von zwei verschiedenen Inseln gestohlen. Ein Typ namens „Pajarito“ will daraus „Super-Hybriden“ züchten und an Sammler verkaufen.',
      'Die Vögel tragen Mini-Sender. Folge dem Signal – und dann erkläre ich dir, warum aus Pajaritos Plan nichts wird.'],
    startOpt: 'Ich folge dem Signal.',
    steps: [
      { x: at('evart').s[0][0], z: at('evart').s[0][1], sign: ['VOLIERE', 'Pajaritos Versteck'], label: 'Voliere öffnen', goal: 'Folge dem Sendersignal zu Pajaritos versteckter Voliere in Coral Gables',
        doc: 'In der Voliere sitzen die Finken in zwei Käfigen – sie ignorieren sich völlig. Pajaritos Notizen: „Warum paaren die sich nicht?!“ Daneben eine Skizze von Dr. Ortega, wie die beiden Arten entstanden sind.',
        pz: () => kl()
          ? order('Wie aus einer Art zwei werden', 'RÄTSEL · ARTBILDUNG', 'Bring die Artbildung in die richtige Reihenfolge.', ['Eine Finkenart lebt auf einer Insel', 'Ein Sturm weht einige Finken auf eine andere Insel', 'Auf den Inseln gibt es unterschiedliches Futter', 'Die Schnäbel entwickeln sich verschieden', 'Die Finken paaren sich nicht mehr miteinander: zwei Arten'], ['Die Finken entscheiden sich, eine neue Art zu werden'], 'Richtig! Pajaritos Plan geht nicht auf.', 'Erst Trennung, dann Unterschiede, dann zwei Arten.')
          : order('Allopatrische Artbildung', 'RÄTSEL · ARTBILDUNG', 'Ordne die Schritte.', ['Ausgangspopulation mit gemeinsamem Genpool', 'Geografische Isolation unterbricht den Genfluss', 'Unterschiedliche Selektion, Mutation und Gendrift in den Teilpopulationen', 'Genpools entwickeln sich auseinander', 'Reproduktive Isolation: zwei Arten'], ['Hybride sorgen für dauerhaften Genfluss'], 'Richtig! Die Trennung kommt zuerst, die reproduktive Isolation am Ende.', 'Was trennt zuerst den Genfluss?') },
      { x: at('evart').s[1][0], z: at('evart').s[1][1], sign: ['ZOO', 'Forschungsstation'], label: 'Zu Dr. Ortega', goal: 'Bring die Finken zurück zur Forschungsstation im Zoo in Brickell',
        doc: 'Dr. Ortega: „Pajarito hat versucht, die beiden zu kreuzen. Aber sie haben verschiedene Balzlieder – sie erkennen sich nicht mal als Partner.“ Für ihren Bericht ordnest du Beispiele für Isolation.',
        pz: () => kl()
          ? assign('Eine Art oder zwei?', 'RÄTSEL · ARTBEGRIFF', 'Gehören die Tiere zur selben Art?', ['Eine Art', 'Zwei Arten'],
            [['Dackel und Dogge', 1], ['Pferd und Esel (Maultier ist unfruchtbar)', 2], ['Löwe und Tiger', 2], ['Schäferhund und Pudel', 1], ['Grüner und brauner Anolis', 2]], 'Richtig! Entscheidend sind fruchtbare Nachkommen, nicht das Aussehen.')
          : assign('Prä- oder postzygotisch?', 'RÄTSEL · ISOLATION', 'Ordne die Fortpflanzungsbarriere zu.', ['präzygotisch', 'postzygotisch'],
            [['Verschiedene Balzlieder der Finken', 1], ['Maultiere sind unfruchtbar', 2], ['Unterschiedliche Paarungszeiten', 1], ['Hybride sterben als Embryo', 2], ['Spermien und Eizelle passen nicht zusammen', 1]], 'Richtig! Bei den Finken wirkt schon die Balz als Barriere.') },
    ],
    back: 'Hast du meine Finken?', backOpt: 'Beide Arten, gesund. Hören Sie zu …',
    quiz: { profi: ['ea1', 'ea2', 'ea3', 'ea4', 'ea5'], klein: ['ea1', 'ea2', 'ea3', 'ea4_k', 'ea5_k'] },
    outro: 'Danke! Pajarito sitzt wegen Diebstahls. Und seine „Super-Hybriden“? Haben nie existiert – die Natur hat da schon vor Jahrtausenden Nein gesagt.',
    merk: { profi: ['Biologischer Artbegriff: fruchtbare Nachkommen unter natürlichen Bedingungen.', 'Allopatrische Artbildung: geografische Isolation → kein Genfluss → Auseinanderentwicklung → reproduktive Isolation.',
      'Präzygotische (Balz, Zeit, Ort, Gameten) und postzygotische Barrieren (Hybridsterblichkeit, -sterilität).', 'Adaptive Radiation: Darwinfinken besetzen verschiedene ökologische Nischen.'],
    klein: ['Eine Art: Lebewesen, die zusammen fruchtbare Nachkommen bekommen.', 'Werden Populationen getrennt, entwickeln sie sich auseinander.',
      'Darwinfinken haben je nach Futter verschiedene Schnäbel.', 'Irgendwann können sich die getrennten Gruppen nicht mehr fortpflanzen: zwei Arten.'] } },
  { id: 'evbeleg', key: 'k_evbeleg', name: 'Der Fossilien-Fälscher', reward: 3300,
    giver: { name: 'Kuratorin Dr. Imani Brooks', x: at('evbeleg').g[0], z: at('evbeleg').g[1], rot: 0, cols: COLS('#3d405b', '#5c3a21', '#111111', '#3d405b'), o: { longHair: true, clipboard: true } },
    intro: ['„Rex“ Ramírez verkauft reichen Sammlern „echte T-Rex-Zähne“ – 50 000 Dollar das Stück. Einer seiner Kunden will den Zahn unserem Museum schenken. Ich traue der Sache nicht.',
      'Schleich dich in Rex’ Hinterzimmer und hol mir eine Probe. Im Museumslabor finden wir heraus, wie alt der Zahn wirklich ist.'],
    startOpt: 'Ich hol die Probe.',
    steps: [
      { x: at('evbeleg').s[0][0], z: at('evbeleg').s[0][1], sign: ['REX FOSSILS', 'Hinterzimmer'], label: 'Probe nehmen', goal: 'Schleich dich in das Hinterzimmer von Rex Fossils in Little Havana',
        doc: 'Im Hinterzimmer: Gipsformen, braune Farbe – und Rex’ Verkaufskatalog. Damit die Kunden „Experten“-Gefühle bekommen, vergleicht er Knochen. Leider oft falsch.',
        pz: () => assign('Homolog oder analog?', 'RÄTSEL · BELEGE', 'Sind die Organe homolog (gleicher Bauplan, gemeinsame Abstammung) oder analog (nur gleiche Funktion)?', ['homolog', 'analog'],
          kl() ? [['Arm des Menschen – Flosse des Wals', 1], ['Flügel des Vogels – Flügel des Schmetterlings', 2], ['Vorderbein des Pferdes – Flügel der Fledermaus', 1], ['Körperform von Hai und Delfin', 2]]
            : [['Arm des Menschen – Flosse des Wals', 1], ['Grabbein des Maulwurfs – Grabbein der Maulwurfsgrille', 2], ['Vorderbein des Pferdes – Flügel der Fledermaus', 1], ['Flügel des Vogels – Flügel des Schmetterlings', 2], ['Becken des Menschen – Beckenrest des Wals', 1], ['Körperform von Hai und Delfin', 2]],
          'Richtig! Homologien zeigen Verwandtschaft, Analogien nur ähnliche Lebensweise.') },
      { x: at('evbeleg').s[1][0], z: at('evbeleg').s[1][1], sign: ['MUSEUMSLABOR', 'Datierung'], label: 'Zu Dr. Brooks', goal: 'Bring die Probe ins Museumslabor nach Nice Beach',
        doc: 'Dr. Brooks: „Ein echter T-Rex-Zahn ist versteinert: Minerale haben den Knochen über Millionen Jahre ersetzt. Erklär dem Kunden, wie ein Fossil entsteht – dann glaubt er uns.“',
        pz: () => order('Wie ein Fossil entsteht', 'RÄTSEL · FOSSILIEN', 'Ordne die Entstehung eines Fossils.', kl()
          ? ['Ein Dinosaurier stirbt', 'Er wird schnell von Schlamm bedeckt', 'Der Knochen wird nach und nach zu Stein', 'Neue Schichten lagern sich darüber', 'Millionen Jahre später legt Erosion das Fossil frei']
          : ['Tod des Organismus', 'Rasche Einbettung in Sediment (Sauerstoffabschluss)', 'Hartteile werden durch Minerale ersetzt (Versteinerung)', 'Überlagerung durch jüngere Gesteinsschichten', 'Freilegung durch Erosion oder Grabung'],
          ['Die Weichteile bleiben immer vollständig erhalten'], 'Richtig! Rex’ Gips-Zahn hat keinen dieser Schritte erlebt.', 'Am Anfang der Tod, am Ende der Fund.') },
    ],
    back: 'Was sagt das Labor?', backOpt: 'Gips mit Farbe. Hören Sie zu …',
    quiz: { profi: ['eb1', 'eb2', 'eb3', 'eb4', 'eb5'], klein: ['eb1', 'eb2', 'eb3', 'eb4_k', 'eb5_k'] },
    outro: 'Rex Ramírez ist wegen Betrugs festgenommen. Der Kunde schenkt uns stattdessen Geld für eine echte Ausgrabung. Und du kriegst einen Ehrenausweis fürs Museum.',
    merk: { profi: ['Homologie: gleicher Grundbauplan durch gemeinsame Abstammung (Arm – Walflosse). Analogie: Funktionsähnlichkeit durch Konvergenz (Vogel- und Insektenflügel).', 'Rudimente (Beckenrest des Wals) und Brückentiere (Archaeopteryx) belegen Abstammung.',
      'Datierung: relativ über Schichtenfolge; absolut über radioaktive Isotope (C-14 bis ca. 50 000 Jahre; K-40 für Millionen Jahre).', 'Fossilisation: Einbettung, Mineralisierung, Überlagerung, Freilegung.'],
    klein: ['Homologe Organe: gleicher Bauplan, gemeinsame Vorfahren. Analoge: nur gleiche Aufgabe.', 'Fossilien zeigen, wie Lebewesen früher aussahen; tiefere Schichten sind älter.',
      'Archaeopteryx war halb Dinosaurier, halb Vogel.', 'Das Alter misst man mit radioaktiven Stoffen – wie bei der Halbwertszeit.'] } },
  { id: 'evmensch', key: 'k_evmensch', name: 'Lucys Zwilling', reward: 3600,
    giver: { name: 'Prof. Dawit Abebe (Paläoanthropologie)', x: at('evmensch').g[0], z: at('evmensch').g[1], rot: 0, cols: COLS('#bc6c25', '#5c3a21', '#111111', '#283618'), o: { clipboard: true } },
    intro: ['Aus unserer Wanderausstellung wurde ein Abguss von „Lucy“ gestohlen – dem berühmten Skelett aus Äthiopien. Die Diebe glauben, sie hätten das Original, und verlangen eine Million Lösegeld.',
      'Das Original liegt sicher im Nationalmuseum in Addis Abeba. Aber in der Kiste waren auch echte Schädelfunde als Leihgabe! Folge dem Fluchtwagen – und hilf mir, die Schädel zu identifizieren.'],
    startOpt: 'Ich häng mich an den Wagen.',
    steps: [
      { x: at('evmensch').s[0][0], z: at('evmensch').s[0][1], sign: ['VERSTECK', 'Lagerhalle 12'], label: 'Kiste sichern', goal: 'Beschatte den Fluchtwagen bis zum Versteck der Diebe',
        doc: 'In der Halle: die Kiste mit Lucy-Abguss und Schädeln – und ein Zettel der Diebe: „Lucy = Affe oder Mensch??“ Du klärst das mit den Merkmalen.',
        pz: () => assign('Schimpanse oder Mensch?', 'RÄTSEL · MERKMALE', 'Typisch für Schimpanse oder Mensch?', ['Schimpanse', 'Mensch'],
          kl() ? [['Läuft meistens auf vier Beinen (Knöchelgang)', 1], ['Läuft aufrecht auf zwei Beinen', 2], ['Große Zehe kann greifen wie ein Daumen', 1], ['S-förmige Wirbelsäule', 2], ['Arme länger als die Beine', 1]]
            : [['Hinterhauptsloch weit hinten', 1], ['Hinterhauptsloch zentral unter dem Schädel', 2], ['Abspreizbare Großzehe (Greiffuß)', 1], ['Doppelt-S-förmige Wirbelsäule', 2], ['Kurzes, breites, schüsselförmiges Becken', 2], ['Arme deutlich länger als Beine', 1]],
          'Richtig! Lucy hatte schon ein Becken und Beine für den aufrechten Gang – aber ein kleines Gehirn.') },
      { x: at('evmensch').s[1][0], z: at('evmensch').s[1][1], sign: ['ANTHROPOLOGIE', 'Prof. Abebe'], label: 'Zu Prof. Abebe', goal: 'Bring die Schädel zu Prof. Abebe nach Nice Beach',
        doc: 'Prof. Abebe: „Gut gemessen! Jetzt brauche ich die Funde in der richtigen zeitlichen Reihenfolge für die Ausstellungstafel.“',
        pz: () => order('Unsere Familiengeschichte', 'RÄTSEL · STAMMBAUM', 'Ordne von alt nach jung.', kl()
          ? ['Gemeinsame Vorfahren von Mensch und Schimpanse', '„Lucy“ – geht schon aufrecht', 'Homo erectus – nutzt Feuer, verlässt Afrika', 'Homo sapiens – der heutige Mensch']
          : ['Letzter gemeinsamer Vorfahre von Mensch und Schimpanse (ca. 6–7 Mio. J.)', 'Australopithecus afarensis, „Lucy“ (ca. 3,2 Mio. J.)', 'Homo erectus (ab ca. 1,9 Mio. J., verlässt Afrika)', 'Homo sapiens (ca. 300 000 J., Afrika)'],
          ['Menschen und Dinosaurier leben gleichzeitig'], 'Richtig! Und Dinosaurier waren schon über 60 Millionen Jahre ausgestorben, als unsere Linie begann.', 'Ganz am Anfang steht der gemeinsame Vorfahre.') },
    ],
    back: 'Hast du die Funde?', backOpt: 'Alle – und die Diebe auch. Hören Sie zu …',
    quiz: { profi: ['em1', 'em2', 'em3', 'em4', 'em5'], klein: ['em1', 'em2', 'em3', 'em4_k', 'em5_k'] },
    outro: 'Die Diebe dachten, sie hätten 3,2 Millionen Jahre alte Knochen – sie hatten einen Gipsabguss. Die echten Schädel sind zurück. Die Akte Evolution ist geschlossen. Danke, Kollege.',
    merk: { profi: ['Mensch und Schimpanse: gemeinsamer Vorfahre vor ca. 6–7 Mio. Jahren; keine Abstammung vom Schimpansen.', 'Aufrechter Gang zuerst (Australopithecus, „Lucy“ 3,2 Mio. J.), starke Gehirnvergrößerung erst bei Homo.',
      'Merkmale des aufrechten Gangs: zentrales Hinterhauptsloch, doppelt-S-förmige Wirbelsäule, schüsselförmiges Becken, nicht abspreizbare Großzehe.', 'Homo sapiens: Afrika, ca. 300 000 J.; Vermischung mit Neandertalern (1–2 % DNA außerhalb Afrikas).'],
    klein: ['Der Mensch stammt nicht vom Schimpansen ab – beide haben gemeinsame Vorfahren.', 'Zuerst kam der aufrechte Gang (Lucy, 3,2 Mio. Jahre), später das große Gehirn.',
      'Der heutige Mensch entstand vor etwa 300 000 Jahren in Afrika.', 'Das Gehirn wuchs von etwa 450 cm³ (Lucy) auf etwa 1350 cm³ (heute).'] } },
];
