// Genetik-Kurs: neue Missionen Genetik 1–3 und 6–8 (Genetik 4 = mendel.js, Genetik 5 = genetik.js).
// Jede Mission: Auftraggeber an einem festen Startpunkt → 2 Schauplätze mit Rätseln → Wissensfragen beim Auftraggeber.
// Rätsel und Fragen gibt es in zwei Stufen: Profi (Oberstufe) und Kleinkrimineller (Sek I).
// Alle Personen und Firmen sind frei erfunden.
import * as THREE from 'three';
import * as UI from './ui.js';
import * as W from './world.js';
import * as E from './entities.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { showPuzzle } from './puzzle.js';
import { makeSign } from './build.js';
import * as A from './kact.js';
import { ACTS } from './kactdata.js';
import { mkQ, order, assign, strand, DNA, RNA } from './kbase.js';
import { NEURO } from './kneuro.js';
import { IMMUN } from './kimmun.js';
import { HORMON } from './khormon.js';
import { EVO } from './kevo.js';
import { OEKO } from './koeko.js';
import { INFO } from './kinfo.js';
import { STOFF } from './kstoff.js';
import { STROM } from './kstrom.js';
import { MECH } from './kmech.js';
import { ELEK } from './kelek.js';
import { KOERPER } from './kkoerper.js';
import { OPTIK } from './koptik.js';
import { SCHALL } from './kschall.js';
import { SINNE } from './ksinne.js';
import { ZELLE } from './kzelle.js';
import { LEBEN } from './kleben.js';
import { PFLANZE } from './kpflanze.js';
import { EXTRA } from './kextra.js';
import { ERW } from './kerw.js';
import { ELEKTRO } from './kelektro.js';
import { ERDE } from './kerde.js';
import { DRUCK } from './kdruck.js';
import { BIOMOL } from './kbiomol.js';
import { BEWAP } from './kbewap.js';
import { HGEN } from './khgen.js';
import { TIERE } from './ktiere.js';
import { KRAFTW } from './kkraftw.js';
import { FORENSIK } from './kforensik.js';
import { GEN45 } from './kgen45.js';
import { RADIO, initScene as radioScene, updateScene as radioUpdate } from './kradio.js';

const q = mkQ('Bio · Genetik', 'genetik');
const P = 'p', Kl = 'k', B = undefined;

// ======================= Wissensfragen =======================
const Q = {
  // --- G1 DNA-Aufbau (für alle) ---
  k_d1: q(B, 'Wofür steht die Abkürzung DNA?', ['*Desoxyribonukleinsäure', 'Doppel-Nuklein-Atom', 'Desoxyribose-Natrium-Amin'], 'DNA = Desoxyribonukleinsäure (englisch: deoxyribonucleic acid). Sie speichert die Erbinformation.'),
  k_d2: q(B, 'Welche Basen paaren sich in der DNA?', ['*A mit T und G mit C', 'A mit G und T mit C', 'A mit C und G mit T'], 'Komplementäre Basenpaarung: Adenin–Thymin (2 Wasserstoffbrücken), Guanin–Cytosin (3 Wasserstoffbrücken).'),
  k_d3: q(B, 'Wie nennt man die räumliche Form der DNA?', ['*Doppelhelix', 'Einzelstrang-Ring', 'Dreifach-Spirale'], 'Zwei gegenläufige Stränge sind wie eine verdrehte Strickleiter umeinander gewunden: die Doppelhelix.'),
  k_d4: q(B, 'Wo liegt die DNA in menschlichen Zellen hauptsächlich?', ['*Im Zellkern, verpackt in Chromosomen', 'In der Zellmembran', 'Im Blut außerhalb der Zellen'], 'Fast die gesamte DNA liegt im Zellkern (46 Chromosomen). Ein kleiner Teil steckt in den Mitochondrien.'),
  k_d5: q(B, 'Wer stellte 1953 das Doppelhelix-Modell der DNA vor?', ['*Watson und Crick – mit Röntgendaten von Rosalind Franklin', 'Gregor Mendel', 'Charles Darwin'], 'James Watson und Francis Crick nutzten dabei Röntgenbeugungsbilder von Rosalind Franklin.'),
  // --- G2 Replikation ---
  k_r1: q(P, 'Warum heißt die Replikation „semikonservativ“?', ['*Jede neue DNA enthält einen alten und einen neuen Strang.', 'Nur die Hälfte der DNA wird kopiert.', 'Die alte DNA bleibt ganz erhalten, die neue ist komplett neu.'], 'Nachgewiesen 1958 von Meselson und Stahl: Jeder Elternstrang dient als Vorlage und bleibt in einer der Tochter-DNAs erhalten.'),
  k_r2: q(P, 'In welche Richtung verlängert die DNA-Polymerase einen neuen Strang?', ["*Nur in 5'→3'-Richtung", "Nur in 3'→5'-Richtung", 'In beide Richtungen'], "Sie hängt neue Nukleotide nur an das 3'-Ende an. Deshalb entsteht der Folgestrang stückweise."),
  k_r3: q(P, 'Was sind Okazaki-Fragmente?', ['*Kurze Stücke des Folgestrangs, die später verknüpft werden', 'Fehler in der DNA', 'Teile der RNA-Polymerase'], 'Am Folgestrang arbeitet die Polymerase entgegen der Gabelrichtung in kurzen Abschnitten. Die Ligase verbindet sie.'),
  k_r4: q(P, 'Wozu braucht die DNA-Polymerase einen Primer?', ["*Sie kann keinen Strang neu beginnen, nur ein vorhandenes 3'-Ende verlängern.", 'Der Primer trennt die beiden Stränge.', 'Der Primer verknüpft die Fragmente.'], 'Die Primase setzt ein kurzes RNA-Startstück. Später wird es durch DNA ersetzt.'),
  k_r5: q(P, 'Wann im Zellzyklus wird die DNA repliziert?', ['*In der S-Phase der Interphase – vor der Mitose', 'In der Anaphase', 'Nach der Zellteilung in den Tochterzellen'], 'S steht für Synthese. Danach besteht jedes Chromosom aus zwei identischen Chromatiden.'),
  k_r1_k: q(Kl, 'Wann wird die DNA kopiert?', ['*Bevor sich eine Zelle teilt', 'Nachdem die Zelle gestorben ist', 'Nur bei der Befruchtung'], 'So bekommt jede Tochterzelle eine vollständige Kopie der Erbinformation.'),
  k_r2_k: q(Kl, 'Ein alter DNA-Strang lautet A T T G C. Welcher neue Strang wird daran gebaut?', ['*T A A C G', 'A T T G C', 'U A A C G'], 'A paart mit T, G mit C. (U gibt es nur in RNA.)'),
  k_r3_k: q(Kl, 'Woraus besteht jede neue DNA nach der Replikation?', ['*Aus einem alten und einem neuen Strang', 'Aus zwei neuen Strängen', 'Aus zwei alten Strängen'], 'Das nennt man semikonservativ: Eine Hälfte bleibt erhalten („konserviert“).'),
  k_r4_k: q(Kl, 'Wer baut den neuen DNA-Strang zusammen?', ['*Ein Enzym, die DNA-Polymerase', 'Die Ribosomen', 'Die Mitochondrien'], 'Enzyme sind Eiweiße, die Vorgänge in der Zelle steuern. Die DNA-Polymerase hängt passende Bausteine an.'),
  // --- G3 Mitose & Meiose ---
  k_z1: q(P, 'Was ist das Ergebnis einer Mitose?', ['*Zwei genetisch identische, diploide Tochterzellen', 'Vier haploide Keimzellen', 'Eine Zelle mit doppeltem Chromosomensatz'], 'Die Mitose verteilt die Schwesterchromatiden gleichmäßig – beide Tochterzellen haben dieselbe Erbinformation.'),
  k_z2: q(P, 'Was bedeutet „haploid“?', ['*Einfacher Chromosomensatz (beim Menschen 23 Chromosomen)', 'Doppelter Chromosomensatz (46)', 'Gar keine Chromosomen'], 'Keimzellen sind haploid (n). Bei der Befruchtung entsteht wieder ein diploider Satz (2n = 46).'),
  k_z3: q(P, 'In welcher Phase werden die homologen Chromosomen voneinander getrennt?', ['*Anaphase I der Meiose', 'Anaphase II der Meiose', 'Anaphase der Mitose'], 'Meiose I trennt die homologen Chromosomen (Reduktionsteilung), Meiose II die Schwesterchromatiden.'),
  k_z4: q(P, 'Warum ist das Crossing-over wichtig?', ['*Allele werden zwischen homologen Chromosomen neu kombiniert → genetische Vielfalt', 'Es verdoppelt die DNA.', 'Es repariert Mutationen.'], 'In der Prophase I tauschen homologe Chromosomen Abschnitte aus. Dazu kommt die zufällige Verteilung der Chromosomen.'),
  k_z5: q(P, 'Was ist Krebs aus Sicht der Zellbiologie?', ['*Zellen teilen sich unkontrolliert, weil die Kontrolle des Zellzyklus gestört ist', 'Zellen teilen sich zu langsam', 'Eine Infektion mit Pilzen'], 'Mutationen in Kontrollgenen setzen die „Bremsen“ des Zellzyklus außer Kraft. Mehr Zellteilung hilft also nicht gegen Krebs.'),
  k_z1_k: q(Kl, 'Wozu dient die Mitose?', ['*Wachstum und Ersatz von Zellen, z. B. bei der Wundheilung', 'Herstellung von Ei- und Spermienzellen', 'Verdauung von Nahrung'], 'Aus einer Zelle entstehen zwei gleiche Zellen.'),
  k_z2_k: q(Kl, 'Wie viele Chromosomen hat eine menschliche Eizelle?', ['*23', '46', '92'], 'Keimzellen haben den halben Chromosomensatz. Ei + Spermium = 23 + 23 = 46.'),
  k_z3_k: q(Kl, 'Wo findet beim Menschen die Meiose statt?', ['*In den Hoden und in den Eierstöcken', 'In der Haut', 'Im Magen'], 'Dort entstehen die Keimzellen: Spermien und Eizellen.'),
  k_z4_k: q(Kl, 'Was ist Krebs?', ['*Eine Krankheit, bei der sich Zellen unkontrolliert teilen', 'Zellen hören auf zu atmen', 'Eine Vergiftung durch Zucker'], 'Die normale Kontrolle der Zellteilung funktioniert nicht mehr.'),
  // --- G6 Epigenetik ---
  k_e1: q(P, 'Was untersucht die Epigenetik?', ['*Vererbbare Veränderungen der Genaktivität ohne Änderung der Basenfolge', 'Mutationen der Basenfolge', 'Die Vererbung durch Viren'], 'Epi = „darüber“: Markierungen an DNA und Histonen bestimmen, welche Gene abgelesen werden.'),
  k_e2: q(P, 'Was bewirkt eine starke Methylierung im Promotorbereich eines Gens meist?', ['*Das Gen wird abgeschaltet.', 'Das Gen wird häufiger abgelesen.', 'Die Basenfolge ändert sich.'], 'Methylgruppen an Cytosinen (CpG) verhindern, dass Transkriptionsfaktoren und RNA-Polymerase binden.'),
  k_e3: q(P, 'Was bewirkt die Acetylierung von Histonen?', ['*Das Chromatin wird lockerer – Gene werden leichter abgelesen.', 'Das Chromatin wird dichter gepackt.', 'Die Histone werden abgebaut.'], 'Acetylgruppen schwächen die Bindung der DNA an die Histone. Deacetylierung verdichtet das Chromatin wieder.'),
  k_e4: q(P, 'Warum unterscheiden sich eineiige Zwillinge im Alter oft stärker als in der Kindheit?', ['*Umwelt und Lebensstil verändern ihre epigenetischen Muster unterschiedlich.', 'Ihre DNA-Basenfolge verändert sich komplett.', 'Sie verlieren Chromosomen.'], 'Ernährung, Stress oder Rauchen hinterlassen unterschiedliche Markierungen – die Basenfolge bleibt gleich.'),
  k_e1_k: q(Kl, 'Eineiige Zwillinge haben …', ['*dieselbe DNA-Basenfolge.', 'völlig verschiedene DNA.', 'nur die Hälfte der DNA.'], 'Sie entstehen aus derselben befruchteten Eizelle.'),
  k_e2_k: q(Kl, 'Was macht die Epigenetik?', ['*Sie schaltet Gene an oder aus, ohne die DNA-Buchstaben zu ändern.', 'Sie tauscht DNA-Buchstaben aus.', 'Sie zerstört Chromosomen.'], 'Man kann sich das wie Lichtschalter an den Genen vorstellen.'),
  k_e3_k: q(Kl, 'Was kann epigenetische Schalter verändern?', ['*Umwelteinflüsse wie Ernährung, Stress oder Rauchen', 'Nur die Augenfarbe der Eltern', 'Nichts – sie sind fest eingebaut'], 'Deshalb können sich selbst eineiige Zwillinge mit der Zeit unterscheiden.'),
  k_e4_k: q(Kl, 'Ein Gen ist mit Methyl-Gruppen „zugeklebt“. Was passiert?', ['*Es wird nicht abgelesen – das Gen ist aus.', 'Es wird doppelt so oft abgelesen.', 'Die Zelle stirbt sofort.'], 'Die Ablese-Maschine kommt nicht mehr an das Gen heran.'),
  // --- G7 RNA-Interferenz ---
  k_i1: q(P, 'Was wird bei der RNA-Interferenz abgebaut?', ['*Die passende mRNA', 'Das Gen in der DNA', 'Die Ribosomen'], 'Die DNA bleibt unverändert – das Gen wird nach der Transkription stummgeschaltet (post-transkriptionelles Gen-Silencing).'),
  k_i2: q(P, 'Welche Aufgabe hat das Enzym Dicer?', ['*Es schneidet doppelsträngige RNA in kurze siRNAs (ca. 21 Nukleotide).', 'Es baut Proteine ab.', 'Es repliziert DNA.'], 'Die siRNA-Stücke werden anschließend in den RISC-Komplex geladen.'),
  k_i3: q(P, 'Woran erkennt der RISC-Komplex seine Ziel-mRNA?', ['*An der komplementären Basenpaarung mit dem siRNA-Leitstrang', 'An der Länge der mRNA', 'Nur am Poly-A-Schwanz'], 'Nur eine mRNA mit passender Sequenz wird gebunden und zerschnitten – deshalb ist RNAi sehr zielgenau.'),
  k_i4: q(P, 'Für die Entdeckung der RNA-Interferenz gab es 2006 den Nobelpreis. Für wen?', ['*Andrew Fire und Craig Mello', 'James Watson und Francis Crick', 'Gregor Mendel'], 'Fire und Mello zeigten 1998 an Fadenwürmern, dass doppelsträngige RNA Gene gezielt stumm schaltet.'),
  k_i1_k: q(Kl, 'Was passiert bei der RNA-Interferenz?', ['*Die Bauanleitung (mRNA) wird abgefangen – das Gen bleibt „stumm“.', 'Die DNA wird gelöscht.', 'Die Zelle teilt sich schneller.'], 'Ohne mRNA kann das Ribosom kein Protein bauen.'),
  k_i2_k: q(Kl, 'Wird die DNA dabei verändert?', ['*Nein, die DNA bleibt gleich.', 'Ja, das Gen wird herausgeschnitten.', 'Ja, alle Basen werden vertauscht.'], 'Nur die Abschrift (mRNA) wird zerstört.'),
  k_i3_k: q(Kl, 'Welche RNA-Base paart mit Adenin?', ['*Uracil (U)', 'Thymin (T)', 'Guanin (G)'], 'In RNA ersetzt Uracil das Thymin der DNA.'),
  k_i4_k: q(Kl, 'Warum soll ein RNAi-Spray z. B. Bienen nicht schaden?', ['*Es passt nur zur mRNA des Schädlings.', 'Bienen schlafen nachts.', 'Bienen haben keine Gene.'], 'Die RNA-Stücke erkennen nur eine ganz bestimmte Basenfolge.'),
  // --- G8 Klonierung ---
  k_k1: q(P, 'Warum schneidet man Plasmid und Spender-DNA mit demselben Restriktionsenzym?', ['*Es entstehen passende „klebrige Enden“, die sich komplementär paaren.', 'Damit das Plasmid größer wird.', 'Das Enzym entfernt dabei die Introns.'], 'Die überhängenden Einzelstrang-Enden passen zueinander. Die Ligase schließt danach das Rückgrat.'),
  k_k2: q(P, 'Wozu dient ein Antibiotika-Resistenzgen auf dem Plasmid?', ['*Zur Selektion: Nur Bakterien mit Plasmid überleben auf Nährboden mit Antibiotikum.', 'Es macht das Insulin haltbarer.', 'Es schneidet die DNA.'], 'So findet man unter Millionen Bakterien die wenigen, die das Plasmid aufgenommen haben.'),
  k_k3: q(P, 'Was ist ein Plasmid?', ['*Ein kleiner, ringförmiger DNA-Abschnitt in Bakterien, unabhängig vom Bakterienchromosom', 'Ein Teil des menschlichen Zellkerns', 'Ein Protein der Zellmembran'], 'Plasmide werden als „Genfähren“ (Vektoren) genutzt.'),
  k_k4: q(P, 'Was bezeichnet man als Transformation?', ['*Die Aufnahme fremder DNA (z. B. eines Plasmids) durch Bakterien', 'Die Umwandlung von Bakterien in Viren', 'Die Übersetzung von DNA in Protein'], 'Durch Hitzeschock oder Stromstöße werden Bakterien kurz durchlässig für Plasmide.'),
  k_k1_k: q(Kl, 'Womit schneidet man DNA an einer ganz bestimmten Stelle?', ['*Mit einem Restriktionsenzym („Gen-Schere“)', 'Mit einer winzigen Metallschere', 'Mit der Ligase'], 'Restriktionsenzyme erkennen eine bestimmte Basenfolge und schneiden genau dort.'),
  k_k2_k: q(Kl, 'Was ist ein Plasmid?', ['*Ein kleiner DNA-Ring in Bakterien', 'Ein Teil des Zellkerns von Menschen', 'Ein Eiweiß'], 'Man nutzt ihn als „Genfähre“, um ein Gen in ein Bakterium zu bringen.'),
  k_k3_k: q(Kl, 'Was macht die Ligase?', ['*Sie klebt DNA-Stücke zusammen („Gen-Kleber“).', 'Sie schneidet DNA.', 'Sie baut Proteine.'], 'Damit wird das Insulin-Gen fest in das Plasmid eingebaut.'),
  k_k4_k: q(Kl, 'Warum nutzt man Bakterien zur Insulin-Herstellung?', ['*Sie vermehren sich schnell und bauen Insulin nach der eingesetzten Bauanleitung.', 'Sie enthalten von Natur aus viel Insulin.', 'Sie fressen den Zucker im Blut.'], 'Seit den 1980er-Jahren wird so Humaninsulin hergestellt.'),
};
M.addQuestions(Q);

// ======================= Missionen =======================
const GEN = [
  { id: 'dna', key: 'k_dna', name: 'Spuren am Tatort', reward: 2500,
    giver: { name: 'Spider', x: W.KURS.dna.g[0], z: W.KURS.dna.g[1], rot: Math.PI / 2, cols: { shirt: '#222222', skin: '#e0ac69', hair: '#6b3a17', pants: '#3a3a3a' }, o: { cigarette: true, shades: true } },
    intro: ['Psst! Du da. Ich bin Spider. Letzte Nacht war ich … sagen wir mal: zu Besuch im Juwelierladen „Golden Palm“. Dummerweise ist mir dort eine Kippe runtergefallen.',
      'Die Spurensicherung faselt was von „DNA“. Was soll das sein – und kann die mich damit wirklich drankriegen? Hol die Kippe, bevor die Bullen sie finden, und find raus, wie das mit der DNA funktioniert.'],
    startOpt: 'Ich hol die Kippe.',
    steps: [
      { x: W.KURS.dna.s[0][0], z: W.KURS.dna.s[0][1], sign: ['GOLDEN PALM', 'Juwelier · Tatort'], label: 'Tatort untersuchen', goal: 'Hol Spiders Kippe vom Tatort (Juwelier „Golden Palm“)',
        doc: 'Absperrband, Glassplitter, leere Vitrinen. Unter einer Vitrine: Spiders Zigarettenstummel. Am Filter klebt Speichel – darin Zellen aus der Mundschleimhaut. Jede dieser Zellen hat einen Zellkern, und darin steckt die DNA.\nNeben der Kippe liegt ein Notizzettel der Spurensicherung mit einer Skizze.',
        pz: () => ({ title: 'Bauplan eines DNA-Bausteins', tag: 'RÄTSEL · NUKLEOTID', intro: 'Auf dem Zettel der Spurensicherung ist ein DNA-Baustein (Nukleotid) skizziert. Ordne die drei Teile richtig zu.',
          kind: 'build', slots: 3, unique: true, slotLabels: ['Teil 1: bildet zusammen mit dem Zucker das „Geländer“', 'Teil 2: Zucker in der Mitte', 'Teil 3: die „Sprosse“, trägt die Information'],
          answer: ['ph', 'de', 'ba'], tiles: [{ id: 'ph', label: 'Phosphat' }, { id: 'rib', label: 'Ribose' }, { id: 'de', label: 'Desoxyribose' }, { id: 'aa', label: 'Aminosäure' }, { id: 'ba', label: 'Base (z. B. Adenin)' }],
          hint: 'DNA = Desoxyribonukleinsäure. Das Rückgrat besteht aus Phosphat und Zucker abwechselnd.',
          check: (s) => s.join() === 'ph,de,ba' ? { ok: true, msg: 'Richtig! Nukleotid = Phosphat + Desoxyribose + Base. Phosphat und Zucker bilden das Rückgrat, die Basen zeigen nach innen und paaren sich.' } : { ok: false, msg: 'Das passt noch nicht.' } }) },
      { x: W.KURS.dna.s[1][0], z: W.KURS.dna.s[1][1], sign: ['DOCS HINTERHOF', 'Labor · keine Fragen'], label: 'Bei Doc klingeln', goal: 'Bring die Kippe zu Doc in den Hinterhof',
        doc: 'Doc, ein ehemaliger Laborant, hat die Kippe in fünf Minuten untersucht: „Ein Stück von Spiders DNA lautet so. Sag mir den Gegenstrang – dann weiß ich, dass du kapiert hast, wie DNA funktioniert. Und dann vernichte ich die Kippe.“',
        pz: () => strand('Der Gegenstrang', 'RÄTSEL · BASENPAARUNG', 'Baue den komplementären Gegenstrang zu Spiders DNA-Abschnitt.', 'ATGCCTAG', DNA, "5'", "3'",
          "Richtig: 3' T A C G G A T C 5'. Die Stränge laufen gegenläufig (antiparallel).", 'A paart immer mit T, G immer mit C.') },
    ],
    back: 'Und? Hast du die Kippe? Kann die Polizei mich mit DNA wirklich drankriegen?',
    backOpt: 'Die Kippe ist weg. Aber hör zu, wie DNA funktioniert …',
    quiz: { all: ['k_d1', 'k_d2', 'k_d3', 'k_d4', 'k_d5'] },
    outro: 'Jeder Mensch hat seine eigene DNA-Basenfolge – nur eineiige Zwillinge haben dieselbe. Merk ich mir. Hier, dein Anteil. Und übrigens: Jemand will dich sprechen …',
    merk: { all: ['DNA (Desoxyribonukleinsäure) speichert die Erbinformation – beim Menschen im Zellkern, verpackt in 46 Chromosomen.',
      'Baustein: Nukleotid = Phosphat + Zucker (Desoxyribose) + Base.', 'Vier Basen: Adenin, Thymin, Guanin, Cytosin. Paarung A–T und G–C über Wasserstoffbrücken.',
      'Zwei gegenläufige (antiparallele) Stränge bilden die Doppelhelix – Modell von Watson & Crick (1953), mit Daten von Rosalind Franklin.'] },
    after: () => K.askTrack() },

  { id: 'rep', key: 'k_rep', name: 'Die Fälscherwerkstatt', reward: 3000,
    giver: { name: 'Lola (Pfandhaus)', x: W.KURS.rep.g[0], z: W.KURS.rep.g[1], rot: 0, cols: { shirt: '#e76f51', skin: '#c68e64', hair: '#2b1b12', pants: '#264653' }, o: { longHair: true } },
    intro: ['Jemand hat mir in meinem Pfandhaus 5.000 Dollar Falschgeld angedreht! Die Scheine sind perfekte Kopien – sogar die Seriennummern sind alle gleich.',
      'Auf einem Schein klebt ein Aufkleber: „Copy-King Druckerei“. Finde den Fälscher – ich zahl dich gut.'],
    startOpt: 'Ich kümmere mich drum.',
    steps: [
      { x: W.KURS.rep.s[0][0], z: W.KURS.rep.s[0][1], sign: ['COPY-KING', 'Druckerei · Kopien'], label: 'Mülltonne durchsuchen', goal: 'Durchsuch den Müll der Copy-King-Druckerei',
        doc: 'In der Mülltonne: Fehldrucke von 100-Dollar-Scheinen. Und ein Notizbuch des Chefs, „Copy-Carl“: „Die Natur kopiert vor jeder Zellteilung Milliarden Basenpaare – fast ohne Fehler. Davon lerne ich!“ Darunter eine Skizze.',
        pz: () => K.isKlein()
          ? order('Carls Spickzettel: DNA kopieren', 'RÄTSEL · REPLIKATION', 'Carl hat die Schritte der DNA-Verdopplung durcheinandergebracht. Bring sie in die richtige Reihenfolge.',
            ['Die Doppelhelix wird wie ein Reißverschluss geöffnet.', 'Freie Bausteine lagern sich passend an: A an T, G an C.', 'Ein Enzym verbindet die Bausteine zu einem neuen Strang.', 'Es gibt zwei gleiche DNA-Moleküle.'],
            ['Die DNA wird in Aminosäuren zerlegt.'], 'Richtig! So entstehen zwei identische DNA-Moleküle.', 'Erst öffnen, dann anlagern, dann verbinden.')
          : assign('Carls Spickzettel: Wer macht was?', 'RÄTSEL · REPLIKATION', 'Ordne jedem Arbeitsschritt an der Replikationsgabel das richtige Enzym zu.',
            ['Helikase', 'Primase', 'DNA-Polymerase', 'Ligase'],
            [['Trennt die Doppelhelix (löst die Wasserstoffbrücken)', 1], ['Setzt ein kurzes RNA-Startstück (Primer)', 2], ["Verlängert den neuen Strang in 5'→3'-Richtung", 3], ['Verknüpft die Okazaki-Fragmente', 4]],
            'Richtig! Helikase öffnet, Primase startet, Polymerase baut, Ligase verknüpft.', 'Die Ligase „klebt“, die Helikase „öffnet“.') },
      { x: W.KURS.rep.s[1][0], z: W.KURS.rep.s[1][1], sign: ['GARAGE 12', 'Privat!'], label: 'Werkstatt durchsuchen', goal: 'Find Copy-Carls geheime Werkstatt in Coral Gables',
        doc: 'Carls Werkstatt in einer Garage. Druckplatten, Farbe, Stapel von Falschgeld. An der Wand: ein riesiges Schaubild seiner „Kopiermaschine“ – eine DNA-Replikationsgabel.',
        pz: () => K.isKlein()
          ? assign('Stimmt das?', 'RÄTSEL · REPLIKATION', 'Carl hat Aussagen über die DNA-Verdopplung an die Wand geschrieben. Welche stimmen?', ['stimmt', 'falsch'],
            [['Die Doppelhelix wird vor dem Kopieren geöffnet.', 1], ['Jede neue DNA besteht aus einem alten und einem neuen Strang.', 1], ['Die beiden neuen DNA-Moleküle sind verschieden.', 2], ['Gegenüber einem A im alten Strang wird ein T eingebaut.', 1], ['Die DNA wird erst nach der Zellteilung kopiert.', 2]],
            'Richtig! Die Replikation ist semikonservativ und passiert vor der Zellteilung.')
          : assign('Leitstrang oder Folgestrang?', 'RÄTSEL · REPLIKATIONSGABEL', 'Ordne die Eigenschaften dem richtigen neuen Strang zu.', ['Leitstrang', 'Folgestrang'],
            [['Wird kontinuierlich in einem Stück synthetisiert', 1], ['Entsteht in Okazaki-Fragmenten', 2], ['Wird in Richtung der wandernden Replikationsgabel verlängert', 1], ['Braucht viele Primer', 2], ['Die Ligase muss viele Lücken schließen', 2]],
            "Richtig! Weil die Polymerase nur 5'→3' arbeitet, entsteht der Folgestrang stückweise.", "Die Polymerase kann nur 5'→3' bauen – einer der Stränge läuft „falsch herum“.") },
    ],
    back: 'Und? Hast du den Fälscher?', backOpt: 'Copy-Carl. Und ich weiß jetzt, wie Kopieren wirklich geht …',
    quiz: { profi: ['k_r1', 'k_r2', 'k_r3', 'k_r4', 'k_r5'], klein: ['k_r1_k', 'k_r2_k', 'k_r3_k', 'k_r4_k'] },
    outro: 'Carls Druckerpresse liegt jetzt im Hafenbecken, seine 2 Millionen Blüten gleich daneben. Eine Kopie ist eben nie besser als ihre Vorlage. Die Zelle macht’s besser als Carl. Hier, deine Belohnung!',
    merk: { profi: ['Replikation = identische Verdopplung der DNA vor jeder Zellteilung (S-Phase der Interphase).', 'Semikonservativ: jede Tochter-DNA besteht aus einem alten und einem neuen Strang (Meselson & Stahl).',
      "Helikase öffnet, Primase setzt RNA-Primer, DNA-Polymerase synthetisiert nur 5'→3', Ligase verknüpft.", 'Leitstrang kontinuierlich, Folgestrang in Okazaki-Fragmenten.'],
    klein: ['Vor jeder Zellteilung wird die DNA kopiert (Replikation).', 'Die Doppelhelix öffnet sich wie ein Reißverschluss.', 'An jeden alten Strang werden passende Bausteine angelagert: A–T, G–C.', 'Ergebnis: zwei gleiche DNA-Moleküle, jedes aus einem alten und einem neuen Strang.'] } },

  { id: 'zell', key: 'k_zell', name: 'Die Wunderpille', reward: 3000,
    giver: { name: 'Big Mo (Fitnessstudio)', x: W.KURS.zell.g[0], z: W.KURS.zell.g[1], rot: -Math.PI / 2, cols: { shirt: '#ffd166', skin: '#8d5a3b', hair: '#111111', pants: '#1d3557' }, o: { belly: true, scale: 1.1 } },
    intro: ['Drei Leute aus meinem Studio liegen im Krankenhaus. Alle haben „Zell-Turbo“-Pillen von einem gewissen Dr. Miracle geschluckt.',
      'Der Typ verspricht: Seine Pillen lassen die Zellen doppelt so schnell teilen – mehr Muskeln, keine Falten, sogar gegen Krebs soll das helfen. Finde raus, was dran ist, und stopp ihn!'],
    startOpt: 'Ich knöpf ihn mir vor.',
    steps: [
      { x: W.KURS.zell.s[0][0], z: W.KURS.zell.s[0][1], sign: ['ZELL-TURBO!', 'Dr. Miracle · Wunderpillen'], label: 'Plakat untersuchen', goal: 'Sieh dir Dr. Miracles Werbeplakat am Ocean Drive an',
        doc: 'Ein riesiges Plakat: „MEHR ZELLTEILUNG = MEHR GESUNDHEIT! Sogar gegen Krebs!“ Darunter ein Bild der Mitose – aber die Phasen sind völlig durcheinander.',
        pz: () => K.isKlein()
          ? order('Die Mitose in der richtigen Reihenfolge', 'RÄTSEL · MITOSE', 'Bring die Phasen der Mitose in die richtige Reihenfolge.',
            ['Prophase: Die Chromosomen werden sichtbar.', 'Metaphase: Die Chromosomen reihen sich in der Mitte auf.', 'Anaphase: Die Chromosomen werden auseinandergezogen.', 'Telophase: Zwei neue Zellkerne entstehen.'],
            ['Der Zellkern wird verdaut.'], 'Richtig! Merkhilfe: P-M-A-T.', 'Merkhilfe: P-M-A-T.')
          : order('Die Mitose in der richtigen Reihenfolge', 'RÄTSEL · MITOSE', 'Bring die Phasen der Mitose in die richtige Reihenfolge.',
            ['Prophase: Chromosomen kondensieren, Kernhülle löst sich auf', 'Metaphase: Chromosomen in der Äquatorialebene, Spindelfasern setzen an', 'Anaphase: Schwesterchromatiden wandern zu den Zellpolen', 'Telophase: Kernhüllen bilden sich neu, Chromosomen entspiralisieren'],
            ['S-Phase: DNA wird repliziert', 'Crossing-over zwischen homologen Chromosomen'], 'Richtig! Die S-Phase gehört zur Interphase, Crossing-over zur Meiose.', 'Merkhilfe: P-M-A-T. Die Interphase gehört nicht zur Mitose selbst.') },
      { x: W.KURS.zell.s[1][0], z: W.KURS.zell.s[1][1], sign: ['DR. MIRACLE', 'Verkaufsstand'], label: 'Verkaufsstand durchsuchen', goal: 'Zerleg Dr. Miracles Verkaufsstand in Brickell',
        doc: 'Dr. Miracle ist abgehauen – von seinen Ständen ist nur Kleinholz übrig. In der Kiste: Zuckerpillen mit viel Koffein. Auf seinem Flyer steht etwas über Zellteilung und Keimzellen, alles durcheinander.',
        pz: () => K.isKlein()
          ? { title: 'Chromosomen zählen', tag: 'RÄTSEL · MITOSE & MEIOSE', intro: 'Wie viele Chromosomen haben diese Zellen beim Menschen? Tippe für jedes Feld die richtige Zahl an.', kind: 'build', slots: 4,
            slotLabels: ['Hautzelle', 'Tochterzelle nach der Mitose', 'Eizelle oder Spermium', 'befruchtete Eizelle'], tiles: ['23', '46', '92'].map((x) => ({ id: x, label: x })),
            hint: 'Körperzellen haben 46, Keimzellen die Hälfte.', answer: ['46', '46', '23', '46'],
            check: (s) => s.join() === '46,46,23,46' ? { ok: true, msg: 'Richtig! Mitose behält 46, Meiose halbiert auf 23, Befruchtung: 23 + 23 = 46.' } : { ok: false, msg: 'Noch nicht richtig.' } }
          : assign('Mitose oder Meiose?', 'RÄTSEL · MITOSE & MEIOSE', 'Ordne jede Aussage der richtigen Kernteilung zu.', ['Mitose', 'Meiose'],
            [['Ergebnis: zwei genetisch identische Tochterzellen', 1], ['Ergebnis: vier haploide Keimzellen', 2], ['Crossing-over zwischen homologen Chromosomen', 2], ['Dient Wachstum und Wundheilung', 1], ['Homologe Chromosomen werden getrennt', 2]],
            'Richtig! Meiose = Reduktionsteilung mit Neukombination, Mitose = identische Verdopplung.') },
    ],
    back: 'Und? Was ist mit den Pillen?', backOpt: 'Zuckerpillen mit Koffein. Und sein Versprechen ist Unsinn …',
    quiz: { profi: ['k_z1', 'k_z2', 'k_z3', 'k_z4', 'k_z5'], klein: ['k_z1_k', 'k_z2_k', 'k_z3_k', 'k_z4_k'] },
    outro: 'Krebs ist ja gerade unkontrollierte Zellteilung – „mehr Teilung“ wäre das Letzte, was hilft. Miracle hat sich mit leeren Taschen aus der Stadt verzogen – von seinen Ständen ist nur Kleinholz übrig. Danke, Kumpel!',
    merk: { profi: ['Zellzyklus: Interphase (G1, S = Replikation, G2) und Mitose.', 'Mitose: Prophase, Metaphase, Anaphase, Telophase → zwei identische diploide Zellen.',
      'Meiose: zwei Teilungen → vier haploide Keimzellen; Meiose I trennt homologe Chromosomen, Meiose II die Chromatiden.', 'Crossing-over und zufällige Verteilung der Chromosomen sorgen für Vielfalt. Krebs = unkontrollierte Zellteilung.'],
    klein: ['Mitose: Aus einer Zelle werden zwei gleiche Zellen (Wachstum, Wundheilung).', 'Reihenfolge: Prophase, Metaphase, Anaphase, Telophase (P-M-A-T).',
      'Meiose: In Hoden und Eierstöcken entstehen Keimzellen mit halbem Chromosomensatz (23 statt 46).', 'Bei der Befruchtung entstehen wieder 46 Chromosomen. Krebs = Zellen teilen sich unkontrolliert.'] } },

  { id: 'epi', key: 'k_epi', name: 'Die Zwillinge', reward: 3000,
    giver: { name: 'Toni Vargas', x: W.KURS.epi.g[0], z: W.KURS.epi.g[1], rot: Math.PI, cols: { shirt: '#f1faee', skin: '#c68e64', hair: '#111111', pants: '#457b9d' }, o: {} },
    intro: ['Mein Zwillingsbruder Tony hat einen Geldtransporter überfallen – und jetzt wollen sie MICH verhaften! Die DNA am Tatort passt zu uns beiden.',
      'Wir sind eineiige Zwillinge, unsere DNA-Basenfolge ist gleich. Die Probe vom Tatort liegt noch in einem Streifenwagen am Geldtransporter. Hol sie dir – egal wie. Dann beweisen wir, dass ich es nicht war!'],
    startOpt: 'Ich helf dir.',
    steps: [
      { x: W.KURS.epi.s[0][0], z: W.KURS.epi.s[0][1], sign: ['TATORT', 'Geldtransporter'], label: 'Polizeiakte lesen', goal: 'Knack den Streifenwagen am überfallenen Geldtransporter in Brickell',
        doc: 'In der Akte aus dem Streifenwagen: Am Lenkrad des Transporters fand man Hautschuppen. Im Aschenbecher: eine Kippe. Tony raucht seit 20 Jahren – Toni hat nie geraucht. Im Polizeibericht steht: „DNA-Profil: Treffer Vargas – Zwillinge nicht unterscheidbar.“\nIn der Akte liegt auch ein Infoblatt über Gen-Schalter.',
        pz: () => K.isKlein()
          ? assign('Gen an oder aus?', 'RÄTSEL · GEN-SCHALTER', 'Gene können an- und ausgeschaltet werden, ohne dass sich die DNA-Buchstaben ändern. Entscheide für jeden Fall.', ['Gen AN', 'Gen AUS'],
            [['Das Gen ist mit vielen Methyl-Gruppen „zugeklebt“.', 2], ['Die DNA ist locker aufgewickelt und gut lesbar.', 1], ['Die DNA ist ganz eng aufgewickelt.', 2], ['Auf dem Gen klebt nichts – es ist frei.', 1]],
            'Richtig! Zugeklebt oder eng gewickelt = aus, frei und locker = an.')
          : assign('Gen an oder aus?', 'RÄTSEL · EPIGENETIK', 'Entscheide für jede epigenetische Situation, ob das Gen abgelesen wird.', ['Gen AN', 'Gen AUS'],
            [['Promotor stark methyliert (CpG-Inseln)', 2], ['Histone acetyliert, Chromatin locker (Euchromatin)', 1], ['Histone deacetyliert, Chromatin dicht (Heterochromatin)', 2], ['Promotor unmethyliert, Transkriptionsfaktoren binden', 1]],
            'Richtig! Methylierung und dichtes Chromatin schalten Gene ab, Acetylierung lockert und schaltet an.') },
      { x: W.KURS.epi.s[1][0], z: W.KURS.epi.s[1][1], sign: ['UNI · EPIGENETIK', 'Dr. Kim · Forschung'], label: 'Dr. Kim fragen', goal: 'Lass die Probe bei Dr. Kim (Uni, Epigenetik-Forschung) untersuchen',
        doc: 'Dr. Kim: „Eineiige Zwillinge haben dieselbe Basenfolge. Aber das Leben hinterlässt Spuren: Rauchen verändert zum Beispiel die Methylierung bestimmter Gene. Mit unserer neuen Forschungsmethode sehen wir: Die Probe vom Tatort stammt von einem langjährigen Raucher.“',
        pz: () => assign('Was haben eineiige Zwillinge gemeinsam?', 'RÄTSEL · ZWILLINGE', 'Was ist bei eineiigen Zwillingen immer gleich – und was kann sich unterscheiden?', ['bei beiden gleich', 'kann sich unterscheiden'],
          [['DNA-Basenfolge', 1], ['Methylierungsmuster der DNA', 2], ['Blutgruppe', 1], ['Spuren des Rauchens an der DNA-Verpackung', 2], ['Geschlecht', 1]],
          'Richtig! Gleiche Gene – aber unterschiedliche epigenetische Muster durch unterschiedliches Leben.') },
    ],
    back: 'Und? Glauben sie mir jetzt?', backOpt: 'Die Probe stammt von einem Raucher. Das bist nicht du …',
    quiz: { profi: ['k_e1', 'k_e2', 'k_e3', 'k_e4'], klein: ['k_e1_k', 'k_e2_k', 'k_e3_k', 'k_e4_k'] },
    outro: 'Vor Gericht allein hätte der Test vielleicht nicht gereicht – aber als die Polizei Tony damit konfrontiert hat, hat er gestanden. Ich bin frei! Danke! Ach ja – die Bullen suchen immer noch den, der ihren Streifenwagen zerlegt hat. Ich hab nichts gesehen.',
    merk: { profi: ['Epigenetik: Veränderung der Genaktivität ohne Änderung der Basenfolge.', 'DNA-Methylierung (v. a. an CpG im Promotor) schaltet Gene meist ab.',
      'Histon-Acetylierung lockert das Chromatin (Gen an), Deacetylierung verdichtet es (Gen aus).', 'Umwelt und Lebensstil (z. B. Rauchen) verändern epigenetische Muster – auch bei eineiigen Zwillingen unterschiedlich.'],
    klein: ['Eineiige Zwillinge haben dieselbe DNA.', 'Epigenetik = Schalter, die Gene an- oder ausmachen, ohne die DNA-Buchstaben zu ändern.',
      'Methyl-Gruppen „kleben“ Gene zu → Gen aus. Locker gewickelte DNA → Gen an.', 'Umwelt (Ernährung, Stress, Rauchen) kann diese Schalter verändern.'] } },

  { id: 'rnai', key: 'k_rnai', name: 'Stille Post', reward: 3000,
    giver: { name: 'Mama Rosa (Orangenbäuerin)', x: W.KURS.rnai.g[0], z: W.KURS.rnai.g[1], rot: Math.PI / 2, cols: { shirt: '#f4a261', skin: '#a0704a', hair: '#cccccc', pants: '#5c4a32' }, o: { longHair: true } },
    intro: ['Ein Erpresser, der sich „Käferkönig“ nennt, will eine Million Dollar von uns Orangenbauern. Sonst setzt er Tausende Zitrusblattflöhe in unseren Hainen aus. Die übertragen die Zitrusgrünungskrankheit – die hat in Florida schon riesige Ernten vernichtet.',
      'Das Labor „Citrus Shield“ testet ein Spray, das nur diese Flöhe stoppt. Aber der Käferkönig hat ihren Lieferwagen gekapert. Hilf uns!'],
    startOpt: 'Den Käferkönig schnapp ich mir.',
    steps: [
      { x: W.KURS.rnai.s[0][0], z: W.KURS.rnai.s[0][1], sign: ['ORANGEN-STAND', 'Frisch vom Hain'], label: 'Erpresserbrief lesen', goal: 'Lies den Erpresserbrief am Orangenstand',
        doc: '„Zahlt – oder eure Bäume sterben! Euer lächerliches RNA-Spray hilft euch nicht!“ – Unter dem Brief liegt ein Prospekt von Citrus Shield: „So funktioniert unser Spray: RNA-Interferenz“. Die Seiten sind zerknittert und durcheinander.',
        pz: () => K.isKlein()
          ? order('So wirkt das Spray', 'RÄTSEL · RNA-INTERFERENZ', 'Bring die Schritte im Prospekt in die richtige Reihenfolge.',
            ['Der Floh nimmt Doppelstrang-RNA aus dem Spray auf.', 'Die Zelle zerschneidet sie in kleine RNA-Stücke.', 'Die Stücke fangen die passende mRNA ab.', 'Die mRNA wird zerstört – das Gen ist „stumm“.'],
            ['Die DNA des Flohs wird umgeschrieben.'], 'Richtig! Ohne mRNA kein Protein – der Floh kann ein wichtiges Eiweiß nicht mehr bauen.', 'Erst aufnehmen, dann zerschneiden, dann abfangen.')
          : order('So wirkt das Spray', 'RÄTSEL · RNA-INTERFERENZ', 'Bring die Schritte der RNA-Interferenz in die richtige Reihenfolge.',
            ['Doppelsträngige RNA (dsRNA) gelangt in die Zelle', 'Dicer schneidet sie in siRNA (ca. 21 Nukleotide)', 'Der Leitstrang der siRNA wird in den RISC-Komplex geladen', 'RISC bindet die komplementäre mRNA', 'Die mRNA wird zerschnitten – kein Protein'],
            ['Die Ziel-DNA im Zellkern wird zerschnitten', 'Das Ribosom baut das Protein schneller'], 'Richtig! Post-transkriptionelles Gen-Silencing – die DNA bleibt unverändert.', 'Dicer kommt vor RISC. Die DNA wird nicht verändert.') },
      { x: W.KURS.rnai.s[1][0], z: W.KURS.rnai.s[1][1], sign: ['CITRUS SHIELD', 'Lieferwagen 3'], label: 'Lieferwagen untersuchen', goal: 'Find den gekaperten Lieferwagen von Citrus Shield in Downtown',
        doc: 'Der Lieferwagen ist leer – der Käferkönig hat die Produktionsdatei gelöscht. Auf dem Bildschirm steht nur noch die Ziel-mRNA aus dem Floh. Ohne den passenden RNA-Leitstrang kann Citrus Shield nicht weiterproduzieren.',
        pz: () => strand('Den Leitstrang bauen', 'RÄTSEL · siRNA', 'Baue den RNA-Leitstrang, der komplementär an die Ziel-mRNA des Flohs bindet.', 'AUGGCUUAC', RNA, "mRNA 5'", "3'",
          "Richtig: 3' U A C C G A A U G 5'. Nur diese mRNA wird abgefangen – andere Tiere bleiben verschont.", 'In RNA paart A mit U und G mit C.') },
    ],
    back: 'Und? Haben wir eine Chance gegen den Käferkönig?', backOpt: 'Citrus Shield kann wieder produzieren. Und so funktioniert es …',
    quiz: { profi: ['k_i1', 'k_i2', 'k_i3', 'k_i4'], klein: ['k_i1_k', 'k_i2_k', 'k_i3_k', 'k_i4_k'] },
    outro: 'Das Spray ist unterwegs, und der Käferkönig steht mit einem Kofferraum voller Flöhe auf dem Tamiami Trail – mit vier platten Reifen. Rate mal, warum. Die Ernte ist gerettet. Gracias!',
    merk: { profi: ['RNA-Interferenz: Gene werden nach der Transkription stummgeschaltet (post-transkriptionelles Gen-Silencing).', 'Dicer schneidet dsRNA in siRNA (ca. 21 Nukleotide); der Leitstrang wird in RISC geladen.',
      'RISC bindet komplementäre mRNA und zerschneidet sie → kein Protein; die DNA bleibt unverändert.', 'Anwendung: Forschung, Medikamente, artspezifischer Pflanzenschutz. Nobelpreis 2006: Fire & Mello.'],
    klein: ['RNA-Interferenz schaltet ein Gen „stumm“.', 'Kleine RNA-Stücke fangen die passende mRNA (Bauanleitung) ab und zerstören sie.', 'Die DNA selbst bleibt dabei unverändert.',
      'Weil die RNA-Stücke nur zu einer mRNA passen, kann man gezielt einzelne Schädlinge treffen.'] } },

  { id: 'klon', key: 'k_klon', name: 'Der Plasmid-Coup', reward: 4000,
    giver: { name: 'Byte', x: W.KURS.klon.g[0], z: W.KURS.klon.g[1], rot: -Math.PI / 2, cols: { shirt: '#06d6a0', skin: '#8d5a3b', hair: '#111111', pants: '#222222' }, o: {} },
    intro: ['Erinnerst du dich an Dr. Helix? Seine Partnerin „La Bruja“ verkauft wieder Schwarzmarkt-Insulin – weil echtes für viele zu teuer ist.',
      'Prof. Brandt will das Problem an der Wurzel packen: günstiges Insulin selbst herstellen, legal. Dafür braucht sie ihr Insulin-Plasmid zurück. La Bruja hat es geklaut – und will selbst Bakterien damit klonieren.'],
    startOpt: 'Holen wir uns das Plasmid.',
    steps: [
      { x: W.KURS.klon.s[0][0], z: W.KURS.klon.s[0][1], sign: ['MARINA STEG 4', 'Kühlbox'], label: 'Kühlbox öffnen', goal: 'Find La Brujas Kühlbox am Bootssteg',
        doc: 'In der Kühlbox: Gefäße mit „Plasmid pINS“, „EcoRI“, „Ligase“ und „E. coli“. Dazu La Brujas Notizen – sie kommt mit den Werkzeugen nicht klar.',
        pz: () => K.isKlein()
          ? assign('Wer macht was?', 'RÄTSEL · GENTECHNIK', 'Ordne jedem Werkzeug aus der Kühlbox seine Aufgabe zu.', ['Gen-Schere', 'Gen-Kleber', 'Genfähre (DNA-Ring)', 'Insulin-Fabrik'],
            [['Restriktionsenzym EcoRI', 1], ['Ligase', 2], ['Plasmid', 3], ['Bakterium E. coli', 4]], 'Richtig! Schneiden, kleben, transportieren, produzieren.')
          : assign('Wo schneidet EcoRI?', 'RÄTSEL · RESTRIKTIONSENZYM', "EcoRI erkennt die Sequenz 5'-GAATTC-3' und schneidet zwischen G und A. In welchen Abschnitten (jeweils 5'→3' gelesen) schneidet das Enzym?", ['schneidet', 'schneidet nicht'],
            [["5'-GAATTC-3'", 1], ["5'-GATATC-3'", 2], ["5'-AAGAATTCTT-3'", 1], ["5'-GAAATC-3'", 2], ["5'-CTTAAG-3'", 2]],
            'Richtig! Nur wo GAATTC vorkommt. Es entstehen überhängende „klebrige Enden“ (AATT).', 'Such in jedem Abschnitt genau die Buchstabenfolge G-A-A-T-T-C.') },
      { x: W.KURS.klon.s[1][0], z: W.KURS.klon.s[1][1], sign: ['GARAGE', 'Betreten verboten'], label: 'Garagenlabor stürmen', goal: 'Stürm La Brujas Garagenlabor in Nice Beach',
        doc: 'La Bruja ist durchs Hinterfenster geflohen. Auf dem Tisch: ihr Klonierungsprotokoll – völlig durcheinander. Prof. Brandt am Telefon: „Bring die Schritte in Ordnung, dann kann ich sofort loslegen!“',
        pz: () => K.isKlein()
          ? order('Das Insulin-Rezept', 'RÄTSEL · KLONIERUNG', 'Bring die Schritte in die richtige Reihenfolge.',
            ['Die Gen-Schere schneidet das Insulin-Gen und den DNA-Ring auf.', 'Der Gen-Kleber setzt das Gen in den Ring ein.', 'Der Ring kommt in ein Bakterium.', 'Die Bakterien vermehren sich und bauen Insulin.'],
            ['Das Bakterium wird gekocht.'], 'Richtig! So entsteht heute das meiste Insulin.', 'Erst schneiden, dann kleben, dann ins Bakterium.')
          : order('Das Klonierungsprotokoll', 'RÄTSEL · KLONIERUNG', 'Bring die Schritte der Klonierung in die richtige Reihenfolge.',
            ['Plasmid und Insulin-cDNA mit demselben Restriktionsenzym schneiden', 'cDNA einsetzen, DNA-Ligase verknüpft das Rückgrat', 'Plasmide in Bakterien einschleusen (Transformation)', 'Auf Nährboden mit Antibiotikum ausplattieren (Selektion)', 'Positive Klone vermehren, Insulin isolieren'],
            ['Introns in das Gen einbauen', 'Ribosomen in das Plasmid einsetzen'], 'Richtig! Rekombinante Bakterien produzieren jetzt Humaninsulin.', 'Schneiden → ligieren → transformieren → selektieren → vermehren.') },
    ],
    back: 'Hast du das Plasmid?', backOpt: 'Hab ich – und das Protokoll gleich mit. So läuft das …',
    quiz: { profi: ['k_k1', 'k_k2', 'k_k3', 'k_k4'], klein: ['k_k1_k', 'k_k2_k', 'k_k3_k', 'k_k4_k'] },
    outro: 'Prof. Brandts Bakterien laufen schon. Günstiges, geprüftes Insulin – damit ist La Brujas Geschäft tot. Du hast die ganze Genetik-Reihe geschafft. Respekt, Boss!',
    merk: { profi: ['Restriktionsenzyme (z. B. EcoRI: G^AATTC) schneiden DNA an Erkennungssequenzen → klebrige Enden.', 'Gen und Plasmid mit demselben Enzym schneiden, DNA-Ligase verknüpft → rekombinantes Plasmid.',
      'Transformation: Bakterien nehmen das Plasmid auf; Selektion über ein Antibiotika-Resistenzgen.', 'Klonierte Bakterien produzieren Humaninsulin (aus cDNA ohne Introns) in großen Mengen.'],
    klein: ['Die Gen-Schere (Restriktionsenzym) schneidet DNA an bestimmten Stellen.', 'Der Gen-Kleber (Ligase) setzt das Insulin-Gen in einen DNA-Ring (Plasmid) ein.',
      'Das Plasmid kommt in Bakterien – sie werden zur Insulin-Fabrik.', 'So wird heute das meiste Insulin für Menschen mit Diabetes hergestellt.'] } },
];

const MIS = [...GEN, ...GEN45, ...NEURO, ...IMMUN, ...FORENSIK, ...HORMON, ...EVO, ...OEKO, ...STOFF, ...KOERPER, ...SINNE, ...ZELLE, ...LEBEN, ...PFLANZE, ...EXTRA, ...(K.ERW_ON ? ERW : []), ...ELEKTRO, ...ERDE, ...DRUCK, ...BIOMOL, ...BEWAP, ...HGEN, ...TIERE, ...KRAFTW, ...RADIO, ...INFO, ...STROM, ...MECH, ...ELEK, ...OPTIK, ...SCHALL];
// Fachliche Aktionen (kactdata.js) an die Missionsschritte hängen
for (const m of MIS) m.steps.forEach((s, k) => { const a = ACTS[`${m.id}_${k}`]; if (a) { s.act = a; if (a.type === 'search') { s.geiger = true; s.sensor = a; } } });

// ======================= Ablauf =======================
const st = (m) => { if (!M.save.kurs || typeof M.save.kurs !== 'object') M.save.kurs = {}; const o = M.save.kurs[m.id] || (M.save.kurs[m.id] = { s: 0 }); if (typeof o.s !== 'number') o.s = 0; return o; };
const setS = (m, s) => { st(m).s = s; M.persist(); M.refresh(); };
const kl = (m) => K.isKlein(K.subjectOf(m.id));
const quizIds = (m) => m.quiz.all || (kl(m) ? m.quiz.klein : m.quiz.profi);
const facts = (m) => m.merk.all || (kl(m) ? m.merk.klein : m.merk.profi);
const QA = (id) => Q[id] || M.questionById(id);
const title = (m) => `${K.fullName(m.id)} · ${m.name}`;
let busyPZ = false;
function runPuzzle(cfg, done) {
  busyPZ = true; M.setBusy(true);
  showPuzzle(cfg, (ok, tries) => {
    M.setBusy(false); busyPZ = false;
    dispatchEvent(new CustomEvent('ncPuzzle', { detail: { ok, tries } }));
    if (ok) { const r = tries <= 1 ? 300 : 180; M.addMoney(r); UI.toast(`Gelöst! +$${r}`, 2.5); }
    else UI.toast('Übersprungen – diesmal ohne Belohnung.', 3);
    setTimeout(() => done(ok), 120);
  }, () => { M.setBusy(false); busyPZ = false; UI.toast('Rätsel unterbrochen – komm zurück an den Ort, dann geht es weiter.', 3.5); });
}
for (const m of MIS) {
  const id = m.id, n = {};
  const who = m.giver.name;
  n[`${id}_lock`] = () => ({ who, text: `Hm? Wer bist du denn? ${K.lockText(id)}`, opts: [{ t: 'Okay.', go: null }] });
  n[`${id}_i0`] = { who, text: m.intro[0], opts: [{ t: 'Erzähl weiter.', go: `${id}_i1` }] };
  n[`${id}_i1`] = { who, text: m.intro[1], opts: [{ t: m.startOpt, go: null, fx: () => { M.save.active = 'k_' + id; dispatchEvent(new CustomEvent('ncStart', { detail: { key: 'k_' + id } })); setS(m, 1); UI.bigLabel(`${K.fullName(id)}`); enterStep(m); } }, { t: 'Später.', go: null }] };
  n[`${id}_rem`] = () => ({ who, text: `Was stehst du hier rum? ${m.steps[Math.min(st(m).s, m.steps.length) - 1].goal}!`, opts: [{ t: 'Bin unterwegs.', go: null, fx: () => { M.save.active = 'k_' + id; M.refresh(); } }] });
  n[`${id}_back`] = { who, text: m.back, opts: [{ t: m.backOpt, go: `${id}_q0` }] };
  for (let i = 0; i < 6; i++) n[`${id}_q${i}`] = () => { const ids = quizIds(m); return M.quizNode('Wissensfrage', QA(ids[i]), 200, i + 1 < ids.length ? `${id}_q${i + 1}` : `${id}_end`); };
  n[`${id}_end`] = { who, text: m.outro, opts: [{ t: 'Mission abschließen', go: null, fx: () => { setS(m, m.steps.length + 2); M.save.active = null; M.completeMission(m.key, title(m), m.reward, facts(m), m.after); } }] };
  n[`${id}_done`] = { who, text: 'Danke nochmal! Ohne dich hätte ich alt ausgesehen.', opts: [{ t: 'Gern.', go: null }] };
  m.steps.forEach((s, k) => {
    n[`${id}_s${k}`] = { who: s.sign[0], doc: true, text: s.doc, opts: [{ t: 'Rätsel lösen', go: null, fx: () => setTimeout(() => runPuzzle(s.pz(), () => {
      setS(m, k + 2); enterStep(m);
      UI.toast(k + 1 < m.steps.length ? `Weiter: ${m.steps[k + 1].goal}` : `Zurück zu ${who}!`, 4);
    }), 40) }, { t: 'Später.', go: null }] };
  });
  M.addNodes(n);
}
function talkId(m) {
  const s = st(m).s;
  if (s === 0) return K.unlocked(m.id) ? `${m.id}_i0` : `${m.id}_lock`;
  if (s <= m.steps.length) return `${m.id}_rem`;
  if (s === m.steps.length + 1) return `${m.id}_back`;
  return `${m.id}_done`;
}

let scene = null;
const props = [];
// Schilder werden erst erzeugt, wenn sie gebraucht werden und der Spieler in der Nähe ist –
// so bleiben auch 100+ Missionen speicherschonend (jede Schild-Textur kostet Grafikspeicher).
function lazySign(x, z, rot, lines, w, h, bg, fg, br, y, show, near = 220) {
  props.push({ x, z, show, near, objs: null, make: () => {
    const a = makeSign(lines, w, h, bg, fg, br); a.position.set(x, y, z); a.rotation.y = rot;
    const b = a.clone(); b.rotation.y = rot + Math.PI; scene.add(a, b); return [a, b];
  } });
}
export function init(sc) {
  A.setScene(sc, (b) => M.setBusy(b));
  scene = sc;
  for (const m of MIS) {
    const g = m.giver;
    m.npc = M.spawnNPC('k_' + m.id, g.name, g.x, g.z, g.rot, g.cols, { ...g.o, talk: () => talkId(m) });
    lazySign(g.x, g.z, g.rot, [`${K.fullName(m.id).split(':')[0].toUpperCase()}`, m.name], 2.4, 0.9, '#ffd23f', '#14102b', '#14102b', 2.9, () => st(m).s === 0 && K.unlocked(m.id));
    m.steps.forEach((s, k) => lazySign(s.x, s.z, 0, s.sign, 2.6, 1.1, '#14102b', '#ffffff', '#ff4fa8', 2.4, () => st(m).s === k + 1, s.geiger ? 9 : 220));
  }
  M.addTarget(target);
  radioScene(sc);
  const g = document.createElement('div'); g.id = 'geiger'; document.body.appendChild(g);
}
function target() {
  const a = M.save.active;
  const m = MIS.find((x) => 'k_' + x.id === a);
  if (!m) return null;
  const s = st(m).s;
  if (s >= 1 && s <= m.steps.length) {
    const p = m.steps[s - 1];
    if (run && run.m === m && run.obj && run.obj.target) { const q = run.obj.target(); if (q) return { x: q.x, z: q.z, noBeacon: true, label: `${K.label(m.id)}: ${p.act.goal || p.goal}` }; }
    if (p.act && A.startsOnStep(p.act) && !actDone(m, s - 1)) { const o = origin(m, s - 1); return { x: o.x, z: o.z, label: `${K.label(m.id)}: Zurück zum Ausgangspunkt – Lieferung neu starten` }; }
    // Suchmission: nur das ungefähre Suchgebiet, den Rest zeigt der Geigerzähler
    if (p.geiger) return { x: p.x + 22, z: p.z - 16, noBeacon: true, label: `${K.label(m.id)}: ${p.goal}` };
    const g = p.act && !actDone(m, s - 1) ? p.act.goal : st(m).pp === s - 1 ? `Auswertung fortsetzen (${p.sign[0]})` : p.goal;
    return { x: p.x, z: p.z, label: `${K.label(m.id)}: ${g}` };
  }
  if (s === m.steps.length + 1) return { x: m.giver.x, z: m.giver.z, label: `${K.label(m.id)}: Zurück zu ${m.giver.name}` };
  return null;
}
// ---------- Interaktive Aktionen (kact.js) ----------
let run = null;   // { m, k, obj }
const actDone = (m, k) => (st(m).ad || []).includes(k);
const origin = (m, k) => k === 0 ? m.giver : m.steps[k - 1];
function stopRun() { if (run && run.obj && run.obj.stop) run.obj.stop(); run = null; A.hideHud(); }
function startAct(m, k) {
  stopRun(); post = null;
  const step = m.steps[k], a = step.act;
  M.save.active = 'k_' + m.id;
  const me = { m, k, obj: null };
  run = me;
  const done = (r) => { if (run === me) finishAct(m, k, r); };   // verspätete Meldungen nach „Verlassen“ ignorieren
  // Kleinkrimineller-Modus (jüngere Jahrgänge): Aktionen etwas leichter – langsamere Verfolger, kleinere Sichtkegel usw.
  const easy = K.isKlein(K.subjOfChapter(m.id) || 'genetik');
  me.obj = A.start(easy ? { ...a, klein: true } : a, step, origin(m, k), done);
  if (run === me && !me.obj) me.overlay = true;
}
// Nach geschaffter Aktion: Karten (Verhör …) → ggf. Lernansicht → Akte. Wird das unterbrochen, merkt sich der Spielstand „pp“.
let post = null;
function runPost(m, k) {
  const a = m.steps[k].act, after = a.afterCards || (['chase', 'tail', 'race', 'reaction', 'memory', 'fusion', 'decay', 'sneak', 'escape', 'arson'].includes(a.type) ? a.cards : null);
  const head = a.afterHead || { chase: 'Verhör', tail: 'Abgehört', decay: 'Gutachten', arson: 'Funkspruch', smash: 'Abgehört' }[a.type] || 'Auswertung';
  const me = { m, k }; post = me;
  const fin0 = () => { if (post !== me) return; post = null; const o = st(m); if (o.pp === k) { delete o.pp; M.persist(); } UI.toast('Geschafft!', 1.5); setTimeout(() => M.runDialog(`${m.id}_s${k}`), 400); };
  const fin = a.lab ? () => { if (post === me) setTimeout(() => A.lab(a.lab, fin0), 350); } : fin0;
  if (after) setTimeout(() => A.cards(after, head, fin), 300); else fin();
}
function finishAct(m, k, r) {
  const msg = run && run.obj && run.obj.failMsg;
  stopRun();
  if (r === 'ok') {
    const o = st(m); o.ad = [...(o.ad || []), k]; o.pp = k; M.persist();   // sofort merken, sonst startet die Aktion während der Karten neu
    runPost(m, k);
  } else UI.toast(msg || 'Nicht geschafft – versuch es noch einmal.', 4);
}
// „✕ Verlassen“ in einem Aktions-, Karten- oder Laborfenster
A.setQuitDefault(() => {
  M.setBusy(false);
  if (post) { post = null; UI.toast('Unterbrochen. Am Schauplatz kannst du mit der Auswertung weitermachen.', 4); M.refresh(); return; }
  if (run) { stopRun(); UI.toast('Aktion verlassen. Du kannst sie am Schauplatz jederzeit neu starten.', 4); M.refresh(); }
});
// Kurierfahrten starten sofort, wenn der Schritt beginnt
function enterStep(m) {
  const s = st(m).s, k = s - 1, step = m.steps[k];
  if (step && step.act && A.startsOnStep(step.act) && !actDone(m, k)) setTimeout(() => startAct(m, k), 600);
}
// v29: G4 Mendel und G5 Proteinbiosynthese waren früher eigene Missionsreihen (n1–n3, g1–g4).
// Wer sie komplett hatte, bekommt die neuen Missionen als erledigt; angefangene alte Reihen starten neu.
function migrateLegacy() {
  const fin = M.save.finished || (M.save.finished = []);
  for (const [id, old] of [['mendel', ['n1', 'n2', 'n3']], ['pbs', ['g1', 'g2', 'g3', 'g4']]]) {
    const m = MIS.find((x) => x.id === id);
    if (m && !fin.includes(m.key) && old.every((o) => fin.includes(o))) { fin.push(m.key); st(m).s = m.steps.length + 2; }
  }
  if (M.save.active === 'mendel' || M.save.active === 'gen') M.save.active = null;
  M.persist();
}
export const actRunning = () => !!run;
// Wen oder was soll man gerade verfolgen? (Person bei Verfolgungsjagden, Auto beim Beschatten)
export function followTarget() { const o = run && run.obj; if (!o || !o.follow || !o.target) return null; const t = o.target(); return t && Number.isFinite(t.x) ? { x: t.x, y: t.y || 0, z: t.z, kind: o.follow } : null; }
export function onProfileLoaded() { stopRun(); post = null; migrateLegacy(); }
export function context(p) {
  if (busyPZ || M.busy() || run || post) return null;
  for (const m of MIS) {
    const s = st(m).s;
    if (s < 1 || s > m.steps.length) continue;
    const k = s - 1, pt = m.steps[k], a = pt.act;
    if (a && !actDone(m, k)) {
      if (A.startsOnStep(a)) {
        const o = origin(m, k);
        if (Math.hypot(p.x - o.x, p.z - o.z) < 4) return { label: a.restart || 'Neu starten', run: () => startAct(m, k) };
        continue;
      }
      if (A.startsOnArrival(a)) continue;   // startet von selbst beim Näherkommen
      const o = p.inVeh || p;
      if ((a.type === 'race' || !p.inVeh) && Math.hypot(o.x - pt.x, o.z - pt.z) < (p.inVeh ? 7 : 2.6)) return { label: a.label || 'Loslegen', run: () => startAct(m, k) };
      continue;
    }
    if (a && st(m).pp === k && !p.inVeh && Math.hypot(p.x - pt.x, p.z - pt.z) < 2.6) return { label: 'Auswertung fortsetzen', run: () => { M.save.active = 'k_' + m.id; runPost(m, k); } };
    if (!p.inVeh && Math.hypot(p.x - pt.x, p.z - pt.z) < 2.6) return { label: pt.label, run: () => { M.save.active = 'k_' + m.id; M.runDialog(`${m.id}_s${k}`); } };
  }
  return null;
}
function updateRun(dt, p, t) {
  if (run) {
    if (run.overlay) return;
    const r = run.obj.update(dt, p, t);
    if (r !== 'run') finishAct(run.m, run.k, r);
    return;
  }
  if (M.busy() || busyPZ) return;
  const m = MIS.find((x) => 'k_' + x.id === M.save.active); if (!m) return;
  const s = st(m).s, k = s - 1, step = m.steps[k];
  if (!(step && step.act && !actDone(m, k) && A.startsOnArrival(step.act))) return;
  const o = p.inVeh || p, d = Math.hypot(o.x - step.x, o.z - step.z);
  if (step.act.type === 'tail' && !p.inVeh) { if (d < 30) A.hud('🚗 Zum Beschatten brauchst du ein Auto – steig ein und komm zurück!', true); else A.hideHud(); return; }
  const ty = step.act.type;
  if (d < (ty === 'collect' || ty === 'photo' ? 20 : ty === 'tail' ? 25 : ty === 'sneak' ? 30 : 14)) startAct(m, k);
}
let tick = 0;
// Geigerzähler: Zählrate steigt nach dem Abstandsquadratgesetz, dazu zufälliger Nullwert (Hintergrundstrahlung)
let gT = 0, gShown = 0;
function geiger(dt, p) {
  const el = document.getElementById('geiger'); if (!el) return;
  const m = MIS.find((x) => 'k_' + x.id === M.save.active), s = m && st(m).s, step = m && s >= 1 && s <= m.steps.length && m.steps[s - 1];
  if (!step || !step.geiger || p.z < -1500) { el.classList.remove('on'); return; }
  const d = Math.hypot(p.x - step.x, p.z - step.z), rate = 25 + 360000 / (d * d + 9);
  if ((gT -= dt) <= 0) { gT = 0.35; gShown = Math.round(rate * (0.85 + Math.random() * 0.3)); }
  const lvl = Math.min(10, Math.round(Math.log10(gShown / 25 + 1) * 4.5));
  const sn = step.sensor;
  el.textContent = sn ? `${sn.icon || '📡'} ${sn.device || 'Signal'}: ${['eiskalt', 'kalt', 'kalt', 'kühl', 'lauwarm', 'warm', 'warm', 'heiß', 'heiß', 'sehr heiß!', 'direkt hier!'][lvl]}  ${'▮'.repeat(lvl)}${'▯'.repeat(10 - lvl)}`
    : `☢ ${gShown.toLocaleString('de-DE')} Impulse/min  ${'▮'.repeat(lvl)}${'▯'.repeat(10 - lvl)}`;
  el.classList.add('on'); el.classList.toggle('hot', d < 12);
}
export function update(dt, t = 0) {
  const p = E.state.player;
  radioUpdate(dt, t);
  geiger(dt, p);
  updateRun(dt, p, t);
  if ((tick -= dt) > 0) return; tick = 0.5;
  for (const pr of props) {
    const want = pr.show() && Math.hypot(p.x - pr.x, p.z - pr.z) < pr.near;
    if (want && !pr.objs) pr.objs = pr.make();
    else if (!want && pr.objs) {
      const m = pr.objs[0].material; scene.remove(...pr.objs); m.map.dispose(); m.dispose(); pr.objs[0].geometry.dispose(); pr.objs = null;
    }
  }
}
export function mapMarkers() {
  const out = [];
  for (const m of MIS) if (st(m).s === 0 && K.unlocked(m.id)) out.push({ x: m.giver.x, z: m.giver.z, color: '#ffd23f', label: K.label(m.id), clamp: true, start: true, name: K.fullName(m.id) });
  // begonnene, gerade nicht aktive Missionen: nächster Ort (Schritt oder Auftraggeber)
  for (const m of MIS) {
    const s = st(m).s; if (s < 1 || s > m.steps.length + 1 || M.save.active === 'k_' + m.id) continue;
    const q = s <= m.steps.length ? m.steps[s - 1] : m.giver;
    out.push({ x: q.x, z: q.z, color: '#ffd23f', label: K.label(m.id), start: true, name: `${K.fullName(m.id)} – weiter (begonnen)` });
  }
  const f = followTarget(); if (f) out.push({ x: f.x, z: f.z, color: '#ff2d6f', label: f.kind === 'car' ? '🚗' : '🏃', clamp: true, name: 'Verfolgen!' });
  return out;
}
export const debug = { followTarget: () => followTarget(), mapMarkers: () => mapMarkers(), finish: (id, k, r) => finishAct(MIS.find((m) => m.id === id), k, r), post: () => post, context, lab: (n, f) => A.lab(n, f), run: () => run, closeDlg: () => M.runDialog(null), unbusy: () => M.setBusy(false), startAct: (id, k) => startAct(MIS.find((m) => m.id === id), k), MIS, st, setS, Q };
