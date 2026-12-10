// Genetik 4 „Grüner Daumen“ (Mendelsche Regeln) und Genetik 5 „Bittere Medizin“ (Proteinbiosynthese, Operon)
// – seit v29 als Missionen der Missionsmaschine (gkurs). Fragen, Rätsel und Merksätze stammen aus den früheren
// Modulen mendel.js / genetik.js (die jetzt nur noch die Kulisse bauen). Alle Personen und Firmen sind frei erfunden.
import * as M from './mission.js';
import * as K from './kurs.js';
import { order, assign } from './kbase.js';

const kl = () => K.isKlein('genetik');

// ======================= G4 · Fragen =======================
const TM = 'Bio · Vererbung';
export const QM = {
  m_u: { topic: TM, q: 'Kreuzt man zwei reinerbige Eltern, die sich in einem Merkmal unterscheiden, dann sind alle Nachkommen der F1-Generation …', a: ['… gleich (uniform).', '… zur Hälfte wie die Mutter, zur Hälfte wie der Vater.', '… zufällig verschieden.'], c: 0,
    ex: '1. Mendelsche Regel (Uniformitätsregel): Alle F1-Nachkommen sind mischerbig (z. B. Vv) und sehen gleich aus – beim dominant-rezessiven Erbgang wie der dominante Elternteil.' },
  m_s: { topic: TM, q: 'Kreuzt man die mischerbigen F1-Pflanzen untereinander, zeigt die F2 die Merkmale im Verhältnis …', a: ['1 : 1', '3 : 1', '9 : 3 : 3 : 1'], c: 1,
    ex: '2. Mendelsche Regel (Spaltungsregel): Im dominant-rezessiven Erbgang zeigen ¾ das dominante und ¼ das rezessive Merkmal.' },
  m_g: { topic: TM, q: 'Und in welchem Verhältnis stehen die Genotypen VV : Vv : vv in der F2?', a: ['1 : 2 : 1', '3 : 1 : 0', '1 : 1 : 1'], c: 0,
    ex: 'Im Kreuzungsschema (Punnett-Quadrat) erscheint VV einmal, Vv zweimal und vv einmal.' },
  m_d: { topic: TM, q: 'Was bedeutet „rezessiv“?', a: ['Das Merkmal zeigt sich nur, wenn beide Allele es tragen (homozygot).', 'Das Merkmal setzt sich immer durch.', 'Das Merkmal wird nie vererbt.'], c: 0,
    ex: 'Ein rezessives Allel wird vom dominanten überdeckt. Sichtbar wird es nur beim Genotyp vv.' },
  m_gp: { topic: TM, q: 'Was ist der Unterschied zwischen Genotyp und Phänotyp?', a: ['Genotyp = Erbanlagen, Phänotyp = äußeres Erscheinungsbild', 'Genotyp = Aussehen, Phänotyp = Erbanlagen', 'Es gibt keinen Unterschied.'], c: 0,
    ex: 'Zwei Pflanzen können gleich aussehen (gleicher Phänotyp), aber verschiedene Erbanlagen haben – z. B. VV und Vv.' },
  m_t: { topic: TM, q: 'Wozu dient eine Rückkreuzung (Testkreuzung) mit einem homozygot-rezessiven Partner?', a: ['Um herauszufinden, ob ein dominant aussehendes Lebewesen rein- oder mischerbig ist', 'Um neue Merkmale zu erzeugen', 'Um die Pflanze schneller wachsen zu lassen'], c: 0,
    ex: 'Ist die getestete Pflanze VV, sind alle Nachkommen dominant. Ist sie Vv, zeigt etwa die Hälfte das rezessive Merkmal (1 : 1).' },
  m_t2: { topic: TM, q: 'Bei einer Testkreuzung zeigt etwa die Hälfte der Nachkommen das rezessive Merkmal. Die getestete Pflanze ist …', a: ['… reinerbig dominant (VV).', '… mischerbig (Vv).', '… reinerbig rezessiv (vv).'], c: 1,
    ex: 'Vv × vv ergibt Vv und vv im Verhältnis 1 : 1.' },
  m_i: { topic: TM, q: 'Welches Verhältnis der Phänotypen ergibt die Kreuzung VvBb × VvBb (zwei Merkmale, dominant-rezessiv)?', a: ['3 : 1', '1 : 2 : 1', '9 : 3 : 3 : 1'], c: 2,
    ex: '3. Mendelsche Regel (Unabhängigkeitsregel): Die Merkmale werden unabhängig voneinander vererbt und neu kombiniert – 16 Kombinationen im Verhältnis 9 : 3 : 3 : 1.' },
  m_i2: { topic: TM, lvl: 'p', q: 'Die Unabhängigkeitsregel gilt nur, wenn …', a: ['… die Gene auf verschiedenen Chromosomen liegen (nicht gekoppelt).', '… beide Merkmale dominant sind.', '… die Eltern verwandt sind.'], c: 0,
    ex: 'Liegen Gene dicht beieinander auf demselben Chromosom, werden sie meist gemeinsam vererbt (Genkopplung) – dann gilt die 3. Regel nicht.' },
  m_p: { topic: TM, lvl: 'p', q: 'Wie groß ist bei VvBb × VvBb die Wahrscheinlichkeit für eine Pflanze mit vvbb?', a: ['1/4', '1/16', '9/16'], c: 1,
    ex: 'vv hat die Wahrscheinlichkeit ¼, bb ebenfalls ¼. Unabhängig voneinander: ¼ · ¼ = 1/16.' },
  m_e: { topic: TM, q: 'Mit welchen Pflanzen machte Gregor Mendel seine berühmten Kreuzungsversuche?', a: ['Mit Erbsen', 'Mit Tomaten', 'Mit Sonnenblumen'], c: 0,
    ex: 'Gregor Mendel kreuzte im 19. Jahrhundert im Klostergarten in Brünn Erbsen und entdeckte so die Grundregeln der Vererbung.' },
};
M.addQuestions(QM);
QM.m_i2_k = { topic: TM, lvl: 'k', q: 'Wie viele Felder hat das Punnett-Quadrat bei einer Kreuzung mit zwei Merkmalen (VvBb × VvBb)?', a: ['4', '16', '9'], c: 1,
  ex: 'Jeder Elternteil bildet 4 verschiedene Keimzellen (VB, Vb, vB, vb). 4 × 4 = 16 Felder.' };
QM.m_p_k = { topic: TM, lvl: 'k', q: 'Vv × Vv: Wie viele von 4 Nachkommen sind im Durchschnitt grün (vv)?', a: ['1', '2', '3'], c: 0,
  ex: 'VV, Vv, Vv, vv – nur eins von vier Feldern ist vv. Also ¼ grün, ¾ violett.' };
M.addQuestions({ m_i2_k: QM.m_i2_k, m_p_k: QM.m_p_k });

const MERK_M = {
  n1: ['Allele: Varianten eines Gens. Dominant (V) überdeckt rezessiv (v).', 'Genotyp = Erbanlagen (VV, Vv, vv), Phänotyp = Erscheinungsbild.',
    '1. Regel (Uniformität): Reinerbige Eltern → alle F1-Nachkommen gleich.', '2. Regel (Spaltung): F1 × F1 → Phänotypen 3 : 1, Genotypen 1 : 2 : 1.'],
  n2: ['Testkreuzung: dominant aussehende Pflanze × homozygot rezessiv (vv).', 'Alle Nachkommen dominant → getestete Pflanze VV; Verhältnis 1 : 1 → Vv.',
    '3. Regel (Unabhängigkeit): Zwei Merkmale werden unabhängig vererbt – F2 im Verhältnis 9 : 3 : 3 : 1.', 'Gilt nur für Gene auf verschiedenen Chromosomen (keine Kopplung).'],
  n3: ['Mendel arbeitete mit Erbsen – reinerbige Linien, viele Nachkommen, Statistik.', 'Wahrscheinlichkeiten unabhängiger Merkmale werden multipliziert (¼ · ¼ = 1/16).',
    'Punnett-Quadrat: Keimzellen der Eltern in Zeile und Spalte, Kombinationen in den Feldern.'],
  n2_k: ['Rückkreuzung: dominant aussehende Pflanze × reinerbig rezessiv (vv) zeigt, ob sie VV oder Vv ist.', 'Alle Nachkommen dominant → VV; etwa halb und halb → Vv.',
    '3. Regel (Unabhängigkeit): Zwei Merkmale werden unabhängig vererbt – F2 im Verhältnis 9 : 3 : 3 : 1.', 'Punnett-Quadrat mit zwei Merkmalen: 4 × 4 = 16 Felder.'],
  n3_k: ['Mendel arbeitete mit Erbsen und zählte sehr viele Nachkommen.', 'Rezessive Merkmale zeigen sich nur, wenn beide Allele rezessiv sind (vv).',
    'Punnett-Quadrat: Keimzellen der Eltern in Zeile und Spalte, Kombinationen in den Feldern.'],
};

// ======================= G5 · Genetischer Code & Fragen =======================
const CODE = {};
(() => {
  const b = 'UCAG', aa = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  let k = 0;
  for (const x of b) for (const y of b) for (const z of b) CODE[x + y + z] = aa[k++];
})();
const AA_NAME = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': 'Stopp' };
function codeTable() {
  const b = 'UCAG';
  let h = '<table><tr><th>1. \\ 2.</th>' + [...b].map((x) => `<th>${x}</th>`).join('') + '<th>3.</th></tr>';
  for (const x of b) for (const z of b) {
    h += `<tr>${z === 'U' ? `<th rowspan="4">${x}</th>` : ''}`;
    for (const y of b) { const c = x + y + z, a = CODE[c]; h += `<td>${c} ${a === '*' ? 'Stopp' : AA_NAME[a] + ' (' + a + ')'}</td>`; }
    h += `<th>${z}</th></tr>`;
  }
  return h + '</table>';
}
const comp = { A: 'U', T: 'A', G: 'C', C: 'G' };
// Stark gekürzter mRNA-Abschnitt; übersetzt ergibt er den Anfang des menschlichen Präproinsulins (M-A-L-W-M-R)
const MRNA = 'AUGGCUCUGUGGAUGCGCUAA';          // Met-Ala-Leu-Trp-Met-Arg-Stopp (Anfang ähnelt dem echten Präproinsulin: M-A-L-W-M-R)
const TEMPLATE = [...MRNA].map((c) => ({ A: 'T', U: 'A', G: 'C', C: 'G' })[c]).join('');   // codogener Strang 3'→5'
const DELIVERY = ['AUG', 'GGU', 'CUU', 'GCU', 'GAU', 'GAA', 'UCU', 'UAA'];                  // M G L A D E S Stopp → „GLADES“

const TG = 'Bio · Genetik';
export const QG = {
  g_t1: { topic: TG, q: 'Welches Enzym schreibt bei der Transkription die DNA in mRNA um?', a: ['DNA-Polymerase', 'RNA-Polymerase', 'Ligase'], c: 1,
    ex: 'Die RNA-Polymerase bindet am Promotor, öffnet die DNA-Doppelhelix und baut die mRNA komplementär zum codogenen Strang auf.' },
  g_t2: { topic: TG, q: 'Welche Base steht in der RNA an Stelle von Thymin?', a: ['Uracil', 'Adenin', 'Cytosin'], c: 0,
    ex: 'RNA enthält Uracil (U) statt Thymin (T). Deshalb paart in der mRNA ein U mit dem A der DNA.' },
  g_t3: { topic: TG, q: 'Wo findet die Transkription bei Eukaryoten (z. B. Menschen) statt?', a: ['Am Ribosom', 'Im Zellkern', 'In der Zellmembran'], c: 1,
    ex: 'Bei Eukaryoten liegt die DNA im Zellkern – dort wird transkribiert. Bei Bakterien (ohne Zellkern) passiert alles im Cytoplasma.' },
  g_t4: { topic: TG, lvl: 'p', q: 'In welche Richtung wird die neue mRNA verlängert?', a: ["5' → 3'", "3' → 5'", 'In beide Richtungen gleichzeitig'], c: 0,
    ex: "Die RNA-Polymerase liest den codogenen Strang in 3'→5'-Richtung und baut die mRNA in 5'→3'-Richtung auf." },
  g_p1: { topic: TG, lvl: 'p', q: 'Was passiert beim Spleißen?', a: ['Exons werden herausgeschnitten.', 'Introns werden herausgeschnitten und die Exons verbunden.', 'An die mRNA wird eine Kappe gehängt.'], c: 1,
    ex: 'Introns sind nicht codierende Abschnitte. Das Spleißosom schneidet sie aus der prä-mRNA heraus und verknüpft die Exons.' },
  g_p2: { topic: TG, lvl: 'p', q: "Wozu dienen 5'-Cap und Poly-A-Schwanz?", a: ['Sie codieren zusätzliche Aminosäuren.', 'Sie schützen die mRNA vor Abbau und helfen bei Export und Translation.', 'Sie markieren die Introns.'], c: 1,
    ex: "Die Kappe am 5'-Ende und der Poly-A-Schwanz am 3'-Ende schützen die mRNA vor Abbau, helfen beim Export aus dem Zellkern und beim Start der Translation." },
  g_p3: { topic: TG, lvl: 'p', q: 'Warum braucht man für die Insulinherstellung in Bakterien eine Gen-Kopie ohne Introns (cDNA)?', a: ['Bakterien können nicht spleißen.', 'Bakterien haben keine Ribosomen.', 'Bakterien nutzen einen anderen genetischen Code.'], c: 0,
    ex: 'Bakterien haben kein Spleißosom. Darum wird die reife mRNA mit reverser Transkriptase in cDNA umgeschrieben – eine Gen-Kopie ganz ohne Introns.' },
  g_p4: { topic: TG, lvl: 'p', q: 'Was ermöglicht alternatives Spleißen?', a: ['Aus einem Gen können verschiedene Proteine entstehen.', 'Introns werden zu Exons.', 'Die DNA wird schneller kopiert.'], c: 0,
    ex: 'Je nachdem, welche Exons verbunden werden, entstehen unterschiedliche mRNAs – und damit verschiedene Proteine aus demselben Gen.' },
  g_c1: { topic: TG, q: 'Mit welchem Codon beginnt die Translation?', a: ['UAA', 'AUG', 'GGG'], c: 1,
    ex: 'AUG ist das Startcodon und codiert Methionin. UAA, UAG und UGA sind Stoppcodons.' },
  g_c2: { topic: TG, lvl: 'p', q: 'Welches Anticodon hat die tRNA, die an das Codon AUG bindet?', a: ['UAC', 'TAC', 'AUG'], c: 0,
    ex: 'Das Anticodon der tRNA ist komplementär zum Codon: A–U, U–A, G–C. Zu AUG passt also UAC (in RNA gibt es kein T).' },
  g_c3: { topic: TG, q: 'Wo findet die Translation statt?', a: ['Im Zellkern', 'An den Ribosomen im Cytoplasma', 'Im Golgi-Apparat'], c: 1,
    ex: 'Die Ribosomen lesen die mRNA im Cytoplasma Codon für Codon ab. tRNAs bringen die passenden Aminosäuren.' },
  g_c4: { topic: TG, lvl: 'p', q: 'Der genetische Code ist „degeneriert“. Was heißt das?', a: ['Er funktioniert nur bei Menschen.', 'Mehrere Codons können für dieselbe Aminosäure stehen.', 'Er verändert sich mit dem Alter.'], c: 1,
    ex: 'Es gibt 64 Codons, aber nur 20 Aminosäuren. Viele Aminosäuren haben deshalb mehrere Codons, z. B. Leucin sechs.' },
  g_o1: { topic: TG, lvl: 'p', q: 'lac-Operon ohne Laktose: Was passiert?', a: ['Der Repressor sitzt auf dem Operator – die Strukturgene werden nicht abgelesen.', 'Die Strukturgene werden ständig abgelesen.', 'Der Promotor wird herausgeschnitten.'], c: 0,
    ex: 'Ohne Laktose blockiert der aktive Repressor den Operator. Die RNA-Polymerase kommt nicht an den Strukturgenen vorbei.' },
  g_o2: { topic: TG, lvl: 'p', q: 'Warum werden die Gene des lac-Operons abgelesen, wenn Laktose da ist?', a: ['Laktose zerstört die DNA.', 'Allolaktose bindet an den Repressor, er ändert seine Form und löst sich vom Operator.', 'Laktose ist selbst eine RNA-Polymerase.'], c: 1,
    ex: 'Das nennt man Substratinduktion: Der Stoff, der abgebaut werden soll, schaltet die Gene für seinen Abbau selbst an.' },
  g_o3: { topic: TG, lvl: 'p', q: 'Der Operator ist so verändert, dass der Repressor nicht mehr binden kann. Folge?', a: ['Die Strukturgene werden nie abgelesen.', 'Die Strukturgene werden dauerhaft abgelesen – egal ob Laktose da ist.', 'Nur noch bei Glucose wird abgelesen.'], c: 1,
    ex: 'Ohne Bindestelle für den Repressor gibt es keinen „Aus-Schalter“ mehr: Die Gene sind ständig aktiv (konstitutiv).' },
  g_o4: { topic: TG, lvl: 'p', q: 'Beim trp-Operon wird die Transkription gestoppt, wenn …', a: ['… genug Tryptophan vorhanden ist (Endprodukt-Repression).', '… Laktose fehlt.', '… die Zelle sich teilt.'], c: 0,
    ex: 'Tryptophan bindet als Corepressor an den Repressor und aktiviert ihn. So stoppt die Zelle die Herstellung, wenn genug Endprodukt da ist.' },
  g_i1: { topic: TG, q: 'Wofür braucht der Körper Insulin?', a: ['Es senkt den Blutzuckerspiegel.', 'Es transportiert Sauerstoff.', 'Es verdaut Fette im Darm.'], c: 0,
    ex: 'Insulin aus der Bauchspeicheldrüse sorgt dafür, dass Zellen Zucker aus dem Blut aufnehmen. Menschen mit Typ-1-Diabetes müssen es spritzen.' },
  g_i2: { topic: TG, q: 'Woher stammt heute das meiste Humaninsulin für Diabetiker?', a: ['Aus Schweinen und Rindern', 'Aus gentechnisch veränderten Mikroorganismen', 'Aus Pflanzen'], c: 1,
    ex: 'Seit den 1980er-Jahren wird Humaninsulin gentechnisch hergestellt: Das Gen wird in Bakterien oder Hefen eingebaut, die dann das menschliche Hormon produzieren.' },
};
// Sek-I-Varianten (Kleinkrimineller-Modus)
const KQ = (q, a, c, ex) => ({ topic: TG, lvl: 'k', q, a, c, ex });
Object.assign(QG, {
  g_t4_k: KQ('Welche Base wird in der mRNA gegenüber einem A der DNA eingebaut?', ['U (Uracil)', 'T (Thymin)', 'G (Guanin)'], 0, 'In RNA gibt es kein Thymin – stattdessen Uracil. Also: A der DNA → U in der mRNA.'),
  g_p1_k: KQ('Wo wird die DNA in eine mRNA umgeschrieben?', ['Im Zellkern', 'Am Ribosom', 'In der Zellmembran'], 0, 'Die DNA bleibt geschützt im Zellkern. Dort entsteht die mRNA-Abschrift.'),
  g_p2_k: KQ('Warum macht die Zelle überhaupt eine mRNA-Abschrift?', ['Die DNA bleibt im Zellkern, die Abschrift wandert zu den Ribosomen.', 'Die DNA ist zu kurz.', 'mRNA ist ein Ersatz für Proteine.'], 0, 'Wie eine Kopie aus einem wertvollen Buch: Das Original bleibt im Tresor (Zellkern), die Kopie geht in die Werkstatt (Ribosom).'),
  g_p3_k: KQ('Wie heißt das Umschreiben von DNA in mRNA?', ['Transkription', 'Translation', 'Replikation'], 0, 'Transkription = Abschreiben. Translation = Übersetzen in Aminosäuren.'),
  g_p4_k: KQ('Wie heißt das Übersetzen der mRNA in ein Protein?', ['Translation', 'Transkription', 'Mutation'], 0, 'An den Ribosomen wird die Basenfolge in eine Aminosäurekette übersetzt.'),
  g_c2_k: KQ('Wie viele Basen bilden ein Codon?', ['3', '2', '4'], 0, 'Ein Codon = drei Basen = eine Aminosäure (Basentriplett).'),
  g_c4_k: KQ('Was bedeutet ein Stopp-Codon (z. B. UAA)?', ['Hier endet das Protein.', 'Hier beginnt das Protein.', 'Hier wird die DNA kopiert.'], 0, 'Bei einem Stopp-Codon löst sich die fertige Aminosäurekette vom Ribosom.'),
  g_o1_k: KQ('Bakterien schalten Gene nur an, wenn sie sie brauchen. Wenn keine Laktose da ist, sind die Laktose-Gene …', ['… aus – ein Repressor blockiert sie.', '… immer an.', '… zerstört.'], 0, 'Der Repressor sitzt wie ein Riegel vor den Genen.'),
  g_o2_k: KQ('Was passiert, wenn Laktose da ist?', ['Der Repressor löst sich – die Gene werden abgelesen.', 'Das Bakterium stirbt.', 'Die DNA wird verdoppelt.'], 0, 'Laktose (genauer: Allolaktose) zieht den Riegel weg – die Gene gehen an.'),
  g_o3_k: KQ('Warum lohnt sich so ein Gen-Schalter für Bakterien?', ['Sie bauen Enzyme nur, wenn sie sie brauchen – das spart Energie.', 'Sie werden dadurch größer.', 'Sie können dann fliegen.'], 0, 'Proteine herzustellen kostet viel Energie.'),
  g_o4_k: KQ('Was ist ein Repressor?', ['Ein Protein, das als „Aus-Schalter“ Gene blockiert', 'Ein Teil des Ribosoms', 'Eine Base der DNA'], 0, 'Er bindet an den Operator und versperrt der RNA-Polymerase den Weg.'),
});
M.addQuestions(QG);

const MERK_G = {
  g1: ['Transkription: Ein Gen (DNA) wird in mRNA umgeschrieben.', 'Die RNA-Polymerase bindet am Promotor und liest den codogenen Strang in 3\'→5\'-Richtung.',
    'Basenpaarung: A–U, T–A, G–C, C–G. RNA enthält Uracil statt Thymin.', 'Ort: bei Eukaryoten im Zellkern, bei Bakterien im Cytoplasma.'],
  g2: ['Eukaryotische Gene bestehen aus Exons (codierend) und Introns (nicht codierend).', 'Spleißen: Introns werden aus der prä-mRNA entfernt, Exons verbunden.',
    "5'-Cap und Poly-A-Schwanz schützen die mRNA und helfen bei Export und Translation.", 'Bakterien können nicht spleißen – für Insulin aus Bakterien braucht man cDNA ohne Introns.'],
  g3: ['Translation: An den Ribosomen wird die mRNA in eine Aminosäurekette übersetzt.', 'Ein Codon = 3 Basen = 1 Aminosäure. Start: AUG (Met), Stopp: UAA, UAG, UGA.',
    'Die tRNA bringt die Aminosäure; ihr Anticodon paart mit dem Codon.', 'Der Code ist universell und degeneriert (mehrere Codons pro Aminosäure).'],
  g4: ['Operon (Bakterien): Promotor + Operator + Strukturgene, gesteuert vom Regulatorgen.', 'lac-Operon ohne Laktose: Repressor blockiert den Operator → keine Transkription.',
    'Mit Laktose bindet Allolaktose den Repressor → er löst sich → Gene werden abgelesen (Substratinduktion).', 'trp-Operon: genug Tryptophan → Repressor aktiv → Gene aus (Endprodukt-Repression).'],
  g2_k: ['Vom Gen zum Protein: Die DNA bleibt im Zellkern.', 'Transkription: Im Zellkern entsteht eine mRNA-Abschrift des Gens.', 'Die mRNA wandert aus dem Zellkern zu den Ribosomen.', 'Translation: Am Ribosom wird die mRNA in ein Protein (z. B. Insulin) übersetzt.'],
  g3_k: ['Translation: An den Ribosomen wird die mRNA in eine Aminosäurekette übersetzt.', 'Ein Codon = 3 Basen = 1 Aminosäure. Start: AUG, Stopp: z. B. UAA.', 'Mit der Code-Sonne/Code-Tabelle kann man jedes Codon übersetzen.'],
  g4_k: ['Bakterien können Gene an- und ausschalten.', 'Ohne Laktose blockiert ein Repressor die Gene (aus).', 'Mit Laktose löst sich der Repressor – die Gene werden abgelesen (an).', 'So sparen Bakterien Energie: Enzyme nur bei Bedarf.'],
};

// ======================= G4 · Rätsel =======================
const geno = ['VV', 'Vv', 'vv'].map((g) => ({ id: g, label: g }));
const pzF1 = () => ({
  title: 'Zuchtbuch: P-Generation', tag: 'RÄTSEL · KREUZUNGSSCHEMA',
  intro: 'Verde kreuzt eine reinerbig violette Pflanze (VV) mit einer reinerbig grünen (vv). Violett (V) ist dominant.\nFülle das Kreuzungsschema: Welche Genotypen entstehen in der F1?',
  ref: '<div class="seq">Keimzellen: V, V (Mutter) × v, v (Vater)</div>',
  kind: 'build', slots: 4, slotLabels: ['V + v', 'V + v', 'V + v', 'V + v'], tiles: geno, answer: ['Vv', 'Vv', 'Vv', 'Vv'],
  hint: 'Jedes Feld bekommt ein Allel von der Mutter und eins vom Vater.',
  check: (sel) => sel.every((g) => g === 'Vv') ? { ok: true, msg: 'Richtig: Alle F1-Pflanzen sind Vv – und sehen alle violett aus (Uniformitätsregel).' } : { ok: false, msg: 'Nicht alle Felder stimmen.' },
});
const pzF2 = () => ({
  title: 'Zuchtbuch: F2-Generation', tag: 'RÄTSEL · KREUZUNGSSCHEMA',
  intro: 'Verde hat zwei F1-Pflanzen miteinander gekreuzt: Vv × Vv. Fülle das Punnett-Quadrat.',
  ref: '<div class="seq">Keimzellen: V, v × V, v</div>',
  kind: 'build', slots: 4, slotLabels: ['V + V', 'V + v', 'v + V', 'v + v'], tiles: geno, answer: ['VV', 'Vv', 'Vv', 'vv'],
  hint: 'Ein großes V gewinnt immer: V + v ergibt Vv.',
  check: (sel) => sel.join() === 'VV,Vv,Vv,vv' ? { ok: true, msg: 'Richtig: 1 VV : 2 Vv : 1 vv – also 3 violett : 1 grün (Spaltungsregel).' } : { ok: false, msg: 'Noch nicht richtig.' },
});
const pzTest = () => assign('Testkreuzung: Welche Pflanzen sind reinerbig?', 'RÄTSEL · RÜCKKREUZUNG',
  'Verde will nur reinerbig violette Mutterpflanzen behalten. Er hat jede violette Pflanze mit einer grünen (vv) gekreuzt. Lies die Ergebnisse und ordne zu.', ['reinerbig (VV)', 'mischerbig (Vv)'],
  [['Pflanze A: 24 violett · 0 grün', 1], ['Pflanze B: 12 violett · 11 grün', 2], ['Pflanze C: 31 violett · 0 grün', 1], ['Pflanze D: 9 violett · 10 grün', 2]],
  'Richtig: A und C sind reinerbig, B und D mischerbig.', 'VV × vv ergibt nur Vv (alle violett). Vv × vv ergibt Vv und vv etwa 1 : 1.');
const pzDi = () => ({
  title: 'Die Spezialsorte: zwei Merkmale', tag: 'RÄTSEL · DIHYBRIDER ERBGANG',
  intro: 'Verde will violette (V) UND buschige (B) Pflanzen. Er kreuzt VvBb × VvBb. Wie viele der 16 Felder im Punnett-Quadrat zeigen welchen Phänotyp?',
  kind: 'build', slots: 4, slotLabels: ['violett + buschig', 'violett + schlank', 'grün + buschig', 'grün + schlank'], tiles: ['1', '3', '4', '6', '9'].map((x) => ({ id: x, label: x })), answer: ['9', '3', '3', '1'],
  hint: 'Die Merkmale werden unabhängig vererbt: ¾ · ¾ = 9/16, ¾ · ¼ = 3/16, ¼ · ¼ = 1/16.',
  check: (sel) => sel.join() === '9,3,3,1' ? { ok: true, msg: 'Richtig: 9 : 3 : 3 : 1 (Unabhängigkeitsregel).' } : { ok: false, msg: 'Die Zahlen stimmen noch nicht (zusammen müssen es 16 sein).' },
});
const pzRules = () => assign('Verdes Spickzettel: Die drei Mendelschen Regeln', 'RÄTSEL · MENDELSCHE REGELN',
  'In Verdes Jacke steckt ein Zettel mit seinen Kreuzungen. Welche Mendelsche Regel zeigt sich jeweils?', ['1. Uniformitätsregel', '2. Spaltungsregel', '3. Unabhängigkeitsregel'],
  [['VV × vv → alle Nachkommen Vv, alle violett', 1], ['Vv × Vv → 3 violett : 1 grün', 2], ['VvBb × VvBb → 9 : 3 : 3 : 1, Merkmale neu kombiniert', 3], ['Zwei reinerbige Elternsorten → F1 sieht einheitlich aus', 1], ['F1 × F1 → das rezessive Merkmal taucht wieder auf', 2]],
  'Richtig! Uniformität (F1 gleich), Spaltung (F2 3 : 1), Unabhängigkeit (9 : 3 : 3 : 1).', 'Uniform = gleich (F1). Spaltung = F2 trennt sich auf. Unabhängig = zwei Merkmale mischen sich neu.');

// ======================= G5 · Rätsel =======================
const pzTx = () => {
  const n = kl() ? 12 : MRNA.length, bases = [...TEMPLATE.slice(0, n)], want = bases.map((b) => comp[b]);
  return {
    title: 'Transkription: Laborbuch rekonstruieren', tag: 'RÄTSEL · TRANSKRIPTION',
    intro: `Auf der Seite steht nur der codogene DNA-Strang (3'→5'). Baue die mRNA (5'→3'), wie es die RNA-Polymerase tun würde.\nTippe die Basen der Reihe nach an.`,
    ref: `<div class="seq">DNA 3' ${bases.join('')} 5'</div>`,
    kind: 'build', slots: n, slotLabels: bases, tiles: ['A', 'U', 'G', 'C', 'T'].map((b) => ({ id: b, label: b, cls: b })), answer: want,
    hint: 'A paart mit U, T mit A, G mit C, C mit G. In RNA gibt es kein T!',
    check: (sel) => {
      if (sel.includes('T')) return { ok: false, msg: 'In der mRNA steht kein Thymin (T)!' };
      const wrong = sel.filter((b, i) => b !== want[i]).length;
      return wrong ? { ok: false, msg: `${wrong} Base(n) passen noch nicht.` } : { ok: true, msg: `Richtig! mRNA: 5' ${want.join('')} 3' – der Anfang des Insulin-Gens.` };
    },
  };
};
const SEGS = [{ l: 'AUGGCUCUG', ex: true }, { l: 'GUAAGU…CAG', ex: false }, { l: 'UGGAUG', ex: true }, { l: 'GUGAGU…UUAG', ex: false }, { l: 'CGCUAA', ex: true }];
const pzSplice = () => kl()
  ? order('Vom Gen zum Insulin', 'RÄTSEL · PROTEINBIOSYNTHESE', 'Helix hat in der Kapsel ein Schaubild versteckt. Bring die Schritte vom Gen zum Insulin in die richtige Reihenfolge.',
    ['DNA (Gen) im Zellkern', 'Transkription: mRNA-Abschrift entsteht', 'mRNA verlässt den Zellkern', 'Ribosom übersetzt die mRNA (Translation)', 'Fertiges Protein: Insulin'],
    ['Insulin wird zu DNA'], 'Richtig! Erst Transkription im Zellkern, dann Translation am Ribosom.', 'Die DNA verlässt den Zellkern nie – nur ihre Abschrift.')
  : assign('Prozessierung: Spleißen', 'RÄTSEL · PROZESSIERUNG', 'In der Kapsel steckt ein Ausdruck der prä-mRNA des Insulin-Gens. Entscheide für jeden Abschnitt: behalten (Exon) oder herausschneiden (Intron)?\nTipp: Introns beginnen meist mit GU und enden mit AG.',
    ['behalten', 'herausschneiden'], SEGS.map((s) => [s.l, s.ex ? 1 : 2]), 'Richtig! Reife mRNA: AUGGCUCUG + UGGAUG + CGCUAA', 'Schau auf Anfang (GU…) und Ende (…AG) jedes Abschnitts.');
const pzDecode = () => {
  const letters = DELIVERY.map((c) => CODE[c]), pool = [...new Set([...letters, 'K', 'W', 'F', 'Q'])].sort();
  return {
    title: 'Translation: Lieferschein entschlüsseln', tag: 'RÄTSEL · TRANSLATION',
    intro: 'Der Lieferschein ist mit Codons verschlüsselt. Übersetze jedes Codon mit der Code-Tabelle in seine Aminosäure (Ein-Buchstaben-Kürzel). Die Buchstaben ergeben den Lieferort.',
    ref: `<div class="seq">mRNA 5' ${DELIVERY.join(' ')} 3'</div>${codeTable()}`,
    kind: 'build', slots: DELIVERY.length, slotLabels: DELIVERY, answer: letters,
    tiles: [...pool.map((l) => ({ id: l, label: l === '*' ? 'Stopp' : l })), ...(pool.includes('*') ? [] : [{ id: '*', label: 'Stopp' }])],
    hint: 'Erste Base = Zeile links, zweite Base = Spalte oben, dritte Base = rechts.',
    check: (sel) => { const wrong = sel.filter((l, i) => l !== letters[i]).length; return wrong ? { ok: false, msg: `${wrong} Codon(s) falsch übersetzt.` } : { ok: true, msg: 'Entschlüsselt: G-L-A-D-E-S – die Everglades!' }; },
  };
};
const pzOperon = () => kl()
  ? assign('Der Insulin-Schalter', 'RÄTSEL · GEN-SCHALTER', 'Helix steuert seine Bakterien mit einem Gen-Schalter. Stelle für jede Situation ein, ob die Gene an oder aus sind.', ['Gene AN', 'Gene AUS'],
    [['Keine Laktose im Tank', 2], ['Laktose im Tank', 1], ['Repressor sitzt auf dem Schalter (Operator)', 2], ['Repressor ist abgefallen', 1]],
    'Richtig! Ohne Laktose blockiert der Repressor – mit Laktose gehen die Gene an.', 'Laktose zieht den „Riegel“ (Repressor) weg.')
  : order('Operon-Baukasten', 'RÄTSEL · OPERON', 'Auf Helix’ Whiteboard ist das lac-Operon durcheinander. Bringe die Abschnitte in die richtige Reihenfolge auf der DNA.',
    ['Regulatorgen', 'Promotor', 'Operator', 'Strukturgene'], ['Ribosom', 'Intron'],
    'Richtig: Regulatorgen – Promotor – Operator – Strukturgene (lacZ, lacY, lacA).', 'Das Regulatorgen liegt vorne. Die RNA-Polymerase setzt am Promotor an und muss am Operator vorbei zu den Strukturgenen.');
const pzSchalt = () => kl()
  ? assign('Protokoll für Prof. Brandt', 'RÄTSEL · GEN-SCHALTER', 'Prof. Brandt will wissen, was im Steuercomputer passiert ist. Stimmen deine Notizen?', ['stimmt', 'falsch'],
    [['Ohne Laktose hält der Repressor die Insulin-Gene aus.', 1], ['Mit Laktose löst sich der Repressor – die Gene werden abgelesen.', 1], ['Mehr Laktose hätte die Produktion gestoppt.', 2], ['So sparen Bakterien Energie: Enzyme nur bei Bedarf.', 1]],
    'Richtig! Du hast die Produktion gestoppt, indem du die Laktose abgestellt hast.', 'Laktose ist der Schlüssel, der den Riegel öffnet.')
  : {
    title: 'Schaltplan des Operons', tag: 'RÄTSEL · OPERON', intro: 'Stell für beide Situationen ein, was der Repressor tut und ob die Strukturgene abgelesen werden.', kind: 'switch',
    tiles: [
      { id: 'r0', label: 'OHNE Laktose: Repressor', states: ['?', 'bindet am Operator', 'löst sich vom Operator'] },
      { id: 's0', label: 'OHNE Laktose: Strukturgene', states: ['?', 'werden abgelesen', 'werden nicht abgelesen'] },
      { id: 'r1', label: 'MIT Laktose: Repressor', states: ['?', 'bindet am Operator', 'löst sich vom Operator'] },
      { id: 's1', label: 'MIT Laktose: Strukturgene', states: ['?', 'werden abgelesen', 'werden nicht abgelesen'] },
    ],
    answer: [1, 2, 2, 1], hint: 'Laktose (genauer: Allolaktose) ist der Schlüssel, der den Repressor vom Operator löst.',
    check: (sel) => sel.join() === '1,2,2,1' ? { ok: true, msg: 'Genau: Substratinduktion!' } : { ok: false, msg: 'Der Schaltplan stimmt noch nicht.' },
  };

// ======================= Missionen =======================
const F = { verde: [-290, 208.2], book: [-277.5, 208.4], beds: [-290, 236], fields: [-290, 262], shed: [-264.5, 210.6] };
const reyesCols = { shirt: '#1d3b6b', skin: '#a0704a', hair: '#111111', pants: '#1a2638' };
export const GEN45 = [
  { id: 'mendel', key: 'k_mendel', name: 'Grüner Daumen', reward: 4500,
    giver: { name: 'Kommissarin Reyes', x: -72, z: 85, rot: Math.PI, cols: reyesCols, o: { longHair: true } },
    intro: ['Die „Gärtnerei Verde“ in Coral Gables verkauft angeblich Zierpflanzen. Wir vermuten dahinter eine illegale Hanfplantage. Don Verde sucht gerade eine Aushilfe – aber er stellt nur Leute ein, die etwas von Vererbung verstehen.',
      'Bewirb dich undercover, sammle Beweise und bring sie mir. (Personen und Orte sind frei erfunden. Die Pflanzen-Merkmale sind vereinfachte Lernbeispiele.)'],
    startOpt: 'Ich bewerbe mich undercover.',
    steps: [
      { x: F.verde[0], z: F.verde[1], sign: ['GÄRTNEREI VERDE', 'Aushilfe gesucht'], label: 'Zuchtbuch ausfüllen', goal: 'Bewirb dich bei Don Verde in der Gärtnerei (Coral Gables)',
        doc: 'Don Verde: „Ich kreuze Pflanzen wie Gregor Mendel seine Erbsen. Meine Spezialsorte hat violette Blätter – violett (V) ist dominant über grün (v). Probeaufgabe: Trag in mein Zuchtbuch ein, was bei der ersten Kreuzung herauskommt.“',
        pz: pzF1 },
      { x: F.book[0], z: F.book[1], sign: ['ZUCHTBUCH', 'Kreuzungen'], label: 'F2 eintragen', goal: 'Werte am Arbeitstisch Verdes Zuchtbuch aus',
        doc: 'Don Verde: „Gut. Jetzt die zweite Generation: Ich habe zwei violette F1-Pflanzen miteinander gekreuzt – und plötzlich sind wieder grüne dabei! Trag ein, warum.“',
        pz: pzF2 },
      { x: F.beds[0], z: F.beds[1], sign: ['PRIVAT', 'Betreten verboten'], label: 'Liste am Pfosten lesen', goal: 'Schleich dich hinter das Gewächshaus zu Verdes „besonderen Beeten“',
        doc: 'Hinter dem Gewächshaus: fünf Felder mit Hanf! An einem Pfosten hängt Verdes Liste mit Testkreuzungen – er will nur reinerbige Mutterpflanzen behalten.',
        pz: pzTest },
      { x: F.fields[0], z: F.fields[1], sign: ['FELD 1–5', 'Spezialsorte'], label: 'Zuchtziel-Tafel lesen', goal: 'Mach Beweisfotos von der Plantage',
        doc: 'Zwischen den Feldern steht eine Tafel: „Ziel: violett UND buschig! VvBb × VvBb – wie viele von 16?“ Verde züchtet auf zwei Merkmale gleichzeitig.\n\nDein Handy vibriert – Kommissarin Reyes: „Hanf? Und die Ernte geht morgen früh raus? Bis wir einen Durchsuchungsbeschluss haben, ist alles weg. Im Schuppen neben dem Gewächshaus steht ein Benzinkanister. Sorg dafür, dass die Ernte unbrauchbar wird – und lass dich nicht von Verde erwischen. Ich hab dir das nie gesagt.“',
        pz: pzDi },
      { x: F.shed[0], z: F.shed[1], sign: ['SCHUPPEN', 'Gärtnerei Verde'], label: 'Verdes Jacke durchsuchen', goal: 'Hol den Benzinkanister aus dem Schuppen neben dem Gewächshaus',
        doc: 'Hinter dir lodert die Plantage. Verde ist zur Straße gerannt – direkt in die Arme der Polizei. Seine Jacke hängt noch am Schuppen. In der Tasche: ein Spickzettel mit seinen Kreuzungen und eine Kundenliste.',
        pz: pzRules },
    ],
    back: 'Das Feuer sieht man bis Downtown … ich weiß natürlich von nichts. Was hast du für mich?', backOpt: 'Fotos, Verdes Testkreuzungen und seine Kundenliste. Die Ernte ist Asche.',
    quiz: { profi: ['m_s', 'm_g', 'm_t2', 'm_i', 'm_p'], klein: ['m_u', 'm_s', 'm_d', 'm_p_k', 'm_e'] }, libQ: Object.keys(QM),
    outro: 'Verde wurde an der Straße festgenommen – mit Zuchtbuch und Kundenliste. Die Plantage ist Asche, die Kundenliste bringt uns noch weiter. Und du kannst jetzt die Mendelschen Regeln erklären. Respekt!',
    merk: { profi: [MERK_M.n1[0], MERK_M.n1[2], MERK_M.n1[3], MERK_M.n2[1], MERK_M.n2[2]], klein: [MERK_M.n1[0], MERK_M.n1[2], MERK_M.n1[3], MERK_M.n2_k[1], MERK_M.n2_k[2]] } },

  { id: 'pbs', key: 'k_pbs', name: 'Bittere Medizin', reward: 5000,
    giver: { name: 'Prof. Brandt (Genetik)', x: 56.2, z: -268.8, rot: Math.PI, cols: { shirt: '#ffffff', skin: '#e8b894', hair: '#7a5230', pants: '#2b2d42' }, o: { longHair: true, clipboard: true } },
    intro: ['Heute Nacht wurde in mein Labor eingebrochen. Gestohlen wurde ein Bakterienstamm, der menschliches Insulin herstellt – und Seiten aus meinem Laborbuch. Ohne Insulin können Menschen mit Typ-1-Diabetes nicht leben.',
      'Ich habe einen Verdacht: Dr. Helix, ein ehemaliger Mitarbeiter. Er will „billiges Insulin“ verkaufen – ohne jede Kontrolle. Hilf mir! (Alle Personen und Firmen sind frei erfunden.)'],
    startOpt: 'Ich sichere die Spuren.',
    steps: [
      { x: 64, z: -269, sign: ['INSTITUT FÜR GENETIK', 'Labor 3'], label: 'Laborbuch ansehen', goal: 'Sichere die Einbruchsspuren am Institut für Genetik',
        doc: 'Die meisten Seiten des Laborbuchs sind herausgerissen. Übrig ist nur der codogene DNA-Strang eines Gen-Abschnitts. Prof. Brandt braucht die passende mRNA, um zu sehen, welchen Teil des Insulin-Gens Helix gesucht hat.',
        pz: pzTx },
      { x: 134, z: -30, sign: ['HAFENPOLIZEI', 'Bayside Marina'], label: 'Kapsel öffnen', goal: 'Hol die Kapsel bei der Hafenpolizei in der Bayside Marina ab',
        doc: 'Die Hafenpolizei hat bei der Messboje eine wasserdichte Kapsel aus der Bucht gefischt. Darin: Helix’ Notizen zum Weg vom Gen zum Insulin – und ein Zettel: „Ware → Lagerhalle 7, Hafen“.',
        pz: pzSplice },
      { x: 104, z: 264, sign: ['LAGERHALLE 7', 'Import · Export'], label: 'Lieferschein lesen', goal: 'Schnapp dir Helix’ Kurier an der Lagerhalle 7',
        doc: 'In der Halle: Kartons voller Insulin-Pens mit dem Aufdruck „100 % echt“. Die Kühlschränke sind aus, die Kühlpacks geschmolzen – dabei muss Insulin gekühlt werden! Auf dem Tisch liegt ein Lieferschein in Codons.',
        pz: pzDecode },
      { x: -482, z: -183, sign: ['GLADES AQUA-FARM', 'Betreten verboten'], label: 'Whiteboard ansehen', goal: 'Schleich dich in Helix’ getarntes Labor in den Everglades',
        doc: 'Helix hat das lac-Operon an ein Whiteboard gemalt: Seine Bakterien sollen nur Insulin herstellen, wenn er Laktose zugibt. Daneben stehen Säcke „Laktose – 25 kg“. Die Teile auf dem Whiteboard sind durcheinandergeraten …',
        pz: pzOperon },
      { x: -470, z: -184, sign: ['STEUERUNG', 'Reaktor 1–6'], label: 'Protokoll schreiben', goal: 'Stopp am Steuercomputer die Insulin-Produktion',
        doc: 'Die Reaktoren stehen still. Draußen nähern sich Sirenen – Kommissarin Reyes. Für Prof. Brandt hältst du fest, wie Helix’ Gen-Schalter funktioniert.',
        pz: pzSchalt },
    ],
    back: 'Hast du Helix gefunden?', backOpt: 'Sein Labor steht still – und ich weiß jetzt, wie aus einem Gen Insulin wird.',
    quiz: { profi: ['g_t4', 'g_p1', 'g_c2', 'g_o2', 'g_o3'], klein: ['g_t2', 'g_p3_k', 'g_c2_k', 'g_o2_k', 'g_i1'] }, libQ: Object.keys(QG),
    outro: 'Kommissarin Reyes hat Helix im Sumpf festgenommen. Ich bekomme meinen Bakterienstamm zurück, und die gefälschten Pens werden aus dem Verkehr gezogen. Danke!',
    merk: { profi: [MERK_G.g1[0], MERK_G.g1[2], MERK_G.g2[1], MERK_G.g3[1], MERK_G.g4[2]], klein: [...MERK_G.g2_k.slice(1), MERK_G.g3_k[1], MERK_G.g4_k[2]] } },
];
