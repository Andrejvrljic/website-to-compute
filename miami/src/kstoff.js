// Akte Stoffwechsel (Biologie: Enzyme, Fotosynthese, Zellatmung & Gärung, Energiestoffwechsel im Muskel;
// Sek I Grundlagen, Oberstufe EF/Q-Phase vertieft). Krimi-Stil: Produktbetrug, Pflanzenschmuggel, Sabotage, Wettbetrug.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Stoffwechsel', 'stoff'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('stoff');
const at = (id) => W.KURS[id];

export const QS = {
  // St1 Enzyme
  se1: q(B, 'Was sind Enzyme?', ['*Biokatalysatoren – meist Proteine, die Reaktionen im Körper beschleunigen, ohne verbraucht zu werden', 'Vitamine aus Obst', 'Hormone aus der Schilddrüse'], 'Ohne Enzyme liefen die meisten Stoffwechselreaktionen viel zu langsam ab.'),
  se2: q(B, 'Was bedeutet das Schlüssel-Schloss-Prinzip bei Enzymen?', ['*Jedes Enzym passt nur zu einem bestimmten Substrat – wie ein Schlüssel ins passende Schloss.', 'Enzyme schließen Zellen ab.', 'Enzyme passen auf alle Stoffe.'], 'Substratspezifität: Die Protease spaltet Eiweiß, aber keine Stärke.'),
  se3: q(B, 'Warum funktioniert ein Enzym-Waschmittel bei 95 °C schlecht?', ['*Die Enzyme werden durch die Hitze denaturiert – ihre Form geht kaputt.', 'Weil heißes Wasser schmutziger ist.', 'Weil Enzyme Kälte brauchen.'], 'Die meisten Waschmittel-Enzyme arbeiten bei etwa 30–60 °C am besten.'),
  se4: q(P, 'Was beschreibt die RGT-Regel?', ['*Eine Temperaturerhöhung um 10 °C verdoppelt bis verdreifacht die Reaktionsgeschwindigkeit – bis zur Denaturierung.', 'Enzyme arbeiten bei jeder Temperatur gleich.', 'Jedes Enzym hat sein Optimum bei 100 °C.'], 'Oberhalb des Optimums überwiegt die Denaturierung, die Aktivität bricht ein.'),
  se5: q(P, 'Pepsin arbeitet im Magen am besten bei pH 2. Was passiert im Dünndarm (pH ≈ 8)?', ['*Die Ladungen im aktiven Zentrum verändern sich – Pepsin wird nahezu inaktiv.', 'Pepsin wird noch schneller.', 'Nichts – pH spielt keine Rolle.'], 'Jedes Enzym hat ein pH-Optimum, das zu seinem Wirkort passt.'),
  se4_k: q(Kl, 'Welches Enzym spaltet Stärke, z. B. im Mund?', ['*Amylase', 'Lipase', 'Protease'], 'Deshalb schmeckt Brot süßlich, wenn man es lange kaut.'),
  se5_k: q(Kl, 'Was passiert mit einem Enzym nach der Reaktion?', ['*Es bleibt unverändert und kann sofort wieder arbeiten.', 'Es wird aufgebraucht.', 'Es verwandelt sich in das Produkt.'], 'Darum reichen schon kleine Mengen Enzym.'),
  // St2 Fotosynthese
  sf1: q(B, 'Welche Stoffe braucht eine Pflanze für die Fotosynthese?', ['*Kohlenstoffdioxid, Wasser und Lichtenergie', 'Sauerstoff und Zucker', 'Nur Erde'], 'Daraus baut sie Traubenzucker (Glukose) und gibt Sauerstoff ab.'),
  sf2: q(B, 'Wo findet die Fotosynthese statt?', ['*In den Chloroplasten, vor allem in den Blättern', 'In den Wurzeln', 'In den Mitochondrien'], 'Der grüne Farbstoff Chlorophyll fängt das Licht ein.'),
  sf3: q(B, 'Warum steigen von der Wasserpest im Licht Bläschen auf?', ['*Es ist Sauerstoff aus der Fotosynthese – je mehr Licht, desto mehr Bläschen.', 'Das Wasser kocht.', 'Die Pflanze atmet Luft aus, die sie getrunken hat.'], 'Ein klassischer Schulversuch: Bläschen zählen bei unterschiedlichem Lampenabstand.'),
  sf4: q(P, 'Was ist ein „begrenzender Faktor“ bei der Fotosynthese?', ['*Der Faktor, der am knappsten ist und die Rate bestimmt – z. B. CO₂, wenn genug Licht da ist', 'Der Faktor, der im Überfluss vorhanden ist', 'Immer die Temperatur'], 'Mehr Licht nützt nichts mehr, wenn CO₂ fehlt (Minimumprinzip).'),
  sf5: q(P, 'Was passiert in der lichtabhängigen Reaktion?', ['*Wasser wird gespalten, O₂ entsteht, ATP und NADPH werden gebildet.', 'CO₂ wird zu Glukose verbaut.', 'Glukose wird abgebaut.'], 'ATP und NADPH treiben anschließend im Calvin-Zyklus die CO₂-Fixierung an.'),
  sf4_k: q(Kl, 'Welches Gas geben Pflanzen bei der Fotosynthese ab?', ['*Sauerstoff', 'Kohlenstoffdioxid', 'Stickstoff'], 'Diesen Sauerstoff atmen wir ein.'),
  sf5_k: q(Kl, 'Wie heißt die Wortgleichung der Fotosynthese?', ['*Kohlenstoffdioxid + Wasser → Traubenzucker + Sauerstoff (mit Lichtenergie)', 'Traubenzucker + Sauerstoff → Wasser', 'Wasser + Licht → Erde'], 'Die Zellatmung läuft genau umgekehrt ab.'),
  // St3 Zellatmung & Gärung
  sa1: q(B, 'Wozu dient die Zellatmung?', ['*Um aus Traubenzucker und Sauerstoff Energie (ATP) für die Zelle zu gewinnen', 'Um Sauerstoff herzustellen', 'Um Zucker zu speichern'], 'Dabei entstehen Kohlenstoffdioxid und Wasser.'),
  sa2: q(B, 'Warum geht ein Hefeteig auf?', ['*Hefepilze vergären den Zucker und bilden dabei CO₂-Bläschen.', 'Weil Luft hineingeknetet wird.', 'Weil das Mehl quillt.'], 'Bei der alkoholischen Gärung entsteht auch etwas Alkohol – der verdampft beim Backen.'),
  sa3: q(B, 'Wo findet die Zellatmung hauptsächlich statt?', ['*In den Mitochondrien – den „Kraftwerken“ der Zelle', 'Im Zellkern', 'In den Chloroplasten'], 'Muskelzellen haben besonders viele Mitochondrien.'),
  sa4: q(P, 'Wie viel ATP liefert ein Molekül Glukose bei Zellatmung im Vergleich zur Gärung?', ['*Zellatmung rund 30–38 ATP, Gärung nur 2 ATP', 'Beide gleich viel', 'Gärung liefert mehr'], 'Ohne Sauerstoff bleibt viel Energie im Ethanol bzw. Laktat stecken.'),
  sa5: q(P, 'Warum steigt der Hefeteig bei 70 °C nicht mehr?', ['*Die Enzyme der Hefe denaturieren – die Hefezellen sterben ab.', 'Weil der Zucker verdampft.', 'Weil die Hefe zu schnell arbeitet.'], 'Die Gärung hängt wie jede Enzymreaktion von der Temperatur ab.'),
  sa4_k: q(Kl, 'Was ist Hefe?', ['*Ein einzelliger Pilz', 'Eine Pflanze', 'Ein Bakterium'], 'Bäcker- und Bierhefe gehören zur selben Art.'),
  sa5_k: q(Kl, 'Was entsteht bei der Zellatmung?', ['*Kohlenstoffdioxid, Wasser und Energie', 'Sauerstoff und Zucker', 'Nur Wärme'], 'Das CO₂ atmen wir aus.'),
  // St4 Muskel & Energie
  sm1: q(B, 'Was ist ATP?', ['*Der universelle Energieträger der Zelle', 'Ein Muskelprotein', 'Ein Hormon'], 'Muskeln haben nur für wenige Sekunden ATP vorrätig – danach muss es ständig nachgebildet werden.'),
  sm2: q(B, 'Was passiert im Muskel, wenn er mehr Energie braucht, als Sauerstoff geliefert wird?', ['*Er gewinnt zusätzlich Energie ohne Sauerstoff – dabei entsteht Laktat (Milchsäure).', 'Er hört sofort auf zu arbeiten.', 'Er produziert Sauerstoff.'], 'Das geht nur kurz gut: Laktat sammelt sich an, die Leistung sinkt.'),
  sm3: q(B, 'Warum ist ein zu schneller Start beim Marathon ein Fehler?', ['*Man läuft über der Laktatschwelle – Laktat häuft sich an und man muss früh langsamer werden.', 'Weil man sonst zu früh ankommt.', 'Das ist kein Fehler.'], 'Gute Läufer teilen sich das Tempo ein und bleiben unter der Schwelle.'),
  sm4: q(P, 'Welche Energiebereitstellung dominiert bei einem 100-m-Sprint?', ['*ATP-Speicher und Kreatinphosphat (anaerob-alaktazid)', 'Aerobe Fettverbrennung', 'Aerobe Glukoseoxidation'], 'Sie liefern sehr schnell Energie, aber nur für etwa 10 Sekunden.'),
  sm5: q(P, 'Was zeigt die „4-mmol-Schwelle“ in der Sportmedizin?', ['*Ungefähr die Belastung, ab der Laktat schneller gebildet als abgebaut wird', 'Den Blutzucker', 'Den Puls in Ruhe'], 'Training kann die Schwelle zu höheren Geschwindigkeiten verschieben.'),
  sm4_k: q(Kl, 'Was bedeutet „aerob“?', ['*Mit Sauerstoff', 'Ohne Sauerstoff', 'Mit Zucker'], 'Anaerob = ohne Sauerstoff.'),
  sm5_k: q(Kl, 'Wie kann man die Ausdauer verbessern?', ['*Regelmäßiges Ausdauertraining – das Herz-Kreislauf-System und die Mitochondrien werden leistungsfähiger', 'Nur viel Zucker essen', 'Gar nicht'], 'Auch Schlaf und Erholung gehören zum Training.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const STOFF = [
  { id: 'swenz', key: 'k_swenz', name: 'Der Waschmittel-Betrug', reward: 3000,
    giver: { name: 'Wäscherei-Chefin Lin Chen', x: at('swenz').g[0], z: at('swenz').g[1], rot: 0, cols: COLS('#90e0ef', '#f1c27d', '#111111', '#1d3557'), o: { longHair: true } },
    intro: ['Die Firma „Clean Kings“ verkauft mir teures „Super-Enzym-Pulver“: „Wäscht bei 95 °C noch besser!“ Seitdem bleiben die Blutflecken aus der Metzgerei in den Kitteln. Und die Clean Kings drohen mir, wenn ich nicht weiter kaufe.',
      'Hol Proben aus ihrem Lager. Dann testen wir im Labor, ob das Zeug hält, was es verspricht.'],
    startOpt: 'Ich hol die Proben.',
    steps: [
      { x: at('swenz').s[0][0], z: at('swenz').s[0][1], sign: ['CLEAN KINGS', 'Lager · Super-Enzym'], label: 'Lager prüfen', goal: 'Sichere Waschmittelproben im Lager der Clean Kings',
        doc: 'Auf den Säcken stehen Enzymnamen – aber die Clean Kings behaupten, jedes Enzym entferne jeden Fleck. Du ordnest, welches Enzym welchen Stoff spaltet.',
        pz: () => assign('Welches Enzym für welchen Fleck?', 'RÄTSEL · ENZYME', 'Ordne das Substrat dem passenden Enzym zu.', kl() ? ['Protease', 'Amylase', 'Lipase'] : ['Protease', 'Amylase', 'Lipase', 'Lactase'],
          kl() ? [['Blutfleck (Eiweiß)', 1], ['Kartoffelbrei (Stärke)', 2], ['Butterfleck (Fett)', 3], ['Ei-Fleck', 1], ['Nudelsoße mit Stärke', 2], ['Ölfleck', 3]]
            : [['Hämoglobin im Blutfleck', 1], ['Stärke im Kartoffelbrei', 2], ['Triglyceride im Bratfett', 3], ['Milchzucker', 4], ['Gras-Eiweiß', 1], ['Speisestärke in Soße', 2]],
          'Richtig! Schlüssel-Schloss: Jedes Enzym hat sein eigenes Substrat.') },
      { x: at('swenz').s[1][0], z: at('swenz').s[1][1], sign: ['VERBRAUCHERLABOR', 'Warentest Nice City'], label: 'Ins Labor', goal: 'Teste das Pulver im Verbraucherlabor in Brickell',
        doc: 'Die Laborantin: „Deine Messreihe ist eindeutig. Für das Gutachten schreib noch auf, wie ein Enzym überhaupt arbeitet.“',
        pz: () => order('So arbeitet ein Enzym', 'RÄTSEL · ENZYMREAKTION', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Das Substrat passt ins Enzym (Schlüssel-Schloss)', 'Enzym und Substrat bilden einen Komplex', 'Das Substrat wird gespalten', 'Die Produkte lösen sich', 'Das Enzym ist bereit für das nächste Substrat']
          : ['Substrat bindet an das aktive Zentrum', 'Enzym-Substrat-Komplex entsteht (induzierte Passform)', 'Aktivierungsenergie wird gesenkt, die Bindung gespalten', 'Produkte werden freigesetzt', 'Enzym liegt unverändert vor (Katalysator)'],
          ['Das Enzym wird dabei verbraucht'], 'Richtig! Die Clean Kings sind überführt.', 'Zuerst muss das Substrat ins Enzym passen.') },
    ],
    back: 'Und? Taugt das Pulver was?', backOpt: 'Bei 95 °C ist es wertlos. Hören Sie zu …',
    quiz: { profi: ['se1', 'se2', 'se3', 'se4', 'se5'], klein: ['se1', 'se2', 'se3', 'se4_k', 'se5_k'] },
    outro: 'Die Clean Kings müssen ihre Werbung zurückziehen und mir das Geld erstatten. Und meine Kittel? Bei 40 °C wieder blitzsauber. Danke!',
    after: () => K.askTrack('stoff'),
    merk: { profi: ['Enzyme: Proteine als Biokatalysatoren; senken die Aktivierungsenergie, werden nicht verbraucht.', 'Substrat- und Wirkungsspezifität (Schlüssel-Schloss, induzierte Passform), aktives Zentrum.',
      'Temperatur: RGT-Regel bis zum Optimum, darüber Denaturierung (irreversibel). pH-Optimum je nach Enzym (Pepsin ≈ 2, Amylase ≈ 7).', 'Waschmittel-Enzyme: Proteasen, Amylasen, Lipasen – Optimum meist 30–60 °C.'],
    klein: ['Enzyme beschleunigen Reaktionen und werden dabei nicht verbraucht.', 'Jedes Enzym passt nur zu einem Stoff (Schlüssel-Schloss).',
      'Zu viel Hitze zerstört Enzyme (Denaturierung).', 'Protease spaltet Eiweiß, Amylase Stärke, Lipase Fett.'] } },
  { id: 'sfoto', key: 'k_sfoto', name: 'Das Geheimnis im Gewächshaus', reward: 3200,
    giver: { name: 'Botanikerin Dr. Ivy Park', x: at('sfoto').g[0], z: at('sfoto').g[1], rot: 0, cols: COLS('#52b788', '#e0ac69', '#2b1b12', '#3a3a3a'), o: { longHair: true, clipboard: true } },
    intro: ['Die „Green Ghosts“ klauen seltene Orchideen aus den Everglades und ziehen sie in einem versteckten Gewächshaus groß – mit geklautem Strom für ihre Lampen.',
      'Gewächshäuser sind warm – mit einer Wärmebildkamera findest du es. Und dann zeig ich dir im Labor, was Pflanzen wirklich zum Wachsen brauchen.'],
    startOpt: 'Ich such das Gewächshaus.',
    steps: [
      { x: at('sfoto').s[0][0], z: at('sfoto').s[0][1], sign: ['GEWÄCHSHAUS', 'Green Ghosts'], label: 'Gewächshaus betreten', goal: 'Find das versteckte Gewächshaus in Little Havana',
        doc: 'Drinnen: Hunderte Orchideen unter starken Lampen. An der Wand eine Tafel – die Ghosts haben notiert, was die Pflanzen verbrauchen und was sie abgeben. Leider falsch.',
        pz: () => kl()
          ? assign('Rein oder raus?', 'RÄTSEL · FOTOSYNTHESE', 'Was braucht die Pflanze, was entsteht?', ['wird gebraucht', 'entsteht'],
            [['Kohlenstoffdioxid', 1], ['Wasser', 1], ['Licht', 1], ['Traubenzucker', 2], ['Sauerstoff', 2]], 'Richtig! Die Orchideen verraten sich: Im Gewächshaus ist besonders viel Sauerstoff.')
          : assign('Licht- oder Dunkelreaktion?', 'RÄTSEL · FOTOSYNTHESE', 'Wo läuft der Teilschritt ab?', ['Lichtreaktion (Thylakoide)', 'Calvin-Zyklus (Stroma)'],
            [['Fotolyse des Wassers', 1], ['Freisetzung von O₂', 1], ['Bildung von ATP und NADPH', 1], ['Fixierung von CO₂ durch RuBisCO', 2], ['Aufbau von Glukose', 2], ['Verbrauch von ATP und NADPH', 2]], 'Richtig! Die beiden Teile hängen über ATP und NADPH zusammen.') },
      { x: at('sfoto').s[1][0], z: at('sfoto').s[1][1], sign: ['PFLANZENLABOR', 'Botanischer Garten'], label: 'Ins Labor', goal: 'Mach das Wasserpest-Experiment im Pflanzenlabor',
        doc: 'Dr. Park: „Für die Anzeige brauchen wir die Fotosynthese als Gleichung – dann sieht jeder, warum die Ghosts so viel Strom für Licht brauchten.“',
        pz: () => order('Die Fotosynthese-Gleichung', 'RÄTSEL · GLEICHUNG', 'Bau die Gleichung von links nach rechts.', kl()
          ? ['Kohlenstoffdioxid', '+ Wasser', '→ (Lichtenergie) →', 'Traubenzucker', '+ Sauerstoff']
          : ['6 CO₂', '+ 12 H₂O', '→ (Lichtenergie, Chlorophyll) →', 'C₆H₁₂O₆', '+ 6 O₂', '+ 6 H₂O'],
          ['+ Stickstoff'], 'Richtig! Und die Zellatmung ist genau die Umkehrung.', 'Links die Ausgangsstoffe, rechts die Produkte.') },
    ],
    back: 'Hast du die Ghosts?', backOpt: 'Gewächshaus gefunden, Experiment gemacht. Hören Sie zu …',
    quiz: { profi: ['sf1', 'sf2', 'sf3', 'sf4', 'sf5'], klein: ['sf1', 'sf2', 'sf3', 'sf4_k', 'sf5_k'] },
    outro: 'Die Orchideen kommen zurück in die Everglades, die Green Ghosts vor Gericht. Und du weißt jetzt, warum sie so viel Licht brauchten.',
    merk: { profi: ['6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O (Lichtenergie, Chlorophyll).', 'Lichtreaktion (Thylakoidmembran): Fotolyse, O₂, ATP, NADPH. Calvin-Zyklus (Stroma): CO₂-Fixierung (RuBisCO), Glukose.',
      'Begrenzende Faktoren: Licht, CO₂, Temperatur – der knappste bestimmt die Rate.', 'Nachweis: Sauerstoffbläschen der Wasserpest in Abhängigkeit von Lichtintensität und CO₂.'],
    klein: ['Fotosynthese: Kohlenstoffdioxid + Wasser → Traubenzucker + Sauerstoff (mit Licht).', 'Sie findet in den Chloroplasten statt, Chlorophyll fängt das Licht.',
      'Mehr Licht → mehr Fotosynthese – bis ein anderer Faktor knapp wird.', 'Pflanzen liefern den Sauerstoff, den wir atmen.'] } },
  { id: 'satmung', key: 'k_satmung', name: 'Die Bäckerei-Sabotage', reward: 3400,
    giver: { name: 'Bäckermeister Pepe', x: at('satmung').g[0], z: at('satmung').g[1], rot: 0, cols: COLS('#ffffff', '#c68e64', '#cccccc', '#ffffff'), o: {} },
    intro: ['Seit einer Woche geht mein Teig nicht mehr auf! Die Großbäckerei „Dough Boyz“ will mich vom Markt drängen – und ich glaube, die haben was mit meiner Hefe gemacht.',
      'Schleich dich in ihre Backstube und find Beweise. Dann machen wir im Labor das Ballon-Experiment – das klärt alles.'],
    startOpt: 'Ich schleich mich rein.',
    steps: [
      { x: at('satmung').s[0][0], z: at('satmung').s[0][1], sign: ['DOUGH BOYZ', 'Großbäckerei · Hintereingang'], label: 'Beweise sichern', goal: 'Schleich dich in die Backstube der Dough Boyz',
        doc: 'In der Backstube: ein Plan, Pepes Hefe mit heißem Wasser zu „behandeln“. Daneben eine Tabelle, die Zellatmung und Gärung vermischt.',
        pz: () => assign('Zellatmung oder Gärung?', 'RÄTSEL · ENERGIEGEWINNUNG', 'Ordne zu.', ['Zellatmung', 'Gärung'],
          kl() ? [['braucht Sauerstoff', 1], ['läuft ohne Sauerstoff', 2], ['liefert viel Energie', 1], ['liefert wenig Energie', 2], ['es entsteht Alkohol', 2], ['es entstehen CO₂ und Wasser', 1]]
            : [['aerob, Mitochondrien', 1], ['anaerob, Cytoplasma', 2], ['ca. 30–38 ATP pro Glukose', 1], ['2 ATP pro Glukose', 2], ['Endprodukte Ethanol + CO₂', 2], ['Endprodukte CO₂ + H₂O', 1], ['Citratzyklus und Atmungskette', 1]],
          'Richtig! Die Hefe kann beides – im Teig vergärt sie vor allem.') },
      { x: at('satmung').s[1][0], z: at('satmung').s[1][1], sign: ['LEBENSMITTELLABOR', 'Gutachter'], label: 'Ins Labor', goal: 'Mach im Lebensmittellabor das Ballon-Experiment',
        doc: 'Der Gutachter: „Für den Prozess fehlt noch die Gleichung der Zellatmung – die Gegenrichtung zur Fotosynthese.“',
        pz: () => order('Die Zellatmung', 'RÄTSEL · GLEICHUNG', 'Bau die Gleichung.', kl()
          ? ['Traubenzucker', '+ Sauerstoff', '→', 'Kohlenstoffdioxid', '+ Wasser', '+ Energie']
          : ['C₆H₁₂O₆', '+ 6 O₂', '→', '6 CO₂', '+ 6 H₂O', '+ Energie (ATP, Wärme)'],
          ['+ Chlorophyll'], 'Richtig! Die Dough Boyz sind geliefert.', 'Links Zucker und Sauerstoff.') },
    ],
    back: 'Was hast du rausgefunden?', backOpt: 'Heißes Wasser – tote Hefe. Hören Sie zu …',
    quiz: { profi: ['sa1', 'sa2', 'sa3', 'sa4', 'sa5'], klein: ['sa1', 'sa2', 'sa3', 'sa4_k', 'sa5_k'] },
    outro: 'Die Dough Boyz zahlen Schadensersatz – und ihr Großofen streikt seit heute Nacht, keine Ahnung, wieso – und mein Teig geht wieder auf wie eine Wolke. Hier, ein Brot für dich. Frisch, mit lebendiger Hefe.',
    merk: { profi: ['Zellatmung: C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + Energie; Glykolyse (Cytoplasma), Citratzyklus und Atmungskette (Mitochondrien).', 'Ausbeute: ca. 30–38 ATP pro Glukose; Gärung nur 2 ATP.',
      'Alkoholische Gärung (Hefe): Glukose → 2 Ethanol + 2 CO₂; Milchsäuregärung (Muskel): Glukose → 2 Laktat.', 'Gärung ist enzymatisch: temperatur- und pH-abhängig, Hitze tötet Hefe.'],
    klein: ['Zellatmung: Traubenzucker + Sauerstoff → Kohlenstoffdioxid + Wasser + Energie.', 'Sie läuft in den Mitochondrien ab.',
      'Hefe ist ein Pilz: Ohne Sauerstoff vergärt sie Zucker zu Alkohol und CO₂ – der Teig geht auf.', 'Zu heiß (über ca. 50 °C) stirbt die Hefe.'] } },
  { id: 'smuskel', key: 'k_smuskel', name: 'Der Marathon-Coup', reward: 3600,
    giver: { name: 'Lauftrainer Coach Odu', x: at('smuskel').g[0], z: at('smuskel').g[1], rot: 0, cols: COLS('#ffb703', '#5c3a21', '#111111', '#264653'), o: { shades: true } },
    intro: ['Die Wettmafia hat viel Geld auf einen Außenseiter beim Nice City Marathon gesetzt. Jetzt hat sie meinem Läufer Tomás einen falschen Trainingsplan untergeschoben: „Vom Start weg Vollgas!“',
      'Fahr die Strecke ab und präg dir die Abschnitte ein – und dann rechnen wir im Sportlabor aus, wie schnell Tomás wirklich laufen darf.'],
    startOpt: 'Ich check die Strecke.',
    steps: [
      { x: at('smuskel').s[0][0], z: at('smuskel').s[0][1], sign: ['MARATHON-START', 'Nice Beach'], label: 'Strecke prüfen', goal: 'Fahr die Marathonstrecke in Nice Beach ab',
        doc: 'An der Strecke hängt eine Infotafel des Veranstalters: Welche Energiequelle nutzt der Muskel bei welcher Belastung? Die Mafia hat die Schilder vertauscht.',
        pz: () => kl()
          ? assign('Mit oder ohne Sauerstoff?', 'RÄTSEL · ENERGIE', 'Woher kommt die Energie hauptsächlich?', ['aerob (mit O₂)', 'anaerob (ohne O₂)'],
            [['Lockerer Dauerlauf', 1], ['100-m-Sprint', 2], ['Marathon', 1], ['Schneller Endspurt', 2], ['Spazierengehen', 1]], 'Richtig! Ein Marathon wird fast komplett aerob gelaufen.')
          : assign('Energiebereitstellung', 'RÄTSEL · ENERGIE', 'Welcher Weg dominiert?', ['ATP + Kreatinphosphat', 'Anaerobe Glykolyse (Laktat)', 'Aerobe Oxidation'],
            [['100-m-Sprint (≈ 10 s)', 1], ['Gewichtheben, ein Versuch', 1], ['400-m-Lauf (≈ 50 s)', 2], ['800-m-Lauf, Endphase', 2], ['Marathon', 3], ['Radtour über Stunden', 3]], 'Richtig! Je länger die Belastung, desto wichtiger der aerobe Weg.') },
      { x: at('smuskel').s[1][0], z: at('smuskel').s[1][1], sign: ['SPORTLABOR', 'Leistungsdiagnostik'], label: 'Ins Sportlabor', goal: 'Teste im Sportlabor, wie schnell Tomás laufen darf',
        doc: 'Coach Odu: „Für Tomás schreib ich auf, was passiert, wenn er zu schnell startet.“',
        pz: () => order('Zu schnell gestartet', 'RÄTSEL · LAKTAT', 'Ordne die Kette.', kl()
          ? ['Tomás läuft viel zu schnell los', 'Die Muskeln brauchen mehr Energie, als Sauerstoff ankommt', 'Sie gewinnen Energie ohne Sauerstoff – es entsteht Laktat', 'Laktat sammelt sich an, die Beine werden schwer', 'Tomás muss langsamer werden oder aufgeben']
          : ['Tempo oberhalb der anaeroben Schwelle', 'O₂-Versorgung deckt den ATP-Bedarf nicht mehr', 'Verstärkte Glykolyse mit Milchsäuregärung', 'Laktat- und H⁺-Anreicherung, pH im Muskel sinkt', 'Enzyme arbeiten schlechter, Leistung bricht ein'],
          ['Laktat liefert neuen Sauerstoff'], 'Richtig! Tomás läuft mit dem richtigen Plan – und gewinnt.', 'Am Anfang das zu hohe Tempo.') },
    ],
    back: 'Wie schnell darf Tomás laufen?', backOpt: 'Knapp unter der Schwelle. Hören Sie zu …',
    quiz: { profi: ['sm1', 'sm2', 'sm3', 'sm4', 'sm5'], klein: ['sm1', 'sm2', 'sm3', 'sm4_k', 'sm5_k'] },
    outro: 'Tomás hat gewonnen – mit dem richtigen Tempo. Die Wettmafia hat Millionen verloren und die Polizei am Hals. Die Akte Stoffwechsel ist geschlossen. Gut gelaufen!',
    merk: { profi: ['ATP: universeller Energieträger; Vorrat für wenige Sekunden.', 'Energiebereitstellung: ATP/Kreatinphosphat (≈ 10 s) → anaerobe Glykolyse mit Laktat (≈ 1–2 min) → aerobe Oxidation von Glukose und Fett (Stunden).',
      'Anaerobe Schwelle (≈ 4 mmol/l Laktat): darüber Laktatakkumulation, Übersäuerung, Leistungsabfall.', 'Ausdauertraining: mehr Mitochondrien und Kapillaren, Schwelle verschiebt sich nach oben.'],
    klein: ['Muskeln brauchen Energie (ATP) aus Traubenzucker und Fett.', 'Aerob (mit Sauerstoff) liefert viel Energie für lange Zeit.',
      'Anaerob (ohne Sauerstoff) geht schnell, aber es entsteht Laktat – die Muskeln ermüden.', 'Beim Ausdauersport: Tempo einteilen!'] } },
];
