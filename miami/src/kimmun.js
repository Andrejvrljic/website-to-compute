// Akte Immunbiologie (NRW: Sek I Kl. 10 „Immunbiologie – Abwehr und Schutz vor Erkrankungen“; Profi-Stufe vertieft).
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Immunbiologie', 'immun'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('immun');
const at = (id) => W.KURS[id];

export const QI = {
  // I1 Bakterien & Viren
  ie1: q(B, 'Gegen welche Erreger wirken Antibiotika?', ['*Gegen Bakterien', 'Gegen Viren', 'Gegen beide gleich gut'], 'Antibiotika greifen Strukturen an, die nur Bakterien haben (z. B. die Zellwand). Viren haben keinen eigenen Stoffwechsel – Antibiotika helfen bei Grippe nicht.'),
  ie2: q(B, 'Wie vermehren sich Viren?', ['*Nur in lebenden Wirtszellen, deren Stoffwechsel sie nutzen', 'Durch Zellteilung wie Bakterien', 'Durch Fotosynthese'], 'Viren schleusen ihr Erbgut in Wirtszellen ein. Die Zelle baut dann neue Viren.'),
  ie3: q(B, 'Wie entstehen antibiotikaresistente Bakterien?', ['*Zufällig resistente Bakterien überleben die Behandlung und vermehren sich (Selektion).', 'Bakterien lernen absichtlich, das Antibiotikum zu vertragen.', 'Der Mensch wird gegen das Antibiotikum resistent.'], 'Falscher oder abgebrochener Einsatz von Antibiotika fördert diese Auslese.'),
  ie4: q(P, 'Woran greift Penicillin an?', ['*An der Synthese der bakteriellen Zellwand', 'An den Mitochondrien der Bakterien', 'Am Zellkern der Bakterien'], 'Bakterien sind Prokaryoten – sie haben weder Zellkern noch Mitochondrien. Penicillin stört den Aufbau ihrer Zellwand.'),
  ie5: q(P, 'Wie können Bakterien Resistenzgene untereinander weitergeben?', ['*Über Plasmide (horizontaler Gentransfer)', 'Nur über Viren in menschlichen Zellen', 'Gar nicht – nur durch eigene Mutation'], 'Plasmide können zwischen Bakterien ausgetauscht werden – sogar zwischen verschiedenen Arten.'),
  ie4_k: q(Kl, 'Welche Krankheit wird durch Viren verursacht?', ['*Grippe (Influenza)', 'Scharlach', 'Salmonellen-Vergiftung'], 'Scharlach und Salmonellen werden durch Bakterien ausgelöst, Grippe, Masern oder Corona durch Viren.'),
  // I2 Abwehr
  ia1: q(B, 'Was gehört zur unspezifischen Abwehr?', ['*Haut, Schleimhäute und Fresszellen', 'Antikörper gegen einen bestimmten Erreger', 'Gedächtniszellen'], 'Die unspezifische Abwehr wirkt sofort gegen alle Eindringlinge – aber nicht gezielt.'),
  ia2: q(B, 'Was machen Antikörper?', ['*Sie binden passgenau an Antigene des Erregers und machen ihn unschädlich.', 'Sie fressen Bakterien.', 'Sie produzieren Fieber.'], 'Antikörper verklumpen Erreger (Antigen-Antikörper-Reaktion), Fresszellen beseitigen sie dann.'),
  ia3: q(B, 'Wozu dienen Gedächtniszellen?', ['*Bei einer zweiten Infektion reagiert der Körper viel schneller.', 'Sie speichern Erinnerungen im Gehirn.', 'Sie bilden die Haut neu.'], 'Deshalb bekommt man viele Krankheiten (z. B. Windpocken) nur einmal.'),
  ia4: q(P, 'Welche Zelle aktiviert die B-Zellen bei der spezifischen Abwehr?', ['*Die T-Helferzelle', 'Die rote Blutzelle', 'Die Plasmazelle'], 'Makrophagen präsentieren Antigene, T-Helferzellen erkennen sie und aktivieren passende B-Zellen.'),
  ia5: q(P, 'Was ist die Aufgabe von T-Killerzellen (zytotoxischen T-Zellen)?', ['*Sie zerstören infizierte Körperzellen.', 'Sie bilden Antikörper.', 'Sie transportieren Sauerstoff.'], 'Das ist die zelluläre Abwehr – wichtig gegen Viren, die sich in Zellen verstecken.'),
  ia4_k: q(Kl, 'Welche Zellen bilden Antikörper?', ['*Plasmazellen (aus B-Zellen)', 'Rote Blutzellen', 'Nervenzellen'], 'B-Zellen entwickeln sich zu Plasmazellen – richtigen Antikörper-Fabriken.'),
  // I3 Impfung
  iv1: q(B, 'Was bekommt man bei einer aktiven Impfung?', ['*Abgeschwächte oder abgetötete Erreger bzw. deren Bestandteile', 'Fertige Antikörper', 'Antibiotika'], 'Der Körper bildet selbst Antikörper und Gedächtniszellen – der Schutz hält lange.'),
  iv2: q(B, 'Wann setzt man eine passive Impfung ein?', ['*Wenn man sofort Schutz braucht, z. B. bei einer Verletzung ohne Tetanus-Schutz', 'Wenn man lebenslangen Schutz will', 'Nur bei Haustieren'], 'Fertige Antikörper wirken sofort, werden aber nach einigen Wochen abgebaut.'),
  iv3: q(B, 'Warum braucht man bei manchen Impfungen eine Auffrischung?', ['*Damit wieder mehr Antikörper und Gedächtniszellen gebildet werden', 'Weil der Impfstoff schlecht war', 'Weil sich das Blut erneuert'], 'Beim zweiten Kontakt reagiert das Immunsystem schneller und stärker.'),
  iv4: q(P, 'Was ist Herdenimmunität?', ['*Sind genug Menschen immun, kann sich ein Erreger kaum ausbreiten – auch Ungeimpfte sind geschützt.', 'Immunität nur bei Tieren', 'Ein Impfstoff aus Kuhmilch'], 'Wichtig für Menschen, die nicht geimpft werden können, z. B. Babys oder Kranke.'),
  iv5: q(P, 'Wie wirkt ein mRNA-Impfstoff?', ['*Körperzellen bauen nach der mRNA ein Erreger-Protein, gegen das das Immunsystem Antikörper bildet.', 'Die mRNA verändert dauerhaft die DNA.', 'Er enthält lebende Viren.'], 'Die mRNA gelangt nicht in den Zellkern und wird nach kurzer Zeit abgebaut.'),
  iv4_k: q(Kl, 'Wie schnell wirkt eine aktive Impfung?', ['*Nach einigen Tagen bis Wochen', 'Sofort nach dem Piks', 'Erst nach Jahren'], 'Das Immunsystem braucht Zeit, um Antikörper und Gedächtniszellen zu bilden.'),
  // I4 Allergie & Immunstörungen
  il1: q(B, 'Was ist eine Allergie?', ['*Eine überschießende Abwehrreaktion gegen eigentlich harmlose Stoffe', 'Eine Infektion mit Bakterien', 'Ein Vitaminmangel'], 'Pollen, Erdnüsse oder Tierhaare sind eigentlich ungefährlich – das Immunsystem behandelt sie wie Feinde.'),
  il2: q(B, 'Was tut man bei einem schweren allergischen Schock?', ['*Notruf 112 und – falls vorhanden – den Adrenalin-Autoinjektor benutzen', 'Viel Wasser trinken und abwarten', 'Sport machen'], 'Ein anaphylaktischer Schock ist lebensgefährlich. Betroffene haben oft einen Notfall-Pen dabei.'),
  il3: q(P, 'Welche Rolle spielt Histamin bei einer Allergie?', ['*Mastzellen schütten es aus – es löst Schwellung, Juckreiz und Rötung aus.', 'Es zerstört das Allergen.', 'Es bildet Antikörper.'], 'Beim Zweitkontakt bindet das Allergen an IgE-Antikörper auf Mastzellen – die schütten Histamin aus.'),
  il4: q(P, 'Was passiert bei einer Autoimmunerkrankung wie Typ-1-Diabetes?', ['*Das Immunsystem greift körpereigene Zellen an (hier die insulinbildenden Zellen).', 'Ein Virus zerstört das Immunsystem.', 'Der Körper reagiert auf Pollen.'], 'Die Betazellen der Bauchspeicheldrüse werden zerstört – Betroffene brauchen lebenslang Insulin.'),
  il5: q(P, 'Welche Zellen befällt das HI-Virus?', ['*T-Helferzellen', 'Rote Blutzellen', 'Hautzellen'], 'Ohne T-Helferzellen bricht die Abwehr zusammen (AIDS). Mit heutigen Medikamenten können HIV-Positive lange und gut leben.'),
  il3_k: q(Kl, 'Wann zeigt sich eine Allergie typischerweise?', ['*Beim zweiten oder späteren Kontakt mit dem Allergen', 'Schon beim allerersten Kontakt', 'Nur nachts'], 'Beim ersten Kontakt wird das Immunsystem „scharf gestellt“ (Sensibilisierung).'),
  il4_k: q(Kl, 'Was bedeutet „Immunschwäche“ (z. B. durch HIV)?', ['*Das Immunsystem kann Erreger nicht mehr richtig abwehren.', 'Man ist gegen alles allergisch.', 'Man kann nicht mehr geimpft werden.'], 'HIV zerstört wichtige Abwehrzellen. Schutz: Kondome; Behandlung: Medikamente.'),
};
M.addQuestions(QI);

// Antikörperkurve Erst-/Zweitkontakt (für das Profi-Rätsel)
const AB_SVG = `<svg viewBox="0 0 320 160" style="width:100%;max-width:420px;background:#fff;border-radius:10px">
<line x1="30" y1="10" x2="30" y2="140" stroke="#333"/><line x1="30" y1="140" x2="310" y2="140" stroke="#333"/>
<text x="34" y="18" font-size="10">Antikörper</text><text x="250" y="154" font-size="10">Zeit (Wochen)</text>
<line x1="50" y1="140" x2="50" y2="20" stroke="#bbb" stroke-dasharray="3 3"/><line x1="180" y1="140" x2="180" y2="20" stroke="#bbb" stroke-dasharray="3 3"/>
<text x="38" y="152" font-size="9">Kontakt 1</text><text x="166" y="152" font-size="9">Kontakt 2</text>
<path d="M50 138 C75 138 85 104 100 104 C118 104 130 128 180 130 C190 130 196 40 210 32 C226 26 260 60 310 74" fill="none" stroke="#2a9d8f" stroke-width="3"/>
<g font-size="12" font-weight="bold" fill="#fff"><circle cx="70" cy="128" r="9" fill="#ff4fa8"/><text x="66" y="132">A</text><circle cx="100" cy="104" r="9" fill="#ff4fa8"/><text x="96" y="108">B</text>
<circle cx="150" cy="122" r="9" fill="#ff4fa8"/><text x="146" y="126">C</text><circle cx="210" cy="32" r="9" fill="#ff4fa8"/><text x="206" y="36">D</text></g></svg>`;

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const IMMUN = [
  { id: 'ierreger', key: 'k_ierreger', name: 'Schwarzmarkt-Pillen', reward: 2500,
    giver: { name: 'Abuela Marta', x: at('ierreger').g[0], z: at('ierreger').g[1], rot: 0, cols: COLS('#e9c46a', '#c68e64', '#dddddd', '#5c4a32'), o: { longHair: true } },
    intro: ['Mein Enkel hatte Grippe, und ein Typ namens „Doc Pills“ hat ihm im Hinterhof Antibiotika verkauft. Jetzt ist der Junge kränker als vorher – und die halbe Straße schluckt das Zeug.',
      'Finde Doc Pills’ Hinterhof-Apotheke und sein Lager. Und erklär mir, warum seine Pillen nichts bringen.'],
    startOpt: 'Ich kümmere mich um Doc Pills.',
    steps: [
      { x: at('ierreger').s[0][0], z: at('ierreger').s[0][1], sign: ['DOC PILLS', 'Hinterhof-Apotheke'], label: 'Apotheke durchsuchen', goal: 'Find Doc Pills’ Hinterhof-Apotheke in Coral Gables',
        doc: 'Regale voller Pillen ohne Packungsbeilage. An der Wand ein Plakat aus einer Arztpraxis, das Doc Pills geklaut hat: „Bakterien oder Viren?“ Die Kärtchen liegen auf dem Boden.',
        pz: () => assign('Bakterium oder Virus?', 'RÄTSEL · ERREGER', 'Ordne die Eigenschaften zu.', ['Bakterium', 'Virus'],
          kl() ? [['Ist eine eigene kleine Zelle', 1], ['Vermehrt sich nur in fremden Zellen', 2], ['Antibiotika können helfen', 1], ['Löst z. B. Grippe oder Masern aus', 2], ['Löst z. B. Scharlach aus', 1]]
            : [['Prokaryot mit Zellwand und eigenem Stoffwechsel', 1], ['Besteht aus Erbgut und Proteinhülle, kein eigener Stoffwechsel', 2], ['Vermehrung durch Zweiteilung', 1], ['Vermehrung nur mithilfe einer Wirtszelle', 2], ['Kann Resistenzgene über Plasmide austauschen', 1]],
          'Richtig! Gegen Grippe-Viren helfen Antibiotika also überhaupt nicht.') },
      { x: at('ierreger').s[1][0], z: at('ierreger').s[1][1], sign: ['LAGER 9', 'Pharma-Großhandel'], label: 'Lager durchsuchen', goal: 'Fackel Doc Pills’ Lager in Brickell ab',
        doc: 'Die Paletten mit den abgelaufenen, falsch gelagerten Antibiotika brennen lichterloh. Dazu ein Laborbericht aus dem Krankenhaus: „Patient aus Coral Gables: multiresistente Keime nachgewiesen.“',
        pz: () => order('Wie Resistenz entsteht', 'RÄTSEL · RESISTENZ', 'Bring die Schritte in die richtige Reihenfolge.',
          kl() ? ['Unter vielen Bakterien sind zufällig ein paar widerstandsfähige', 'Das Antibiotikum tötet die empfindlichen Bakterien', 'Die widerstandsfähigen überleben und vermehren sich', 'Das Antibiotikum wirkt bei der nächsten Infektion nicht mehr']
            : ['Zufällige Mutation erzeugt ein Resistenzgen', 'Antibiotikum-Gabe tötet empfindliche Bakterien (Selektionsdruck)', 'Resistente Bakterien überleben und vermehren sich', 'Resistenzgen verbreitet sich auch über Plasmide auf andere Bakterien'],
          ['Der Mensch wird gegen das Antibiotikum immun'], 'Richtig! Das ist Evolution durch Selektion – in Echtzeit.', 'Erst gibt es die Variante, dann wird ausgelesen.') },
    ],
    back: 'Und? Was ist mit den Pillen?', backOpt: 'Antibiotika gegen Grippe – völlig nutzlos. Hör zu …',
    quiz: { profi: ['ie1', 'ie2', 'ie3', 'ie4', 'ie5'], klein: ['ie1', 'ie2', 'ie3', 'ie4_k'] },
    outro: 'Doc Pills’ Lager ist abgebrannt, er selbst ist untergetaucht – und mein Enkel ist beim richtigen Arzt. Ab jetzt gibt es Medizin nur noch aus der Apotheke. Gracias, mijo!',
    merk: { profi: ['Bakterien: Prokaryoten mit Zellwand, eigenem Stoffwechsel, Vermehrung durch Zweiteilung.', 'Viren: Erbgut in Proteinhülle, kein Stoffwechsel, Vermehrung nur in Wirtszellen.',
      'Antibiotika (z. B. Penicillin: hemmt Zellwandsynthese) wirken nur gegen Bakterien.', 'Resistenz: Mutation + Selektion durch Antibiotika; Weitergabe auch über Plasmide.'],
    klein: ['Bakterien sind winzige Zellen, Viren vermehren sich nur in fremden Zellen.', 'Antibiotika helfen nur gegen Bakterien – nicht gegen Grippe oder Erkältung.',
      'Resistente Bakterien entstehen, wenn Antibiotika falsch eingesetzt werden: Die widerstandsfähigen überleben.', 'Antibiotika nur auf Rezept und genau nach Anweisung nehmen.'] },
    after: () => K.askTrack('immun') },

  { id: 'iabwehr', key: 'k_iabwehr', name: 'Der Bank-Job', reward: 3000,
    giver: { name: 'Vinnie (Gangboss)', x: at('iabwehr').g[0], z: at('iabwehr').g[1], rot: 0, cols: COLS('#2b2b2b', '#e0ac69', '#111111', '#2b2b2b'), o: { shades: true, belly: true } },
    intro: ['Die First Nice Bank. Das größte Ding des Jahres. Aber angeblich hat die Bank ein Sicherheitssystem, das „funktioniert wie das menschliche Immunsystem“.',
      'Du spähst das für mich aus: Eingangshalle und Sicherheitszentrale. Ich will wissen, ob wir eine Chance haben.'],
    startOpt: 'Ich späh das aus.',
    steps: [
      { x: at('iabwehr').s[0][0], z: at('iabwehr').s[0][1], sign: ['FIRST NICE BANK', 'Eingangshalle'], label: 'Halle auskundschaften', goal: 'Kundschafte die Eingangshalle der First Nice Bank aus',
        doc: 'In der Halle hängt ein Werbeplakat der Sicherheitsfirma „ImmunGuard“: Ihr System ist nach dem Vorbild des Körpers gebaut. Ordne die Sicherheitsstufen den Teilen des Immunsystems zu.',
        pz: () => assign('Bank-Sicherheit = Immunsystem', 'RÄTSEL · ABWEHR', 'Welcher Teil des Immunsystems entspricht welcher Sicherheitsstufe?', ['Haut & Schleimhäute', 'Fresszellen', 'Antikörper', 'Gedächtniszellen'],
          [['Dicke Mauern und Panzerglas', 1], ['Wachleute, die jeden Verdächtigen sofort festhalten', 2], ['Spezialfahnder mit Fahndungsfoto eines bestimmten Täters', 3], ['Archiv mit Fotos aller früheren Einbrecher', 4]],
          'Richtig! Erst die Barrieren, dann die schnelle Allzweck-Truppe, dann die Spezialisten – und das Gedächtnis vergisst nie.') },
      { x: at('iabwehr').s[1][0], z: at('iabwehr').s[1][1], sign: ['IMMUNGUARD', 'Sicherheitszentrale'], label: 'Alarmplan stehlen', goal: 'Stiehl den Alarmplan aus der ImmunGuard-Zentrale',
        doc: 'Der Alarmplan der Bank folgt Schritt für Schritt der spezifischen Immunabwehr. Leider ist er zerschnitten.',
        pz: () => kl()
          ? order('Der Alarmplan', 'RÄTSEL · IMMUNABWEHR', 'Bring die Abwehrschritte in die richtige Reihenfolge.', ['Erreger dringt in den Körper ein', 'Fresszellen schlagen Alarm', 'B-Zellen bilden passende Antikörper', 'Antikörper verklumpen die Erreger, Fresszellen räumen auf', 'Gedächtniszellen merken sich den Erreger'],
            ['Der Erreger wird zu einer Blutzelle'], 'Richtig! Die Bank hat sogar ein Gedächtnis – wer einmal erwischt wurde, kommt nie wieder rein.', 'Erst Alarm, dann Spezialisten, dann aufräumen und merken.')
          : order('Der Alarmplan', 'RÄTSEL · SPEZIFISCHE ABWEHR', 'Bring die Schritte der humoralen Immunantwort in die richtige Reihenfolge.',
            ['Makrophage nimmt Erreger auf und präsentiert Antigene', 'T-Helferzelle erkennt das Antigen und wird aktiviert', 'T-Helferzelle aktiviert passende B-Zellen', 'B-Zellen werden zu Plasmazellen und bilden Antikörper', 'Antigen-Antikörper-Komplexe werden von Fresszellen beseitigt', 'Gedächtniszellen bleiben zurück'],
            ['Rote Blutzellen bilden Antikörper'], 'Richtig! Eine Kette ohne Lücke – da kommt keiner durch.', 'Makrophage → T-Helfer → B-Zelle → Plasmazelle.') },
    ],
    back: 'Und? Wann schlagen wir zu?', backOpt: 'Gar nicht. Hör dir an, wie das System funktioniert …',
    quiz: { profi: ['ia1', 'ia2', 'ia3', 'ia4', 'ia5'], klein: ['ia1', 'ia2', 'ia3', 'ia4_k'] },
    outro: 'Mauern, Wachleute, Spezialfahnder UND ein Gedächtnis? Vergiss es – das Ding blasen wir ab. Gut, dass du’s rausgefunden hast. Hier, für deine Mühe.',
    merk: { profi: ['Unspezifische Abwehr: Haut, Schleimhäute, Fresszellen (Makrophagen), Entzündung – sofort, aber ungezielt.',
      'Humorale Abwehr: Makrophage präsentiert Antigen → T-Helferzelle → B-Zelle → Plasmazelle bildet Antikörper → Antigen-Antikörper-Reaktion.',
      'Zelluläre Abwehr: T-Killerzellen zerstören infizierte Körperzellen.', 'Gedächtniszellen ermöglichen eine schnelle Reaktion bei erneutem Kontakt.'],
    klein: ['Erste Abwehr: Haut, Schleimhäute und Fresszellen.', 'Gezielte Abwehr: B-Zellen bilden passende Antikörper, die Erreger verklumpen.', 'Fresszellen beseitigen die verklumpten Erreger.', 'Gedächtniszellen merken sich den Erreger – beim nächsten Mal geht es viel schneller.'] } },

  { id: 'iimpf', key: 'k_iimpf', name: 'Der Impfstoff-Schmuggel', reward: 3000,
    giver: { name: 'Kapitänin Rosa Diaz', x: at('iimpf').g[0], z: at('iimpf').g[1], rot: 0, cols: COLS('#1d3557', '#a0704a', '#111111', '#f1faee'), o: { longHair: true } },
    intro: ['Ich bin Hafenkapitänin. In einem Container steckt angeblich „Vaxx Pro“ – ein Wundermittel, das „sofort und für immer“ gegen alles schützen soll. Verkauft wird es an Leute, die echten Impfungen nicht trauen.',
      'Find raus, was in den Containern ist und wo die Schmuggler ihre Ware umladen.'],
    startOpt: 'Ich knack den Container.',
    steps: [
      { x: at('iimpf').s[0][0], z: at('iimpf').s[0][1], sign: ['CONTAINER 7', 'Hafen · Fracht'], label: 'Container öffnen', goal: 'Öffne Container 7 am Hafen von Brickell',
        doc: 'Im Container: Kisten mit „Vaxx Pro“ – laut Etikett „fertige Super-Antikörper, schützen sofort und lebenslang“. Ein echter Arzt würde lachen. Daneben ein Werbeblatt mit lauter Behauptungen.',
        pz: () => assign('Aktiv oder passiv?', 'RÄTSEL · IMPFUNG', 'Ordne die Aussagen der richtigen Impfart zu.', ['aktive Impfung', 'passive Impfung'],
          [['Enthält abgeschwächte Erreger oder deren Bestandteile', 1], ['Enthält fertige Antikörper', 2], ['Schutz setzt sofort ein', 2], ['Der Körper bildet Gedächtniszellen – Schutz für Jahre', 1], ['Schutz hält nur einige Wochen', 2]],
          'Richtig! „Sofort UND für immer“ gibt es nicht – Vaxx Pro lügt.') },
      { x: at('iimpf').s[1][0], z: at('iimpf').s[1][1], sign: ['UMSCHLAGPLATZ', 'Tamiami Trail'], label: 'Lieferwagen durchsuchen', goal: 'Find den Umschlagplatz der Schmuggler am Tamiami Trail',
        doc: 'Ein Kühltransporter – ohne Kühlung. Auf dem Beifahrersitz ein Laborblatt, das die Schmuggler gefälscht haben. Die echte Kurve zeigt, was bei einer Impfung wirklich passiert.',
        pz: () => kl()
          ? order('Was passiert nach der Impfung?', 'RÄTSEL · IMPFUNG', 'Bring die Schritte in die richtige Reihenfolge.', ['Impfstoff mit abgeschwächten Erregerteilen wird gespritzt', 'Das Immunsystem bildet Antikörper', 'Gedächtniszellen entstehen', 'Bei echtem Kontakt mit dem Erreger: schnelle, starke Abwehr'],
            ['Der Impfstoff macht einen krank wie die echte Krankheit'], 'Richtig! Die Impfung ist wie ein Probealarm für das Immunsystem.', 'Erst trainieren, dann merken, dann schützen.')
          : { ...assign('Die Antikörperkurve', 'RÄTSEL · PRIMÄR- UND SEKUNDÄRANTWORT', 'Ordne den Punkten A–D die richtige Beschreibung zu.', ['Verzögerung nach dem Erstkontakt', 'Höhepunkt der Primärantwort', 'Antikörper sinken, Gedächtniszellen bleiben', 'schnelle, starke Sekundärantwort'],
            [['Punkt A', 1], ['Punkt B', 2], ['Punkt C', 3], ['Punkt D', 4]], 'Richtig! Beim zweiten Kontakt reagieren die Gedächtniszellen schneller und stärker – darauf beruhen Auffrischimpfungen.'), ref: AB_SVG } },
    ],
    back: 'Und? Was ist in den Kisten?', backOpt: 'Gefärbtes Wasser. So funktioniert eine echte Impfung …',
    quiz: { profi: ['iv1', 'iv2', 'iv3', 'iv4', 'iv5'], klein: ['iv1', 'iv2', 'iv3', 'iv4_k'] },
    outro: 'Gefärbtes Wasser für 300 Dollar die Dose! Die Vaxx-Pro-Dosen treiben im Hafenbecken, die Bande sitzt. Und echte Impfungen gibt’s beim Arzt. Danke, Matrose!',
    merk: { profi: ['Aktive Immunisierung: Antigene (abgeschwächt, abgetötet, Bestandteile oder mRNA) → eigene Antikörper und Gedächtniszellen, lang anhaltend.',
      'Passive Immunisierung: fertige Antikörper → sofortiger, aber kurzer Schutz.', 'Sekundärantwort: schneller, stärker, länger als die Primärantwort → Grundlage der Auffrischimpfung.', 'Herdenimmunität schützt auch Menschen, die nicht geimpft werden können.'],
    klein: ['Aktive Impfung: Der Körper bildet selbst Antikörper und Gedächtniszellen – Schutz für lange Zeit.', 'Passive Impfung: fertige Antikörper – wirkt sofort, aber nur kurz.',
      'Die Impfung ist ein Probealarm: Beim echten Erreger reagiert der Körper schnell.', 'Auffrischimpfungen halten den Schutz aufrecht.'] } },

  { id: 'iallerg', key: 'k_iallerg', name: 'Das Erdnuss-Komplott', reward: 3500,
    giver: { name: 'Chef Ramón', x: at('iallerg').g[0], z: at('iallerg').g[1], rot: 0, cols: COLS('#ffffff', '#8d5a3b', '#111111', '#2b2b2b'), o: { belly: true } },
    intro: ['Gestern bei der Eröffnung meines Restaurants: Ein Gast bekommt keine Luft mehr – allergischer Schock! Dabei steht auf der Karte „garantiert ohne Erdnuss“.',
      'Zum Glück hatte sie ihren Notfall-Pen dabei. Ich glaube, mein Konkurrent „Big Burrito“ hat meine Soße manipuliert. Hilf mir, das zu beweisen!'],
    startOpt: 'Wir überführen ihn.',
    steps: [
      { x: at('iallerg').s[0][0], z: at('iallerg').s[0][1], sign: ['RAMÓNS KÜCHE', 'Lieferanteneingang'], label: 'Küche untersuchen', goal: 'Untersuch Ramóns Küche in Downtown',
        doc: 'Im Soßentopf: Spuren von Erdnussöl. Am Lieferanteneingang liegt ein Lieferschein von „Big Burrito Catering“. Der Notarzt hat einen Bericht dagelassen, wie die Reaktion der Kundin ablief.',
        pz: () => kl()
          ? assign('Stimmt das über Allergien?', 'RÄTSEL · ALLERGIE', 'Prüfe die Aussagen aus dem Notarztbericht.', ['stimmt', 'falsch'],
            [['Bei einer Allergie reagiert das Immunsystem auf einen eigentlich harmlosen Stoff.', 1], ['Beim allerersten Kontakt gibt es immer schon einen Schock.', 2], ['Bei einem allergischen Schock: sofort 112 rufen.', 1], ['Allergiker sollten ihren Notfall-Pen immer dabeihaben.', 1], ['Allergien sind ansteckend.', 2]],
            'Richtig! Und jemand wusste genau, dass die Kundin allergisch ist …')
          : order('Ablauf einer Allergie', 'RÄTSEL · ALLERGIE', 'Bring die Schritte der allergischen Reaktion in die richtige Reihenfolge.',
            ['Erstkontakt: B-Zellen bilden IgE-Antikörper gegen das Allergen', 'IgE-Antikörper binden an Mastzellen (Sensibilisierung)', 'Zweitkontakt: Allergen bindet an IgE auf den Mastzellen', 'Mastzellen schütten Histamin aus', 'Schwellung, Atemnot, Blutdruckabfall – Notfall!'],
            ['Rote Blutzellen bilden Histamin'], 'Richtig! Und jemand wusste genau, dass die Kundin sensibilisiert ist …', 'Erst sensibilisieren, dann beim Zweitkontakt Histamin.') },
      { x: at('iallerg').s[1][0], z: at('iallerg').s[1][1], sign: ['BIG BURRITO', 'Catering'], label: 'Büro durchsuchen', goal: 'Durchsuch das Büro von Big Burrito in Nice Beach',
        doc: 'In Big Burritos Büro: ein Ordner „Kunden von Ramón“ – mit Notizen zu Allergien und Krankheiten. Er wollte Ramón ruinieren. Für die Anklage müssen die Fälle richtig eingeordnet werden.',
        pz: () => assign('Was steckt dahinter?', 'RÄTSEL · IMMUNSTÖRUNGEN', 'Ordne jeden Fall der richtigen Störung des Immunsystems zu.', ['Allergie', 'Autoimmunerkrankung', 'Immunschwäche'],
          kl() ? [['Gast reagiert auf Erdnüsse', 1], ['Körper greift eigene Zellen an (z. B. Typ-1-Diabetes)', 2], ['Abwehr ist durch das HI-Virus geschwächt', 3], ['Heuschnupfen im Frühling', 1]]
            : [['Erdnuss-Anaphylaxie', 1], ['Typ-1-Diabetes: Zerstörung der Betazellen', 2], ['HIV-Infektion: Verlust von T-Helferzellen', 3], ['Heuschnupfen durch Birkenpollen', 1], ['Multiple Sklerose: Angriff auf Myelinscheiden', 2]],
          'Richtig! Big Burrito hat gezielt eine Allergikerin ausgesucht – das ist Körperverletzung.') },
    ],
    back: 'Und? Haben wir ihn?', backOpt: 'Big Burrito hat die Soße manipuliert. Und so läuft eine Allergie ab …',
    quiz: { profi: ['il1', 'il2', 'il3', 'il4', 'il5'], klein: ['il1', 'il2', 'il3_k', 'il4_k'] },
    outro: 'Big Burrito ist angeklagt, und mein Restaurant ist voll wie nie. Ab jetzt kennzeichnen wir jedes Allergen auf der Karte. Komm jederzeit zum Essen vorbei!',
    merk: { profi: ['Allergie: überschießende Reaktion auf harmlose Antigene (Allergene).', 'Erstkontakt: Sensibilisierung (IgE an Mastzellen); Zweitkontakt: Histaminausschüttung → Symptome bis zur Anaphylaxie.',
      'Notfall: 112 und Adrenalin-Autoinjektor.', 'Autoimmunerkrankung (z. B. Typ-1-Diabetes, MS): Angriff auf Körpereigenes. Immunschwäche (HIV): Verlust von T-Helferzellen.'],
    klein: ['Allergie: Das Immunsystem reagiert zu stark auf harmlose Stoffe (z. B. Erdnüsse, Pollen).', 'Beim ersten Kontakt wird der Körper „scharf gestellt“, Beschwerden kommen bei späteren Kontakten.',
      'Allergischer Schock: sofort 112 rufen, Notfall-Pen benutzen.', 'Autoimmunerkrankung: Der Körper greift sich selbst an. Immunschwäche (HIV): Die Abwehr ist geschwächt.'] } },
];
