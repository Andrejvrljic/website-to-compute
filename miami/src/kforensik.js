// Akte Gentechnik & Forensik (NRW: Q-Phase „Genetik und Gentechnik“; Sek-I-Fassung vereinfacht).
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Gentechnik & Forensik', 'forensik'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('forensik');
const at = (id) => W.KURS[id];

// Gel-Bild: Bahnen mit Banden (Größe in Basenpaaren), Minuspol oben, Pluspol unten
function gel(lanes, marks = {}) {
  const Y = (bp) => 34 + (3 - Math.log10(bp)) / 1 * 120, w = 300, lw = (w - 40) / lanes.length;
  let s = `<svg viewBox="0 0 ${w} 190" style="width:100%;max-width:420px;background:#1b1b2f;border-radius:10px">`;
  s += `<text x="8" y="22" font-size="13" fill="#ff8080" font-weight="bold">−</text><text x="8" y="172" font-size="13" fill="#80c0ff" font-weight="bold">+</text>`;
  lanes.forEach((ln, i) => {
    const x = 30 + i * lw;
    s += `<rect x="${x + 4}" y="20" width="${lw - 8}" height="150" fill="#262646" rx="3"/><text x="${x + lw / 2}" y="186" font-size="10" fill="#ddd" text-anchor="middle">${ln.label}</text>`;
    for (const b of ln.bands) s += `<rect x="${x + 7}" y="${Y(b) - 2.5}" width="${lw - 14}" height="5" rx="2" fill="${ln.marker ? '#8ecae6' : '#ff70a6'}"/>`;
    if (ln.marker) for (const b of ln.bands) s += `<text x="${x + 2}" y="${Y(b) + 3}" font-size="8" fill="#8ecae6" text-anchor="end">${b}</text>`;
    for (const [b, t] of Object.entries(marks[i] || {})) s += `<circle cx="${x + lw - 4}" cy="${Y(+b)}" r="7" fill="#ffd23f"/><text x="${x + lw - 4}" y="${Y(+b) + 3.5}" font-size="9" font-weight="bold" text-anchor="middle" fill="#14102b">${t}</text>`;
  });
  return s + '</svg>';
}

export const QF = {
  // F1 PCR
  fp1: q(B, 'Wozu dient die PCR (Polymerase-Kettenreaktion)?', ['*Sie vervielfältigt einen bestimmten DNA-Abschnitt millionenfach.', 'Sie schneidet DNA in Stücke.', 'Sie übersetzt DNA in Protein.'], 'So reichen schon winzige Spuren – ein Haar, eine Hautschuppe – für eine Analyse.'),
  fp2: q(B, 'Wie viele DNA-Kopien gibt es (aus einem Molekül) nach 10 PCR-Zyklen?', ['*1.024', '20', '100'], 'Jeder Zyklus verdoppelt die DNA: 2¹⁰ = 1.024. Nach 30 Zyklen sind es über eine Milliarde.'),
  fp3: q(P, 'Warum verwendet man bei der PCR die Taq-Polymerase?', ['*Sie stammt aus einem hitzeliebenden Bakterium und übersteht die 95 °C der Denaturierung.', 'Sie ist besonders billig.', 'Sie kann DNA ohne Primer kopieren.'], 'Die Taq-Polymerase kommt aus Thermus aquaticus, das in heißen Quellen lebt.'),
  fp4: q(P, 'Welche Aufgabe haben die Primer?', ['*Sie markieren Anfang und Ende des Abschnitts, der kopiert werden soll, und liefern das Startstück.', 'Sie trennen die DNA-Stränge.', 'Sie färben die DNA an.'], 'Ohne freies 3′-Ende kann keine DNA-Polymerase arbeiten – genau das liefert der Primer.'),
  fp3_k: q(Kl, 'Was passiert bei etwa 95 °C in der PCR?', ['*Die beiden DNA-Stränge trennen sich.', 'Die DNA verbrennt.', 'Die DNA wird zu Protein.'], 'Die Hitze löst die Wasserstoffbrücken zwischen den Basen – wie ein Reißverschluss, der aufgeht.'),
  fp4_k: q(Kl, 'Warum ist die PCR für die Polizei so wichtig?', ['*Schon winzige DNA-Spuren reichen für eine Untersuchung.', 'Sie findet Fingerabdrücke auf Glas.', 'Sie macht Fotos vom Tatort.'], 'Die PCR macht aus einer Spur genug DNA für den genetischen Fingerabdruck.'),
  // F2 Gelelektrophorese
  fg1: q(B, 'Warum wandert DNA im Gel zum Pluspol?', ['*DNA ist durch ihre Phosphatgruppen negativ geladen.', 'DNA ist positiv geladen.', 'Das Gel saugt die DNA an.'], 'Negative Ladung zieht es zum Pluspol (Anode).'),
  fg2: q(B, 'Welche DNA-Stücke wandern im Gel am weitesten?', ['*Die kleinsten', 'Die größten', 'Alle gleich weit'], 'Das Gel wirkt wie ein Sieb: Kleine Stücke kommen schneller durch die Maschen.'),
  fg3: q(P, 'Wozu dient der Längenstandard (Marker) im Gel?', ['*Er enthält Fragmente bekannter Länge, an denen man die Größe unbekannter Banden abliest.', 'Er färbt die DNA.', 'Er schneidet die DNA.'], 'Man vergleicht die Laufstrecke der Probe mit den bekannten Marker-Banden.'),
  fg4: q(P, 'Womit schneidet man DNA vor der Gelelektrophorese gezielt in Fragmente?', ['*Mit Restriktionsenzymen', 'Mit Taq-Polymerase', 'Mit Ligase'], 'Restriktionsenzyme schneiden an bestimmten Erkennungssequenzen – so entsteht ein Bandenmuster.'),
  fg3_k: q(Kl, 'Was macht das Gel bei der Gelelektrophorese?', ['*Es sortiert DNA-Stücke nach ihrer Größe.', 'Es vervielfältigt DNA.', 'Es macht DNA sichtbar für das Auge ohne Färbung.'], 'Wie ein Sieb: kleine Stücke schnell, große langsam.'),
  fg4_k: q(Kl, 'Wie wird die DNA im Gel sichtbar gemacht?', ['*Mit einem Farbstoff, der unter UV-Licht leuchtet', 'Mit einer Lupe', 'Gar nicht'], 'DNA selbst ist farblos. Ein Farbstoff lagert sich an und leuchtet unter UV-Licht.'),
  // F3 Genetischer Fingerabdruck
  ff1: q(B, 'Warum ist der genetische Fingerabdruck fast einzigartig?', ['*Die Zahl der Wiederholungen in bestimmten DNA-Abschnitten unterscheidet sich von Mensch zu Mensch.', 'Jeder Mensch hat andere Basen.', 'Er misst die Fingerabdrücke an der Hand.'], 'Man untersucht kurze, sich wiederholende Abschnitte (STR). Ihre Länge variiert stark zwischen Menschen.'),
  ff2: q(B, 'Bei wem versagt der genetische Fingerabdruck?', ['*Bei eineiigen Zwillingen', 'Bei Geschwistern', 'Bei Kindern'], 'Eineiige Zwillinge haben dieselbe DNA-Basenfolge – siehe Akte Genetik 6.'),
  ff3: q(P, 'Warum untersucht man für den genetischen Fingerabdruck nicht-codierende Abschnitte (STR)?', ['*Sie variieren stark und verraten nichts über Krankheiten oder Aussehen.', 'Sie enthalten die wichtigsten Gene.', 'Sie sind bei allen Menschen gleich.'], 'Das schützt auch die Privatsphäre: Die STR-Muster verraten keine Gesundheitsdaten.'),
  ff4: q(P, 'Warum vergleicht man viele STR-Orte gleichzeitig?', ['*Die Wahrscheinlichkeit, dass zwei Menschen zufällig überall übereinstimmen, wird verschwindend klein.', 'Ein einzelner Ort reicht nie für eine Bande.', 'Damit das Gel bunter wird.'], 'Die Einzelwahrscheinlichkeiten werden multipliziert – bei vielen Orten ergibt sich eine Zahl weit unter 1 : 1 Milliarde.'),
  ff3_k: q(Kl, 'Was beweist eine passende DNA-Spur am Tatort allein?', ['*Dass die Person irgendwann dort war – nicht automatisch, dass sie die Tat begangen hat.', 'Dass die Person schuldig ist.', 'Gar nichts.'], 'DNA-Spuren können auch harmlos dorthin gekommen sein. Gerichte prüfen deshalb alle Beweise zusammen.'),
  ff4_k: q(Kl, 'Woraus kann man einen genetischen Fingerabdruck gewinnen?', ['*Aus Blut, Speichel, Haarwurzeln oder Hautschuppen', 'Nur aus Blut', 'Nur aus Knochen'], 'Überall, wo Zellen mit Zellkern sind, steckt DNA.'),
  // F4 CRISPR
  fc1: q(B, 'Was ist CRISPR/Cas9?', ['*Ein Werkzeug, mit dem man DNA an einer genau bestimmten Stelle schneiden und verändern kann', 'Ein Impfstoff', 'Ein Mikroskop'], 'Man nennt es auch „Gen-Schere“. Emmanuelle Charpentier und Jennifer Doudna erhielten dafür 2020 den Nobelpreis für Chemie.'),
  fc2: q(B, 'Wie findet Cas9 die richtige Stelle im Erbgut?', ['*Eine Leit-RNA (guide RNA) passt komplementär zur Ziel-DNA und führt Cas9 dorthin.', 'Cas9 schneidet zufällig.', 'Cas9 erkennt Proteine.'], 'Basenpaarung wie immer: Die Leit-RNA ist das „Navi“ der Gen-Schere.'),
  fc3: q(P, 'Woher stammt das CRISPR-System ursprünglich?', ['*Aus Bakterien – es dient ihnen zur Abwehr von Viren.', 'Aus menschlichen Immunzellen', 'Es wurde rein künstlich erfunden.'], 'Bakterien speichern Virus-DNA-Stücke und schneiden das Virus beim nächsten Angriff gezielt.'),
  fc4: q(P, 'Warum ist das Verändern von Embryonen mit CRISPR ethisch besonders umstritten?', ['*Die Veränderungen werden an alle Nachkommen vererbt, Risiken sind nicht abschätzbar.', 'Weil CRISPR nicht funktioniert.', 'Weil es zu billig ist.'], '2018 veränderte ein Forscher in China Embryonen – er wurde dafür zu einer Haftstrafe verurteilt. In Deutschland verbietet das Embryonenschutzgesetz solche Eingriffe.'),
  fc3_k: q(Kl, 'Was kann man mit der Gen-Schere CRISPR machen?', ['*Ein Gen gezielt ausschalten oder verändern', 'DNA kopieren', 'Bakterien töten wie ein Antibiotikum'], 'Zum Beispiel Pflanzen widerstandsfähiger machen oder Erbkrankheiten erforschen.'),
  fc4_k: q(Kl, 'Darf man in Deutschland Embryonen mit CRISPR verändern?', ['*Nein, das ist verboten.', 'Ja, jederzeit.', 'Ja, aber nur am Wochenende.'], 'Das Embryonenschutzgesetz verbietet Eingriffe in die Keimbahn.'),
  // F5 Bewertung
  fe1: q(B, 'Wofür steht „rote“ Gentechnik?', ['*Anwendungen in der Medizin, z. B. Insulin aus Bakterien', 'Gentechnik in der Landwirtschaft', 'Gentechnik in der Industrie'], 'Rot = Medizin, grün = Landwirtschaft, weiß = Industrie (z. B. Enzyme für Waschmittel).'),
  fe2: q(B, 'Warum sind DNA-Daten besonders schützenswert?', ['*Sie verraten etwas über Verwandte, Herkunft und Krankheitsrisiken – und lassen sich nicht ändern wie ein Passwort.', 'Weil sie viel Speicherplatz brauchen.', 'Sie sind gar nicht schützenswert.'], 'Wer seine DNA testen lässt, gibt immer auch Informationen über seine Familie preis.'),
  fe3: q(P, 'Was ist ein typisches Argument GEGEN grüne Gentechnik?', ['*Unkontrollierte Ausbreitung veränderter Gene in Wildpflanzen und Abhängigkeit von Saatgutkonzernen', 'Höhere Erträge', 'Weniger Pestizideinsatz'], 'Erträge und weniger Pestizide sind Argumente DAFÜR. Eine Bewertung wägt beides ab.'),
  fe4: q(P, 'Was gehört zu einer sachlichen Bewertung einer Gentechnik-Anwendung?', ['*Fakten prüfen, Werte benennen, Folgen für alle Beteiligten abwägen, begründet urteilen', 'Nur auf das Bauchgefühl hören', 'Immer dagegen sein'], 'Fakten allein entscheiden nicht – es geht auch um Werte wie Sicherheit, Freiheit und Gerechtigkeit.'),
  fe3_k: q(Kl, 'Was ist „grüne“ Gentechnik?', ['*Gentechnik bei Pflanzen in der Landwirtschaft', 'Gentechnik in der Medizin', 'Umweltfreundliche Autos'], 'Zum Beispiel Mais, der gegen Schädlinge geschützt ist.'),
  fe4_k: q(Kl, 'Du willst einen DNA-Test aus dem Internet machen. Worauf solltest du achten?', ['*Wer die Daten bekommt und ob sie weitergegeben werden', 'Nur auf den Preis', 'Auf gar nichts'], 'DNA-Daten bleiben ein Leben lang gleich – einmal weitergegeben, sind sie nicht mehr zurückzuholen.'),
};
M.addQuestions(QF);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
const LADDER = { label: 'Marker', marker: true, bands: [1000, 500, 300, 200, 100] };
export const FORENSIK = [
  { id: 'fpcr', key: 'k_fpcr', name: 'Der Tropfen Blut', reward: 2500,
    giver: { name: 'Detective Ortiz', x: at('fpcr').g[0], z: at('fpcr').g[1], rot: 0, cols: COLS('#3d405b', '#a0704a', '#111111', '#2b2b2b'), o: { clipboard: true } },
    intro: ['Einbruch im Auktionshaus: Ein goldenes Fabergé-Ei ist weg. Der Täter hat sich am Fenster geschnitten – aber es gibt nur einen winzigen Tropfen Blut.',
      'Das Polizeilabor sagt: zu wenig DNA. Ich kenne eine Laborantin in Little Havana, die privat eine PCR-Maschine hat. Inoffiziell. Du verstehst.'],
    startOpt: 'Ich bring die Probe hin.',
    steps: [
      { x: at('fpcr').s[0][0], z: at('fpcr').s[0][1], sign: ['LABOR CARMEN', 'nur nach Absprache'], label: 'PCR-Maschine starten', goal: 'Bring die Blutprobe ins Hinterhof-Labor von Carmen in Little Havana',
        doc: 'Carmens Labor ist eine umgebaute Garage – aber die Geräte sind top. „Die Maschine braucht das richtige Temperaturprogramm“, sagt sie. „Stell die Schritte eines Zyklus ein.“',
        pz: () => kl()
          ? order('Die Kopiermaschine', 'RÄTSEL · PCR', 'Bring die Schritte eines PCR-Zyklus in die richtige Reihenfolge.', ['Erhitzen: Die DNA-Stränge trennen sich', 'Abkühlen: Kurze Startstücke (Primer) lagern sich an', 'Ein Enzym baut die neuen Stränge auf', 'Aus 1 DNA werden 2 – und alles beginnt von vorn'],
            ['Die DNA wird zu Protein übersetzt'], 'Richtig! Jeder Zyklus verdoppelt die DNA.', 'Erst trennen, dann Startstück, dann kopieren.')
          : order('Das Temperaturprogramm', 'RÄTSEL · PCR', 'Bring die Schritte eines PCR-Zyklus in die richtige Reihenfolge.', ['Denaturierung bei ca. 95 °C: Doppelstrang trennt sich', 'Primer-Anlagerung (Annealing) bei ca. 55–65 °C', 'Elongation bei ca. 72 °C durch die Taq-Polymerase', 'Zyklus wiederholen – DNA-Menge verdoppelt sich'],
            ['Ligation bei 4 °C', 'Transkription durch RNA-Polymerase'], 'Richtig! 95 – 60 – 72 °C, und das 30-mal.', 'Heiß trennen, abkühlen zum Anlagern, mittelwarm verlängern.') },
      { x: at('fpcr').s[1][0], z: at('fpcr').s[1][1], sign: ['AUKTIONSHAUS', 'Tatort'], label: 'Ergebnis vorlegen', goal: 'Bring das PCR-Ergebnis zum Tatort im Auktionshaus in Brickell',
        doc: 'Der Polizeichef zweifelt: „Aus einem Tropfen soll genug DNA geworden sein?“ Rechne es ihm vor.',
        pz: () => ({ title: 'Wie viele Kopien?', tag: 'RÄTSEL · VERDOPPLUNG', intro: 'Aus EINEM DNA-Molekül: Wie viele Kopien gibt es nach der jeweiligen Zahl von Zyklen?', kind: 'build', slots: 3,
          slotLabels: kl() ? ['nach 1 Zyklus', 'nach 2 Zyklen', 'nach 3 Zyklen'] : ['nach 1 Zyklus', 'nach 3 Zyklen', 'nach 10 Zyklen'],
          tiles: ['2', '3', '4', '6', '8', '20', '1024'].map((x) => ({ id: x, label: x })), answer: kl() ? ['2', '4', '8'] : ['2', '8', '1024'], hint: 'Jeder Zyklus verdoppelt: 2, 4, 8, 16 …',
          check: (s) => s.join() === (kl() ? '2,4,8' : '2,8,1024') ? { ok: true, msg: 'Richtig! 2ⁿ Kopien nach n Zyklen – nach 30 Zyklen über eine Milliarde.' } : { ok: false, msg: 'Noch nicht richtig.' } }) },
    ],
    back: 'Und? Haben wir genug DNA?', backOpt: 'Mehr als genug. So funktioniert die PCR …',
    quiz: { profi: ['fp1', 'fp2', 'fp3', 'fp4'], klein: ['fp1', 'fp2', 'fp3_k', 'fp4_k'] },
    outro: 'Milliarden Kopien aus einem Tropfen – unglaublich. Jetzt brauchen wir nur noch das Bandenmuster. Das macht ein Spezialist in Nice Beach.',
    merk: { profi: ['PCR vervielfältigt einen DNA-Abschnitt exponentiell (2ⁿ Kopien nach n Zyklen).', 'Zyklus: Denaturierung (~95 °C) → Primer-Anlagerung (~55–65 °C) → Elongation (~72 °C).',
      'Hitzestabile Taq-Polymerase (aus Thermus aquaticus); Primer begrenzen den Abschnitt und liefern das 3′-Ende.', 'Anwendung: Forensik, Diagnostik (z. B. Virustests), Abstammung.'],
    klein: ['Die PCR ist eine Kopiermaschine für DNA.', 'Ein Zyklus: erhitzen (Stränge trennen), abkühlen (Startstücke anlagern), Enzym baut neue Stränge.',
      'Jeder Zyklus verdoppelt die DNA: 2, 4, 8, 16 …', 'So reicht schon eine winzige Spur für eine DNA-Untersuchung.'] },
    after: () => K.askTrack('forensik') },

  { id: 'fgel', key: 'k_fgel', name: 'Die Spur im Gel', reward: 3000,
    giver: { name: 'Dr. Volt (Gel-Spezialist)', x: at('fgel').g[0], z: at('fgel').g[1], rot: 0, cols: COLS('#ffffff', '#e0ac69', '#cccccc', '#264653'), o: { shades: true } },
    intro: ['Ich bin der beste Gel-Mann der Stadt. Die Polizei schickt mir ihre schwierigen Fälle – und die Unterwelt ihre … sagen wir, besonderen Wünsche.',
      'Ein Kurier hat mein Gelfoto aus dem Fabergé-Fall gestohlen. Hol es zurück. Und mein Laborbuch gleich mit – das liegt noch in meiner alten Wohnung.'],
    startOpt: 'Ich hol beides.',
    steps: [
      { x: at('fgel').s[0][0], z: at('fgel').s[0][1], sign: ['VOLTS WOHNUNG', 'alte Adresse'], label: 'Laborbuch holen', goal: 'Hol Dr. Volts Laborbuch aus seiner alten Wohnung im Norden von Nice Beach',
        doc: 'Im Laborbuch: die Grundregeln der Gelelektrophorese – mit Kaffeeflecken. Ein paar Aussagen sind falsch, weil Volt seine Lehrlinge testen wollte.',
        pz: () => assign('Stimmt das?', 'RÄTSEL · GELELEKTROPHORESE', 'Prüfe Volts Notizen.', ['stimmt', 'falsch'],
          kl() ? [['DNA wandert im Gel zum Pluspol.', 1], ['Große DNA-Stücke wandern am weitesten.', 2], ['Das Gel sortiert DNA nach Größe.', 1], ['DNA ist von Natur aus knallrot.', 2]]
            : [['DNA wandert wegen ihrer negativ geladenen Phosphatgruppen zur Anode (+).', 1], ['Große Fragmente wandern schneller als kleine.', 2], ['Ein Längenstandard enthält Fragmente bekannter Länge.', 1], ['Ohne Färbung (z. B. Fluoreszenzfarbstoff unter UV) sind die Banden unsichtbar.', 1], ['Restriktionsenzyme kleben DNA-Fragmente zusammen.', 2]],
          'Richtig! Das Laborbuch ist bereinigt.') },
      { x: at('fgel').s[1][0], z: at('fgel').s[1][1], sign: ['KURIER-DEPOT', 'Coral Gables'], label: 'Gelfoto sichern', goal: 'Schnapp dir das gestohlene Gelfoto im Kurier-Depot in Coral Gables',
        doc: 'Das Gelfoto liegt im Depot. Volt funkt: „Lies mir die Größe der markierten Banden der Tatortprobe vor!“',
        pz: () => kl()
          ? { ...assign('Welche Bande ist am größten?', 'RÄTSEL · BANDEN LESEN', 'Ordne die markierten Banden der Tatortprobe nach Größe.', ['größtes Stück', 'mittleres Stück', 'kleinstes Stück'],
            [['Bande X', 1], ['Bande Y', 2], ['Bande Z', 3]], 'Richtig! Je weiter unten (näher am Pluspol), desto kleiner.'), ref: gel([LADDER, { label: 'Tatort', bands: [500, 300, 100] }], { 1: { 500: 'X', 300: 'Y', 100: 'Z' } }) }
          : { ...assign('Banden ablesen', 'RÄTSEL · LÄNGENSTANDARD', 'Bestimme mit dem Marker die Größe der markierten Banden der Tatortprobe.', ['500 bp', '300 bp', '100 bp'],
            [['Bande X', 1], ['Bande Y', 2], ['Bande Z', 3]], 'Richtig! Der Marker ist das Lineal des Gels.'), ref: gel([LADDER, { label: 'Tatort', bands: [500, 300, 100] }], { 1: { 500: 'X', 300: 'Y', 100: 'Z' } }) } },
    ],
    back: 'Hast du mein Foto?', backOpt: 'Hier. Und ich hab gelernt, wie man es liest …',
    quiz: { profi: ['fg1', 'fg2', 'fg3', 'fg4'], klein: ['fg1', 'fg2', 'fg3_k', 'fg4_k'] },
    outro: 'Perfekt. Mit dem Foto kann der Prozess beginnen. Detective Ortiz hat drei Verdächtige – die DNA wird entscheiden.',
    merk: { profi: ['Gelelektrophorese trennt DNA-Fragmente nach Größe: negativ geladen → Wanderung zur Anode, kleine Fragmente schneller.', 'Ein Längenstandard (Marker) dient als Lineal zur Größenbestimmung (in Basenpaaren).',
      'Fragmente entstehen durch Restriktionsenzyme oder PCR; sichtbar durch Fluoreszenzfarbstoffe unter UV.', 'Anwendung: Fingerabdruck, Vaterschaft, Diagnostik.'],
    klein: ['Im Gel werden DNA-Stücke nach ihrer Größe sortiert.', 'DNA ist negativ geladen und wandert zum Pluspol.', 'Kleine Stücke wandern weiter als große.', 'Ein Farbstoff macht die DNA-Banden unter UV-Licht sichtbar.'] } },

  { id: 'ffinger', key: 'k_ffinger', name: 'Der Juwelenprozess', reward: 3500,
    giver: { name: 'Richterin Banks', x: at('ffinger').g[0], z: at('ffinger').g[1], rot: 0, cols: COLS('#111111', '#8d5a3b', '#cccccc', '#111111'), o: { longHair: true } },
    intro: ['Morgen beginnt der Prozess um das Fabergé-Ei. Drei Verdächtige: Spider, der Dieb aus der Nachbarschaft; Big Al, der Schrotthändler; und „Lucky“ Luciano, ein Kunsthändler.',
      'Ich brauche einen unabhängigen Gutachter, der das DNA-Gel prüft – und die Aussagen der Anwälte. Die Verteidigung spielt schmutzig.'],
    startOpt: 'Ich übernehme das Gutachten.',
    steps: [
      { x: at('ffinger').s[0][0], z: at('ffinger').s[0][1], sign: ['KRIMINALLABOR', 'Gutachten'], label: 'Gel vergleichen', goal: 'Vergleich die DNA-Profile im Kriminallabor in Nice Beach',
        doc: 'Auf dem Leuchttisch: das Gel mit der Tatortprobe und den drei Verdächtigen.',
        pz: () => ({ ...assign('Wer war am Tatort?', 'RÄTSEL · GENETISCHER FINGERABDRUCK', 'Vergleiche das Bandenmuster der Tatortprobe mit den Verdächtigen.', ['passt', 'passt nicht'],
          [['Spider', 2], ['Big Al', 2], ['Lucky', 1]], kl() ? 'Richtig! Alle Banden von Lucky stimmen mit der Tatortprobe überein.' : 'Richtig! Lucky stimmt an allen untersuchten STR-Orten mit der Spur überein.', 'Eine einzige abweichende Bande reicht, um jemanden auszuschließen.'),
          ref: gel([LADDER, { label: 'Tatort', bands: [600, 350, 180] }, { label: 'Spider', bands: [600, 250, 150] }, { label: 'Big Al', bands: [420, 350, 120] }, { label: 'Lucky', bands: [600, 350, 180] }]) }) },
      { x: at('ffinger').s[1][0], z: at('ffinger').s[1][1], sign: ['GERICHT', 'Saal 3'], label: 'Aussagen prüfen', goal: 'Prüf die Aussagen der Anwälte im Gericht in Coral Gables',
        doc: 'Luckys Anwalt kämpft mit allen Mitteln. Für dein Gutachten musst du jede Behauptung bewerten.',
        pz: () => assign('Hält das vor Gericht?', 'RÄTSEL · BEWEISKRAFT', 'Bewerte die Aussagen.', ['stimmt', 'falsch'],
          kl() ? [['„Die DNA beweist allein, dass mein Mandant der Täter ist.“', 2], ['Eineiige Zwillinge kann man mit diesem Test nicht unterscheiden.', 1], ['DNA kann man aus Blut, Speichel oder Haarwurzeln gewinnen.', 1], ['„Jeder Mensch hat dieselbe DNA, der Test ist wertlos.“', 2]]
            : [['Untersucht werden nicht-codierende STR-Abschnitte.', 1], ['„Eine Übereinstimmung an EINEM STR-Ort genügt als Beweis.“', 2], ['Viele STR-Orte zusammen machen eine Zufallsübereinstimmung extrem unwahrscheinlich.', 1], ['Eine DNA-Spur zeigt, dass jemand dort war – nicht automatisch, dass er die Tat beging.', 1], ['„Der Test verrät auch die Augenfarbe meines Mandanten.“', 2]],
          'Richtig! Dein Gutachten ist wasserdicht.') },
    ],
    back: 'Ihr Gutachten?', backOpt: 'Die Spur stammt von Lucky. Und hier ist, warum das trägt …',
    quiz: { profi: ['ff1', 'ff2', 'ff3', 'ff4'], klein: ['ff1', 'ff2', 'ff3_k', 'ff4_k'] },
    outro: 'Lucky hat gestanden, das Ei ist zurück. Und Spider ist zum ersten Mal unschuldig – das hat ihn selbst am meisten überrascht.',
    merk: { profi: ['Genetischer Fingerabdruck: Längenvergleich nicht-codierender STR-Abschnitte (Short Tandem Repeats).', 'Viele STR-Orte → Zufallsübereinstimmung extrem unwahrscheinlich; eine Abweichung schließt aus.',
      'Grenzen: eineiige Zwillinge, Spurenübertragung, Kontamination; DNA belegt Anwesenheit, nicht automatisch Täterschaft.', 'STR-Profile verraten keine Gesundheits- oder Aussehensmerkmale.'],
    klein: ['Der genetische Fingerabdruck vergleicht DNA-Abschnitte, die bei jedem Menschen anders lang sind.', 'Stimmen alle Banden überein, stammt die Spur sehr wahrscheinlich von dieser Person.',
      'Eine abweichende Bande schließt eine Person aus.', 'Eineiige Zwillinge kann man so nicht unterscheiden. DNA zeigt, wer da war – nicht automatisch, wer es getan hat.'] } },

  { id: 'fcrispr', key: 'k_fcrispr', name: 'Die Gen-Schere', reward: 3500,
    giver: { name: 'Professorin Lin', x: at('fcrispr').g[0], z: at('fcrispr').g[1], rot: 0, cols: COLS('#2a9d8f', '#e0ac69', '#111111', '#264653'), o: { longHair: true } },
    intro: ['Ein Biohacker namens „Gene King“ verkauft im Darknet CRISPR-Kits mit dem Versprechen: „Mach dir selbst Superkräfte!“ Ein Teenager hat sich damit schon eine schwere Entzündung eingefangen.',
      'Ich forsche selbst mit CRISPR – seriös, mit Genehmigung. Hilf mir, Gene King zu stoppen. Sein Lager ist in Little Havana, seine Verkaufsbude am Ocean Drive.'],
    startOpt: 'Wir legen Gene King das Handwerk.',
    steps: [
      { x: at('fcrispr').s[0][0], z: at('fcrispr').s[0][1], sign: ['GENE KING', 'Lager'], label: 'Kits untersuchen', goal: 'Durchsuch Gene Kings Lager in Little Havana',
        doc: 'Kisten mit Kits: „Muskeln x10“, „Nachtsicht“, „Nie wieder müde“. Darin: verunreinigte Fläschchen und eine Anleitung, die die Wirkweise von CRISPR durcheinanderwirft.',
        pz: () => order('So arbeitet die Gen-Schere', 'RÄTSEL · CRISPR/CAS9', 'Bring die Schritte in die richtige Reihenfolge.',
          kl() ? ['Eine Leit-RNA wird passend zur Zielstelle hergestellt', 'Die Leit-RNA führt die Schere Cas9 zur richtigen Stelle', 'Cas9 schneidet beide DNA-Stränge durch', 'Die Zelle repariert den Schnitt – das Gen ist verändert']
            : ['Leit-RNA (gRNA) komplementär zur Ziel-DNA entwerfen', 'gRNA bindet Cas9 und paart mit der Zielsequenz', 'Cas9 erzeugt einen Doppelstrangbruch', 'Reparatur: fehlerhaftes Zusammenfügen (Gen aus) oder Einbau einer Vorlage (Gen verändert)'],
          ['Cas9 übersetzt die DNA in Protein'], 'Richtig! Präzise – aber nur im Labor unter Kontrolle, nicht im Kinderzimmer.', 'Erst das Navi (Leit-RNA), dann die Schere, dann die Reparatur.') },
      { x: at('fcrispr').s[1][0], z: at('fcrispr').s[1][1], sign: ['SUPERKRÄFTE-SHOP', 'Ocean Drive'], label: 'Werbeversprechen prüfen', goal: 'Entlarve Gene Kings Verkaufsbude am Ocean Drive',
        doc: 'An der Bude: große Versprechen. Prof. Lin will für die Anzeige wissen, was davon wissenschaftlich haltbar ist.',
        pz: () => assign('Wissenschaft oder Betrug?', 'RÄTSEL · CRISPR-ANWENDUNGEN', 'Bewerte die Aussagen.', ['realistisch', 'Betrug'],
          [['Mit CRISPR kann man in der Forschung gezielt Gene in Zellen ausschalten.', 1], ['„Ein Spray aus dem Kit verändert in einem Tag alle Zellen deines Körpers.“', 2], ['Es gibt zugelassene Therapien, z. B. gegen bestimmte Blutkrankheiten.', 1], ['„Mit dem Kit bekommst du Nachtsicht wie eine Katze.“', 2], ['Pflanzen lassen sich mit CRISPR widerstandsfähiger machen.', 1]],
          'Richtig! Gene King verkauft Märchen – und gefährliche dazu.') },
    ],
    back: 'Und? Was ist mit den Kits?', backOpt: 'Gefährlicher Schrott. So funktioniert CRISPR wirklich …',
    quiz: { profi: ['fc1', 'fc2', 'fc3', 'fc4'], klein: ['fc1', 'fc2', 'fc3_k', 'fc4_k'] },
    outro: 'Gene King ist festgenommen, die Kits sind beschlagnahmt. CRISPR ist ein Wunderwerkzeug – aber in die Hände von Fachleuten mit Regeln.',
    merk: { profi: ['CRISPR/Cas9: Leit-RNA (gRNA) führt die Nuklease Cas9 per Basenpaarung zur Zielsequenz → Doppelstrangbruch.', 'Reparatur durch Zusammenfügen (Gen-Knockout) oder mit Vorlage (gezielte Änderung).',
      'Ursprung: bakterielles Abwehrsystem gegen Viren; Nobelpreis Chemie 2020 (Charpentier, Doudna).', 'Keimbahn-Eingriffe sind ethisch hoch umstritten; in Deutschland durch das Embryonenschutzgesetz verboten.'],
    klein: ['CRISPR/Cas9 ist eine Gen-Schere: Sie schneidet DNA an einer genau bestimmten Stelle.', 'Eine Leit-RNA führt die Schere wie ein Navi zum Ziel.', 'Danach repariert die Zelle den Schnitt – das Gen ist verändert.',
      'Anwendungen in Forschung, Medizin und Landwirtschaft; Eingriffe in Embryonen sind in Deutschland verboten.'] } },

  { id: 'fethik', key: 'k_fethik', name: 'Die DNA-Datenbank', reward: 4000,
    giver: { name: 'Byte', x: at('fethik').g[0], z: at('fethik').g[1], rot: 0, cols: COLS('#06d6a0', '#8d5a3b', '#111111', '#222222'), o: {} },
    intro: ['Großer Hack: Jemand hat die Kundendatenbank von „MyRoots“ geklaut – DNA-Profile von 50.000 Leuten aus Nice City. Der Hacker will sie an Versicherungen und Gangs verkaufen.',
      'Ich hab ihn aufgespürt. Bevor wir zuschlagen, musst du verstehen, warum das so gefährlich ist – und wie man Gentechnik überhaupt fair bewertet.'],
    startOpt: 'Ich bin dabei.',
    steps: [
      { x: at('fethik').s[0][0], z: at('fethik').s[0][1], sign: ['MYROOTS', 'DNA-Tests'], label: 'Firmenakte lesen', goal: 'Lies die Firmenakte bei MyRoots in Nice Beach',
        doc: 'MyRoots wirbt mit Gentechnik aller „Farben“. In der Akte liegt eine Übersicht über ihre Partnerfirmen – völlig durcheinander.',
        pz: () => assign('Welche Farbe hat die Gentechnik?', 'RÄTSEL · GENTECHNIK', 'Ordne die Anwendungen zu.', ['rot (Medizin)', 'grün (Landwirtschaft)', 'weiß (Industrie)'],
          [['Insulin aus gentechnisch veränderten Bakterien', 1], ['Mais, der sich selbst gegen Schädlinge schützt', 2], ['Enzyme für Waschmittel aus Mikroorganismen', 3], ['Gentherapie gegen eine Blutkrankheit', 1], ['Reis mit zusätzlichem Provitamin A', 2]],
          'Richtig! Und alle Farben haben ihre eigenen Chancen und Risiken.') },
      { x: at('fethik').s[1][0], z: at('fethik').s[1][1], sign: ['SERVERRAUM', 'Hinterhof'], label: 'Server sichern', goal: 'Sichere den Server des Hackers in Little Havana',
        doc: 'Der Server ist gesichert. Der Hacker hatte sich Argumente notiert, warum er „nichts Schlimmes“ tut. Byte will, dass du sie für die Staatsanwaltschaft sortierst.',
        pz: () => kl()
          ? assign('Warum sind DNA-Daten heikel?', 'RÄTSEL · DATENSCHUTZ', 'Stimmt die Aussage?', ['stimmt', 'falsch'],
            [['DNA-Daten verraten auch etwas über Eltern und Geschwister.', 1], ['„DNA-Daten kann man ändern wie ein Passwort.“', 2], ['Eine Versicherung könnte mit Krankheitsrisiken Menschen benachteiligen.', 1], ['„Wer nichts zu verbergen hat, braucht keinen Datenschutz.“', 2]],
            'Richtig! DNA-Daten gehören zu den sensibelsten Daten überhaupt.')
          : assign('Pro und Contra sortieren', 'RÄTSEL · BEWERTUNG', 'Ordne jede Aussage zu: Argument für oder gegen DNA-Datenbanken – oder gar kein sachliches Argument?', ['Pro', 'Contra', 'kein sachliches Argument'],
            [['Ungeklärte Verbrechen lassen sich aufklären.', 1], ['Auch Verwandte werden ohne ihre Zustimmung erfassbar.', 2], ['Krankheitsrisiken könnten bei Versicherungen oder Arbeitgebern zu Diskriminierung führen.', 2], ['Menschen finden verlorene Familienmitglieder.', 1], ['„Wissenschaft ist eh immer böse.“', 3]],
            'Richtig! Eine Bewertung braucht Fakten, Werte und eine begründete Abwägung.') },
    ],
    back: 'Und? Was machen wir mit den Daten?', backOpt: 'Zurück zu MyRoots – und hier ist, warum …',
    quiz: { profi: ['fe1', 'fe2', 'fe3', 'fe4'], klein: ['fe1', 'fe2', 'fe3_k', 'fe4_k'] },
    outro: 'Daten gesichert, Hacker geschnappt. Und MyRoots muss jetzt alle Kunden informieren. Die Akte Gentechnik & Forensik ist geschlossen – Respekt.',
    merk: { profi: ['Rote (Medizin), grüne (Landwirtschaft) und weiße (Industrie) Gentechnik.', 'DNA-Daten sind besonders sensibel: unveränderlich, betreffen auch Verwandte, verraten Krankheitsrisiken.',
      'Bewerten: Sachinformationen prüfen, beteiligte Werte benennen, Handlungsoptionen und Folgen abwägen, begründet urteilen.', 'Typische Konflikte: Sicherheit vs. Privatsphäre, Nutzen vs. Risiko, Freiheit der Forschung vs. Schutz.'],
    klein: ['Rot = Medizin, grün = Landwirtschaft, weiß = Industrie.', 'DNA-Daten verraten viel – auch über die Familie – und lassen sich nicht ändern.',
      'Bei Gentechnik gibt es Chancen und Risiken; man muss sie abwägen.', 'Bei DNA-Tests vorher prüfen, wer die Daten bekommt.'] } },
];
