// Akte Radioaktivität & Kernenergie (Physik, NRW Sek I „Ionisierende Strahlung und Kernenergie“; Profi-Stufe vertieft).
// Krimi-Stil nach den Missionsregeln: Schmuggel, Erpressung, Betrug – Physik auf Schulbuch-Niveau, keine Bauanleitungen.
import * as THREE from 'three';
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Physik · Radioaktivität', 'radio'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('radio');
const at = (id) => W.KURS[id];

export const QR = {
  // R1 Atomkern & Strahlungsarten
  rk1: q(B, 'Woraus besteht ein Atomkern?', ['*Aus Protonen und Neutronen', 'Aus Elektronen und Protonen', 'Nur aus Elektronen'], 'Protonen (positiv) und Neutronen (neutral) bilden den Kern. Die Elektronen (negativ) bilden die Hülle.'),
  rk2: q(B, 'Was sind Isotope?', ['*Atome eines Elements mit gleicher Protonen-, aber unterschiedlicher Neutronenzahl', 'Atome mit unterschiedlicher Protonenzahl', 'Atome ohne Elektronen'], 'Beispiel: Cäsium-133 ist stabil, Cäsium-137 ist radioaktiv. Beide haben 55 Protonen.'),
  rk3: q(B, 'Welche Strahlung lässt sich schon mit einem Blatt Papier abschirmen?', ['*Alphastrahlung', 'Betastrahlung', 'Gammastrahlung'], 'Alphateilchen sind schwere Heliumkerne. In Luft fliegen sie nur wenige Zentimeter. Gefährlich werden sie, wenn man den Stoff einatmet oder verschluckt.'),
  rk4: q(B, 'Was ist Gammastrahlung?', ['*Energiereiche elektromagnetische Strahlung aus dem Atomkern', 'Ein Strom aus Heliumkernen', 'Schall mit hoher Frequenz'], 'Gammastrahlung ist wie sehr energiereiches Licht – ohne Masse und Ladung. Sie wird nur abgeschwächt, z. B. durch dickes Blei oder Beton.'),
  rk5: q(P, 'Was passiert beim β⁻-Zerfall im Kern?', ['*Ein Neutron wandelt sich in ein Proton um, ein Elektron wird ausgesandt.', 'Ein Proton verlässt den Kern.', 'Zwei Protonen und zwei Neutronen werden ausgesandt.'], 'Die Ordnungszahl steigt um 1, die Massenzahl bleibt gleich. Aus Cs-137 wird so Ba-137.'),
  rk5_k: q(Kl, 'Was ist die Ordnungszahl eines Elements?', ['*Die Zahl der Protonen im Kern', 'Die Zahl der Neutronen', 'Die Masse des Atoms in Gramm'], 'Die Protonenzahl legt fest, welches Element es ist. Cäsium hat immer 55 Protonen.'),
  // R2 Nachweis & Abschirmung
  rs1: q(B, 'Wie funktioniert ein Geiger-Müller-Zählrohr?', ['*Strahlung ionisiert das Gas im Rohr, es fließt kurz Strom – ein Knacken ertönt.', 'Es misst die Temperatur der Strahlung.', 'Es leuchtet, wenn Licht hineinfällt.'], 'Jedes Knacken ist ein nachgewiesenes Teilchen bzw. Quant. Gezählt werden Impulse pro Zeit.'),
  rs2: q(B, 'Welche Regeln gelten im Strahlenschutz?', ['*Abstand halten, abschirmen, Aufenthaltsdauer kurz halten, Aktivität begrenzen', 'Viel Wasser trinken und schnell laufen', 'Nur nachts in die Nähe der Quelle gehen'], 'Die „4 A“ des Strahlenschutzes: Abstand, Abschirmung, Aufenthaltsdauer, Aktivität.'),
  rs3: q(B, 'Womit schirmt man Gammastrahlung am besten ab?', ['*Mit dickem Blei oder Beton', 'Mit Papier', 'Mit dünner Alufolie'], 'Gammastrahlung wird nie ganz gestoppt, aber stark abgeschwächt – je dicker und dichter das Material, desto besser.'),
  rs4: q(P, 'Du verdoppelst den Abstand zu einer punktförmigen Gammaquelle. Wie ändert sich die Strahlungsintensität?', ['*Sie sinkt auf ein Viertel.', 'Sie halbiert sich.', 'Sie bleibt gleich.'], 'Abstandsquadratgesetz: I ~ 1/r². Doppelter Abstand → ¼, dreifacher Abstand → 1/9.'),
  rs5: q(P, 'Was gibt die Einheit Becquerel (Bq) an?', ['*Die Aktivität: Zahl der Zerfälle pro Sekunde', 'Die Strahlendosis im Körper', 'Die Energie eines Teilchens'], '1 Bq = 1 Zerfall pro Sekunde. Die Wirkung auf den Menschen misst man dagegen in Sievert (Sv).'),
  rs4_k: q(Kl, 'Warum hilft Abstand gegen Strahlung?', ['*Je weiter weg, desto weniger Strahlung trifft einen.', 'Strahlung kann nicht um Ecken.', 'Abstand hilft gar nicht.'], 'Schon doppelter Abstand bedeutet bei einer kleinen Quelle nur noch ein Viertel der Strahlung.'),
  rs5_k: q(Kl, 'Wie nennt man das Gerät, das Strahlung hörbar macht?', ['*Geigerzähler (Geiger-Müller-Zählrohr)', 'Thermometer', 'Seismograf'], 'Jedes Knacken bedeutet: Strahlung nachgewiesen.'),
  // R3 Halbwertszeit & Wirkung
  rh1: q(B, 'Was bedeutet Halbwertszeit?', ['*Die Zeit, nach der die Hälfte der radioaktiven Kerne zerfallen ist', 'Die Hälfte der Zeit, bis alles zerfallen ist', 'Die Zeit, in der Strahlung doppelt so stark wird'], 'Nach jeder Halbwertszeit halbiert sich die Zahl der noch nicht zerfallenen Kerne: ½, ¼, ⅛ …'),
  rh2: q(B, 'Cäsium-137 hat eine Halbwertszeit von etwa 30 Jahren. Wie viel ist nach 60 Jahren noch übrig?', ['*Ein Viertel', 'Die Hälfte', 'Nichts mehr'], 'Nach 30 Jahren die Hälfte, nach 60 Jahren die Hälfte davon = ¼.'),
  rh3: q(B, 'Wie wirkt ionisierende Strahlung im Körper?', ['*Sie kann Zellen und die DNA schädigen – das erhöht z. B. das Krebsrisiko.', 'Sie macht den Körper selbst dauerhaft radioaktiv.', 'Sie wirkt nur auf Haare.'], 'Hohe Dosen führen zur Strahlenkrankheit. Wer bestrahlt wurde, strahlt aber nicht selbst – anders als bei einer Verseuchung mit radioaktivem Stoff.'),
  rh4: q(P, 'In welcher Einheit gibt man die biologisch wirksame Strahlendosis an?', ['*Sievert (Sv)', 'Becquerel (Bq)', 'Watt (W)'], 'In Deutschland beträgt die natürliche Strahlenbelastung im Mittel etwa 2 Millisievert pro Jahr.'),
  rh5: q(P, 'Warum eignet sich Kohlenstoff-14 zur Altersbestimmung?', ['*Er zerfällt mit bekannter Halbwertszeit (ca. 5.730 Jahre); aus dem Rest-Anteil lässt sich das Alter berechnen.', 'Er wird mit der Zeit mehr.', 'Er leuchtet bei alten Dingen.'], 'Lebewesen nehmen C-14 auf, bis sie sterben. Danach nimmt der Anteil mit der Halbwertszeit ab.'),
  rh4_k: q(Kl, 'Woher kommt natürliche Strahlung, die uns ständig umgibt?', ['*Aus dem Boden (z. B. Radon), dem Weltall und der Nahrung', 'Nur aus Atomkraftwerken', 'Aus Handys'], 'Wir sind immer einer kleinen natürlichen Strahlung ausgesetzt – ganz ohne Atomkraftwerk.'),
  rh5_k: q(Kl, 'Wird ein Mensch selbst radioaktiv, wenn er geröntgt wurde?', ['*Nein', 'Ja, für einige Tage', 'Ja, für immer'], 'Bestrahlung macht nicht radioaktiv. Gefährlich ist, radioaktive Stoffe einzuatmen, zu essen oder auf der Haut zu haben (Kontamination).'),
  // R4 Kernspaltung & AKW
  ra1: q(B, 'Was passiert bei der Kernspaltung von Uran-235?', ['*Ein Neutron trifft den Kern, er zerfällt in zwei Bruchstücke, setzt Energie und 2–3 neue Neutronen frei.', 'Zwei Kerne verschmelzen zu einem.', 'Der Kern sendet nur Licht aus.'], 'Die freigesetzten Neutronen können weitere Kerne spalten – eine Kettenreaktion.'),
  ra2: q(B, 'Wozu dienen die Steuerstäbe in einem Reaktor?', ['*Sie fangen Neutronen ein und regeln so die Kettenreaktion.', 'Sie erzeugen Strom.', 'Sie kühlen das Wasser.'], 'Eingefahrene Steuerstäbe (z. B. aus Bor oder Cadmium) bremsen die Kettenreaktion oder stoppen sie ganz.'),
  ra3: q(B, 'Welche Energieumwandlung findet in einem Atomkraftwerk statt?', ['*Kernenergie → thermische Energie → Bewegungsenergie (Turbine) → elektrische Energie', 'Elektrische Energie → Kernenergie', 'Lichtenergie → elektrische Energie'], 'Im Prinzip ist ein AKW ein Dampfkraftwerk – nur die Wärme kommt aus der Kernspaltung.'),
  ra4: q(P, 'Welche Aufgabe hat der Moderator (z. B. Wasser) im Reaktor?', ['*Er bremst die schnellen Neutronen ab, damit sie U-235 besser spalten können.', 'Er fängt alle Neutronen ein.', 'Er treibt die Turbine an.'], 'Langsame (thermische) Neutronen werden von U-235-Kernen viel leichter eingefangen.'),
  ra5: q(P, 'Warum ist die Endlagerung des Atommülls so schwierig?', ['*Manche Abfälle strahlen Hunderttausende Jahre und müssen so lange sicher von Mensch und Umwelt getrennt bleiben.', 'Atommüll ist nach wenigen Tagen ungefährlich.', 'Es gibt zu wenig Atommüll.'], 'Deutschland hat 2023 seine letzten AKW abgeschaltet – ein Endlager für hochradioaktiven Abfall wird aber noch gesucht.'),
  ra4_k: q(Kl, 'Wofür dient der Kühlturm eines Kraftwerks?', ['*Er gibt Abwärme an die Umgebung ab.', 'Dort wird Uran gespalten.', 'Er speichert Strom.'], 'Die weiße Wolke über dem Kühlturm ist nur Wasserdampf – nicht radioaktiv.'),
  ra5_k: q(Kl, 'Wann hat Deutschland seine letzten Atomkraftwerke abgeschaltet?', ['*2023', '1986', '2000'], 'Am 15. April 2023 gingen die letzten drei AKW vom Netz. Der Atommüll bleibt aber noch sehr lange gefährlich.'),
  // R5 Atombombe
  // R6 Kernfusion
  rf1: q(B, 'Was passiert bei der Kernfusion?', ['*Leichte Atomkerne verschmelzen zu einem schwereren Kern.', 'Schwere Atomkerne werden gespalten.', 'Elektronen verschmelzen miteinander.'], 'Beispiel Sonne: Wasserstoffkerne verschmelzen über Zwischenschritte zu Helium.'),
  rf2: q(B, 'Warum braucht die Kernfusion so extrem hohe Temperaturen?', ['*Die positiv geladenen Kerne stoßen sich ab – nur sehr schnelle Kerne kommen nah genug zusammen.', 'Damit der Brennstoff schmilzt.', 'Damit genug Licht entsteht.'], 'Gleiche Ladungen stoßen sich ab. Erst bei rund 100 Millionen °C sind die Kerne in einem Reaktor schnell genug, um zu verschmelzen.'),
  rf3: q(B, 'Woher bekommt die Sonne ihre Energie?', ['*Aus Kernfusion von Wasserstoff zu Helium', 'Aus der Verbrennung von Gas', 'Aus Kernspaltung von Uran'], 'Im Sonnenkern herrschen etwa 15 Millionen °C und ein gewaltiger Druck – so läuft die Fusion dort seit Milliarden Jahren.'),
  rf4: q(P, 'Welche Reaktion gilt für Fusionskraftwerke als am aussichtsreichsten?', ['*Deuterium + Tritium → Helium-4 + Neutron', 'Uran-235 + Neutron → zwei Spaltkerne', 'Helium + Helium → Kohlenstoff'], 'Die D-T-Reaktion „zündet“ am leichtesten. Deuterium gibt es im Meerwasser, Tritium muss erbrütet werden und ist selbst radioaktiv.'),
  rf5: q(P, 'Woher stammt die Energie bei der Fusion?', ['*Die Produkte haben zusammen etwas weniger Masse – der Massendefekt wird nach E = m·c² zu Energie.', 'Aus der Heizenergie, die man hineinsteckt.', 'Aus den Elektronen der Atomhülle.'], 'Wie bei der Kernspaltung: Ein winziger Massenverlust entspricht einer riesigen Energiemenge.'),
  rf4_k: q(Kl, 'Wie hält man das Millionen Grad heiße Plasma in einem Fusionsreaktor fest?', ['*Mit starken Magnetfeldern, damit es die Wand nicht berührt', 'In einem dicken Stahltopf', 'Mit Eiswasser'], 'Das Plasma besteht aus geladenen Teilchen – Magnetfelder können es in einem „Käfig“ halten (Tokamak, Stellarator).'),
  rf5_k: q(Kl, 'Gibt es heute schon Fusionskraftwerke, die dauerhaft Strom liefern?', ['*Nein – Anlagen wie ITER oder Wendelstein 7-X sind Forschungsanlagen.', 'Ja, in jeder Großstadt.', 'Ja, seit 1950.'], 'Fusion für Strom ist noch Forschung. Ob und wann Kraftwerke kommen, ist offen.'),
  // R7 Endlager
  re1: q(B, 'Was ist ein Endlager?', ['*Ein Ort, an dem radioaktiver Abfall dauerhaft und sicher von der Umwelt abgeschlossen wird', 'Ein Zwischenlager auf dem Kraftwerksgelände', 'Eine normale Mülldeponie'], 'Zwischenlager sind nur für einige Jahrzehnte gedacht – ein Endlager soll für immer halten.'),
  re2: q(B, 'Warum bleibt hochradioaktiver Abfall so lange gefährlich?', ['*Manche Stoffe haben sehr lange Halbwertszeiten – Plutonium-239 etwa 24 000 Jahre.', 'Weil er heiß ist.', 'Weil er stark riecht.'], 'Nach 10 Halbwertszeiten ist nur noch etwa ein Tausendstel übrig – bei Pu-239 dauert das rund 240 000 Jahre.'),
  re3: q(B, 'Welche Gesteinsarten prüft Deutschland für ein Endlager?', ['*Steinsalz, Tongestein und Kristallin (z. B. Granit)', 'Sand und Kies', 'Kalk und Kreide'], 'Jedes hat Vor- und Nachteile: Salz leitet Wärme gut und umschließt Hohlräume, Ton ist sehr dicht, Granit ist fest, kann aber Klüfte haben.'),
  re4: q(P, 'Für welchen Zeitraum muss ein deutsches Endlager laut Standortauswahlgesetz Sicherheit bieten?', ['*Eine Million Jahre', '1000 Jahre', '100 Jahre'], 'So lange, bis die Radioaktivität weitgehend abgeklungen ist – länger, als es Menschen gibt.'),
  re5: q(P, 'Was bedeutet „Mehrbarrierensystem“?', ['*Mehrere unabhängige Schutzschichten – Abfallform, Behälter, Verfüllung, Gestein – halten die Radioaktivität zurück.', 'Mehrere Wachleute vor dem Eingang', 'Ein Zaun mit Stacheldraht'], 'Fällt eine Barriere aus, halten die anderen noch – darum mehrere.'),
  re4_k: q(Kl, 'Wie lange muss ein Endlager in Deutschland sicher sein?', ['*Eine Million Jahre', '10 Jahre', 'Bis zum nächsten Hochwasser'], 'So steht es im Gesetz – so lange strahlen manche Abfälle noch gefährlich.'),
  re5_k: q(Kl, 'Warum darf Atommüll nicht einfach im Sumpf landen?', ['*Radioaktive Stoffe gelangen ins Grundwasser und in die Nahrungskette.', 'Weil die Alligatoren ihn fressen.', 'Das ist kein Problem.'], 'Über Wasser, Pflanzen und Tiere kann Radioaktivität bis auf unseren Teller gelangen.'),
  rb1: q(B, 'Was ist der wichtigste Unterschied zwischen Atomkraftwerk und Atombombe?', ['*Im AKW läuft die Kettenreaktion kontrolliert ab, in der Bombe unkontrolliert in Sekundenbruchteilen.', 'In der Bombe gibt es keine Kernspaltung.', 'Es gibt keinen Unterschied.'], 'In der Bombe löst jede Spaltung mehrere neue aus – die Energie wird schlagartig frei.'),
  rb2: q(B, 'Wann wurden Hiroshima und Nagasaki durch Atombomben zerstört?', ['*Im August 1945', 'Im Jahr 1914', 'Im Jahr 1986'], 'Am 6. August 1945 Hiroshima, am 9. August Nagasaki. Bis Ende 1945 starben insgesamt weit über 100.000 Menschen, viele weitere an Spätfolgen.'),
  rb3: q(B, 'Kann ein normales Atomkraftwerk wie eine Atombombe explodieren?', ['*Nein – der Brennstoff ist dafür viel zu gering angereichert.', 'Ja, jederzeit.', 'Ja, wenn man die Steuerstäbe herauszieht.'], 'Reaktorunfälle wie Tschernobyl (1986) sind trotzdem verheerend: Dampfexplosion und Brand verteilen radioaktive Stoffe weit über das Land.'),
  rb4: q(P, 'Welche Wirkungen hat eine Atombombenexplosion?', ['*Lichtblitz und Hitzewelle, Druckwelle, Direktstrahlung und radioaktiver Niederschlag (Fallout)', 'Nur eine Druckwelle', 'Nur Strahlung, aber keine Zerstörung'], 'Fallout verseucht noch lange nach der Explosion Boden, Wasser und Nahrung.'),
  rb5: q(P, 'Welcher Vertrag soll die Weiterverbreitung von Atomwaffen verhindern?', ['*Der Atomwaffensperrvertrag (1968)', 'Das Kyoto-Protokoll', 'Der Vertrag von Versailles'], 'Fast alle Staaten der Welt sind ihm beigetreten. Er verbietet Nicht-Atomwaffenstaaten, Atomwaffen zu erwerben.'),
  rb4_k: q(Kl, 'Was ist „Fallout“?', ['*Radioaktiver Staub, der nach einer Explosion herabregnet', 'Ein Computerspiel-Begriff ohne Bedeutung', 'Die Druckwelle'], 'Fallout verseucht Boden, Wasser und Nahrung – noch lange nach der Explosion.'),
  rb5_k: q(Kl, 'Wie viel Uran-235 enthält der Brennstoff eines AKW ungefähr?', ['*Nur wenige Prozent (etwa 3–5 %)', 'Fast 100 %', 'Gar keins'], 'Für eine Atombombe bräuchte man viel höher angereichertes Material. Deshalb kann ein AKW nicht wie eine Bombe explodieren.'),
};
M.addQuestions(QR);

// Zerfallskurve Cäsium-137 (Profi-Rätsel)
const HWZ_SVG = `<svg viewBox="0 0 320 170" style="width:100%;max-width:420px;background:#fff;border-radius:10px">
<line x1="40" y1="12" x2="40" y2="140" stroke="#333"/><line x1="40" y1="140" x2="310" y2="140" stroke="#333"/>
<text x="4" y="24" font-size="10">100 %</text><text x="10" y="82" font-size="10">50 %</text><text x="10" y="111" font-size="10">25 %</text><text x="230" y="160" font-size="10">Zeit (Jahre)</text>
<g font-size="10" fill="#555"><text x="96" y="152">30</text><text x="156" y="152">60</text><text x="216" y="152">90</text><text x="272" y="152">120</text></g>
<g stroke="#ccc" stroke-dasharray="3 3"><line x1="100" y1="20" x2="100" y2="140"/><line x1="160" y1="20" x2="160" y2="140"/><line x1="220" y1="20" x2="220" y2="140"/><line x1="40" y1="80" x2="300" y2="80"/><line x1="40" y1="110" x2="300" y2="110"/></g>
<path d="M40 20 C70 52 85 70 100 80 C120 94 140 104 160 110 C185 117 205 122 220 125 C245 129 270 131 300 133" fill="none" stroke="#e63946" stroke-width="3"/>
<g font-size="12" font-weight="bold" fill="#fff"><circle cx="100" cy="80" r="9" fill="#3a86ff"/><text x="96" y="84">A</text><circle cx="160" cy="110" r="9" fill="#3a86ff"/><text x="156" y="114">B</text><circle cx="220" cy="125" r="9" fill="#3a86ff"/><text x="216" y="129">C</text></g></svg>`;

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const RADIO = [
  { id: 'rkern', key: 'k_rkern', name: 'Die heiße Ware', reward: 2500,
    giver: { name: 'Rocco (Ex-Schmuggler)', x: at('rkern').g[0], z: at('rkern').g[1], rot: 0, cols: COLS('#6d6875', '#e0ac69', '#2b1b12', '#2b2b2b'), o: { cigarette: true } },
    intro: ['Mein Cousin hat letzte Woche aus einer verlassenen Klinik ein altes Bestrahlungsgerät geklaut – Altmetall bringt Geld. Drin war eine Kapsel mit blau leuchtendem Pulver. Jetzt ist ihm schlecht, und seine Hände sind rot.',
      'So was ist 1987 in Brasilien schon mal passiert – Menschen sind daran gestorben. Find raus, was das für ein Zeug ist. Bevor’s noch mehr erwischt.'],
    startOpt: 'Ich finde raus, was das ist.',
    steps: [
      { x: at('rkern').s[0][0], z: at('rkern').s[0][1], sign: ['ST. MARY KLINIK', 'geschlossen'], label: 'Geräteraum untersuchen', goal: 'Untersuch den Geräteraum der verlassenen Klinik in Downtown',
        doc: 'Das Bestrahlungsgerät ist aufgebrochen, die Kapsel fehlt. Auf dem Typenschild: „Strahlenquelle Cs-137 – Cäsium-137. Radioaktiv! Nicht öffnen!“ Im Aktenschrank liegt ein Datenblatt zum Atom.',
        pz: () => kl()
          ? assign('Bausteine des Atoms', 'RÄTSEL · ATOMBAU', 'Ordne die Eigenschaften den Teilchen zu.', ['Proton', 'Neutron', 'Elektron'],
            [['positiv geladen, sitzt im Kern', 1], ['ungeladen, sitzt im Kern', 2], ['negativ geladen, bildet die Hülle', 3], ['ihre Anzahl bestimmt das Element', 1]], 'Richtig! Cäsium hat 55 Protonen – Cäsium-137 hat zusätzlich 82 Neutronen.')
          : { title: 'Steckbrief Cäsium-137', tag: 'RÄTSEL · ATOMBAU', intro: 'Cäsium hat die Ordnungszahl 55. Das Isotop auf dem Typenschild ist Cs-137. Vervollständige den Steckbrief eines neutralen Cs-137-Atoms.', kind: 'build', slots: 3,
            slotLabels: ['Protonen', 'Neutronen', 'Elektronen'], tiles: ['55', '82', '137', '192'].map((x) => ({ id: x, label: x })), answer: ['55', '82', '55'], hint: 'Massenzahl 137 = Protonen + Neutronen. Ein neutrales Atom hat so viele Elektronen wie Protonen.',
            check: (s) => s.join() === '55,82,55' ? { ok: true, msg: 'Richtig! 55 Protonen + 82 Neutronen = Massenzahl 137.' } : { ok: false, msg: 'Noch nicht richtig.' } } },
      { x: at('rkern').s[1][0], z: at('rkern').s[1][1], sign: ['HAFENLABOR', 'Messstation'], label: 'Messprotokoll auswerten', goal: 'Lies das Messprotokoll in der Hafen-Messstation',
        doc: 'Die Hafenbehörde hat einen Splitter der Kapsel gemessen. Das Protokoll beschreibt drei Strahlungsarten – aber die Namen sind verwischt.',
        pz: () => assign('Alpha, Beta oder Gamma?', 'RÄTSEL · STRAHLUNGSARTEN', 'Ordne jede Beschreibung der richtigen Strahlungsart zu.', ['α (Alpha)', 'β (Beta)', 'γ (Gamma)'],
          kl() ? [['Schwere Teilchen, schon Papier hält sie auf', 1], ['Schnelle Elektronen, ein paar Millimeter Aluminium halten sie auf', 2], ['Energiereiche Strahlung wie Licht, geht sogar durch Wände', 3], ['Fliegt in Luft nur wenige Zentimeter weit', 1]]
            : [['Heliumkern aus 2 Protonen und 2 Neutronen', 1], ['Elektron, das bei der Umwandlung eines Neutrons entsteht', 2], ['Elektromagnetische Welle ohne Masse und Ladung', 3], ['Stärkste Ionisierung, kleinste Reichweite', 1], ['Wird durch Blei nur abgeschwächt, nie ganz gestoppt', 3]],
          'Richtig! Cs-137 sendet Beta- und (über sein Folgeprodukt) Gammastrahlung aus – deshalb ist die Kapsel so gefährlich.') },
    ],
    back: 'Und? Was ist das blaue Zeug?', backOpt: 'Cäsium-137. Hör zu, was das bedeutet …',
    quiz: { profi: ['rk1', 'rk2', 'rk3', 'rk4', 'rk5'], klein: ['rk1', 'rk2', 'rk3', 'rk4', 'rk5_k'] },
    outro: 'Cäsium … Mein Cousin ist jetzt in der Spezialklinik. Aber er hat die Kapsel vorher an jemanden in Little Havana verkauft. Wir müssen sie finden – Dr. Ray vom Strahlenschutz wartet in Downtown.',
    merk: { profi: ['Atomkern: Protonen (positiv) und Neutronen; Hülle: Elektronen. Ordnungszahl = Protonenzahl, Massenzahl = Protonen + Neutronen.', 'Isotope: gleiche Protonen-, unterschiedliche Neutronenzahl (z. B. Cs-133 stabil, Cs-137 radioaktiv).',
      'α: Heliumkern, Reichweite wenige cm, Papier schirmt ab. β⁻: Elektron aus n → p + e⁻, Aluminium schirmt ab. γ: elektromagnetische Welle, Blei/Beton schwächt ab.', 'Ionisierungsvermögen α > β > γ, Durchdringungsvermögen γ > β > α.'],
    klein: ['Atome bestehen aus Protonen und Neutronen im Kern und Elektronen in der Hülle.', 'Isotope: gleiche Protonenzahl, unterschiedliche Neutronenzahl. Manche Isotope sind radioaktiv.',
      'Alphastrahlung: Papier hält sie auf. Betastrahlung: wenige Millimeter Aluminium. Gammastrahlung: nur dickes Blei oder Beton schwächt sie ab.', 'Radioaktive Stoffe nie anfassen – sofort Abstand halten und Fachleute rufen.'] },
    after: () => K.askTrack('radio') },

  { id: 'rschutz', key: 'k_rschutz', name: 'Der Geigerzähler', reward: 3000,
    giver: { name: 'Dr. Ray (Strahlenschutz)', x: at('rschutz').g[0], z: at('rschutz').g[1], rot: 0, cols: COLS('#ffd23f', '#a0704a', '#111111', '#ffd23f'), o: { clipboard: true } },
    intro: ['Rocco hat mir alles erzählt. Die Kapsel liegt irgendwo in einem Hinterhof in Little Havana. Ohne Messgerät findest du die nie.',
      'Hier, nimm meinen Geigerzähler. Je lauter er tickt, desto näher bist du dran. Und vergiss nicht: Abstand ist dein bester Freund.'],
    startOpt: 'Gib her, ich such die Kapsel.',
    steps: [
      { x: at('rschutz').s[0][0], z: at('rschutz').s[0][1], geiger: true, sign: ['☢ FUNDORT', 'Kapsel'], label: 'Kapsel sichern', goal: 'Folge dem Geigerzähler – die Kapsel liegt in einem Hinterhof in Little Havana',
        doc: 'Der Zähler knackt wie verrückt: Hinter einem Schrottberg liegt die geöffnete Kapsel. Du darfst sie auf keinen Fall anfassen. Dr. Ray funkt: „Bevor du sie einpackst: Womit schirmst du was ab?“',
        pz: () => assign('Was hält welche Strahlung auf?', 'RÄTSEL · ABSCHIRMUNG', 'Welche Strahlung wird durch das jeweilige Material (fast) vollständig gestoppt?', ['α', 'α und β', 'α und β, γ stark abgeschwächt'],
          [['Ein Blatt Papier', 1], ['Eine 5 mm dicke Aluminiumplatte', 2], ['Ein dicker Bleibehälter', 3], ['Die oberste Hautschicht', 1]], 'Richtig! Für Cäsium-137 brauchen wir den Bleibehälter – Gammastrahlung geht sonst durch.', 'Je schwerer die Teilchen, desto leichter die Abschirmung.') },
      { x: at('rschutz').s[1][0], z: at('rschutz').s[1][1], sign: ['SAMMELSTELLE', 'Strahlenschutz'], label: 'Bleibehälter abgeben', goal: 'Bring die Kapsel im Bleibehälter zur Sammelstelle am Rand der Everglades',
        doc: 'Die Sammelstelle des Strahlenschutzes. Bevor du den Behälter abgibst, musst du das Übergabeprotokoll ausfüllen.',
        pz: () => kl()
          ? assign('Die 4 A des Strahlenschutzes', 'RÄTSEL · STRAHLENSCHUTZ', 'Welche Regel steckt hinter jedem Verhalten?', ['Abstand', 'Abschirmung', 'Aufenthaltsdauer', 'Aktivität'],
            [['Den Behälter nicht in der Hand, sondern mit einer langen Zange tragen', 1], ['Die Kapsel in einen Bleibehälter legen', 2], ['Nur kurz in der Nähe bleiben', 3], ['Möglichst wenig radioaktiven Stoff verwenden', 4]], 'Richtig! Mit den 4 A schützt du dich und andere.')
          : assign('Abstand und Abschirmung', 'RÄTSEL · ABSTANDSGESETZ', 'In 1 m Abstand misst der Zähler 3.600 Impulse pro Minute (ohne Hintergrund). Was misst er in den anderen Situationen (Abstandsquadratgesetz)?', ['900 / min', '400 / min', '1.800 / min', '14.400 / min'],
            [['in 2 m Abstand', 1], ['in 3 m Abstand', 2], ['in 0,5 m Abstand', 4]], 'Richtig! I ~ 1/r²: doppelter Abstand → ¼, dreifacher → 1/9, halber → 4-fach.', 'Abstand verdoppeln → durch 4 teilen.') },
    ],
    back: 'Hast du sie?', backOpt: 'Sicher verpackt. Und ich weiß jetzt, wie man sich schützt …',
    quiz: { profi: ['rs1', 'rs2', 'rs3', 'rs4', 'rs5'], klein: ['rs1', 'rs2', 'rs3', 'rs4_k', 'rs5_k'] },
    outro: 'Hervorragend. Die Kapsel ist sicher. Aber ein Teil des Pulvers ist auf dem Schrottplatz von Big Al gelandet. Darum kümmern wir uns als Nächstes.',
    merk: { profi: ['Nachweis: Geiger-Müller-Zählrohr – Strahlung ionisiert Gas, Stromimpuls wird gezählt.', 'Strahlenschutz: Abstand, Abschirmung, Aufenthaltsdauer, Aktivität (4 A).',
      'Abstandsquadratgesetz: I ~ 1/r² (doppelter Abstand → ¼).', 'Aktivität in Becquerel (1 Bq = 1 Zerfall/s), biologische Wirkung in Sievert.'],
    klein: ['Ein Geigerzähler macht Strahlung hörbar: Jedes Knacken ist ein Nachweis.', 'Strahlenschutz mit den 4 A: Abstand, Abschirmung, Aufenthaltsdauer, Aktivität.',
      'Papier stoppt Alpha, Aluminium stoppt Beta, Blei schwächt Gamma stark ab.', 'Doppelter Abstand = nur noch ein Viertel der Strahlung.'] } },

  { id: 'rhwz', key: 'k_rhwz', name: 'Der Schrottplatz', reward: 3000,
    giver: { name: 'Big Al (Schrotthändler)', x: at('rhwz').g[0], z: at('rhwz').g[1], rot: 0, cols: COLS('#9c6644', '#e0ac69', '#555555', '#1d3557'), o: { belly: true } },
    intro: ['Die Leute vom Strahlenschutz haben meinen Schrottplatz gesperrt! Angeblich liegt da was Radioaktives rum. Ich verlier jeden Tag Geld!',
      'Die sagen, das Zeug „halbiert sich alle 30 Jahre“. 30 Jahre?! Erklär mir das – und hol die Messwerte, damit ich weiß, woran ich bin.'],
    startOpt: 'Ich hol die Messwerte.',
    steps: [
      { x: at('rhwz').s[0][0], z: at('rhwz').s[0][1], sign: ['MESSPUNKT 3', 'Schrottplatz Süd'], label: 'Messwerte ablesen', goal: 'Lies die Messwerte am Südrand der Stadt ab',
        doc: 'Ein Messwagen des Strahlenschutzes. Am Bildschirm: die Zerfallskurve von Cäsium-137.',
        pz: () => kl()
          ? { title: 'Halbwertszeit', tag: 'RÄTSEL · ZERFALL', intro: 'In einer Probe sind 800 radioaktive Cäsium-Kerne. Wie viele sind nach 1, 2 und 3 Halbwertszeiten noch übrig?', kind: 'build', slots: 3,
            slotLabels: ['nach 30 Jahren', 'nach 60 Jahren', 'nach 90 Jahren'], tiles: ['0', '100', '200', '400', '600'].map((x) => ({ id: x, label: x })), answer: ['400', '200', '100'], hint: 'Jede Halbwertszeit: die Hälfte.',
            check: (s) => s.join() === '400,200,100' ? { ok: true, msg: 'Richtig! 800 → 400 → 200 → 100. Ganz weg ist es nie.' } : { ok: false, msg: 'Noch nicht richtig.' } }
          : { ...assign('Die Zerfallskurve', 'RÄTSEL · HALBWERTSZEIT', 'Wie viel Prozent der ursprünglichen Cs-137-Kerne sind an den Punkten A, B und C noch vorhanden?', ['50 %', '25 %', '12,5 %'],
            [['Punkt A (nach 30 Jahren)', 1], ['Punkt B (nach 60 Jahren)', 2], ['Punkt C (nach 90 Jahren)', 3]], 'Richtig! N(t) = N₀ · (½)^(t/T) – exponentieller Zerfall mit T ≈ 30 Jahre.'), ref: HWZ_SVG } },
      { x: at('rhwz').s[1][0], z: at('rhwz').s[1][1], sign: ['STRAHLENLABOR', 'Nice Beach'], label: 'Laborbericht lesen', goal: 'Hol den Laborbericht aus dem Strahlenlabor in Nice Beach',
        doc: 'Der Laborbericht listet radioaktive Stoffe auf, mit denen man im Alltag zu tun hat. Big Al hat die Halbwertszeiten durcheinandergebracht.',
        pz: () => assign('Wie lange strahlt was?', 'RÄTSEL · HALBWERTSZEITEN', 'Ordne jedem Stoff seine Halbwertszeit zu.', ['8 Tage', '30 Jahre', 'etwa 5.700 Jahre', '4,5 Milliarden Jahre'],
          [['Iod-131 (Medizin, Schilddrüse)', 1], ['Cäsium-137 (Big Als Schrottplatz)', 2], ['Kohlenstoff-14 (Altersbestimmung)', 3], ['Uran-238 (Gestein)', 4]], 'Richtig! Iod ist nach wenigen Monaten praktisch weg – Cäsium braucht Jahrhunderte.') },
    ],
    back: 'Und? Wann kann ich wieder aufmachen?', backOpt: 'Nach dem Ausbaggern. Aber hör erst zu …',
    quiz: { profi: ['rh1', 'rh2', 'rh3', 'rh4', 'rh5'], klein: ['rh1', 'rh2', 'rh3', 'rh4_k', 'rh5_k'] },
    outro: 'Hundert Jahre, bis nur noch ein Achtel übrig ist?! Na gut, dann lass ich die Erde abtragen. Hier, für deine Hilfe – und sag Dr. Ray, ich hab’s kapiert.',
    merk: { profi: ['Halbwertszeit T: Zeit, nach der die Hälfte der Kerne zerfallen ist; N(t) = N₀ · (½)^(t/T).', 'Halbwertszeiten reichen von Sekunden bis Milliarden Jahre (I-131: 8 d, Cs-137: 30 a, C-14: 5.730 a, U-238: 4,5 Mrd. a).',
      'Strahlung schädigt Zellen und DNA; Dosis in Sievert. Natürliche Belastung in Deutschland ca. 2 mSv pro Jahr.', 'Bestrahlung macht nicht radioaktiv – Kontamination (Stoff am/im Körper) schon.'],
    klein: ['Halbwertszeit: Nach dieser Zeit ist die Hälfte der radioaktiven Kerne zerfallen.', 'Nach 2 Halbwertszeiten ist noch ¼ übrig, nach 3 noch ⅛ – ganz weg ist es nie.',
      'Strahlung kann Zellen schädigen und Krebs auslösen.', 'Wir sind immer etwas natürlicher Strahlung ausgesetzt (Boden, Weltall, Nahrung).'] } },

  { id: 'rakw', key: 'k_rakw', name: 'Blackout in Turkey Bay', reward: 3500,
    giver: { name: 'Ingenieurin Kowalski', x: at('rakw').g[0], z: at('rakw').g[1], rot: 0, cols: COLS('#f1faee', '#e0ac69', '#c9a46a', '#1d3557'), o: { longHair: true, clipboard: true } },
    intro: ['Ich arbeite im Kernkraftwerk Turkey Bay. Eine Gang namens „Blackout“ erpresst uns: Entweder 10 Millionen – oder sie legen das Kraftwerk lahm und ganz Nice City sitzt im Dunkeln.',
      'Ihr Insider hat im Leitstand und an der Reaktorhalle Hinweise hinterlassen. Du musst verstehen, wie das Kraftwerk funktioniert, damit du die Sabotage erkennst.'],
    startOpt: 'Ich geh undercover rein.',
    steps: [
      { x: at('rakw').s[0][0], z: at('rakw').s[0][1], sign: ['LEITSTAND', 'Turbinenhaus'], label: 'Leitstand untersuchen', goal: 'Untersuch den Leitstand im Turbinenhaus von Turkey Bay',
        doc: 'Auf dem Monitor im Leitstand: das Schema der Kettenreaktion. Der Insider hat die Schritte vertauscht, damit das Personal Fehlalarme falsch deutet.',
        pz: () => order('Die Kettenreaktion', 'RÄTSEL · KERNSPALTUNG', 'Bring die Schritte der kontrollierten Kettenreaktion in die richtige Reihenfolge.',
          kl() ? ['Ein Neutron trifft einen Uran-Kern', 'Der Kern spaltet sich in zwei Bruchstücke', 'Dabei werden Energie (Wärme) und 2–3 neue Neutronen frei', 'Die neuen Neutronen spalten weitere Kerne', 'Steuerstäbe fangen überzählige Neutronen ein']
            : ['Thermisches Neutron wird von U-235 eingefangen', 'Instabiler U-236-Kern spaltet sich in zwei Spaltprodukte', 'Freisetzung von Energie und 2–3 schnellen Neutronen', 'Moderator bremst die Neutronen ab', 'Steuerstäbe absorbieren überzählige Neutronen (Faktor k = 1)'],
          ['Zwei Kerne verschmelzen zu Helium'], 'Richtig! So bleibt die Kettenreaktion gleichmäßig – genau ein Neutron pro Spaltung löst die nächste aus.', 'Erst Spaltung, dann Neutronen, dann Kontrolle.') },
      { x: at('rakw').s[1][0], z: at('rakw').s[1][1], sign: ['REAKTORGEBÄUDE', 'Sicherheitsbereich'], label: 'Sabotageplan stoppen', goal: 'Find den Sabotageplan am Reaktorgebäude',
        doc: 'Im Spind des Insiders: ein Sabotageplan. Er wollte die Bauteile falsch beschriften, damit das Personal im Notfall die falschen Knöpfe drückt. Stell die Beschriftung richtig – dann ist der Plan wertlos.',
        pz: () => assign('Was macht welches Bauteil?', 'RÄTSEL · KERNKRAFTWERK', 'Ordne jedem Bauteil seine Aufgabe zu.', ['Kernspaltung, liefert Wärme', 'regeln die Kettenreaktion', 'bremst Neutronen und kühlt', 'wandelt Bewegungs- in elektrische Energie', 'gibt Abwärme ab'],
          [['Brennstäbe (Uran)', 1], ['Steuerstäbe', 2], ['Wasser im Reaktordruckbehälter', 3], ['Generator', 4], ['Kühlturm', 5]], 'Richtig! Der Plan ist wertlos – und die Blackout-Gang hat keinen Hebel mehr.') },
    ],
    back: 'Hast du den Plan?', backOpt: 'Ja – und ich weiß jetzt, wie das Kraftwerk funktioniert …',
    quiz: { profi: ['ra1', 'ra2', 'ra3', 'ra4', 'ra5'], klein: ['ra1', 'ra2', 'ra3', 'ra4_k', 'ra5_k'] },
    outro: 'Die Polizei hat den Insider beim Schichtwechsel festgenommen. Turkey Bay läuft sicher weiter. Danke – ohne dich wäre es in Nice City dunkel geworden.',
    merk: { profi: ['Kernspaltung: U-235 + thermisches Neutron → zwei Spaltprodukte + 2–3 Neutronen + Energie (Massendefekt).', 'Kontrollierte Kettenreaktion: Moderator bremst Neutronen, Steuerstäbe absorbieren überzählige (k = 1).',
      'AKW-Kette: Kernenergie → Wärme → Dampf → Turbine → Generator → elektrische Energie; Abwärme über den Kühlturm.', 'Problem: hochradioaktiver Abfall, der sehr lange sicher gelagert werden muss; Deutschland: Ausstieg 2023.'],
    klein: ['Bei der Kernspaltung zerfällt ein Uran-Kern in zwei Teile; dabei werden Wärme und neue Neutronen frei.', 'Die neuen Neutronen spalten weitere Kerne: Kettenreaktion. Steuerstäbe halten sie unter Kontrolle.',
      'Im AKW wird mit der Wärme Dampf erzeugt, der Turbine und Generator antreibt.', 'Atommüll strahlt sehr lange. Deutschland hat 2023 seine letzten AKW abgeschaltet.'] } },

  { id: 'rbombe', key: 'k_rbombe', name: 'Projekt Trinity', reward: 4000,
    giver: { name: 'Agentin Morgan (FBI)', x: at('rbombe').g[0], z: at('rbombe').g[1], rot: 0, cols: COLS('#111111', '#c68e64', '#111111', '#111111'), o: { shades: true, longHair: true } },
    intro: ['Ein Betrüger, der sich „General Kaboom“ nennt, bietet der Unterwelt „echtes Waffen-Uran und die Original-Baupläne einer Atombombe“ an. Die Gangs sind ganz heiß darauf.',
      'Wir glauben, dass alles gefälscht ist – aber wir müssen es beweisen, bevor jemand Panik macht. Du gibst dich als Käufer aus. Erst ins Kalter-Krieg-Museum, wo er seine „Beweise“ ausstellt, dann in sein Motel.'],
    startOpt: 'Ich spiel den Käufer.',
    steps: [
      { x: at('rbombe').s[0][0], z: at('rbombe').s[0][1], sign: ['MUSEUM', 'Kalter Krieg'], label: 'Ausstellung prüfen', goal: 'Prüf General Kabooms „Beweise“ im Kalter-Krieg-Museum',
        doc: 'Kaboom behauptet: „Mein Uran stammt aus einem Atomkraftwerk – das ist dasselbe wie in einer Bombe!“ Eine Infotafel im Museum widerlegt ihn. Ordne zu, was für was gilt.',
        pz: () => assign('Kraftwerk oder Bombe?', 'RÄTSEL · KETTENREAKTION', 'Gilt die Aussage für ein Atomkraftwerk oder eine Atombombe?', ['Atomkraftwerk', 'Atombombe'],
          kl() ? [['Die Kettenreaktion läuft kontrolliert ab', 1], ['Die Energie wird in Sekundenbruchteilen frei', 2], ['Steuerstäbe bremsen die Kettenreaktion', 1], ['Brennstoff enthält nur wenige Prozent Uran-235', 1], ['Jede Spaltung löst mehrere neue aus, die Reaktion schaukelt sich auf', 2]]
            : [['Vermehrungsfaktor k = 1 (stationär)', 1], ['Vermehrungsfaktor k > 1, lawinenartiger Anstieg', 2], ['Uran-235-Anteil etwa 3–5 %', 1], ['Hochangereichertes Spaltmaterial nötig', 2], ['Moderator und Steuerstäbe regeln die Neutronenzahl', 1]],
          'Richtig! Kabooms „Kraftwerks-Uran“ taugt für keine Bombe – der Betrug fliegt auf.') },
      { x: at('rbombe').s[1][0], z: at('rbombe').s[1][1], sign: ['SUNSET MOTEL', 'Zimmer 12'], label: 'Zimmer durchsuchen', goal: 'Durchsuch General Kabooms Motelzimmer in Nice Beach',
        doc: 'Im Zimmer: ein gelb angemalter Kanister mit Sand („Uran“), Baupläne aus einem Comic – und ein Geschichtsbuch, aus dem Kaboom seine Verkaufsreden abschreibt. Für den FBI-Bericht ordnest du die Fakten.',
        pz: () => kl()
          ? assign('Fakt oder Kabooms Lüge?', 'RÄTSEL · GESCHICHTE', 'Prüfe Kabooms Behauptungen.', ['Fakt', 'Lüge'],
            [['1945 wurden Hiroshima und Nagasaki durch Atombomben zerstört.', 1], ['„Ein Atomkraftwerk kann wie eine Atombombe explodieren.“', 2], ['Radioaktiver Niederschlag (Fallout) verseucht noch lange danach das Land.', 1], ['„Nach einer Atombombe ist die Strahlung nach einem Tag weg.“', 2], ['Viele Staaten haben den Atomwaffensperrvertrag unterschrieben.', 1]],
            'Richtig! Kaboom ist ein Lügner – und ein Betrüger.')
          : order('Wirkungen einer Atombombe', 'RÄTSEL · WIRKUNGEN', 'In welcher zeitlichen Reihenfolge treten die Wirkungen nach einer Atombombenexplosion auf?',
            ['Lichtblitz und Hitzestrahlung', 'Druckwelle', 'Radioaktiver Niederschlag (Fallout)', 'Spätfolgen: Krebserkrankungen über Jahrzehnte'],
            ['Verschwinden aller Radioaktivität nach einer Stunde'], 'Richtig! Diese Folgen sind der Grund für den Atomwaffensperrvertrag.', 'Licht ist am schnellsten, Krankheiten kommen zuletzt.') },
    ],
    back: 'Und? Was hat Kaboom wirklich?', backOpt: 'Sand und Comic-Pläne. Hören Sie zu …',
    quiz: { profi: ['rb1', 'rb2', 'rb3', 'rb4', 'rb5'], klein: ['rb1', 'rb2', 'rb3', 'rb4_k', 'rb5_k'] },
    outro: 'Gelbe Farbe auf Sand – unglaublich. Kaboom sitzt wegen Betrugs, und die Gangs stehen blamiert da. Gute Arbeit, Agent. Aber die Akte bleibt offen: In der Stadt tauchen „Fusionsreaktoren“ und verdächtige Fässer auf.',
    merk: { profi: ['AKW: kontrollierte Kettenreaktion (k = 1), gering angereichertes Uran (3–5 % U-235). Bombe: unkontrolliert (k > 1), hochangereichertes Material.',
      'Ein AKW kann nicht wie eine Atombombe explodieren; Reaktorunfälle (Tschernobyl 1986) verteilen aber radioaktive Stoffe großflächig.', 'Wirkungen einer Atombombe: Lichtblitz, Hitze, Druckwelle, Direktstrahlung, Fallout, Spätfolgen.',
      'Hiroshima (6.8.1945) und Nagasaki (9.8.1945); Atomwaffensperrvertrag (1968) gegen die Weiterverbreitung.'],
    klein: ['Im AKW läuft die Kettenreaktion kontrolliert, in der Bombe unkontrolliert in Sekundenbruchteilen.', 'Ein AKW kann nicht wie eine Atombombe explodieren – der Brennstoff ist zu gering angereichert.',
      'Folgen einer Atombombe: Hitze, Druckwelle, Strahlung und radioaktiver Niederschlag (Fallout).', 'Hiroshima und Nagasaki 1945; heute soll der Atomwaffensperrvertrag die Verbreitung verhindern.'] } },
  { id: 'rfus', key: 'k_rfus', name: 'Die Sonnenmaschine', reward: 4200,
    giver: { name: 'Prof. Ana Reyes (Plasmaphysik)', x: at('rfus').g[0], z: at('rfus').g[1], rot: 0, cols: COLS('#3a86ff', '#8d5a3b', '#111111', '#2b2d42'), o: { longHair: true, clipboard: true } },
    intro: ['Kennst du „Sunny“ Solano? Er verkauft der Unterwelt einen „Fusionsreaktor für die Garage“: unendlich Strom, angeblich. Die Gangs zahlen Millionen – Geld, das sie für Schutzgeld eintreiben.',
      'Ich will ihn auffliegen lassen. Geh in seinen Showroom in Brickell und teste seine Maschine. Wenn du verstehst, was Fusion wirklich braucht, erkennst du den Schwindel sofort.'],
    startOpt: 'Ich test den Reaktor.',
    steps: [
      { x: at('rfus').s[0][0], z: at('rfus').s[0][1], sign: ['SOLANO ENERGY', 'Showroom · Fusion!'], label: 'Prospekt lesen', goal: 'Test Solanos „Fusionsreaktor“ im Showroom in Brickell',
        doc: 'Solanos Hochglanzprospekt wirft alles durcheinander: Kernspaltung, Kernfusion, Sonne, Uran. Für Prof. Reyes sortierst du, was wozu gehört.',
        pz: () => assign('Spaltung oder Fusion?', 'RÄTSEL · KERNENERGIE', 'Gehört die Aussage zur Kernspaltung oder zur Kernfusion?', ['Kernspaltung', 'Kernfusion'],
          kl() ? [['Schwere Kerne wie Uran werden zerlegt', 1], ['Leichte Kerne wie Wasserstoff verschmelzen', 2], ['So erzeugt die Sonne ihre Energie', 2], ['Läuft heute in Atomkraftwerken', 1], ['Braucht über 100 Millionen °C', 2]]
            : [['U-235 + n → zwei mittelschwere Kerne + 2–3 n', 1], ['²H + ³H → ⁴He + n', 2], ['Kettenreaktion durch freigesetzte Neutronen', 1], ['Coulomb-Abstoßung muss überwunden werden', 2], ['Langlebige, hochradioaktive Spaltprodukte', 1], ['Energiequelle der Sterne', 2]],
          'Richtig! Solanos Prospekt ist Physik-Salat – sein „Reaktor“ kann so nicht funktionieren.') },
      { x: at('rfus').s[1][0], z: at('rfus').s[1][1], sign: ['LAGERHALLE 7', 'Solano Energy'], label: 'Lager durchsuchen', goal: 'Stell Solano in seiner Lagerhalle in Nice Beach',
        doc: 'In der Halle: ein Dieselgenerator hinter einer Blechverkleidung mit der Aufschrift „FUSION CORE“. Daneben ein Ordner mit echten Forschungsberichten, die Solano als Kulisse benutzt. Für die Anzeige sammelst du Fakten zur echten Fusion.',
        pz: () => assign('Chance oder Problem?', 'RÄTSEL · BEWERTEN', 'Ist das ein Vorteil oder (noch) ein Problem der echten Kernfusion?', ['Vorteil', 'Problem'],
          kl() ? [['Der Brennstoff Deuterium steckt im Meerwasser', 1], ['Man braucht über 100 Millionen °C', 2], ['Es kann keine Kettenreaktion „durchgehen“', 1], ['Noch liefert kein Fusionskraftwerk dauerhaft Strom', 2], ['Kein CO₂ beim Betrieb', 1]]
            : [['Deuterium ist praktisch unbegrenzt verfügbar', 1], ['Keine Kettenreaktion – bei Störungen erlischt das Plasma', 1], ['Neutronen machen das Wandmaterial radioaktiv', 2], ['Tritium ist knapp und selbst radioaktiv', 2], ['Keine langlebigen Spaltprodukte wie bei der Kernspaltung', 1], ['Mehr Energie herausholen als hineinstecken ist sehr schwer', 2]],
          'Richtig! Echte Fusion ist eine große Chance – aber Forschung, kein Gartenprojekt. Solano ist geliefert.') },
    ],
    back: 'Und? Hat Solano einen Reaktor?', backOpt: 'Einen Diesel mit Aufkleber. Hören Sie zu …',
    quiz: { profi: ['rf1', 'rf2', 'rf3', 'rf4', 'rf5'], klein: ['rf1', 'rf2', 'rf3', 'rf4_k', 'rf5_k'] },
    outro: 'Ein Dieselgenerator als „Sonnenmaschine“ – die Gangs werden sich schämen. Solano sitzt wegen Betrugs. Und du weißt jetzt mehr über Fusion als die halbe Stadt.',
    merk: { profi: ['Kernfusion: Leichte Kerne verschmelzen (z. B. ²H + ³H → ⁴He + n). Energie aus dem Massendefekt (E = m·c²).',
      'Fusion braucht ca. 100–150 Mio. °C, damit die Kerne die Coulomb-Abstoßung überwinden; das Plasma wird von Magnetfeldern eingeschlossen (Tokamak, Stellarator).',
      'Vorteile: Brennstoff reichlich, keine Kettenreaktion, keine langlebigen Spaltprodukte. Probleme: aktivierte Wände, Tritium, Energiebilanz.',
      'Fusionskraftwerke sind noch Forschung (ITER, Wendelstein 7-X).'],
    klein: ['Bei der Kernfusion verschmelzen leichte Kerne (Wasserstoff) – so leuchtet die Sonne.', 'Dafür braucht man über 100 Millionen °C; Magnetfelder halten das heiße Plasma fest.',
      'Fusion wäre eine große Chance (viel Brennstoff, kein CO₂), ist aber noch Forschung.', 'Kernspaltung (AKW) zerlegt schwere Kerne, Kernfusion verschmilzt leichte.'] } },
  { id: 'rend', key: 'k_rend', name: 'Fässer im Sumpf', reward: 4500,
    giver: { name: 'Paloma Vega (Reporterin)', x: at('rend').g[0], z: at('rend').g[1], rot: 0, cols: COLS('#e76f51', '#c68e64', '#2b1b12', '#264653'), o: { longHair: true } },
    intro: ['Ich bin an einer heißen Story: Die Gang „Los Barriles“ kassiert Geld von Firmen und lässt dafür radioaktive Abfälle verschwinden – einfach in den Everglades.',
      'Ich brauche Beweise. Hol dir einen Geigerzähler, sichere die Fässer im Sumpf und lass sie im Gutachterbüro in Nice Beach auswerten. Aber pass auf – die Barriles verstehen keinen Spaß.'],
    startOpt: 'Ich hol die Beweise.',
    steps: [
      { x: at('rend').s[0][0], z: at('rend').s[0][1], sign: ['SPERRGEBIET', 'Everglades · Betreten verboten'], label: 'Fundstelle dokumentieren', goal: 'Sichere die Fässer in den Everglades',
        doc: 'Auf den Fässern stehen halb abgekratzte Etiketten. Bevor die Fässer abtransportiert werden, muss klar sein, wie gefährlich der Inhalt ist.',
        pz: () => assign('Welche Abfallklasse?', 'RÄTSEL · ATOMMÜLL', 'Ordne zu: schwach/mittelradioaktiv oder hochradioaktiv?', ['schwach / mittel', 'hochradioaktiv'],
          kl() ? [['Schutzanzüge und Handschuhe aus dem Kraftwerk', 1], ['Abgebrannte Brennelemente aus dem Reaktor', 2], ['Bauschutt vom Abriss eines AKW', 1], ['Glasblöcke mit Spaltprodukten aus der Wiederaufarbeitung', 2]]
            : [['Abgebrannte Brennelemente (wärmeentwickelnd)', 2], ['Verglaste Spaltprodukte aus der Wiederaufarbeitung', 2], ['Filter und Ionentauscherharze aus dem Kühlkreislauf', 1], ['Schutzkleidung aus dem Kontrollbereich', 1], ['Bauschutt und Metallteile vom Rückbau', 1]],
          'Richtig! Der größte Teil des Volumens ist schwach/mittelradioaktiv – aber fast die gesamte Radioaktivität steckt im hochradioaktiven Abfall.') },
      { x: at('rend').s[1][0], z: at('rend').s[1][1], sign: ['GUTACHTERBÜRO', 'Strahlenschutz · Geologie'], label: 'Gutachten schreiben', goal: 'Lass die Proben im Gutachterbüro in Nice Beach auswerten',
        doc: 'Die Gutachterin fragt: Wo gehört so etwas eigentlich hin? Ein Endlager tief im Gestein schützt mit mehreren Barrieren hintereinander. Bau das Mehrbarrierensystem von innen nach außen.',
        pz: () => kl()
          ? order('Schicht für Schicht', 'RÄTSEL · ENDLAGER', 'Ordne die Barrieren von innen (Abfall) nach außen.', ['Abfall fest eingebunden (z. B. in Glas)', 'Dicker Metallbehälter', 'Verfüllung mit Ton (quillt, dichtet ab)', 'Gestein in mehreren hundert Metern Tiefe'], ['Sumpfwasser'], 'Richtig! So hält ein Endlager die Radioaktivität zurück – nicht ein rostiges Fass im Sumpf.', 'Innen ist der Abfall, ganz außen das Gebirge.')
          : order('Das Mehrbarrierensystem', 'RÄTSEL · ENDLAGER', 'Ordne die Barrieren von innen nach außen.', ['Abfallmatrix (Glas, Brennstoffpellets)', 'Endlagerbehälter (Stahl oder Kupfer)', 'Verfüllung aus Bentonit', 'Wirtsgestein (Salz, Ton oder Kristallin)', 'Deckgebirge'], ['Grundwasserleiter'], 'Richtig! Jede Barriere bremst die Ausbreitung – fällt eine aus, halten die anderen.', 'Innen: Abfall. Außen: das Gebirge über dem Lager.') },
    ],
    back: 'Hast du die Beweise?', backOpt: 'Fässer, Messwerte, Gutachten. Hören Sie zu …',
    quiz: { profi: ['re1', 're2', 're3', 're4', 're5'], klein: ['re1', 're2', 're3', 're4_k', 're5_k'] },
    outro: 'Titelseite morgen: „Los Barriles: Atommüll im Sumpf“. Die Fässer sind geborgen, die Polizei hat die Gang. Die Akte Radioaktivität ist geschlossen – danke, Partner.',
    merk: { profi: ['Schwach/mittelradioaktiver Abfall: großes Volumen, wenig Aktivität. Hochradioaktiver Abfall (Brennelemente, Glaskokillen): kleines Volumen, fast die gesamte Aktivität, wärmeentwickelnd.',
      'Langlebige Nuklide (z. B. Pu-239, T½ ≈ 24 000 a) bestimmen den Zeitraum: Das Standortauswahlgesetz fordert Sicherheit für 1 Mio. Jahre.',
      'Geprüfte Wirtsgesteine: Steinsalz, Tongestein, Kristallin. Mehrbarrierensystem: Abfallmatrix, Behälter, Verfüllung, Wirtsgestein, Deckgebirge.',
      'Ein Endlager in Deutschland wird noch gesucht – die Standortwahl ist auch eine gesellschaftliche und ethische Frage.'],
    klein: ['Atommüll muss sicher von Menschen und Umwelt getrennt werden – für sehr lange Zeit.', 'Manche Stoffe strahlen zehntausende Jahre; das Gesetz fordert 1 Million Jahre Sicherheit.',
      'Ein Endlager liegt tief im Gestein (Salz, Ton oder Granit) und hat mehrere Schutzschichten.', 'Atommüll im Sumpf gelangt ins Wasser und in die Nahrung – darum ist das ein schweres Verbrechen.'] } },
];

// Kernkraftwerk Turkey Bay (fiktiv, nach dem Vorbild von Turkey Point südlich von Miami): Kuppel, Kühlturm mit Dampf
let steam = [];
export function initScene(scene) {
  const A = W.SPOTS.akw, mat = (c) => new THREE.MeshLambertMaterial({ color: c });
  const dome = new THREE.Group();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(A.dome.r, A.dome.r, 16, 32), mat('#e6e9ed'));
  cyl.position.y = 8; const cap = new THREE.Mesh(new THREE.SphereGeometry(A.dome.r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#eef1f4')); cap.position.y = 16;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(A.dome.r + 0.1, A.dome.r + 0.1, 1.2, 32), mat('#e63946')); band.position.y = 13;
  dome.add(cyl, cap, band); dome.position.set(A.dome.x, 0, A.dome.z);
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12, y = t * 46; pts.push(new THREE.Vector2(A.tower.r * (0.62 + 0.38 * Math.pow((t - 0.72) / 0.72, 2)), y)); }
  const tower = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), new THREE.MeshLambertMaterial({ color: '#cfd4d9', side: THREE.DoubleSide }));
  tower.position.set(A.tower.x, 0, A.tower.z);
  for (const o of [cyl, cap, tower]) { o.castShadow = true; o.receiveShadow = true; }
  scene.add(dome, tower);
  const smat = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false });
  for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(6, 0), smat); s.userData.ph = k / 6; scene.add(s); steam.push(s); }
}
export function updateScene(dt, t) {
  const A = W.SPOTS.akw;
  for (const s of steam) { const ph = (t * 0.06 + s.userData.ph) % 1; s.position.set(A.tower.x + ph * 10, 46 + ph * 30, A.tower.z - ph * 6); s.scale.setScalar(0.8 + ph * 1.6); }
}
