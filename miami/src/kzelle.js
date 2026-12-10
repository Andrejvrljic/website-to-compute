// Akte Zellbiologie (Biologie, NRW: Sek I „Zelle“ und EF „Zellbiologie“): Mikroskop & Zelltypen, Zellorganellen, Biomembran, Diffusion & Osmose.
// Krimi-Stil: Fleisch im Veggie-Burger, Schmuggel-Spedition „Golgi Logistics“, Dealer mit „CellPass“-Pulver, Salzwasser-Sabotage auf dem Gemüsemarkt.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Zellbiologie', 'zelle'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('zelle');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Mikroskop & Zelltypen
  zm1: q(B, 'Okular 10×, Objektiv 40× – wie stark ist die Gesamtvergrößerung?', ['*400-fach', '50-fach', '4000-fach'], 'Gesamtvergrößerung = Okularvergrößerung × Objektivvergrößerung.'),
  zm2: q(B, 'Woran erkennst du unter dem Mikroskop sicher eine Pflanzenzelle?', ['*An der Zellwand (und oft an Chloroplasten und großer Vakuole)', 'Am Zellkern', 'An der Zellmembran'], 'Zellkern, Zellmembran und Zellplasma haben Tier- und Pflanzenzellen beide.'),
  zm3: q(B, 'Was haben alle Lebewesen gemeinsam?', ['*Sie bestehen aus Zellen.', 'Sie haben Chloroplasten.', 'Sie haben eine Zellwand.'], 'Die Zelle ist die kleinste Einheit des Lebens – vom Bakterium bis zum Wal.'),
  zm4: q(P, 'Was unterscheidet Bakterien (Prokaryoten) von Pflanzen- und Tierzellen (Eukaryoten)?', ['*Bakterien haben keinen Zellkern: Ihre DNA liegt frei im Cytoplasma.', 'Bakterien haben keine DNA.', 'Bakterien haben mehr Mitochondrien.'], 'Prokaryoten: kein Zellkern, keine membranumhüllten Organellen, kleinere 70S-Ribosomen.'),
  zm5: q(P, 'Warum sieht man Ribosomen nicht im Lichtmikroskop?', ['*Sie sind kleiner als die Auflösungsgrenze von etwa 0,2 µm – dafür braucht man ein Elektronenmikroskop.', 'Sie sind durchsichtig und lassen sich nicht färben.', 'Sie bewegen sich zu schnell.'], 'Die Auflösung ist durch die Wellenlänge des Lichts begrenzt; Elektronen erlauben viel feinere Details.'),
  zm4_k: q(Kl, 'Wozu legt man ein Deckglas auf das Präparat?', ['*Damit die Probe flach und gleichmäßig liegt und nicht austrocknet', 'Damit sie bunter aussieht', 'Damit sie größer wird'], 'Luftblasen vermeidet man, indem man das Deckglas schräg auflegt.'),
  zm5_k: q(Kl, 'Warum färbt man Zellen beim Mikroskopieren oft an (z. B. mit Methylenblau)?', ['*Damit man den Zellkern und andere Teile besser erkennt', 'Damit die Zellen wachsen', 'Damit die Zellen sterben'], 'Viele Zellteile sind fast durchsichtig – Farbstoff macht sie sichtbar.'),
  // 2 · Zellorganellen
  zo1: q(B, 'Wo liegt in einer Pflanzen- oder Tierzelle die Erbinformation (DNA)?', ['*Im Zellkern', 'In der Zellmembran', 'In der Vakuole'], 'Der Zellkern ist die Steuerzentrale der Zelle.'),
  zo2: q(B, 'Welche Aufgabe haben die Mitochondrien?', ['*Sie gewinnen durch Zellatmung Energie aus Nährstoffen.', 'Sie stellen Chlorophyll her.', 'Sie speichern Wasser.'], 'Die Energie wird als ATP bereitgestellt – die „Kraftwerke der Zelle“.'),
  zo3: q(B, 'Warum haben Muskelzellen besonders viele Mitochondrien?', ['*Weil sie besonders viel Energie verbrauchen', 'Weil sie besonders groß sind', 'Weil sie keine Zellkerne haben'], 'Auch Herzmuskelzellen sind voll davon.'),
  zo4: q(P, 'Welche Beobachtung stützt die Endosymbiontentheorie?', ['*Mitochondrien und Chloroplasten haben eigene ringförmige DNA, 70S-Ribosomen und eine Doppelmembran.', 'Mitochondrien kommen nur in Pflanzen vor.', 'Der Zellkern hat keine Membran.'], 'Sie stammen vermutlich von Bakterien ab, die von einer Vorläuferzelle aufgenommen wurden.'),
  zo5: q(P, 'Welchen Vorteil hat die Kompartimentierung der Zelle durch Membranen?', ['*In getrennten Räumen können unterschiedliche Reaktionen gleichzeitig unter passenden Bedingungen ablaufen.', 'Die Zelle wird dadurch schwerer.', 'Die Zelle braucht dann keine Energie mehr.'], 'Beispiel: Im Lysosom herrscht ein saurer pH, im Cytoplasma ein neutraler.'),
  zo4_k: q(Kl, 'Was passiert in den Chloroplasten?', ['*Fotosynthese: Mit Lichtenergie wird Traubenzucker hergestellt.', 'Die Zellteilung', 'Die Verdauung'], 'Der grüne Farbstoff Chlorophyll fängt das Licht ein.'),
  zo5_k: q(Kl, 'Welche Aufgabe hat die Zellmembran?', ['*Sie grenzt die Zelle ab und kontrolliert, welche Stoffe hinein und hinaus gelangen.', 'Sie macht die Pflanze grün.', 'Sie speichert die Erbinformation.'], 'Wie ein Türsteher an einem Club.'),
  // 3 · Biomembran
  zb1: q(B, 'Woraus besteht eine Zellmembran hauptsächlich?', ['*Aus einer Doppelschicht aus Lipiden (Fettmolekülen) mit eingelagerten Proteinen', 'Aus Cellulose', 'Aus Zucker und Salz'], 'Die Lipide bilden die Schicht, die Proteine dienen als Kanäle, Transporter oder Erkennungsstellen.'),
  zb2: q(B, 'Was ist Diffusion?', ['*Teilchen verteilen sich von selbst vom Ort hoher zum Ort niedriger Konzentration.', 'Teilchen werden mit Energie in die Zelle gepumpt.', 'Teilchen bleiben immer an ihrem Platz.'], 'Beispiel: Ein Tropfen Tinte verteilt sich ohne Umrühren im Wasser.'),
  zb3: q(B, 'Warum gelangt Sauerstoff einfach durch die Zellmembran?', ['*Er ist sehr klein und ungeladen.', 'Weil er eine eigene Tür hat.', 'Weil die Zelle ihn hineinpumpt.'], 'Kleine, ungeladene Teilchen wie O₂ und CO₂ diffundieren direkt durch die Lipidschicht.'),
  zb4: q(P, 'Was kennzeichnet aktiven Transport, z. B. durch die Natrium-Kalium-Pumpe?', ['*Transport gegen das Konzentrationsgefälle unter ATP-Verbrauch', 'Transport mit dem Konzentrationsgefälle ohne Energie', 'Transport nur von Wasser'], 'Pro ATP werden 3 Na⁺ hinaus- und 2 K⁺ hineintransportiert.'),
  zb5: q(P, 'Was beschreibt das Flüssig-Mosaik-Modell (Fluid-Mosaic-Modell)?', ['*Lipide und viele Proteine können sich in der Membranebene seitlich bewegen; die Proteine sind wie ein Mosaik eingelagert.', 'Die Membran ist starr wie eine Mauer.', 'Die Proteine liegen nur außen auf der Membran.'], 'Singer und Nicolson, 1972.'),
  zb4_k: q(Kl, 'Welcher Vergleich passt am besten zur Zellmembran?', ['*Ein Türsteher, der nur bestimmte Gäste hineinlässt', 'Eine dicke Betonmauer ohne Tür', 'Ein offenes Scheunentor'], 'Fachwort: Die Membran ist selektiv permeabel (wählerisch durchlässig).'),
  zb5_k: q(Kl, 'Welche Zellen haben eine Zellmembran?', ['*Alle Zellen – auch Pflanzenzellen, dort liegt sie innen an der Zellwand.', 'Nur Tierzellen', 'Nur Pflanzenzellen'], 'Die Zellwand gibt Halt, die Membran kontrolliert den Stoffaustausch.'),
  // 4 · Diffusion & Osmose
  zs1: q(B, 'Was ist Osmose?', ['*Die Diffusion von Wasser durch eine wählerisch durchlässige Membran', 'Das Auflösen von Salz in Wasser', 'Das Verdunsten von Wasser'], 'Wasser strömt dabei zur Seite mit der höheren Konzentration gelöster Teilchen.'),
  zs2: q(B, 'Warum wird Salat mit Salz-Dressing schnell schlapp?', ['*Außen ist die Salzkonzentration höher – Wasser strömt aus den Zellen heraus.', 'Das Salz frisst die Zellen auf.', 'Das Dressing ist zu kalt.'], 'Darum gibt man das Dressing erst kurz vor dem Essen dazu.'),
  zs3: q(B, 'Warum platzen reife Kirschen nach starkem Regen oft auf?', ['*Wasser strömt durch Osmose in die zuckerreichen Früchte, sie quellen auf.', 'Der Regen ist sauer.', 'Die Kirschen werden kälter.'], 'Im Fruchtfleisch ist viel Zucker gelöst – das zieht Wasser an.'),
  zs4: q(P, 'Warum enthalten Infusionen 0,9 % Kochsalz statt reinem Wasser?', ['*Die Lösung ist isotonisch zum Blut – reines Wasser würde in die roten Blutkörperchen strömen, bis sie platzen.', 'Salz macht die Infusion haltbarer.', 'Damit sie besser schmeckt.'], 'Hypotonisch → Wassereinstrom (Hämolyse); hypertonisch → die Zellen schrumpfen.'),
  zs5: q(P, 'Warum platzen Pflanzenzellen in reinem Wasser nicht?', ['*Die Zellwand hält dem Turgordruck stand.', 'Pflanzenzellen nehmen kein Wasser auf.', 'Die Vakuole gibt das Wasser sofort wieder ab.'], 'Der Turgor macht krautige Pflanzen und Salat knackig.'),
  zs4_k: q(Kl, 'Warum sollte man kein Meerwasser trinken?', ['*Es ist salziger als der Körper und entzieht den Zellen Wasser.', 'Weil es zu kalt ist.', 'Weil darin Fische schwimmen.'], 'Man würde mehr Wasser verlieren, als man trinkt.'),
  zs5_k: q(Kl, 'Was passiert, wenn man Zucker über geschnittene Erdbeeren streut?', ['*Nach einiger Zeit tritt Saft aus – Wasser wandert aus den Zellen.', 'Die Erdbeeren werden größer.', 'Gar nichts.'], 'Das gleiche passiert mit Gurkenscheiben und Salz.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const ZELLE = [
  { id: 'zmikro', key: 'k_zmikro', name: 'Der Veggie-Schwindel', reward: 3000,
    giver: { name: 'Lebensmittelkontrolleurin Hanna Brandt', x: at('zmikro').g[0], z: at('zmikro').g[1], rot: 0, cols: COLS('#ffffff', '#f1c27d', '#a0522d', '#264653'), o: { longHair: true, clipboard: true } },
    intro: ['„Green Patty“ verkauft angeblich Burger aus 100 % Spinat und Kartoffel. Ein Ex-Koch sagt: Da ist billiges Hackfleisch drin. Und die letzten zwei Kontrolleure wurden „überredet“ – mit Bargeld.',
      'Hol mir Proben aus der Küche. Der Koch passt auf wie ein Wachhund. Danach schauen wir uns die Zellen im Labor an – Zellen lügen nicht.'],
    startOpt: 'Ich hol die Proben.',
    steps: [
      { x: at('zmikro').s[0][0], z: at('zmikro').s[0][1], sign: ['GREEN PATTY', '100 % Veggie?'], label: 'Proben holen', goal: 'Hol Burger-Proben aus der Küche von Green Patty',
        doc: 'Im Büro von Green Patty hängt eine Schautafel für Azubis – jemand hat die Zuordnung verdreht. Bring sie in Ordnung.',
        pz: () => kl()
          ? assign('Pflanzenzelle oder beide?', 'RÄTSEL · ZELLTYPEN', 'Was hat nur die Pflanzenzelle, was haben beide?', ['nur Pflanzenzelle', 'Pflanzen- und Tierzelle'],
            [['Zellwand', 1], ['Chloroplasten', 1], ['große Vakuole', 1], ['Zellkern', 2], ['Zellmembran', 2], ['Zellplasma', 2]],
            'Richtig! Findest du im Burger Zellen ohne Zellwand, ist Fleisch drin.', 'Den Zellkern haben beide.')
          : assign('Pflanze, Tier oder beide?', 'RÄTSEL · ZELLTYPEN', 'Ordne die Merkmale zu.', ['nur Pflanzenzelle', 'nur Tierzelle', 'beide'],
            [['Zellwand aus Cellulose', 1], ['Chloroplasten', 1], ['Zentralvakuole', 1], ['Zentriolen', 2], ['Glykogen als Speicherstoff', 2], ['Mitochondrien', 3], ['Zellkern mit Kernhülle', 3], ['Ribosomen', 3]],
            'Richtig! Pflanzen speichern Stärke, Tiere Glykogen – noch ein Hinweis fürs Labor.', 'Mitochondrien haben beide.') },
      { x: at('zmikro').s[1][0], z: at('zmikro').s[1][1], sign: ['LEBENSMITTELLABOR', 'Verbraucherschutz'], label: 'Ins Labor', goal: 'Untersuche die Proben unter dem Mikroskop',
        doc: 'Die Laborantin: „Bevor du an mein teures Mikroskop gehst – in welcher Reihenfolge arbeitest du?“',
        pz: () => kl()
          ? order('Richtig mikroskopieren', 'RÄTSEL · MIKROSKOP', 'Bring die Schritte in die richtige Reihenfolge.', ['Präparat auf den Objekttisch legen', 'Kleinstes Objektiv einstellen', 'Mit dem Grobtrieb scharf stellen', 'Mit dem Feintrieb nachschärfen', 'Erst dann zum größeren Objektiv wechseln'],
            ['Mit dem größten Objektiv anfangen'], 'Richtig! So findest du die Zellen schnell und zerkratzt nichts.', 'Zuerst muss das Präparat auf den Tisch.')
          : order('Ein Präparat herstellen', 'RÄTSEL · MIKROSKOP', 'Bring die Schritte in die richtige Reihenfolge.', ['Einen Wassertropfen auf den Objektträger geben', 'Eine hauchdünne Probe hineinlegen', 'Das Deckglas schräg auflegen – ohne Luftblasen', 'Mit Methylenblau anfärben (Durchsaugmethode)', 'Mit der kleinsten Vergrößerung beginnen und scharf stellen'],
            ['Die Probe möglichst dick schneiden'], 'Richtig! Ein sauberes Präparat – jetzt sieht man jede Zellwand.', 'Am Anfang steht der Wassertropfen.') },
    ],
    back: 'Was ist im Burger?', backOpt: 'Nicht nur Spinat. Hören Sie zu …',
    quiz: { profi: ['zm1', 'zm2', 'zm3', 'zm4', 'zm5'], klein: ['zm1', 'zm2', 'zm3', 'zm4_k', 'zm5_k'] },
    outro: 'Green Patty ist geschlossen, der Chef muss Strafe zahlen – und die bestochenen Kontrolleure gleich mit. Du hast bewiesen: Unter dem Mikroskop fliegt jeder Schwindel auf.',
    after: () => K.askTrack('zelle'),
    merk: { profi: ['Gesamtvergrößerung = Okular × Objektiv; Auflösungsgrenze Lichtmikroskop ≈ 0,2 µm.', 'Nur Pflanzenzelle: Cellulose-Zellwand, Chloroplasten (Plastiden), Zentralvakuole, Stärke als Speicher.',
      'Tierzelle: keine Zellwand, Zentriolen, Glykogen als Speicher. Beide: Kern, Mitochondrien, ER, Golgi, Ribosomen, Membran.', 'Prokaryoten: kein Zellkern (Nucleoid), keine membranumhüllten Organellen, 70S-Ribosomen.'],
    klein: ['Alle Lebewesen bestehen aus Zellen.', 'Gesamtvergrößerung = Okular × Objektiv.', 'Nur Pflanzenzellen haben Zellwand, Chloroplasten und eine große Vakuole.',
      'Zellkern, Zellmembran und Zellplasma haben Tier- und Pflanzenzellen.'] } },
  { id: 'zorgan', key: 'k_zorgan', name: 'Golgi Logistics', reward: 3200,
    giver: { name: 'Zollfahnder Marco Esposito', x: at('zorgan').g[0], z: at('zorgan').g[1], rot: 0, cols: COLS('#1d3557', '#e0ac69', '#222222', '#343a40'), o: { clipboard: true } },
    intro: ['„Don Golgi“ betreibt eine Spedition in Hialeah. Offiziell Bananen, in Wahrheit gefälschte Markenuhren. Sein Laden läuft wie eine Zelle: Chefbüro, Kraftwerk, Fließband, Versand – jeder Raum hat genau eine Aufgabe.',
      'Schleich dich in die Halle und finde heraus, wie die Ware durch den Laden wandert. Dann knacken wir sein System im Zollbüro.'],
    startOpt: 'Ich schleich mich rein.',
    steps: [
      { x: at('zorgan').s[0][0], z: at('zorgan').s[0][1], sign: ['GOLGI LOGISTICS', 'Import · Export'], label: 'Einschleichen', goal: 'Schleich dich in die Halle von Golgi Logistics',
        doc: 'An der Wand: Don Golgis Organigramm – mit Zellbegriffen als Codenamen. Welche Abteilung ist was?',
        pz: () => kl()
          ? assign('Wer macht was in der Zelle?', 'RÄTSEL · ZELLBESTANDTEILE', 'Ordne die Aufgabe zu.', ['Steuerzentrale', 'Kraftwerk', 'Solaranlage', 'Türsteher', 'Lager'],
            [['Zellkern', 1], ['Mitochondrium', 2], ['Chloroplast', 3], ['Zellmembran', 4], ['Vakuole', 5]],
            'Richtig! Don Golgis Halle ist eine Zelle in groß.', 'Der Zellkern steuert alles.')
          : assign('Organellen und ihre Aufgaben', 'RÄTSEL · ZELLORGANELLEN', 'Ordne die Aufgabe zu.', ['Steuerung (DNA)', 'Energie (ATP)', 'Proteinherstellung', 'Verpacken & Versenden', 'Abbau'],
            [['Zellkern', 1], ['Mitochondrium', 2], ['Ribosomen', 3], ['Raues ER', 3], ['Golgi-Apparat', 4], ['Transportvesikel', 4], ['Lysosom', 5]],
            'Richtig! Und die Ware nimmt genau den Weg der Proteine.', 'Die DNA liegt im Zellkern.') },
      { x: at('zorgan').s[1][0], z: at('zorgan').s[1][1], sign: ['ZOLLBÜRO', 'Hafen Nice City'], label: 'Ins Zollbüro', goal: 'Rekonstruiere im Zollbüro den Weg durch die Zelle',
        doc: 'Esposito: „Für die Staatsanwaltschaft brauchen wir die Kette lückenlos.“',
        pz: () => kl()
          ? order('Vom Menschen zum Zellbestandteil', 'RÄTSEL · EBENEN', 'Ordne vom Größten zum Kleinsten.', ['Mensch', 'Organ (Herz)', 'Gewebe (Herzmuskel)', 'Zelle (Muskelzelle)', 'Zellbestandteil (Mitochondrium)'],
            ['Ökosystem'], 'Richtig! Jedes Organ besteht aus Geweben, jedes Gewebe aus Zellen.', 'Ganz oben steht der Mensch.')
          : order('Der Weg eines Exportproteins', 'RÄTSEL · ENDOMEMBRANSYSTEM', 'Bring die Stationen in die richtige Reihenfolge.', ['Ribosom am rauen ER bildet das Protein', 'Das Protein gelangt ins ER-Lumen', 'Ein Transportvesikel schnürt sich ab', 'Der Golgi-Apparat verändert und sortiert das Protein', 'Ein Sekretvesikel wandert zur Zellmembran', 'Exocytose: Das Protein wird ausgeschüttet'],
            ['Das Lysosom verschickt das Protein'], 'Richtig! Genau so läuft die Ware bei Don Golgi – vom Fließband bis zur Laderampe.', 'Es beginnt am Ribosom.') },
    ],
    back: 'Wie läuft Don Golgis Laden?', backOpt: 'Wie eine Zelle. Hören Sie zu …',
    quiz: { profi: ['zo1', 'zo2', 'zo3', 'zo4', 'zo5'], klein: ['zo1', 'zo2', 'zo3', 'zo4_k', 'zo5_k'] },
    outro: 'Razzia bei Golgi Logistics: 4000 falsche Uhren beschlagnahmt, Don Golgi in U-Haft. Ohne deine Skizze hätten wir die Laderampe nie gefunden.',
    merk: { profi: ['Zellkern: DNA, Steuerung; Ribosomen: Proteinsynthese; raues ER: Synthese und Transport von Proteinen.', 'Golgi-Apparat: Proteine verändern, sortieren, in Vesikel verpacken → Exocytose.',
      'Mitochondrien: Zellatmung (ATP); Lysosomen: Abbau; Chloroplasten: Fotosynthese.', 'Kompartimentierung; Endosymbiontentheorie: Mitochondrien/Chloroplasten mit eigener DNA und Doppelmembran.'],
    klein: ['Zellkern = Steuerzentrale mit der Erbinformation.', 'Mitochondrien = Kraftwerke (Energie aus Nährstoffen).', 'Chloroplasten = Fotosynthese (nur Pflanzen).',
      'Ebenen: Organismus → Organ → Gewebe → Zelle → Zellbestandteil.'] } },
  { id: 'zmembran', key: 'k_zmembran', name: 'Der Membran-Dealer', reward: 3400,
    giver: { name: 'Apothekerin Dr. Amara Nwosu', x: at('zmembran').g[0], z: at('zmembran').g[1], rot: 0, cols: COLS('#ffffff', '#5c3a21', '#111111', '#2a9d8f'), o: { longHair: true, clipboard: true } },
    intro: ['Am Strand verkauft „Slick Rick“ ein Pulver namens „CellPass“: Es soll „direkt in jede Zelle schießen“ und Muskeln über Nacht wachsen lassen. Meine Kunden geben dafür ihr ganzes Taschengeld aus.',
      'Schnapp dir Rick und hör dir an, was er erzählt. In meiner Apotheke bauen wir dann eine Zellmembran nach – und testen, was wirklich hindurchkommt.'],
    startOpt: 'Ich schnapp mir Rick.',
    steps: [
      { x: at('zmembran').s[0][0], z: at('zmembran').s[0][1], sign: ['SLICK RICK', 'CellPass – 50 $'], label: 'Rick schnappen', goal: 'Schnapp dir Slick Rick',
        doc: 'Auf Ricks Werbeflyer: „Alles kommt in die Zelle – mit CellPass!“ Stimmt das? Ordne zu.',
        pz: () => kl()
          ? assign('Wie kommt was in die Zelle?', 'RÄTSEL · MEMBRAN', 'Ordne zu.', ['einfach durch die Fettschicht', 'nur durch eine „Tür“ (Protein)', 'kommt nicht durch'],
            [['Sauerstoff', 1], ['Kohlenstoffdioxid', 1], ['Traubenzucker', 2], ['Salz-Teilchen (Ionen)', 2], ['Rickys riesiges CellPass-Eiweiß', 3]],
            'Richtig! Große Eiweiße kommen nicht einfach durch – Ricks Pulver ist Betrug.', 'Kleine Gase kommen durch.')
          : assign('Transportwege durch die Biomembran', 'RÄTSEL · MEMBRANTRANSPORT', 'Ordne zu.', ['freie Diffusion durch die Lipidschicht', 'nur über Transportproteine', 'nur durch Endocytose'],
            [['O₂', 1], ['CO₂', 1], ['Glukose', 2], ['Na⁺-Ionen', 2], ['K⁺-Ionen gegen das Gefälle', 2], ['Großes Protein („CellPass“)', 3]],
            'Richtig! Ein Protein-Pulver schießt nicht „direkt in die Zelle“ – es wird im Darm ohnehin erst in Aminosäuren zerlegt.', 'O₂ ist klein und unpolar.') },
      { x: at('zmembran').s[1][0], z: at('zmembran').s[1][1], sign: ['APOTHEKE', 'Dr. Nwosu'], label: 'In die Apotheke', goal: 'Bau in der Apotheke ein Membranmodell',
        doc: 'Dr. Nwosu: „Für die Verbraucherzentrale: Mach die Sache anschaulich.“',
        pz: () => kl()
          ? order('Wie kommt der Zucker in die Zelle?', 'RÄTSEL · MEMBRAN', 'Bring die Schritte in die richtige Reihenfolge.', ['Traubenzucker schwimmt im Blut', 'Er erreicht die Zellmembran', 'Ein Tür-Protein lässt ihn hindurch', 'Der Zucker ist im Zellplasma', 'Mitochondrien gewinnen daraus Energie'],
            ['Der Zucker bohrt sich durch die Membran'], 'Richtig! Ohne Tür-Protein kein Zucker in der Zelle.', 'Am Anfang ist der Zucker im Blut.')
          : order('Wer kommt am leichtesten durch?', 'RÄTSEL · PERMEABILITÄT', 'Ordne von „durchdringt die Lipiddoppelschicht am leichtesten“ bis „am schwersten“.', ['O₂ und CO₂ (klein, unpolar)', 'H₂O (klein, polar)', 'Glukose (groß, polar)', 'Na⁺- und Cl⁻-Ionen (geladen)'],
            ['Zellwand aus Cellulose'], 'Richtig! Je größer und je stärker geladen, desto mehr braucht es Kanäle oder Transporter.', 'Ganz vorne stehen die kleinen Gase.') },
    ],
    back: 'Wirkt Ricks Pulver?', backOpt: 'Kein bisschen. Hören Sie zu …',
    quiz: { profi: ['zb1', 'zb2', 'zb3', 'zb4', 'zb5'], klein: ['zb1', 'zb2', 'zb3', 'zb4_k', 'zb5_k'] },
    outro: 'Slick Rick musste allen ihr Geld zurückgeben, und die Verbraucherzentrale warnt jetzt vor „CellPass“. Meine Kunden kaufen wieder ganz normales Essen. Danke!',
    merk: { profi: ['Biomembran: Phospholipid-Doppelschicht (hydrophile Köpfe außen, hydrophobe Schwänze innen) mit Proteinen – Flüssig-Mosaik-Modell.', 'Freie Diffusion: kleine, unpolare Teilchen (O₂, CO₂).',
      'Erleichterte Diffusion über Kanäle/Carrier (Ionen, Glukose, Wasser über Aquaporine) – mit dem Gefälle, ohne ATP.', 'Aktiver Transport gegen das Gefälle mit ATP (Na⁺/K⁺-Pumpe); große Teilchen: Endo-/Exocytose.'],
    klein: ['Die Zellmembran ist eine doppelte Fettschicht mit Eiweißen darin.', 'Kleine Gase wie Sauerstoff kommen einfach hindurch.',
      'Zucker und Salz brauchen „Türen“ aus Eiweiß.', 'Diffusion: Teilchen verteilen sich von viel nach wenig.'] } },
  { id: 'zosmose', key: 'k_zosmose', name: 'Die Salz-Brüder', reward: 3600,
    giver: { name: 'Gemüsehändlerin Mama Lupe', x: at('zosmose').g[0], z: at('zosmose').g[1], rot: 0, cols: COLS('#e76f51', '#a0704a', '#cccccc', '#5c4a32'), o: { longHair: true } },
    intro: ['Seit zwei Wochen ist mein Salat jeden Morgen schlapp wie ein nasser Lappen. Die „Salz-Brüder“ vom Stand gegenüber sprühen nachts Salzwasser drauf. Sie wollen meinen Platz auf dem Markt.',
      'Zerleg ihre Sprühkanister! Danach gehst du ins Strandlabor der Uni – die sollen dir zeigen, warum Salz meine Salatköpfe so fertigmacht.'],
    startOpt: 'Ich kümmere mich um die Kanister.',
    steps: [
      { x: at('zosmose').s[0][0], z: at('zosmose').s[0][1], sign: ['SALZ-BRÜDER', 'Frisches Gemüse'], label: 'Kanister zerlegen', goal: 'Zerleg die Salzwasser-Kanister der Salz-Brüder',
        doc: 'Im Lager der Salz-Brüder: ein Notizblock mit Versuchen. Was passiert mit den Zellen?',
        pz: () => kl()
          ? assign('Prall oder schlapp?', 'RÄTSEL · OSMOSE', 'Was passiert mit den Zellen?', ['nehmen Wasser auf (prall)', 'verlieren Wasser (schlapp)'],
            [['Salat in Leitungswasser', 1], ['Salat mit Salz bestreut', 2], ['Gurkenscheibe mit Salz', 2], ['Rosinen in Wasser', 1], ['Erdbeeren mit Zucker', 2]],
            'Richtig! Wasser wandert immer dorthin, wo mehr gelöst ist.', 'In Leitungswasser wird Salat knackig.')
          : assign('Hypo-, iso- oder hypertonisch?', 'RÄTSEL · OSMOSE', 'Was passiert mit der Zelle?', ['Wassereinstrom', 'kein Netto-Wasserstrom', 'Wasserausstrom'],
            [['Pflanzenzelle in destilliertem Wasser', 1], ['Rotes Blutkörperchen in 0,9 % NaCl', 2], ['Salatblatt in 5 % NaCl', 3], ['Rotes Blutkörperchen in destilliertem Wasser', 1], ['Zwiebelzelle in 30 % Zuckerlösung', 3], ['Kartoffelgewebe in isotonischer Lösung', 2]],
            'Richtig! Die Salz-Brüder haben eine hypertonische Lösung versprüht.', 'Destilliertes Wasser ist hypotonisch.') },
      { x: at('zosmose').s[1][0], z: at('zosmose').s[1][1], sign: ['STRANDLABOR', 'Uni Nice City'], label: 'Ins Strandlabor', goal: 'Untersuche im Strandlabor die Osmose',
        doc: 'Die Doktorandin im Labor: „Erklär mir Schritt für Schritt, was im Salatblatt passiert.“',
        pz: () => kl()
          ? order('Warum der Salat schlapp wird', 'RÄTSEL · OSMOSE', 'Bring die Schritte in die richtige Reihenfolge.', ['Salzwasser landet auf dem Salatblatt', 'Außen ist mehr Salz gelöst als in den Zellen', 'Wasser wandert aus den Zellen nach draußen', 'Die Zellen werden schlaff', 'Das Blatt hängt schlapp herunter'],
            ['Das Salz macht die Zellen größer'], 'Richtig! Mama Lupes Salat wird in frischem Wasser wieder knackig.', 'Es beginnt mit dem Salzwasser.')
          : order('Plasmolyse und Deplasmolyse', 'RÄTSEL · OSMOSE', 'Bring die Schritte in die richtige Reihenfolge.', ['Die Zelle liegt in hypertonischer Salzlösung', 'Wasser strömt aus der Vakuole durch die Membranen nach außen', 'Die Vakuole schrumpft, der Turgor sinkt', 'Der Protoplast löst sich von der Zellwand (Plasmolyse)', 'In Wasser zurück: Deplasmolyse – die Zelle wird wieder prall'],
            ['Salz strömt in die Vakuole und bläht sie auf'], 'Richtig! Genau das passiert jede Nacht mit Lupes Salat.', 'Am Anfang steht die Salzlösung.') },
    ],
    back: 'Ist mein Salat zu retten?', backOpt: 'Mit frischem Wasser schon. Hören Sie zu …',
    quiz: { profi: ['zs1', 'zs2', 'zs3', 'zs4', 'zs5'], klein: ['zs1', 'zs2', 'zs3', 'zs4_k', 'zs5_k'] },
    outro: 'Die Salz-Brüder haben Marktverbot – und ich lege meinen Salat abends in frisches Wasser, dann ist er morgens knackig wie nie. Du hast die ganze Akte „Zellbiologie“ geschafft!',
    merk: { profi: ['Osmose: Diffusion von Wasser durch eine selektiv permeable Membran zur höheren Konzentration gelöster Teilchen.', 'Hypotonisch → Wassereinstrom (Turgor, bei Tierzellen evtl. Platzen); hypertonisch → Wasserausstrom (Plasmolyse); isotonisch → kein Netto-Strom.',
      'Plasmolyse ist umkehrbar (Deplasmolyse), solange die Zelle lebt.', 'Medizin: isotonische Infusion (0,9 % NaCl).'],
    klein: ['Osmose: Wasser wandert durch die Membran dorthin, wo mehr gelöst ist.', 'Salz oder Zucker außen → Zellen verlieren Wasser → schlapp.',
      'Klares Wasser außen → Zellen nehmen Wasser auf → prall.', 'Die Zellwand verhindert, dass Pflanzenzellen platzen.'] } },
];
