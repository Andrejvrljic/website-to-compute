// Akte Elektrische Stromkreise (Physik, NRW Sek I – Kl. 7/8 und 9/10, keine Oberstufe): Stromkreis, Leiter & Isolatoren,
// Spannung/Stromstärke/Widerstand, Reihen- und Parallelschaltung, Leistung, Energiekosten und Sicherheit.
// Krimi-Stil: sabotierte Alarmanlage, Fake-Ladegeräte, dunkle Neonmeile, illegale Krypto-Farm.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Physik · Stromkreise', 'elek'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('elek');
const at = (id) => W.KURS[id];

export const QZ = {
  // El1 Stromkreis
  zk1: q(B, 'Was braucht ein einfacher Stromkreis mindestens?', ['*Eine Spannungsquelle, ein Gerät (z. B. Lampe) und einen geschlossenen Weg hin und zurück', 'Nur eine Batterie', 'Eine Lampe und einen Schalter – Kabel sind egal'], 'Ist der Kreis irgendwo offen, fließt kein Strom.'),
  zk2: q(B, 'Welcher Stoff ist ein Isolator?', ['*Kunststoff', 'Kupfer', 'Graphit (Bleistiftmine)'], 'Darum sind Kabel mit Kunststoff ummantelt.'),
  zk3: q(B, 'Was macht ein Schalter?', ['*Er schließt oder unterbricht den Stromkreis.', 'Er erzeugt Strom.', 'Er speichert Strom.'], 'Geschlossener Schalter → Strom fließt; offener Schalter → kein Strom.'),
  zk4: q(P, 'Warum leiten Metalle den elektrischen Strom gut?', ['*Sie besitzen viele frei bewegliche Elektronen.', 'Weil sie schwer sind.', 'Weil sie kalt sind.'], 'Im Metall bilden die Atomrümpfe ein Gitter, zwischen dem sich Elektronen frei bewegen („Elektronengas“).'),
  zk5: q(P, 'Was ist der Vorteil des Ruhestromprinzips bei Alarmanlagen?', ['*Auch ein durchgeschnittenes Kabel löst Alarm aus – Sabotage fällt sofort auf.', 'Es spart Strom.', 'Die Sirene ist leiser.'], 'Im Ruhezustand fließt ständig Strom. Jede Unterbrechung – Fenster auf oder Kabel durch – meldet Alarm.'),
  zk4_k: q(Kl, 'Warum soll man elektrische Geräte nie mit nassen Händen anfassen?', ['*Wasser mit gelösten Salzen leitet – Strom könnte durch den Körper fließen.', 'Wasser isoliert.', 'Die Geräte rosten.'], 'Reines Wasser leitet kaum, aber Leitungswasser und Schweiß enthalten Salze.'),
  zk5_k: q(Kl, 'Wie nennt man Stoffe, die den Strom gut leiten?', ['*Leiter', 'Isolatoren', 'Magnete'], 'Gute Leiter: Metalle wie Kupfer, Silber, Aluminium – und Graphit.'),
  // El2 Ohm
  zo1: q(B, 'Wie lautet das ohmsche Gesetz (Draht bei gleicher Temperatur)?', ['*U = R · I – Spannung und Stromstärke sind proportional.', 'U = R : I', 'I = U · R'], 'Doppelte Spannung → doppelte Stromstärke. Der Quotient U : I ist der Widerstand R.'),
  zo2: q(B, 'In welcher Einheit gibt man den elektrischen Widerstand an?', ['*Ohm (Ω)', 'Volt (V)', 'Watt (W)'], 'Spannung in Volt, Stromstärke in Ampere, Widerstand in Ohm.'),
  zo3: q(B, 'Wie schließt man ein Strommessgerät (Amperemeter) an?', ['*In Reihe zum Bauteil – der Strom muss hindurchfließen.', 'Parallel zum Bauteil.', 'Man hält es nur in die Nähe.'], 'Das Spannungsmessgerät dagegen kommt parallel zum Bauteil.'),
  zo4: q(P, 'An einem Widerstand liegen 12 V, es fließen 0,4 A. Wie groß ist R?', ['*30 Ω', '4,8 Ω', '0,03 Ω'], 'R = U : I = 12 V : 0,4 A = 30 Ω.'),
  zo5: q(P, 'Warum ist die U-I-Kennlinie einer Glühlampe gekrümmt?', ['*Der Draht wird heiß, sein Widerstand steigt – die Stromstärke wächst weniger als proportional.', 'Die Lampe ist kaputt.', 'Das ist ein Messfehler.'], 'Das ohmsche Gesetz gilt nur bei gleichbleibender Temperatur.'),
  zo4_k: q(Kl, 'Was passiert mit der Stromstärke, wenn man die Spannung an einem Draht verdoppelt?', ['*Sie verdoppelt sich auch.', 'Sie halbiert sich.', 'Sie bleibt gleich.'], 'Mehr „Antrieb“ (Spannung) → mehr Strom.'),
  zo5_k: q(Kl, 'Warum werden billige, dünne Ladekabel oft warm?', ['*Sie haben einen größeren Widerstand – mehr Energie wird zu Wärme.', 'Weil sie aus Plastik sind.', 'Weil sie zu viel Licht abgeben.'], 'Dünne Drähte haben einen größeren Widerstand als dicke.'),
  // El3 Schaltungen
  zs1: q(B, 'Warum werden in einer Reihenschaltung alle Lampen dunkel, wenn eine kaputtgeht?', ['*Es gibt nur einen Stromweg – ist er unterbrochen, fließt nirgends Strom.', 'Die anderen Lampen werden zu heiß.', 'Das ist Zufall.'], 'Alte Lichterketten waren in Reihe geschaltet – eine defekte Birne und alles war dunkel.'),
  zs2: q(B, 'Wie sind die Steckdosen in einer Wohnung geschaltet?', ['*Parallel – jedes Gerät bekommt die vollen 230 V.', 'In Reihe.', 'Gar nicht verbunden.'], 'So kann man jedes Gerät unabhängig ein- und ausschalten.'),
  zs3: q(B, 'Drei gleiche Lampen in Reihe an 12 V: Welche Spannung liegt an jeder Lampe?', ['*4 V', '12 V', '36 V'], 'In der Reihenschaltung teilt sich die Spannung auf: 12 V : 3 = 4 V.'),
  zs4: q(P, 'Zwei Widerstände (10 Ω und 20 Ω) sind parallel geschaltet. Wie groß ist der Gesamtwiderstand?', ['*Etwa 6,7 Ω', '30 Ω', '15 Ω'], '1/R = 1/10 + 1/20 = 3/20 → R ≈ 6,7 Ω. Parallel ist der Gesamtwiderstand kleiner als der kleinste Einzelwiderstand.'),
  zs5: q(P, 'Was gilt in einer Parallelschaltung für die Stromstärken?', ['*Die Teilströme addieren sich: I = I₁ + I₂ + …', 'Die Stromstärke ist überall gleich.', 'Der Gesamtstrom ist kleiner als jeder Teilstrom.'], 'In der Reihenschaltung ist dagegen die Stromstärke überall gleich.'),
  zs4_k: q(Kl, 'Was passiert in einer Parallelschaltung, wenn eine Lampe kaputtgeht?', ['*Die anderen leuchten weiter.', 'Alle gehen aus.', 'Die anderen explodieren.'], 'Jede Lampe hat ihren eigenen Stromweg.'),
  zs5_k: q(Kl, 'Warum leuchten Lampen in Reihe dunkler als einzeln an derselben Batterie?', ['*Sie müssen sich die Spannung der Batterie teilen.', 'Sie sind kaputt.', 'Sie bekommen mehr Strom.'], 'Parallel bekommt jede Lampe die volle Spannung.'),
  // El4 Leistung & Sicherheit
  zl1: q(B, 'Wie berechnet man die elektrische Leistung?', ['*P = U · I', 'P = U : I', 'P = R · U'], 'Einheit: Watt (W). 230 V · 1 A = 230 W.'),
  zl2: q(B, 'Was gibt die Einheit Kilowattstunde (kWh) an?', ['*Eine Energiemenge – z. B. 1 kW Leistung eine Stunde lang', 'Eine Leistung', 'Eine Spannung'], 'Die Stromrechnung zählt kWh. E = P · t.'),
  zl3: q(B, 'Warum fliegt die Sicherung, wenn zu viele Geräte an einer Steckdosenleiste hängen?', ['*Die Gesamtstromstärke wird zu groß – die Leitung würde gefährlich heiß.', 'Die Spannung steigt.', 'Das ist Zufall.'], 'Typische Haushaltssicherung: 16 A. Das sind bei 230 V höchstens etwa 3,7 kW.'),
  zl4: q(P, 'Ein Heizlüfter hat 2 kW. Welche Stromstärke fließt bei 230 V?', ['*Etwa 8,7 A', '460 A', '0,115 A'], 'I = P : U = 2000 W : 230 V ≈ 8,7 A.'),
  zl5: q(P, 'Ein Rechner mit 1,2 kW läuft 30 Tage rund um die Uhr. Wie viel Energie braucht er?', ['*864 kWh', '36 kWh', '1200 kWh'], 'E = P · t = 1,2 kW · 720 h = 864 kWh.'),
  zl4_k: q(Kl, 'Was braucht mehr Energie: eine 10-W-LED 10 Stunden lang oder ein 2000-W-Wasserkocher 3 Minuten lang?', ['*Beide gleich viel – je 100 Wattstunden', 'Die LED', 'Der Wasserkocher'], 'LED: 10 W · 10 h = 100 Wh. Wasserkocher: 2000 W · 0,05 h = 100 Wh.'),
  zl5_k: q(Kl, 'Was macht ein FI-Schutzschalter?', ['*Er schaltet blitzschnell ab, wenn Strom einen falschen Weg nimmt – z. B. durch einen Menschen.', 'Er erhöht die Spannung.', 'Er zählt die Stromkosten.'], 'FI = Fehlerstrom. Er ist z. B. im Bad Pflicht.'),
};
M.addQuestions(QZ);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const ELEK = [
  { id: 'ekreis', key: 'k_ekreis', name: 'Die stumme Alarmanlage', reward: 3000,
    giver: { name: 'Juwelierin Esperanza Silva', x: at('ekreis').g[0], z: at('ekreis').g[1], rot: 0, cols: COLS('#6a4c93', '#c68e64', '#111111', '#2b2d42'), o: { longHair: true } },
    intro: ['Heute Nacht haben „Die Maulwürfe“ versucht, bei mir einzubrechen. Das Fenster war offen – aber meine Alarmanlage hat keinen Mucks gemacht! Der Techniker schwört, sie war in Ordnung.',
      'Irgendwo haben die an den Leitungen rumgepfuscht. Such mit dem Leitungssucher die Manipulation. Und dann lässt du dir in der Elektrowerkstatt erklären, wie man so eine Anlage austrickst.'],
    startOpt: 'Ich such die Manipulation.',
    steps: [
      { x: at('ekreis').s[0][0], z: at('ekreis').s[0][1], sign: ['VERTEILERKASTEN', 'Nicht öffnen!'], label: 'Kasten öffnen', goal: 'Find mit dem Leitungssucher die manipulierte Leitung',
        doc: 'Im Kasten: Alufolie, Kabelreste, ein Bleistift, Gummihandschuhe. Die Maulwürfe haben sich notiert, was Strom leitet – aber nicht alles stimmt.',
        pz: () => assign('Leiter oder Isolator?', 'RÄTSEL · LEITER', 'Leitet der Stoff den elektrischen Strom?', ['Leiter', 'Isolator'],
          kl() ? [['Kupferdraht', 1], ['Gummihandschuh', 2], ['Alufolie', 1], ['Holzstab (trocken)', 2], ['Bleistiftmine (Graphit)', 1], ['Glas', 2], ['Eisennagel', 1]]
            : [['Kupferdraht', 1], ['Gummihandschuh', 2], ['Alufolie', 1], ['Holzstab (trocken)', 2], ['Bleistiftmine (Graphit)', 1], ['Porzellan', 2], ['Salzwasser', 1], ['Trockene Luft', 2]],
          'Richtig! Und genau mit Alufolie haben sie den Fensterkontakt überbrückt.', 'Metalle und Graphit leiten.') },
      { x: at('ekreis').s[1][0], z: at('ekreis').s[1][1], sign: ['ELEKTROWERKSTATT', 'Sicherheitstechnik'], label: 'In die Werkstatt', goal: 'Lass dir in der Elektrowerkstatt die Alarmanlage erklären',
        doc: 'Die Elektrikerin: „Für die Polizei schreib auf, wie eine Ruhestrom-Alarmanlage normalerweise auslöst.“',
        pz: () => order('So löst die Alarmanlage aus', 'RÄTSEL · STROMKREIS', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Die Batterie treibt Strom durch den geschlossenen Kreis', 'Der Strom fließt durch alle Fensterkontakte', 'Ein Fenster wird geöffnet – der Kreis ist unterbrochen', 'Es fließt kein Strom mehr', 'Die Sirene geht los']
          : ['Im Ruhezustand fließt ein Strom durch die Reihe aller Kontakte', 'Dieser Ruhestrom hält ein Relais angezogen', 'Ein Kontakt öffnet (Fenster auf oder Kabel durch)', 'Der Stromkreis ist unterbrochen, das Relais fällt ab', 'Der Sirenenkreis wird geschlossen – Alarm'],
          ['Die Alufolie unterbricht den Stromkreis'], 'Richtig! Mit der Alufolie blieb der Kreis geschlossen – darum blieb die Anlage stumm.', 'Am Anfang fließt Strom durch den geschlossenen Kreis.') },
    ],
    back: 'Hast du rausgefunden, was los war?', backOpt: 'Alufolie am Fensterkontakt. Hören Sie zu …',
    quiz: { profi: ['zk1', 'zk2', 'zk3', 'zk4', 'zk5'], klein: ['zk1', 'zk2', 'zk3', 'zk4_k', 'zk5_k'] },
    outro: 'Alufolie! So simpel. Jetzt bekommt jeder Kontakt eine Prüfschleife – und die Maulwürfe bekommen Besuch von der Polizei. Danke, mein Lieber.',
    after: () => K.askTrack('elek'),
    merk: { profi: ['Geschlossener Stromkreis: Quelle, Verbraucher, Leiter hin und zurück.', 'Leiter (Metalle, Graphit, Salzlösungen) haben frei bewegliche Ladungsträger; Isolatoren nicht.',
      'Ruhestromprinzip: Unterbrechung des Ruhestroms löst Alarm aus – sabotagesicher gegen Durchschneiden.', 'Überbrücken eines Kontakts mit einem Leiter hält den Kreis geschlossen.'],
    klein: ['Strom fließt nur in einem geschlossenen Stromkreis.', 'Leiter: Metalle, Graphit. Isolatoren: Kunststoff, Gummi, Glas, trockenes Holz.',
      'Ein Schalter öffnet oder schließt den Kreis.', 'Die Alarmanlage löst aus, wenn der Stromkreis unterbrochen wird.'] } },
  { id: 'eohm', key: 'k_eohm', name: 'Die Fake-Ladegeräte', reward: 3200,
    giver: { name: 'Handydoktor Raj', x: at('eohm').g[0], z: at('eohm').g[1], rot: 0, cols: COLS('#ff8a00', '#8d5524', '#111111', '#1d3557'), o: {} },
    intro: ['Drei Kunden diese Woche mit verschmorten Handys! Alle hatten Ladegeräte von „Spark“, der sie auf der Straße für 3 Dollar vertickt. Eins hat fast ein Kinderzimmer abgefackelt.',
      'Schnapp dir Spark und nimm seine Ware mit. Im Prüflabor messen wir dann nach, was mit seinen Kabeln faul ist.'],
    startOpt: 'Ich schnapp ihn mir.',
    steps: [
      { x: at('eohm').s[0][0], z: at('eohm').s[0][1], sign: ['SPARK', 'Ladegeräte · 3 $'], label: 'Spark stellen', goal: 'Schnapp dir Spark mit den Fake-Ladegeräten',
        doc: 'In Sparks Tasche: Ladegeräte mit wild bedruckten Etiketten. Ordne zu, welche Größe gemeint ist.',
        pz: () => assign('Spannung, Stromstärke oder Widerstand?', 'RÄTSEL · GRÖSSEN', 'Welche elektrische Größe ist gemeint?', ['Spannung U', 'Stromstärke I', 'Widerstand R'],
          kl() ? [['Einheit Volt (V)', 1], ['Einheit Ampere (A)', 2], ['Einheit Ohm (Ω)', 3], ['Der „Antrieb“ des Stroms', 1], ['Wie viel Strom fließt', 2], ['Was den Strom bremst', 3]]
            : [['Einheit Volt (V)', 1], ['Einheit Ampere (A)', 2], ['Einheit Ohm (Ω)', 3], ['Wird parallel zum Bauteil gemessen', 1], ['Wird in Reihe gemessen', 2], ['Ladung pro Zeit', 2], ['Quotient U : I', 3]],
          'Richtig! Sparks Etiketten versprechen 5 V und 3 A – gemessen ist was anderes.', 'Volt, Ampere, Ohm.') },
      { x: at('eohm').s[1][0], z: at('eohm').s[1][1], sign: ['PRÜFLABOR', 'Elektrosicherheit'], label: 'Ins Prüflabor', goal: 'Miss im Prüflabor die Kennlinien',
        doc: 'Die Prüferin: „Schreib für das Protokoll auf, wie man den Widerstand eines Bauteils bestimmt.“',
        pz: () => order('Widerstand messen', 'RÄTSEL · MESSUNG', 'Bring die Schritte in die richtige Reihenfolge.',
          ['Bauteil in den Stromkreis einbauen', 'Spannungsmessgerät parallel zum Bauteil anschließen', 'Strommessgerät in Reihe anschließen', 'Spannung einstellen, U und I ablesen', 'Widerstand berechnen: R = U : I'],
          ['Den Widerstand mit dem Lineal messen'], 'Richtig! Sparks Kabel sind viel zu dünn – das Protokoll geht an die Polizei.', 'Erst einbauen, dann anschließen.') },
    ],
    back: 'Und, was ist mit den Kabeln?', backOpt: 'Viel zu hoher Widerstand. Hören Sie zu …',
    quiz: { profi: ['zo1', 'zo2', 'zo3', 'zo4', 'zo5'], klein: ['zo1', 'zo2', 'zo3', 'zo4_k', 'zo5_k'] },
    outro: 'Sparks Lager ist ausgeräumt, seine Fake-Ladegeräte liegen in der Schrottpresse. Und meine Kunden bekommen ab jetzt nur noch geprüfte Ware. Danke dir!',
    merk: { profi: ['Spannung U (Volt) – Antrieb; Stromstärke I (Ampere) – Ladung pro Zeit; Widerstand R = U : I (Ohm).', 'Ohmsches Gesetz: U ~ I bei konstanter Temperatur (Gerade durch den Ursprung).',
      'Glühlampe: Widerstand steigt mit der Temperatur → gekrümmte Kennlinie.', 'Messung: Voltmeter parallel, Amperemeter in Reihe.'],
    klein: ['Spannung in Volt, Stromstärke in Ampere, Widerstand in Ohm.', 'Doppelte Spannung → doppelte Stromstärke (bei einem Draht).',
      'Widerstand = Spannung : Stromstärke.', 'Dünne Kabel haben einen größeren Widerstand und werden warm.'] } },
  { id: 'eschalt', key: 'k_eschalt', name: 'Dunkle Neonmeile', reward: 3400,
    giver: { name: 'Club-Besitzer Neon Nico', x: at('eschalt').g[0], z: at('eschalt').g[1], rot: 0, cols: COLS('#ff4fa8', '#f1c27d', '#ffd23f', '#111111'), o: { shades: true } },
    intro: ['Jemand dreht nachts an der Meile einzelne Birnen aus meinen Lichterketten – und schwupps, die ganze Kette ist dunkel. Kein Licht, keine Gäste. Ich wette, das war die Konkurrenz vom „Club Zero“.',
      'Sammel die rausgedrehten Birnen ein. Und dann zeigt dir mein Elektriker im Großhandel, wie man Ketten baut, die das nicht mehr juckt.'],
    startOpt: 'Ich sammel die Birnen.',
    steps: [
      { x: at('eschalt').s[0][0], z: at('eschalt').s[0][1], sign: ['NEONMEILE', 'Lichterketten'], label: 'Birnen sammeln', goal: 'Sammel die rausgedrehten Birnen an der Neonmeile ein',
        doc: 'Neben den Ketten liegt ein Schaltplan von Club Zero – mit Notizen, welche Anlagen sich wie sabotieren lassen.',
        pz: () => assign('Reihe oder parallel?', 'RÄTSEL · SCHALTUNGEN', 'Wie ist es geschaltet?', ['Reihenschaltung', 'Parallelschaltung'],
          kl() ? [['Alte Lichterkette: eine Birne raus, alles dunkel', 1], ['Steckdosen im Haus', 2], ['Lampen im Treppenhaus brennen unabhängig', 2], ['Schalter und die Lampe, die er schaltet', 1], ['Scheinwerfer am Auto', 2]]
            : [['Alte Lichterkette: eine Birne raus, alles dunkel', 1], ['Steckdosen im Haus', 2], ['Überall dieselbe Stromstärke', 1], ['Überall dieselbe Spannung', 2], ['Gesamtwiderstand = Summe der Einzelwiderstände', 1], ['Teilströme addieren sich', 2]],
          'Richtig! Nicos Ketten sind in Reihe – darum reicht eine Birne für den Blackout.', 'Ein gemeinsamer Weg = Reihe; eigene Wege = parallel.') },
      { x: at('eschalt').s[1][0], z: at('eschalt').s[1][1], sign: ['ELEKTRO-GROSSHANDEL', 'Lichttechnik'], label: 'Zum Großhandel', goal: 'Teste im Elektro-Großhandel Reihen- und Parallelschaltung',
        doc: 'Der Elektriker: „Wenn eine Reihenkette dunkel ist, gehst du so vor – schreib’s dir auf.“',
        pz: () => order('Fehlersuche in der Reihenkette', 'RÄTSEL · FEHLERSUCHE', 'Bring die Schritte in die richtige Reihenfolge.',
          ['Alle Lampen der Kette sind dunkel', 'Der Stromkreis ist irgendwo unterbrochen', 'Jede Fassung einzeln prüfen', 'Die fehlende oder defekte Birne finden und ersetzen', 'Kreis geschlossen – alle leuchten wieder'],
          ['Mehr Birnen einschrauben, damit es heller wird'], 'Richtig! Aber besser: gleich parallel schalten.', 'Erst das Symptom, dann die Ursache.') },
    ],
    back: 'Na, wie krieg ich meine Meile sicher?', backOpt: 'Parallel schalten! Hören Sie zu …',
    quiz: { profi: ['zs1', 'zs2', 'zs3', 'zs4', 'zs5'], klein: ['zs1', 'zs2', 'zs3', 'zs4_k', 'zs5_k'] },
    outro: 'Alles parallel – da kann Club Zero schrauben, so viel er will. Die Meile leuchtet, die Gäste kommen. Und der Typ von Club Zero hat Hausverbot. Auf dich!',
    merk: { profi: ['Reihenschaltung: I überall gleich, U teilt sich auf (U = U₁ + U₂ + …), R = R₁ + R₂ + …', 'Parallelschaltung: U überall gleich, I = I₁ + I₂ + …, 1/R = 1/R₁ + 1/R₂ + …',
      'Unterbrechung in Reihe → ganzer Kreis stromlos; parallel → nur der betroffene Zweig.', 'Haushalt: Geräte parallel an 230 V.'],
    klein: ['Reihenschaltung: Ein Weg für den Strom – eine Lampe raus, alle aus.', 'Parallelschaltung: Jede Lampe hat ihren eigenen Weg.',
      'In Reihe teilen sich die Lampen die Spannung und leuchten dunkler.', 'Steckdosen im Haus sind parallel geschaltet.'] } },
  { id: 'eleist', key: 'k_eleist', name: 'Die Krypto-Farm', reward: 3600,
    giver: { name: 'Brandmeisterin Kenya Hollis', x: at('eleist').g[0], z: at('eleist').g[1], rot: 0, cols: COLS('#c1121f', '#5c3a21', '#111111', '#212529'), o: {} },
    intro: ['Zweimal diese Woche Kabelbrand in Hialeah. Beide Male hing an der Leitung eine Lagerhalle, die angeblich leer steht – aber der Zähler dreht sich wie verrückt. Ich tippe auf eine illegale Krypto-Farm.',
      'Find die Halle mit der Stromzange. Dann zeig ich dir auf der Wache, wann eine Sicherung rausfliegt – und was so eine Farm kostet.'],
    startOpt: 'Ich such die Farm.',
    steps: [
      { x: at('eleist').s[0][0], z: at('eleist').s[0][1], sign: ['LAGERHALLE 7', 'Zutritt verboten'], label: 'Halle durchsuchen', goal: 'Find die Krypto-Farm mit der Stromzange',
        doc: 'Drinnen surren Dutzende Rechner. An der Wand eine Geräteliste – ordne sie nach ihrer Leistung.',
        pz: () => order('Wer zieht am meisten?', 'RÄTSEL · LEISTUNG', 'Ordne von kleiner zu großer Leistung.',
          ['LED-Lampe: 8 W', 'Laptop: 60 W', 'Fernseher: 120 W', 'Mining-Rechner: 1200 W', 'Heizlüfter: 2000 W'],
          ['Handy-Ladegerät: 5000 W'], 'Richtig! Die Farm hat 40 Mining-Rechner – das sind 48 Kilowatt rund um die Uhr.', 'Fang bei der LED an.') },
      { x: at('eleist').s[1][0], z: at('eleist').s[1][1], sign: ['FEUERWACHE', 'Brandschutz'], label: 'Zur Feuerwache', goal: 'Teste auf der Feuerwache den Haushaltsstromkreis',
        doc: 'Kenya: „Und jetzt noch: Welche Schutzeinrichtung hilft wobei? Das kommt in den Bericht.“',
        pz: () => assign('Wer schützt wovor?', 'RÄTSEL · SICHERHEIT', 'Welche Schutzeinrichtung greift?', ['Sicherung', 'FI-Schutzschalter', 'Schutzleiter'],
          kl() ? [['Zu viele Geräte an einer Leitung', 1], ['Kurzschluss im Kabel', 1], ['Ein Mensch berührt ein kaputtes Kabel', 2], ['Föhn fällt ins Waschbecken', 2], ['Metallgehäuse der Waschmaschine steht unter Spannung', 3]]
            : [['Überlast: Stromstärke über 16 A', 1], ['Kurzschluss: Widerstand fast null', 1], ['Fehlerstrom über einen Menschen zur Erde', 2], ['Hin- und Rückstrom sind nicht mehr gleich groß', 2], ['Gehäuse geerdet, Strom fließt gefahrlos ab', 3]],
          'Richtig! Die Farm hatte Sicherungen überbrückt – darum die Brände.', 'Sicherung = zu viel Strom; FI = Strom auf falschem Weg.') },
    ],
    back: 'Und? Wie gefährlich war die Farm?', backOpt: 'Lebensgefährlich. Hören Sie zu …',
    quiz: { profi: ['zl1', 'zl2', 'zl3', 'zl4', 'zl5'], klein: ['zl1', 'zl2', 'zl3', 'zl4_k', 'zl5_k'] },
    outro: 'Die Farm ist dicht, der Strom abgeklemmt – und der Betreiber muss den geklauten Strom nachzahlen. Ein Vermögen. Du hast die ganze Akte „Stromkreise“ geschafft. Saubere Arbeit!',
    merk: { profi: ['Leistung P = U · I; Energie E = P · t (Einheit kWh, 1 kWh = 3,6 MJ).', 'Stromstärke im Haushalt: I = P : 230 V; Sicherung meist 16 A (≈ 3,7 kW).',
      'Sicherung schützt die Leitung vor Überlast/Kurzschluss; FI-Schalter schützt Menschen vor Fehlerströmen; Schutzleiter erdet Metallgehäuse.', 'Kosten = Energie · Preis pro kWh.'],
    klein: ['Leistung in Watt: Wie viel Energie ein Gerät pro Sekunde braucht.', 'Energie = Leistung · Zeit, gemessen in Kilowattstunden.',
      'Zu viele Geräte an einer Leitung → zu viel Strom → Sicherung fliegt.', 'Der FI-Schalter schützt Menschen vor einem Stromschlag.'] } },
];
