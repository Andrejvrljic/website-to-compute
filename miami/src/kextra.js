// Ergänzungskapitel zu bestehenden Akten (VISION-Lücken): je ein weiteres Kapitel am Ende von
// Immunbiologie (iresist), Evolution (evsynth), Ökologie (owald), Stoffwechsel (scalvin), Schall & Wärme (ateilchen), Energieversorgung (emagnet).
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const P = 'p', Kl = 'k', B = undefined;
const at = (id) => W.KURS[id];
const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
const qi = mkQ('Bio · Immunbiologie', 'immun'), qe = mkQ('Bio · Evolution', 'evo'), qo = mkQ('Bio · Ökologie', 'oeko'),
  qs = mkQ('Bio · Stoffwechsel', 'stoff'), qt = mkQ('Physik · Schall & Wärme', 'schall'), qm = mkQ('Physik · Energieversorgung', 'strom');
const kI = () => K.isKlein('immun'), kE = () => K.isKlein('evo'), kO = () => K.isKlein('oeko'), kS = () => K.isKlein('stoff'), kT = () => K.isKlein('schall'), kM = () => K.isKlein('strom');

export const QS = {
  // Immun 5 · Antibiotikaresistenz
  xr1: qi(B, 'Warum soll man ein Antibiotikum so lange nehmen, wie die Ärztin sagt – auch wenn es einem schon besser geht?', ['*Sonst überleben die widerstandsfähigsten Bakterien und vermehren sich.', 'Damit die Packung leer wird.', 'Weil es sonst schlecht schmeckt.'], 'Das ist Selektion im Zeitraffer.'),
  xr2: qi(B, 'Helfen Antibiotika gegen eine Grippe (Virus)?', ['*Nein – Antibiotika wirken nur gegen Bakterien.', 'Ja, immer.', 'Nur bei Fieber.'], 'Unnötige Antibiotika fördern Resistenzen.'),
  xr3: qi(B, 'Was ist MRSA?', ['*Ein Bakterium (Staphylococcus aureus), gegen das viele Antibiotika nicht mehr wirken', 'Ein Virus', 'Ein Medikament'], 'Solche „Krankenhauskeime“ sind besonders für geschwächte Menschen gefährlich.'),
  xr4: qi(P, 'Warum fördert der massenhafte Einsatz von Antibiotika in der Tiermast Resistenzen beim Menschen?', ['*Resistente Bakterien entstehen in den Tieren und gelangen über Lebensmittel, Gülle und Kontakt zum Menschen; Resistenzgene werden über Plasmide weitergegeben.', 'Gar nicht.', 'Weil Menschen Tierantibiotika schlucken müssen.'], 'In der EU ist der Einsatz als Wachstumsförderer seit 2006 verboten.'),
  xr5: qi(P, 'Was ist ein Reserveantibiotikum?', ['*Ein Antibiotikum, das nur eingesetzt wird, wenn andere versagen – damit möglichst keine Resistenz entsteht', 'Ein abgelaufenes Antibiotikum', 'Ein Antibiotikum für Tiere'], 'Je seltener es benutzt wird, desto länger bleibt es wirksam.'),
  xr4_k: qi(Kl, 'Was tust du mit übrig gebliebenen Antibiotika?', ['*In der Apotheke abgeben – nicht selbst später nehmen oder weitergeben', 'Für die nächste Erkältung aufheben', 'Ins Klo werfen'], 'Falsch eingesetzte Reste fördern Resistenzen und gelangen ins Abwasser.'),
  xr5_k: qi(Kl, 'Wie schützt man sich am besten vor Krankenhauskeimen?', ['*Gründliches Händewaschen und Desinfizieren', 'Viel Antibiotika nehmen', 'Gar nicht'], 'Händehygiene ist die wichtigste Maßnahme.'),
  // Evo 5 · Synthetische Evolutionstheorie
  xs1: qe(B, 'Was ergänzt die synthetische Evolutionstheorie gegenüber Darwin?', ['*Die Genetik: Mutation, Rekombination und Gendrift erklären, woher die Variation kommt.', 'Sie widerlegt Darwin.', 'Sie sagt, Lebewesen ändern sich durch Übung.'], 'Darwin kannte noch keine Gene.'),
  xs2: qe(B, 'Ein Bodybuilder trainiert viel. Werden seine Kinder dadurch muskulöser geboren?', ['*Nein – erworbene Eigenschaften werden nicht vererbt.', 'Ja.', 'Nur die Söhne.'], 'Das war die Vorstellung von Lamarck – sie ist widerlegt.'),
  xs3: qe(B, 'Welche Faktoren verändern den Genpool einer Population?', ['*Mutation, Rekombination, Selektion, Gendrift, Isolation', 'Nur das Wetter', 'Nur Training'], 'Diese Evolutionsfaktoren wirken zusammen.'),
  xs4: qe(P, 'In einer Population haben 16 % den Phänotyp aa. Wie groß ist die Häufigkeit des Allels a nach Hardy-Weinberg?', ['*0,4', '0,16', '0,84'], 'q² = 0,16 → q = 0,4; p = 0,6; Anteil Aa = 2pq = 0,48.'),
  xs5: qe(P, 'Warum wirkt Gendrift vor allem in kleinen Populationen stark?', ['*Zufällige Ereignisse verändern die Allelhäufigkeiten dort prozentual stärker.', 'Weil kleine Tiere mehr mutieren.', 'Gendrift gibt es nur in großen Populationen.'], 'Beispiel: Gründereffekt auf Inseln.'),
  xs4_k: qe(Kl, 'Woher kommen neue Merkmale?', ['*Aus zufälligen Veränderungen der Erbinformation (Mutationen)', 'Aus dem Willen der Tiere', 'Aus der Nahrung'], 'Die Umwelt entscheidet dann, welche Merkmale sich durchsetzen.'),
  xs5_k: qe(Kl, 'Was bedeutet „Selektion“?', ['*Lebewesen, die besser angepasst sind, überleben häufiger und haben mehr Nachkommen.', 'Die Stärksten bekämpfen alle anderen.', 'Tiere suchen sich ihre Gene aus.'], 'Angepasst heißt nicht immer stark – sondern passend zur Umwelt.'),
  // Öko 5 · Wald & Klimaregeln
  xw1: qo(B, 'Welche Stockwerke hat ein Wald von unten nach oben?', ['*Moosschicht, Krautschicht, Strauchschicht, Baumschicht', 'Baumschicht, Moos, Kraut, Strauch', 'Nur Bäume'], 'Jedes Stockwerk bietet eigene Lebensbedingungen.'),
  xw2: qo(B, 'Warum hat der Polarfuchs kleinere Ohren als der Wüstenfuchs (Fennek)?', ['*Kleine Ohren verlieren weniger Wärme – große geben in der Wüste Wärme ab.', 'Zufall.', 'Damit er besser hört.'], 'Das beschreibt die Allensche Regel.'),
  xw3: qo(B, 'Warum ist der Kaiserpinguin viel größer als der Galápagospinguin?', ['*Große Körper haben im Verhältnis weniger Oberfläche – sie kühlen langsamer aus.', 'Weil er mehr frisst.', 'Zufall.'], 'Das beschreibt die Bergmannsche Regel.'),
  xw4: qo(P, 'Ein Würfel mit 1 cm Kantenlänge hat das Oberflächen-Volumen-Verhältnis 6 : 1. Wie groß ist es bei 2 cm?', ['*3 : 1 (24 cm² : 8 cm³)', '6 : 1', '12 : 1'], 'Größere Körper → kleineres Verhältnis → weniger Wärmeverlust pro Volumen.'),
  xw5: qo(P, 'Für welche Tiere gelten Bergmann- und Allen-Regel?', ['*Für gleichwarme (endotherme) Tiere – und auch dort mit Ausnahmen', 'Für alle Lebewesen ausnahmslos', 'Nur für Pflanzen'], 'Es sind Regeln, keine Naturgesetze.'),
  xw4_k: qo(Kl, 'Wozu ist das Laub, das im Herbst fällt, gut?', ['*Es wird von Bodentieren und Pilzen zu Humus zersetzt – Nährstoffe für neue Pflanzen.', 'Zu gar nichts.', 'Es wird vom Wind weggeweht.'], 'Regenwürmer, Asseln und Pilze sind die „Müllabfuhr“ des Waldes.'),
  xw5_k: qo(Kl, 'Warum blühen Buschwindröschen im Frühling, bevor die Bäume Blätter haben?', ['*Dann kommt noch viel Licht bis auf den Waldboden.', 'Weil es dann wärmer ist als im Sommer.', 'Zufall.'], 'Später ist es unter dem Blätterdach zu dunkel.'),
  // Stoff 5 · Lichtreaktion & Calvin-Zyklus
  xc1: qs(B, 'Welche Lichtfarben nutzen Pflanzen am besten für die Fotosynthese?', ['*Rot und Blau', 'Grün', 'Gelb'], 'Grünes Licht wird größtenteils zurückgeworfen – darum sehen Blätter grün aus.'),
  xc2: qs(B, 'Wo in der Zelle findet die Fotosynthese statt?', ['*In den Chloroplasten', 'Im Zellkern', 'In den Mitochondrien'], 'Sie enthalten den Farbstoff Chlorophyll.'),
  xc3: qs(B, 'Was zeigt eine Papierchromatografie von Blattfarbstoffen?', ['*Blätter enthalten mehrere Farbstoffe: Chlorophylle und gelb-orange Carotinoide.', 'Blätter sind nur grün.', 'Blätter enthalten Blut.'], 'Im Herbst werden die Chlorophylle abgebaut – die gelben Farbstoffe werden sichtbar.'),
  xc4: qs(P, 'Was liefert die Lichtreaktion für den Calvin-Zyklus?', ['*ATP und NADPH', 'Glucose und O₂', 'CO₂ und Wasser'], 'Im Calvin-Zyklus wird damit CO₂ (über das Enzym RuBisCO) zu Zucker reduziert.'),
  xc5: qs(P, 'Was zeigte Engelmanns Bakterienversuch (1882)?', ['*Sauerstoffliebende Bakterien sammelten sich an den rot und blau beleuchteten Stellen einer Alge – dort entsteht am meisten O₂.', 'Bakterien betreiben Fotosynthese.', 'Grünes Licht ist am wirksamsten.'], 'Ein elegantes Experiment zum Wirkungsspektrum.'),
  xc4_k: qs(Kl, 'Woran sieht man, dass eine Wasserpflanze Fotosynthese betreibt?', ['*Sie bildet im Licht kleine Sauerstoffbläschen.', 'Sie wird blau.', 'Sie bewegt sich.'], 'Je mehr Bläschen, desto mehr Fotosynthese.'),
  xc5_k: qs(Kl, 'Was braucht eine Pflanze für die Fotosynthese?', ['*Licht, Wasser und Kohlenstoffdioxid', 'Nur Erde', 'Nur Wasser'], 'Daraus macht sie Zucker und Sauerstoff.'),
  // Schall 5 · Teilchenmodell
  xt1: qt(B, 'Wie sind die Teilchen in einem Feststoff angeordnet?', ['*Dicht und regelmäßig, sie schwingen nur an ihrem Platz.', 'Weit auseinander und frei beweglich.', 'Gar nicht.'], 'In Flüssigkeiten sind sie dicht, aber verschiebbar, in Gasen weit voneinander entfernt.'),
  xt2: qt(B, 'Was passiert mit den Teilchen, wenn ein Stoff erwärmt wird?', ['*Sie bewegen sich schneller.', 'Sie werden größer.', 'Sie werden langsamer.'], 'Temperatur ist ein Maß für die Teilchenbewegung.'),
  xt3: qt(B, 'Wie heißt der Übergang von fest zu flüssig?', ['*Schmelzen', 'Verdampfen', 'Kondensieren'], 'Umgekehrt: Erstarren.'),
  xt4: qt(P, 'Trockeneis (festes CO₂) wird an der Luft direkt gasförmig. Wie heißt das?', ['*Sublimation', 'Kondensation', 'Resublimation'], 'Der umgekehrte Vorgang (gasförmig → fest) heißt Resublimation, z. B. Raureif.'),
  xt5: qt(P, 'Warum steigt die Temperatur von schmelzendem Eis nicht über 0 °C, obwohl man heizt?', ['*Die Energie wird gebraucht, um die Bindungen zwischen den Teilchen zu lösen (Schmelzwärme).', 'Weil das Thermometer kaputt ist.', 'Weil Eis keine Energie aufnimmt.'], 'Erst wenn alles geschmolzen ist, steigt die Temperatur weiter.'),
  xt4_k: qt(Kl, 'Warum verteilt sich ein Tropfen Tinte in heißem Wasser schneller als in kaltem?', ['*Die Teilchen bewegen sich im heißen Wasser schneller.', 'Weil heißes Wasser bunter ist.', 'Das stimmt gar nicht.'], 'Diese Verteilung heißt Diffusion.'),
  xt5_k: qt(Kl, 'Bei welcher Temperatur siedet Wasser (auf Meereshöhe)?', ['*100 °C', '0 °C', '50 °C'], 'Bei 0 °C gefriert es.'),
  // Strom 6 · Magnete & regenerative Energien
  xm1: qm(B, 'Welche Pole ziehen sich an?', ['*Nordpol und Südpol', 'Nordpol und Nordpol', 'Südpol und Südpol'], 'Gleiche Pole stoßen sich ab.'),
  xm2: qm(B, 'Welche Stoffe werden von einem Magneten angezogen?', ['*Eisen, Nickel und Cobalt', 'Kupfer und Aluminium', 'Holz und Glas'], 'Diese Stoffe heißen ferromagnetisch.'),
  xm3: qm(B, 'Welche Energiequellen sind regenerativ (erneuerbar)?', ['*Sonne, Wind, Wasser, Biomasse, Erdwärme', 'Kohle, Erdöl, Erdgas', 'Uran'], 'Sie stehen nach menschlichen Maßstäben unbegrenzt zur Verfügung.'),
  xm4: qm(P, 'Warum braucht ein Stromnetz mit viel Wind- und Solarstrom Speicher oder flexible Kraftwerke?', ['*Sonne und Wind schwanken – Erzeugung und Verbrauch müssen aber jederzeit gleich groß sein.', 'Weil Windstrom schlechter ist.', 'Braucht es nicht.'], 'Speicher: Batterien, Pumpspeicher, Wasserstoff; dazu Netzausbau und flexible Verbraucher.'),
  xm5: qm(P, 'Warum zeigt eine Kompassnadel nach Norden?', ['*Die Erde ist ein riesiger Magnet; der magnetische Südpol liegt nahe dem geografischen Nordpol.', 'Weil es dort kälter ist.', 'Weil Eisen nach Norden fließt.'], 'Darum zieht er den Nordpol der Kompassnadel an.'),
  xm4_k: qm(Kl, 'Was steckt in jedem Windrad-Generator?', ['*Magnete und Spulen – die Drehung erzeugt Strom (Induktion).', 'Eine große Batterie', 'Ein Dieselmotor'], 'Wie beim Fahrraddynamo.'),
  xm5_k: qm(Kl, 'Warum liefert eine Solaranlage nachts keinen Strom?', ['*Ohne Licht gibt es keine Energie für die Solarzellen.', 'Weil sie schläft.', 'Weil es kälter ist.'], 'Darum braucht man Speicher oder andere Quellen.'),
};
M.addQuestions(QS);

export const EXTRA = [
  { id: 'iresist', key: 'k_iresist', name: 'Pillen vom Markt', reward: 4200,
    giver: { name: 'Hygienearzt Dr. Tomás Ruiz', x: at('iresist').g[0], z: at('iresist').g[1], rot: 0, cols: COLS('#ffffff', '#c68e64', '#111111', '#1d3557'), o: { clipboard: true } },
    intro: ['Auf dem Flohmarkt verkauft jemand Antibiotika ohne Rezept – „gegen Erkältung, Grippe, alles!“. In der Klinik haben wir jetzt drei Patienten mit Keimen, gegen die fast nichts mehr hilft.',
      'Schnapp dir den Händler! Danach zeige ich dir im Labor, wie aus ein paar überlebenden Bakterien ein Problem für die ganze Stadt wird.'],
    startOpt: 'Ich schnapp ihn mir.',
    steps: [
      { x: at('iresist').s[0][0], z: at('iresist').s[0][1], sign: ['FLOHMARKT', 'Stand 13'], label: 'Händler stellen', goal: 'Stell den Pillen-Händler auf dem Flohmarkt',
        doc: 'Auf seinem Stand: Packungen mit Aufschriften. Wogegen hilft was?',
        pz: () => assign('Was hilft wogegen?', 'RÄTSEL · ANTIBIOTIKA', 'Ordne zu.', ['hilft gegen Bakterien', 'hilft nicht (Virus)'],
          kI() ? [['Antibiotikum bei Scharlach', 1], ['Antibiotikum bei Blasenentzündung', 1], ['Antibiotikum bei Grippe', 2], ['Antibiotikum bei Schnupfen', 2]]
            : [['Penicillin bei Streptokokken-Angina', 1], ['Antibiotikum bei bakterieller Lungenentzündung', 1], ['Antibiotikum bei Influenza', 2], ['Antibiotikum bei Corona-Infektion', 2], ['Antibiotikum bei Masern', 2]],
          'Richtig! Gegen Viren sind Antibiotika wirkungslos.', 'Scharlach wird von Bakterien ausgelöst.') },
      { x: at('iresist').s[1][0], z: at('iresist').s[1][1], sign: ['HYGIENE-LABOR', 'Klinikum'], label: 'Ins Hygiene-Labor', goal: 'Untersuche im Hygiene-Labor, wie Resistenzen entstehen',
        doc: 'Dr. Ruiz: „Wie entsteht ein resistenter Keim? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Resistenz entsteht', 'RÄTSEL · SELEKTION', 'Bring die Schritte in die richtige Reihenfolge.', kI()
          ? ['Unter vielen Bakterien sind zufällig ein paar widerstandsfähige', 'Das Antibiotikum tötet die empfindlichen', 'Die Behandlung wird zu früh abgebrochen', 'Die widerstandsfähigen vermehren sich', 'Jetzt hilft das Antibiotikum nicht mehr']
          : ['Spontane Mutation oder Resistenzgen auf einem Plasmid', 'Antibiotikum wirkt als Selektionsfaktor', 'Resistente überleben und vermehren sich', 'Weitergabe auch an andere Arten (horizontaler Gentransfer)', 'Resistente Population: Therapie versagt'],
          ['Die Bakterien gewöhnen sich mit Absicht an das Mittel'], 'Richtig!', 'Am Anfang steht die zufällige Variation.') },
    ],
    back: 'Wo kommen die Keime her?', backOpt: 'Vom Markt. Hören Sie zu …',
    quiz: { profi: ['xr1', 'xr2', 'xr3', 'xr4', 'xr5'], klein: ['xr1', 'xr2', 'xr3', 'xr4_k', 'xr5_k'] },
    outro: 'Der Händler ist angezeigt, seine Ware vernichtet. Die Patienten bekommen ein Reserveantibiotikum – und die Stadt startet eine Kampagne: Antibiotika nur mit Rezept, und dann bis zum Ende.',
    merk: { profi: ['Resistenz durch Mutation oder Plasmide; Antibiotika wirken als Selektionsfaktor.', 'Horizontaler Gentransfer verbreitet Resistenzgene auch zwischen Arten.',
      'MRSA & Co.: multiresistente Krankenhauskeime; Reserveantibiotika sparsam einsetzen.', 'Tiermast, Selbstmedikation, Therapieabbruch fördern Resistenzen.'],
    klein: ['Antibiotika helfen nur gegen Bakterien, nicht gegen Viren.', 'Immer so lange nehmen, wie verordnet.',
      'Reste in der Apotheke abgeben.', 'Händewaschen schützt vor Krankenhauskeimen.'] } },
  { id: 'evsynth', key: 'k_evsynth', name: 'Das Gen-Fitnessstudio', reward: 4200,
    giver: { name: 'Evolutionsbiologin Prof. Hana Sato', x: at('evsynth').g[0], z: at('evsynth').g[1], rot: 0, cols: COLS('#588157', '#f1c27d', '#111111', '#344e41'), o: { longHair: true } },
    intro: ['Das Studio „GeneGym“ verspricht: „Trainiere hier – und deine Kinder werden mit Muskeln geboren!“ Eltern zahlen 200 Dollar im Monat. Das ist Lamarck – seit über 100 Jahren widerlegt.',
      'Schleich dich in ihr Büro und hol die Werbeunterlagen. Danach zeige ich dir am Computer, was Populationen wirklich verändert.'],
    startOpt: 'Ich schleich mich rein.',
    steps: [
      { x: at('evsynth').s[0][0], z: at('evsynth').s[0][1], sign: ['GENEGYM', 'Fitness'], label: 'Unterlagen holen', goal: 'Schleich dich ins Büro von GeneGym',
        doc: 'Auf einem Poster: Aussagen von Lamarck, Darwin und der synthetischen Theorie. Ordne zu.',
        pz: () => assign('Wer sagt was?', 'RÄTSEL · EVOLUTIONSTHEORIEN', 'Ordne zu.', ['Lamarck', 'Darwin', 'synthetische Theorie'],
          kE() ? [['Erworbenes wird vererbt', 1], ['Die Giraffe streckt sich, darum wird ihr Hals länger', 1], ['Die Besten passen sich durch Selektion an', 2], ['Variation entsteht durch Mutation in den Genen', 3]]
            : [['Vererbung erworbener Eigenschaften', 1], ['Inneres Vervollkommnungsstreben', 1], ['Überproduktion, Variation, Selektion', 2], ['Survival of the fittest', 2], ['Mutation, Rekombination, Gendrift verändern den Genpool', 3], ['Population als Einheit der Evolution', 3]],
          'Richtig!', 'Die Vererbung erworbener Eigenschaften stammt von Lamarck.') },
      { x: at('evsynth').s[1][0], z: at('evsynth').s[1][1], sign: ['EVOLUTIONS-LAB', 'Uni Nice City'], label: 'Simulation starten', goal: 'Simuliere am Computer eine Population',
        doc: 'Prof. Sato: „Wie entsteht eine neue Art? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Von der Population zur Art', 'RÄTSEL · ARTBILDUNG', 'Bring die Schritte in die richtige Reihenfolge.', kE()
          ? ['Eine Population lebt zusammen', 'Ein Fluss oder Meer trennt sie', 'In jeder Gruppe entstehen andere Mutationen', 'Andere Umwelt – andere Selektion', 'Nach langer Zeit können sie sich nicht mehr fortpflanzen: zwei Arten']
          : ['Gemeinsamer Genpool', 'Geografische Isolation trennt Teilpopulationen', 'Mutation, Rekombination, Gendrift wirken getrennt', 'Unterschiedliche Selektion', 'Reproduktive Isolation: neue Arten'],
          ['Ein Tier entscheidet sich, eine neue Art zu werden'], 'Richtig!', 'Zuerst gibt es eine gemeinsame Population.') },
    ],
    back: 'Funktioniert das Gen-Training?', backOpt: 'Nein. Hören Sie zu …',
    quiz: { profi: ['xs1', 'xs2', 'xs3', 'xs4', 'xs5'], klein: ['xs1', 'xs2', 'xs3', 'xs4_k', 'xs5_k'] },
    outro: 'GeneGym musste die Werbung zurückziehen und das Geld erstatten. Trainieren lohnt sich trotzdem – nur eben für einen selbst, nicht für die Gene der Kinder.',
    merk: { profi: ['Synthetische Theorie: Darwin + Genetik + Populationsbiologie.', 'Evolutionsfaktoren: Mutation, Rekombination, Selektion, Gendrift, Isolation.',
      'Hardy-Weinberg: p² + 2pq + q² = 1 (ideale Population ohne Evolution).', 'Erworbene Eigenschaften werden nicht vererbt (gegen Lamarck).'],
    klein: ['Neue Merkmale entstehen durch Mutation.', 'Die Umwelt wählt aus (Selektion).',
      'Training verändert nicht die Gene der Kinder.', 'Getrennte Gruppen können zu neuen Arten werden.'] } },
  { id: 'owald', key: 'k_owald', name: 'Der Polarfuchs aus der Wüste', reward: 4200,
    giver: { name: 'Försterin Greta Holm', x: at('owald').g[0], z: at('owald').g[1], rot: 0, cols: COLS('#606c38', '#f1c27d', '#c9a46a', '#283618'), o: { longHair: true } },
    intro: ['Ein Privatzoo wirbt mit einem „Polarfuchs, der die Hitze liebt“. Auf dem Foto: riesige Ohren, sandfarbenes Fell. Das ist ein Fennek aus der Sahara – vermutlich illegal eingeführt.',
      'Der Zoo bringt das Tier gerade weg. Häng dich an den Transporter! Danach erkläre ich dir im Waldmuseum, warum Tiere im Norden anders gebaut sind als in der Wüste.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('owald').s[0][0], z: at('owald').s[0][1], sign: ['EXOTIC PETS', 'Privatzoo'], label: 'Transporter beschatten', goal: 'Beschatte den Transporter des Privatzoos',
        doc: 'Im Transporter: Kisten mit Waldtieren und -pflanzen. In welches Stockwerk gehören sie?',
        pz: () => assign('Stockwerke des Waldes', 'RÄTSEL · WALD', 'Ordne zu.', ['Boden/Moosschicht', 'Krautschicht', 'Strauchschicht', 'Baumschicht'],
          kO() ? [['Moos und Pilze', 1], ['Buschwindröschen', 2], ['Haselstrauch', 3], ['Buche', 4], ['Specht', 4]]
            : [['Regenwurm, Pilzgeflecht', 1], ['Moos', 1], ['Farn, Buschwindröschen', 2], ['Holunder, Brombeere', 3], ['Eiche, Buche', 4], ['Eichhörnchen, Specht', 4]],
          'Richtig!', 'Moos wächst ganz unten.') },
      { x: at('owald').s[1][0], z: at('owald').s[1][1], sign: ['WALDMUSEUM', 'Naturkunde'], label: 'Ins Waldmuseum', goal: 'Vergleiche im Waldmuseum Tiere aus kalten und warmen Gebieten',
        doc: 'Greta: „Was passiert mit dem Laub im Wald? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Vom Blatt zum Humus', 'RÄTSEL · ZERSETZER', 'Bring die Schritte in die richtige Reihenfolge.', kO()
          ? ['Im Herbst fallen die Blätter', 'Regenwürmer und Asseln zerkleinern sie', 'Pilze und Bakterien zersetzen die Reste', 'Es entsteht Humus mit Nährstoffen', 'Pflanzen nehmen die Nährstoffe auf']
          : ['Laubfall: organische Substanz', 'Erstzersetzer (Asseln, Regenwürmer) zerkleinern', 'Mikroorganismen und Pilze mineralisieren', 'Mineralstoffe im Boden', 'Aufnahme durch Produzenten – Kreislauf geschlossen'],
          ['Die Blätter fliegen zurück an den Baum'], 'Richtig!', 'Zuerst fallen die Blätter.') },
    ],
    back: 'Ist es ein Polarfuchs?', backOpt: 'Ein Fennek. Hören Sie zu …',
    quiz: { profi: ['xw1', 'xw2', 'xw3', 'xw4', 'xw5'], klein: ['xw1', 'xw2', 'xw3', 'xw4_k', 'xw5_k'] },
    outro: 'Der Fennek ist beschlagnahmt und kommt in eine Auffangstation. Der Zoo zahlt eine hohe Strafe wegen illegaler Einfuhr – und muss seine Tierschilder korrigieren.',
    merk: { profi: ['Waldstockwerke: Moos-, Kraut-, Strauch-, Baumschicht; Licht nimmt nach unten ab.', 'Bergmannsche Regel: verwandte Endotherme sind in kalten Gebieten größer (kleineres O/V-Verhältnis).',
      'Allensche Regel: kürzere Körperanhänge (Ohren, Schwanz) in kalten Gebieten.', 'Regeln mit Ausnahmen – Wärmehaushalt ist nur ein Faktor.'],
    klein: ['Der Wald hat Stockwerke: Moos, Kraut, Strauch, Baum.', 'Zersetzer machen aus Laub Humus.',
      'Tiere in der Kälte: größer, kleine Ohren.', 'Tiere in der Wärme: kleiner, große Ohren.'] } },
  { id: 'scalvin', key: 'k_scalvin', name: 'Das grüne Licht', reward: 4200,
    giver: { name: 'Gärtnermeister Ravi Patel', x: at('scalvin').g[0], z: at('scalvin').g[1], rot: 0, cols: COLS('#52b788', '#8d5524', '#111111', '#2d6a4f'), o: {} },
    intro: ['Ein Händler hat allen Gewächshäusern der Stadt teure „Super-Wachstums-Lampen“ verkauft – mit grünem Licht! „Pflanzen sind grün, also lieben sie Grün.“ Seitdem wächst bei uns kaum noch etwas.',
      'Hol ein paar Lampen aus seinem Lager als Beweis. Danach testen wir im Labor, welches Licht Pflanzen wirklich brauchen.'],
    startOpt: 'Ich hol die Lampen.',
    steps: [
      { x: at('scalvin').s[0][0], z: at('scalvin').s[0][1], sign: ['MEGA GROW', 'Lampenlager'], label: 'Lampen holen', goal: 'Hol drei Lampen aus dem Lager von Mega Grow',
        doc: 'An der Wand: Notizen zur Fotosynthese. Was gehört wohin?',
        pz: () => assign('Teilschritte', 'RÄTSEL · FOTOSYNTHESE', 'Ordne zu.', kS() ? ['braucht die Pflanze', 'gibt die Pflanze ab / stellt her'] : ['Lichtreaktion (Thylakoide)', 'Calvin-Zyklus (Stroma)'],
          kS() ? [['Licht', 1], ['Wasser', 1], ['Kohlenstoffdioxid', 1], ['Sauerstoff', 2], ['Zucker', 2]]
            : [['Fotolyse des Wassers', 1], ['O₂ wird frei', 1], ['ATP und NADPH entstehen', 1], ['CO₂-Fixierung durch RuBisCO', 2], ['Reduktion zu Zucker (G3P)', 2], ['Regeneration von RuBP', 2]],
          'Richtig!', kS() ? 'Licht braucht die Pflanze.' : 'Die Wasserspaltung gehört zur Lichtreaktion.') },
      { x: at('scalvin').s[1][0], z: at('scalvin').s[1][1], sign: ['PFLANZENLABOR', 'Botanik'], label: 'Ins Pflanzenlabor', goal: 'Teste im Pflanzenlabor verschiedene Lichtfarben',
        doc: 'Ravi: „Wie läuft der Calvin-Zyklus ab? Bring es in die richtige Reihenfolge.“',
        pz: () => order(kS() ? 'Vom Licht zum Zucker' : 'Der Calvin-Zyklus', 'RÄTSEL · ABLAUF', 'Bring die Schritte in die richtige Reihenfolge.', kS()
          ? ['Licht trifft auf das Blatt', 'Chlorophyll fängt die Lichtenergie ein', 'Wasser wird gespalten, Sauerstoff entweicht', 'Mit der Energie wird CO₂ eingebaut', 'Es entsteht Zucker']
          : ['Lichtreaktion liefert ATP und NADPH', 'Fixierung: CO₂ + RuBP → 2 × 3-Phosphoglycerat', 'Reduktion mit ATP und NADPH zu G3P', 'Ein Teil des G3P → Glucose', 'Regeneration von RuBP mit ATP'],
          ['Zucker wird zu Licht'], 'Richtig!', 'Zuerst braucht es Lichtenergie.') },
    ],
    back: 'Ist grünes Licht gut?', backOpt: 'Das schlechteste. Hören Sie zu …',
    quiz: { profi: ['xc1', 'xc2', 'xc3', 'xc4', 'xc5'], klein: ['xc1', 'xc2', 'xc3', 'xc4_k', 'xc5_k'] },
    outro: 'Die grünen Lampen sind ausgetauscht – jetzt leuchten die Gewächshäuser rot-blau, und die Tomaten wachsen wieder. Der Händler muss allen das Geld zurückzahlen.',
    merk: { profi: ['Lichtreaktion (Thylakoide): Fotolyse, O₂, ATP, NADPH.', 'Calvin-Zyklus (Stroma): CO₂-Fixierung (RuBisCO), Reduktion, Regeneration.',
      'Wirkungsspektrum: Maxima im Blau und Rot (Engelmann-Versuch); Grün wird reflektiert.', 'Chromatografie: Chlorophyll a, b, Carotinoide.'],
    klein: ['Fotosynthese: Licht + Wasser + CO₂ → Zucker + Sauerstoff.', 'Sie findet in den Chloroplasten statt.',
      'Rotes und blaues Licht wirken am besten, grünes am schlechtesten.', 'Blätter enthalten mehrere Farbstoffe.'] } },
  { id: 'ateilchen', key: 'k_ateilchen', name: 'Die Trockeneis-Bande', reward: 3800,
    giver: { name: 'Fischhändlerin Rosa Moreno', x: at('ateilchen').g[0], z: at('ateilchen').g[1], rot: 0, cols: COLS('#90e0ef', '#c68e64', '#111111', '#0077b6'), o: { longHair: true } },
    intro: ['Jemand klaut nachts mein Trockeneis – kistenweise. Ohne Eis verdirbt mein Fisch. Und am Hafen qualmt es seltsam weiß aus einem Lagerhaus.',
      'Da läuft gerade einer mit einer dampfenden Kiste weg. Schnapp ihn dir! Danach erklärt dir jemand an der Uni, warum Trockeneis „qualmt“, aber nie nass wird.'],
    startOpt: 'Ich schnapp ihn mir.',
    steps: [
      { x: at('ateilchen').s[0][0], z: at('ateilchen').s[0][1], sign: ['FISCHMARKT', 'Kühlhaus'], label: 'Dieb stellen', goal: 'Schnapp dir den Trockeneis-Dieb',
        doc: 'In der Kiste: ein Zettel zu Aggregatzuständen. Ordne zu.',
        pz: () => assign('Teilchen und Zustände', 'RÄTSEL · TEILCHENMODELL', 'Ordne zu.', ['fest', 'flüssig', 'gasförmig'],
          kT() ? [['Teilchen dicht und geordnet', 1], ['Eiswürfel', 1], ['Teilchen dicht, aber verschiebbar', 2], ['Wasser im Glas', 2], ['Teilchen weit auseinander', 3], ['Wasserdampf', 3]]
            : [['feste Form, festes Volumen', 1], ['Teilchen schwingen am Gitterplatz', 1], ['festes Volumen, keine feste Form', 2], ['nimmt jeden Raum ein, komprimierbar', 3], ['Teilchen bewegen sich frei und schnell', 3], ['Kohlenstoffdioxid bei Raumtemperatur', 3]],
          'Richtig!', 'Im Eiswürfel sind die Teilchen geordnet.') },
      { x: at('ateilchen').s[1][0], z: at('ateilchen').s[1][1], sign: ['PHYSIK-INSTITUT', 'Wärmelehre'], label: 'Ins Physik-Institut', goal: 'Untersuche im Physik-Institut das Teilchenmodell',
        doc: 'Der Physiker: „Was passiert beim Erhitzen eines Eiswürfels? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Vom Eis zum Dampf', 'RÄTSEL · ZUSTANDSÄNDERUNG', 'Bring die Schritte in die richtige Reihenfolge.', kT()
          ? ['Eis bei −10 °C', 'Eis erwärmt sich auf 0 °C', 'Eis schmilzt zu Wasser', 'Wasser erwärmt sich auf 100 °C', 'Wasser verdampft']
          : ['Feststoff: Teilchen schwingen schneller', 'Schmelzpunkt: Energie löst das Gitter (T bleibt konstant)', 'Flüssigkeit erwärmt sich', 'Siedepunkt: Verdampfungswärme (T bleibt konstant)', 'Gas: Teilchen bewegen sich frei'],
          ['Dampf wird von selbst zu Eis, wenn man heizt'], 'Richtig!', 'Am Anfang ist das Eis kalt.') },
    ],
    back: 'Wozu das Trockeneis?', backOpt: 'Nebel-Show. Hören Sie zu …',
    quiz: { profi: ['xt1', 'xt2', 'xt3', 'xt4', 'xt5'], klein: ['xt1', 'xt2', 'xt3', 'xt4_k', 'xt5_k'] },
    outro: 'Die Bande hat mit meinem Trockeneis Nebel für illegale Partys im Lagerhaus gemacht – in einem geschlossenen Raum gefährlich, weil CO₂ die Luft verdrängt. Die Partys sind vorbei, mein Eis ist zurück.',
    merk: { profi: ['Teilchenmodell: fest (Gitter), flüssig (verschiebbar), gasförmig (frei, große Abstände).', 'Temperatur ~ mittlere Bewegungsenergie der Teilchen.',
      'Schmelz- und Verdampfungswärme: Temperatur bleibt während der Umwandlung konstant.', 'Sublimation (fest → gas) / Resublimation (gas → fest), z. B. Trockeneis −78 °C.'],
    klein: ['Alle Stoffe bestehen aus winzigen Teilchen.', 'Wärmer = Teilchen bewegen sich schneller.',
      'Schmelzen, Verdampfen, Kondensieren, Erstarren.', 'Wasser: gefriert bei 0 °C, siedet bei 100 °C.'] } },
  { id: 'emagnet', key: 'k_emagnet', name: 'Der Windpark-Saboteur', reward: 4500,
    giver: { name: 'Energieberaterin Ingrid Svensson', x: at('emagnet').g[0], z: at('emagnet').g[1], rot: 0, cols: COLS('#ffd23f', '#f1c27d', '#e9c46a', '#1d3557'), o: { longHair: true, clipboard: true } },
    intro: ['Jemand legt nachts starke Magnete an die Messfühler unseres neuen Windparks – die Anzeigen spielen verrückt, die Anlagen schalten ab. Und dann heißt es in der Zeitung: „Windkraft funktioniert nicht!“',
      'Schleich dich in die Steuerzentrale und finde die Magnete. Danach planen wir zusammen, wie Nice City mit Sonne und Wind zuverlässig versorgt wird.'],
    startOpt: 'Ich schleich mich rein.',
    steps: [
      { x: at('emagnet').s[0][0], z: at('emagnet').s[0][1], sign: ['WINDPARK', 'Steuerzentrale'], label: 'Magnete finden', goal: 'Schleich dich in die Steuerzentrale des Windparks',
        doc: 'Auf dem Tisch des Saboteurs: Magnete und Notizen. Ordne zu.',
        pz: () => assign('Magnetismus', 'RÄTSEL · MAGNETE', 'Ordne zu.', ['zieht an / wird angezogen', 'stößt ab', 'keine Wirkung'],
          kM() ? [['Nordpol und Südpol', 1], ['Magnet und Eisennagel', 1], ['Nordpol und Nordpol', 2], ['Magnet und Kupfermünze', 3], ['Magnet und Holz', 3]]
            : [['N – S', 1], ['Magnet – Nickel', 1], ['S – S', 2], ['Magnet – Aluminium (ruhend)', 3], ['Magnet – Glas', 3], ['Erdmagnetischer Südpol – Nordpol der Kompassnadel', 1]],
          'Richtig!', 'Ungleiche Pole ziehen sich an.') },
      { x: at('emagnet').s[1][0], z: at('emagnet').s[1][1], sign: ['STADTWERKE', 'Netzleitstelle'], label: 'Zur Netzleitstelle', goal: 'Plane in der Netzleitstelle einen Tag mit Sonne und Wind',
        doc: 'Ingrid: „Wie kommt Windstrom in deine Steckdose? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Vom Wind zur Steckdose', 'RÄTSEL · WINDKRAFT', 'Bring die Schritte in die richtige Reihenfolge.', kM()
          ? ['Wind dreht die Rotorblätter', 'Die Welle dreht Magnete im Generator', 'In den Spulen entsteht Strom', 'Ein Transformator erhöht die Spannung', 'Über Leitungen kommt der Strom in die Stadt']
          : ['Bewegungsenergie des Windes treibt den Rotor', 'Rotor dreht Generator (Magnetfeld ändert sich in Spulen)', 'Induktion: Wechselspannung', 'Trafo: Hochspannung für geringe Leitungsverluste', 'Verteilung, Abspannen auf 230 V'],
          ['Der Strom weht mit dem Wind in die Stadt'], 'Richtig!', 'Zuerst dreht der Wind den Rotor.') },
    ],
    back: 'Funktioniert Windkraft?', backOpt: 'Ja. Hören Sie zu …',
    quiz: { profi: ['xm1', 'xm2', 'xm3', 'xm4', 'xm5'], klein: ['xm1', 'xm2', 'xm3', 'xm4_k', 'xm5_k'] },
    outro: 'Der Saboteur arbeitete für einen alten Kohlekraftwerksbetreiber. Die Magnete sind entfernt, die Messfühler abgeschirmt – und der Windpark läuft. Du hast alle Kapitel der Energieversorgung geschafft!',
    merk: { profi: ['Magnetpole: gleichnamige stoßen ab, ungleichnamige ziehen an; ferromagnetisch: Fe, Ni, Co.', 'Erdmagnetfeld: magnetischer Südpol nahe dem geografischen Nordpol.',
      'Regenerative Energien: Sonne, Wind, Wasser, Biomasse, Geothermie.', 'Schwankende Erzeugung → Speicher, Netzausbau, flexible Verbraucher, Back-up-Kraftwerke.'],
    klein: ['Nord und Süd ziehen sich an, gleiche Pole stoßen sich ab.', 'Magnete ziehen Eisen, Nickel und Cobalt an.',
      'Sonne, Wind und Wasser sind erneuerbar.', 'Nachts und bei Flaute braucht man Speicher.'] } },
];
