// Akte Biomoleküle (Biologie, VISION BIO-MOL-KH, BIO-MOL-LIP, BIO-MOL-PRO, BIO-MOL-GLY; Profi Oberstufe, Klein Kl. 9/10)
// Krimi-Stil: gepanschter Honig, falsches Olivenöl, gestrecktes Proteinpulver, sabotierte Bäckerei.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Biomoleküle', 'biomol'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('biomol');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Kohlenhydrate
  bmk1: q(B, 'Woraus besteht Stärke?', ['*Aus vielen aneinandergehängten Glucose-Bausteinen', 'Aus Aminosäuren', 'Aus Fettsäuren'], 'Stärke ist ein Polysaccharid – der Energiespeicher der Pflanzen.'),
  bmk2: q(B, 'Womit weist man Stärke nach?', ['*Iod-Kaliumiodid-Lösung färbt sich blau-schwarz.', 'Biuret-Reagenz färbt sich violett.', 'Fehling-Lösung wird blau.'], 'Das Iod lagert sich in die Schraube der Stärkemoleküle ein.'),
  bmk3: q(B, 'Echter Honig besteht vor allem aus …', ['*Glucose und Fructose (Traubenzucker und Fruchtzucker)', 'Stärke', 'Eiweiß'], 'Bienen spalten den Haushaltszucker im Nektar mit einem Enzym.'),
  bmk4: q(P, 'Warum zeigt Saccharose-Lösung keine Fehling-Probe, Glucose aber schon?', ['*Bei Saccharose sind die reduzierenden Gruppen beider Bausteine in der glykosidischen Bindung gebunden.', 'Saccharose ist kein Zucker.', 'Fehling reagiert nur mit Stärke.'], 'Glucose hat eine freie Aldehydgruppe, die Cu²⁺ zu rotem Cu₂O reduziert.'),
  bmk5: q(P, 'Stärke und Cellulose bestehen beide aus Glucose. Worin unterscheiden sie sich?', ['*In der Verknüpfung: Stärke α-1,4-glykosidisch (Schraube), Cellulose β-1,4 (gestreckte Fasern).', 'Cellulose enthält Stickstoff.', 'Gar nicht.'], 'Darum können wir Stärke verdauen, Cellulose aber nicht.'),
  bmk4_k: q(Kl, 'Was zeigt ein Glucose-Teststreifen an?', ['*Ob Traubenzucker in einer Lösung ist', 'Ob Fett in einer Lösung ist', 'Den pH-Wert'], 'Ärzte nutzen solche Streifen auch für Urin-Tests.'),
  bmk5_k: q(Kl, 'Wozu braucht unser Körper Kohlenhydrate vor allem?', ['*Als schnelle Energiequelle', 'Als Baustoff für Haare', 'Gar nicht'], 'Das Gehirn braucht täglich etwa 120 g Glucose.'),
  // 2 · Lipide
  bmf1: q(B, 'Woraus ist ein Fettmolekül (Triglycerid) aufgebaut?', ['*Aus Glycerin und drei Fettsäuren', 'Aus Glucose-Ketten', 'Aus Aminosäuren'], 'Die Fettsäuren hängen wie drei Schwänze am Glycerin.'),
  bmf2: q(B, 'Warum ist Butter fest und Olivenöl flüssig?', ['*Butter hat mehr gesättigte Fettsäuren; ungesättigte haben Knicke und liegen lockerer.', 'Butter ist kälter.', 'Olivenöl enthält Wasser.'], 'Gerade Ketten lagern sich dicht – das erhöht den Schmelzpunkt.'),
  bmf3: q(B, 'Wie weist man Fett einfach nach?', ['*Fettfleckprobe: Papier wird durchscheinend und trocknet nicht.', 'Mit Iod-Lösung.', 'Mit Fehling.'], 'Ein Wasserfleck verschwindet beim Trocknen, ein Fettfleck nicht.'),
  bmf4: q(P, 'Warum bilden Phospholipide in Wasser eine Doppelschicht?', ['*Sie haben einen hydrophilen Kopf und hydrophobe Schwänze – die Schwänze lagern sich zusammen, weg vom Wasser.', 'Weil sie schwerer als Wasser sind.', 'Weil sie geladen sind.'], 'So entstehen alle Zellmembranen.'),
  bmf5: q(P, 'Der Kühlschranktest beim Olivenöl ist …', ['*… nur ein Hinweis: Auch echtes Öl verhält sich je nach Sorte unterschiedlich, Fälschungen können ähnlich trüb werden.', '… ein sicherer Beweis.', '… völlig nutzlos.'], 'Behörden nutzen chemische Analysen, z. B. die Fettsäure-Zusammensetzung.'),
  bmf4_k: q(Kl, 'Wozu dient Fett im Körper?', ['*Energiespeicher, Wärmeschutz und Polster für Organe', 'Nur zum Abnehmen', 'Gar nicht'], 'Fett liefert pro Gramm mehr als doppelt so viel Energie wie Zucker.'),
  bmf5_k: q(Kl, 'Was macht Spülmittel mit Fett?', ['*Es verteilt das Fett in winzigen Tröpfchen im Wasser (Emulsion).', 'Es löst das Fett auf wie Zucker.', 'Nichts.'], 'Spülmittel-Teilchen haben ein wasserliebendes und ein fettliebendes Ende.'),
  // 3 · Proteine
  bmp1: q(B, 'Woraus bestehen Eiweiße (Proteine)?', ['*Aus Ketten von Aminosäuren', 'Aus Glucose', 'Aus Glycerin'], 'Es gibt 20 verschiedene Aminosäuren in unseren Proteinen.'),
  bmp2: q(B, 'Was passiert mit Eiklar in der Pfanne?', ['*Die Proteine denaturieren – sie verlieren ihre Form und werden weiß und fest.', 'Es wird zu Fett.', 'Es verdampft.'], 'Auch Säuren oder Alkohol können Proteine denaturieren.'),
  bmp3: q(B, 'Welcher Nachweis zeigt Proteine an?', ['*Biuret-Reagenz färbt sich violett.', 'Iod färbt sich blau.', 'Die Fettfleckprobe.'], 'Das Kupfer im Reagenz bildet mit den Peptidbindungen einen violetten Komplex.'),
  bmp4: q(P, 'Warum ist „Amino-Spiking“ mit dem Biuret-Test zu entlarven, mit einer reinen Stickstoff-Messung aber nicht?', ['*Freie Aminosäuren enthalten Stickstoff, haben aber keine Peptidbindungen – Biuret braucht Peptidbindungen.', 'Weil Biuret Stickstoff misst.', 'Gar nicht.'], 'Die übliche Kjeldahl-Methode rechnet aus dem Stickstoffgehalt auf Protein zurück – darauf fallen Kontrolleure herein.'),
  bmp5: q(P, 'Welche Strukturebene bleibt bei der Denaturierung durch Hitze meist erhalten?', ['*Die Primärstruktur (Aminosäuresequenz)', 'Die Tertiärstruktur', 'Alle'], 'Hitze bricht Wasserstoffbrücken und andere schwache Bindungen, nicht die Peptidbindungen.'),
  bmp4_k: q(Kl, 'Wozu braucht der Körper Eiweiß?', ['*Als Baustoff für Muskeln, Haut, Haare und Enzyme', 'Nur als Energie', 'Für die Knochenfarbe'], 'Eiweiß steckt z. B. in Fleisch, Fisch, Milch, Hülsenfrüchten.'),
  bmp5_k: q(Kl, 'Braucht man als Jugendlicher Proteinpulver, um Muskeln aufzubauen?', ['*Normalerweise nicht – eine ausgewogene Ernährung liefert genug Eiweiß.', 'Ja, unbedingt.', 'Nur mit Cola.'], 'Training ist für Muskeln wichtiger als Pulver.'),
  // 4 · Glykolyse & Gärung
  bmg1: q(B, 'Was macht Hefe im Brotteig?', ['*Sie vergärt Zucker zu Kohlenstoffdioxid und Alkohol – das Gas lockert den Teig.', 'Sie macht den Teig süß.', 'Sie färbt die Kruste.'], 'Der Alkohol verdampft beim Backen.'),
  bmg2: q(B, 'Warum geht ein Teig mit Süßstoff statt Zucker kaum auf?', ['*Hefe kann Süßstoff nicht als Nahrung verwerten.', 'Süßstoff ist zu süß.', 'Süßstoff tötet die Hefe.'], 'Süßstoffe schmecken süß, liefern der Hefe aber keine Energie.'),
  bmg3: q(B, 'Was entsteht im Muskel, wenn zu wenig Sauerstoff da ist?', ['*Milchsäure (Laktat)', 'Alkohol', 'Stärke'], 'Das nennt man Milchsäuregärung.'),
  bmg4: q(P, 'Wie lautet die Bilanz der Glykolyse pro Glucose?', ['*2 Pyruvat, netto 2 ATP und 2 NADH', '6 CO₂ und 38 ATP', '2 Laktat und 0 ATP'], 'Die Glykolyse läuft im Cytoplasma ab und braucht keinen Sauerstoff.'),
  bmg5: q(P, 'Wozu dient die Gärung, wenn sie selbst kein ATP liefert?', ['*Sie regeneriert NAD⁺ aus NADH, damit die Glykolyse weiterlaufen kann.', 'Sie liefert 36 ATP.', 'Sie baut Glucose auf.'], 'Ohne NAD⁺ stünde die Glykolyse still.'),
  bmg4_k: q(Kl, 'Warum kann ein „ATP-Drink“ nicht sofort Energie in die Muskeln bringen?', ['*ATP wird bei der Verdauung zerlegt – die Zellen stellen ihr ATP selbst her.', 'Weil ATP zu süß ist.', 'Er kann es doch.'], 'Werbung verspricht oft mehr, als Biologie erlaubt.'),
  bmg5_k: q(Kl, 'Welcher Zucker entsteht, wenn Stärke im Mund verdaut wird?', ['*Malzzucker (Maltose), später Traubenzucker', 'Fruchtzucker', 'Milchzucker'], 'Brot schmeckt süßer, wenn man es lange kaut.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const BIOMOL = [
  { id: 'bmkh', key: 'k_bmkh', name: 'Der Honig-Panscher', reward: 3400,
    giver: { name: 'Imker Benedikt Sommer', x: at('bmkh').g[0], z: at('bmkh').g[1], rot: 0, cols: COLS('#f4a261', '#f1c27d', '#8d6e63', '#3a5a40'), o: {} },
    intro: ['Ein Großhändler verkauft „echten Blütenhonig“ zum halben Preis. Mein Honig bleibt liegen. Ich glaube, sein Honig ist mit billigem Sirup gestreckt.',
      'Hol ein paar Gläser aus seinem Lager. Im Labor beweisen wir mit Nachweisreaktionen, was wirklich drin ist.'],
    startOpt: 'Ich hol die Gläser.',
    steps: [
      { x: at('bmkh').s[0][0], z: at('bmkh').s[0][1], sign: ['HONIG-DISCOUNT', 'Lager'], label: 'Honiggläser holen', goal: 'Hol drei Honiggläser aus dem Lager des Großhändlers',
        doc: 'An der Wand: eine Tafel mit Zuckerarten. Ordne zu.',
        pz: () => assign('Welche Zuckerart?', 'RÄTSEL · KOHLENHYDRATE', 'Ordne zu.', ['Einfachzucker', 'Zweifachzucker', 'Vielfachzucker'],
          kl() ? [['Traubenzucker (Glucose)', 1], ['Fruchtzucker (Fructose)', 1], ['Haushaltszucker', 2], ['Stärke', 3], ['Cellulose', 3]]
            : [['Glucose', 1], ['Fructose', 1], ['Saccharose', 2], ['Maltose', 2], ['Amylose', 3], ['Glykogen', 3]],
          'Richtig!', 'Glucose ist ein Einfachzucker.') },
      { x: at('bmkh').s[1][0], z: at('bmkh').s[1][1], sign: ['LEBENSMITTELLABOR', 'Abt. Zucker'], label: 'Ins Labor', goal: 'Untersuche den Honig im Lebensmittellabor',
        doc: 'Die Laborleiterin: „Wie führt man die Fehling-Probe durch?“',
        pz: () => order('Die Fehling-Probe', 'RÄTSEL · NACHWEIS', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Probe in Wasser lösen', 'Blaue Fehling-Lösung dazugeben', 'Im Wasserbad erhitzen', 'Farbe beobachten', 'Ziegelrot heißt: Traubenzucker ist da']
          : ['Fehling I und II zu gleichen Teilen mischen (tiefblau)', 'Gelöste Probe zugeben', 'Im Wasserbad erhitzen', 'Cu²⁺ wird von reduzierenden Zuckern reduziert', 'Ziegelroter Niederschlag (Cu₂O) = positiv'],
          ['Probe mit Iod färben'], 'Richtig!', 'Zuerst braucht man die Lösung.') },
    ],
    back: 'Ist der Honig echt?', backOpt: 'Gestreckt. Hören Sie zu …',
    quiz: { profi: ['bmk1', 'bmk2', 'bmk3', 'bmk4', 'bmk5'], klein: ['bmk1', 'bmk2', 'bmk3', 'bmk4_k', 'bmk5_k'] },
    outro: 'Der „Blütenhonig“ war zur Hälfte Stärkesirup. Der Händler muss alles zurückrufen – und mein Honig steht wieder in den Regalen.',
    after: () => K.askTrack('biomol'),
    merk: { profi: ['Monosaccharide (Glucose, Fructose), Disaccharide (Saccharose, Maltose), Polysaccharide (Stärke, Glykogen, Cellulose).', 'Nachweise: Stärke – Iod (blau-schwarz); reduzierende Zucker – Fehling (ziegelrot); Glucose – GOD-Teststreifen.',
      'Saccharose ist nicht reduzierend (glykosidische Bindung zwischen beiden anomeren C-Atomen).', 'Stärke α-1,4 (Schraube) vs. Cellulose β-1,4 (Fasern).'],
    klein: ['Kohlenhydrate: Einfach-, Zweifach- und Vielfachzucker.', 'Stärke + Iod → blau-schwarz.',
      'Traubenzucker + Fehling (erhitzt) → ziegelrot.', 'Honig besteht vor allem aus Trauben- und Fruchtzucker.'] } },
  { id: 'bmfett', key: 'k_bmfett', name: 'Das Olivenöl-Kartell', reward: 3600,
    giver: { name: 'Feinkosthändlerin Sofia Greco', x: at('bmfett').g[0], z: at('bmfett').g[1], rot: 0, cols: COLS('#606c38', '#f1c27d', '#111111', '#283618'), o: { longHair: true } },
    intro: ['„Natives Olivenöl extra“ für 3 Dollar die Flasche – das ist unmöglich. Ein Kartell mischt billiges Sonnenblumenöl mit grünem Farbstoff und klebt edle Etiketten drauf.',
      'Ihr Laster liefert heute aus. Häng dich dran! Danach schauen wir uns im Labor an, wie Fette überhaupt gebaut sind.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('bmfett').s[0][0], z: at('bmfett').s[0][1], sign: ['OLIO D’ORO', 'Abfüllung'], label: 'Laster beschatten', goal: 'Beschatte den Öl-Laster des Kartells',
        doc: 'Im Laster: Etiketten und Notizen. Was ist gesättigt, was ungesättigt?',
        pz: () => assign('Gesättigt oder ungesättigt?', 'RÄTSEL · FETTSÄUREN', 'Ordne zu.', ['vor allem gesättigt', 'vor allem ungesättigt'],
          kl() ? [['Butter', 1], ['Kokosfett', 1], ['Olivenöl', 2], ['Sonnenblumenöl', 2], ['bei Raumtemperatur fest', 1], ['bei Raumtemperatur flüssig', 2]]
            : [['nur Einfachbindungen zwischen C-Atomen', 1], ['gerade Kohlenstoffkette', 1], ['C=C-Doppelbindung mit Knick', 2], ['Ölsäure (Olivenöl)', 2], ['Palmitinsäure', 1], ['Linolsäure (Sonnenblumenöl)', 2]],
          'Richtig!', 'Butter ist überwiegend gesättigt.') },
      { x: at('bmfett').s[1][0], z: at('bmfett').s[1][1], sign: ['ÖL-LABOR', 'Qualitätskontrolle'], label: 'Ins Öl-Labor', goal: 'Untersuche im Labor die Öle',
        doc: 'Der Prüfer: „Wie entsteht ein Fettmolekül? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Ein Fett entsteht', 'RÄTSEL · TRIGLYCERID', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Es gibt ein Glycerin-Teilchen', 'Eine Fettsäure hängt sich an', 'Eine zweite Fettsäure hängt sich an', 'Eine dritte Fettsäure hängt sich an', 'Fertig ist das Fett mit drei „Schwänzen“']
          : ['Glycerin mit drei OH-Gruppen', 'Erste Fettsäure: Veresterung unter Wasserabspaltung', 'Zweite Veresterung', 'Dritte Veresterung', 'Triglycerid + 3 H₂O'],
          ['Glucose hängt sich an'], 'Richtig!', 'Am Anfang steht das Glycerin.') },
    ],
    back: 'Ist das Öl echt?', backOpt: 'Nein. Hören Sie zu …',
    quiz: { profi: ['bmf1', 'bmf2', 'bmf3', 'bmf4', 'bmf5'], klein: ['bmf1', 'bmf2', 'bmf3', 'bmf4_k', 'bmf5_k'] },
    outro: 'Die Laboranalyse beweist: zu viel Linolsäure, Farbstoff statt Chlorophyll. Das Kartell ist aufgeflogen. Echtes Olivenöl hat eben seinen Preis.',
    merk: { profi: ['Triglycerid = Glycerin + 3 Fettsäuren (Esterbindungen, Kondensation).', 'Gesättigt: gerade Ketten, dicht gepackt, höherer Schmelzpunkt; ungesättigt: Knicke durch C=C, niedrigerer Schmelzpunkt.',
      'Phospholipide: hydrophiler Kopf, hydrophobe Schwänze → Doppelschicht (Membran).', 'Fettnachweis: Fettfleck; Sudan III färbt Fett rot.'],
    klein: ['Fett = Glycerin + 3 Fettsäuren.', 'Butter (gesättigt) ist fest, Öl (ungesättigt) flüssig.',
      'Fettfleckprobe: Papier bleibt durchscheinend.', 'Fett ist Energiespeicher und Wärmeschutz.'] } },
  { id: 'bmprot', key: 'k_bmprot', name: 'Das Protein-Pulver', reward: 3800,
    giver: { name: 'Fitnesstrainer Tariq Haddad', x: at('bmprot').g[0], z: at('bmprot').g[1], rot: 0, cols: COLS('#118ab2', '#8d5524', '#111111', '#073b4c'), o: {} },
    intro: ['„MegaMuscle 90“ – angeblich 90 % Eiweiß. Viele Jugendliche in meinem Gym kaufen das Zeug für viel Geld. Ein Kollege sagt, da ist kaum echtes Eiweiß drin, sondern billige Zusätze.',
      'Der Verkäufer dealt am Boardwalk. Schnapp ihn dir, und dann testen wir das Pulver. Und ehrlich: Die meisten von euch brauchen gar kein Pulver.'],
    startOpt: 'Ich schnapp ihn mir.',
    steps: [
      { x: at('bmprot').s[0][0], z: at('bmprot').s[0][1], sign: ['MEGAMUSCLE', 'Supplements'], label: 'Verkäufer stellen', goal: 'Stell den MegaMuscle-Verkäufer',
        doc: 'Im Rucksack: ein Spickzettel über Proteine. Ordne die Begriffe zu.',
        pz: () => assign('Protein-Begriffe', 'RÄTSEL · PROTEINE', 'Ordne zu.', kl() ? ['Baustein', 'Kette', 'Nachweis'] : ['Primärstruktur', 'Sekundärstruktur', 'Tertiärstruktur'],
          kl() ? [['Aminosäure', 1], ['viele Aminosäuren hintereinander', 2], ['Eiweiß', 2], ['Biuret wird violett', 3]]
            : [['Reihenfolge der Aminosäuren', 1], ['α-Helix', 2], ['β-Faltblatt', 2], ['räumliche Gesamtfaltung einer Kette', 3], ['Disulfidbrücken zwischen weit entfernten Abschnitten', 3]],
          'Richtig!', kl() ? 'Die Aminosäure ist der Baustein.' : 'Die Reihenfolge ist die Primärstruktur.') },
      { x: at('bmprot').s[1][0], z: at('bmprot').s[1][1], sign: ['SPORTMEDIZIN', 'Labor'], label: 'Pulver testen', goal: 'Teste das Pulver im Labor der Sportmedizin',
        doc: 'Die Ärztin: „Was passiert beim Braten eines Eis mit den Proteinen?“',
        pz: () => order('Denaturierung', 'RÄTSEL · EIKLAR', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Eiklar ist flüssig und durchsichtig', 'Die Pfanne wird heiß', 'Die Eiweiß-Ketten verlieren ihre Form', 'Die Ketten verkleben miteinander', 'Das Eiklar wird weiß und fest']
          : ['Native Proteine in gefalteter Form gelöst', 'Wärmezufuhr erhöht die Molekülbewegung', 'Wasserstoffbrücken brechen, Faltung geht verloren', 'Entfaltete Ketten verklumpen (Koagulation)', 'Eiklar wird fest und undurchsichtig – irreversibel'],
          ['Die Aminosäuren werden zu Zucker'], 'Richtig!', 'Zuerst ist das Eiklar flüssig.') },
    ],
    back: 'Ist Eiweiß drin?', backOpt: 'Kaum. Hören Sie zu …',
    quiz: { profi: ['bmp1', 'bmp2', 'bmp3', 'bmp4', 'bmp5'], klein: ['bmp1', 'bmp2', 'bmp3', 'bmp4_k', 'bmp5_k'] },
    outro: 'MegaMuscle 90 enthielt nur 35 % echtes Eiweiß – der Rest waren billige Aminosäuren und Zucker. Das Pulver ist vom Markt. Und die Jungs im Gym essen jetzt lieber Quark.',
    merk: { profi: ['Proteine: Aminosäuren über Peptidbindungen verknüpft; Struktur: primär → sekundär → tertiär → quartär.', 'Denaturierung (Hitze, Säure, Schwermetalle): Verlust der räumlichen Struktur, Primärstruktur bleibt.',
      'Biuret-Probe: Peptidbindungen + Cu²⁺ → violett; freie Aminosäuren reagieren nicht.', 'Amino-Spiking täuscht Stickstoff-Messungen (Kjeldahl).'],
    klein: ['Eiweiß besteht aus Ketten von Aminosäuren.', 'Biuret-Reagenz wird bei Eiweiß violett.',
      'Hitze denaturiert Eiweiß – es wird fest (Spiegelei).', 'Eiweiß ist ein Baustoff; Pulver ist meist unnötig.'] } },
  { id: 'bmglyk', key: 'k_bmglyk', name: 'Der Teig-Saboteur', reward: 4000,
    giver: { name: 'Bäckermeisterin Hanne Wolters', x: at('bmglyk').g[0], z: at('bmglyk').g[1], rot: 0, cols: COLS('#ffffff', '#f1c27d', '#c9a46a', '#6c757d'), o: { longHair: true } },
    intro: ['Seit einer Woche geht mein Teig nicht mehr auf – die Brötchen sind flach wie Pfannkuchen. Und die Großbäckerei nebenan wirbt plötzlich mit „Die einzigen fluffigen Brötchen der Stadt“.',
      'Ich glaube, jemand tauscht nachts meine Zutaten aus. Schleich dich in die Großbäckerei und schau nach. Dann testen wir, was Hefe eigentlich zum Leben braucht.'],
    startOpt: 'Ich schau mich um.',
    steps: [
      { x: at('bmglyk').s[0][0], z: at('bmglyk').s[0][1], sign: ['MEGABACK', 'Großbäckerei'], label: 'In die Großbäckerei', goal: 'Schleich dich in die Großbäckerei',
        doc: 'Auf einem Zettel: „Was die Hefe braucht“. Ordne zu.',
        pz: () => assign('Gärung', 'RÄTSEL · HEFE', 'Was gehört wohin?', ['Ausgangsstoff', 'Produkt'],
          kl() ? [['Zucker', 1], ['Traubenzucker', 1], ['Kohlenstoffdioxid (Gas)', 2], ['Alkohol', 2]]
            : [['Glucose', 1], ['ADP + Pᵢ', 1], ['NAD⁺', 1], ['Ethanol', 2], ['CO₂', 2], ['ATP', 2]],
          'Richtig!', 'Zucker ist der Ausgangsstoff.') },
      { x: at('bmglyk').s[1][0], z: at('bmglyk').s[1][1], sign: ['BÄCKEREI WOLTERS', 'Backstube'], label: 'In die Backstube', goal: 'Teste in der Backstube die Hefe',
        doc: 'Hanne: „Was passiert mit einem Zuckermolekül in der Hefezelle ohne Sauerstoff?“',
        pz: () => order('Von Glucose zu Alkohol', 'RÄTSEL · GLYKOLYSE & GÄRUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Hefe nimmt Zucker auf', 'Zucker wird in zwei Hälften gespalten', 'Dabei gewinnt die Hefe etwas Energie', 'Die Hälften werden zu Alkohol und Gas', 'Das Gas lässt den Teig aufgehen']
          : ['Glucose wird unter ATP-Einsatz aktiviert', 'Spaltung in zwei C₃-Körper', 'Oxidation: NADH und ATP entstehen → 2 Pyruvat', 'Decarboxylierung: Pyruvat → Acetaldehyd + CO₂', 'Acetaldehyd + NADH → Ethanol + NAD⁺'],
          ['Sauerstoff wird zu Zucker'], 'Richtig!', 'Zuerst wird Zucker aufgenommen.') },
    ],
    back: 'Was ist mit meinem Teig?', backOpt: 'Sabotage. Hören Sie zu …',
    quiz: { profi: ['bmg1', 'bmg2', 'bmg3', 'bmg4', 'bmg5'], klein: ['bmg1', 'bmg2', 'bmg3', 'bmg4_k', 'bmg5_k'] },
    outro: 'Ein Lehrling der Großbäckerei hat nachts den Zucker in meinem Lager gegen Süßstoff getauscht. Die Polizei ermittelt, und meine Brötchen sind wieder fluffig. Du hast die Akte „Biomoleküle“ geschafft!',
    merk: { profi: ['Glykolyse (Cytoplasma): Glucose → 2 Pyruvat; netto 2 ATP, 2 NADH; ohne O₂.', 'Alkoholische Gärung: Pyruvat → Acetaldehyd + CO₂ → Ethanol (regeneriert NAD⁺).',
      'Milchsäuregärung (Muskel, Joghurt): Pyruvat → Laktat.', 'Mit O₂: Citratzyklus und Atmungskette → viel mehr ATP.'],
    klein: ['Hefe vergärt Zucker zu Gas und Alkohol – das Gas lockert den Teig.', 'Süßstoff kann die Hefe nicht vergären.',
      'Im Muskel entsteht bei Sauerstoffmangel Milchsäure.', 'Gärung liefert wenig Energie, aber ohne Sauerstoff.'] } },
];
