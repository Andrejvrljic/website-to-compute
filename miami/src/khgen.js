// Akte Humangenetik (Biologie, VISION BIO-GEN-STB, BIO-GEN-KAR, BIO-GEN-INT, BIO-GEN-MUT; Profi Oberstufe, Klein Kl. 9/10)
// Krimi-Stil: falscher Erbe, Fake-Gentest-Labor, Wundersamen-Betrug, Wunderheiler. Menschen mit Erbkrankheiten oder Trisomie sind nie die „Bösen“ – die Betrüger sind es.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Humangenetik', 'hgen'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('hgen');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Stammbäume
  hghs1: q(B, 'Im Stammbaum: Zwei gesunde Eltern haben ein krankes Kind. Was folgt daraus?', ['*Das Merkmal wird rezessiv vererbt – beide Eltern sind Überträger.', 'Das Merkmal ist dominant.', 'Das Kind wurde vertauscht.'], 'Gesunde Überträger (Aa) können zusammen ein Kind aa bekommen – mit 25 % Wahrscheinlichkeit.'),
  hghs2: q(B, 'Was bedeutet ein ausgefülltes Quadrat im Stammbaum?', ['*Ein Mann, der das Merkmal zeigt', 'Eine Frau mit dem Merkmal', 'Ein verstorbener Mann'], 'Quadrat = männlich, Kreis = weiblich, ausgefüllt = Merkmalsträger.'),
  hghs3: q(B, 'Ein Merkmal tritt in jeder Generation auf, jedes betroffene Kind hat einen betroffenen Elternteil. Welcher Erbgang ist wahrscheinlich?', ['*dominant', 'rezessiv', 'gar keiner'], 'Dominante Merkmale überspringen keine Generation.'),
  hghs4: q(P, 'Woran erkennt man einen X-chromosomal-rezessiven Erbgang?', ['*Vor allem Männer sind betroffen; ein betroffener Vater vererbt das Merkmal nie an seine Söhne.', 'Nur Frauen sind betroffen.', 'Beide Geschlechter gleich häufig, jede Generation.'], 'Männer haben nur ein X-Chromosom (hemizygot), Söhne bekommen vom Vater das Y. Beispiel: Rot-Grün-Sehschwäche.'),
  hghs5: q(P, 'Zwei Eltern mit Blutgruppe 0 haben angeblich ein Kind mit Blutgruppe AB. Was sagt die Genetik?', ['*Unmöglich – Eltern 00 und 00 können nur Kinder 00 bekommen.', 'Möglich, mit 25 %.', 'Möglich, wenn die Großeltern AB haben.'], 'Solche Ausschlüsse nutzte man früher bei Vaterschaftsfragen.'),
  hghs4_k: q(Kl, 'Was ist ein „Überträger“ (Konduktor) einer Erbkrankheit?', ['*Jemand, der die Anlage trägt, aber selbst gesund ist', 'Jemand, der krank ist', 'Ein Arzt'], 'Überträger haben eine gesunde und eine veränderte Genvariante (mischerbig).'),
  hghs5_k: q(Kl, 'Warum sind von der Rot-Grün-Sehschwäche viel mehr Jungen betroffen?', ['*Das Gen liegt auf dem X-Chromosom – Jungen haben nur eins.', 'Weil Jungen mehr am Handy sind.', 'Zufall.'], 'Mädchen haben zwei X-Chromosomen; ein gesundes X gleicht das veränderte aus.'),
  // 2 · Karyogramm
  hghk1: q(B, 'Wie viele Chromosomen hat eine normale menschliche Körperzelle?', ['*46 (23 Paare)', '23', '48'], '22 Paare Autosomen und 1 Paar Gonosomen (XX oder XY).'),
  hghk2: q(B, 'Was ist ein Karyogramm?', ['*Eine geordnete Darstellung aller Chromosomen einer Zelle, sortiert nach Größe und Form', 'Ein Stammbaum', 'Ein DNA-Strang'], 'Man fotografiert Chromosomen in der Metaphase der Mitose und sortiert sie paarweise.'),
  hghk3: q(B, 'Bei Trisomie 21 (Down-Syndrom) …', ['*… ist das Chromosom 21 dreimal statt zweimal vorhanden.', '… fehlt das Chromosom 21.', '… ist ein Gen auf Chromosom 21 mutiert.'], 'Menschen mit Down-Syndrom haben 47 Chromosomen. Viele leben mit Unterstützung ein selbstbestimmtes Leben.'),
  hghk4: q(P, 'Wie entsteht eine Trisomie meistens?', ['*Durch Non-Disjunction: Chromosomen trennen sich in der Meiose nicht, eine Keimzelle hat eines zu viel.', 'Durch Strahlung nach der Geburt.', 'Durch Ansteckung.'], 'Die Wahrscheinlichkeit steigt mit dem Alter der Mutter.'),
  hghk5: q(P, 'Was kann ein Karyogramm NICHT zeigen?', ['*Punktmutationen in einzelnen Genen, z. B. bei Mukoviszidose', 'Zahl der Chromosomen', 'Das chromosomale Geschlecht'], 'Dafür braucht man eine DNA-Analyse (Sequenzierung).'),
  hghk4_k: q(Kl, 'Welche Gonosomen hat ein Mann?', ['*X und Y', 'X und X', 'Y und Y'], 'Frauen: XX, Männer: XY.'),
  hghk5_k: q(Kl, 'Was ist ein Chromosom?', ['*Ein dicht aufgewickelter DNA-Faden mit vielen Genen', 'Ein Zellorganell für Energie', 'Ein Blutkörperchen'], 'Vor der Teilung sieht man Chromosomen im Mikroskop als X-förmige Gebilde.'),
  // 3 · Intermediärer Erbgang
  hghw1: q(B, 'Rot blühende × weiß blühende Wunderblume ergibt nur rosa Blüten. Wie nennt man diesen Erbgang?', ['*intermediär (unvollständig dominant)', 'dominant-rezessiv', 'X-chromosomal'], 'Keine Anlage setzt sich ganz durch – die Mischerbigen zeigen eine Zwischenform.'),
  hghw2: q(B, 'Man kreuzt rosa × rosa Wunderblumen. Welches Verhältnis erwartest du?', ['*1 rot : 2 rosa : 1 weiß', '3 rosa : 1 weiß', 'Nur rosa'], 'Mendels Spaltungsregel – beim intermediären Erbgang sieht man den Genotyp direkt an der Farbe.'),
  hghw3: q(B, 'Warum kann man „reinerbig rosa“ Samen gar nicht verkaufen?', ['*Rosa ist immer mischerbig (rw) – die Nachkommen spalten auf.', 'Weil rosa verboten ist.', 'Weil rosa selten ist.'], 'Der Händler verspricht etwas biologisch Unmögliches.'),
  hghw4: q(P, 'Worin unterscheidet sich Kodominanz von intermediärer Vererbung?', ['*Bei Kodominanz werden beide Merkmale voll ausgeprägt (z. B. Blutgruppe AB), nicht gemischt.', 'Es gibt keinen Unterschied.', 'Kodominanz betrifft nur Pflanzen.'], 'Wunderblume: Mischfarbe rosa; Blutgruppe AB: beide Antigene A und B vollständig.'),
  hghw5: q(P, 'Wie viel Prozent der Nachkommen aus rosa × weiß sind rosa?', ['*50 %', '25 %', '75 %'], 'rw × ww → 1 rw : 1 ww.'),
  hghw4_k: q(Kl, 'Wer entdeckte die Vererbungsregeln an Erbsen?', ['*Gregor Mendel', 'Charles Darwin', 'Robert Koch'], 'Mendel war Mönch und experimentierte im Klostergarten.'),
  hghw5_k: q(Kl, 'Was bedeutet „reinerbig“?', ['*Beide Genvarianten (Allele) für ein Merkmal sind gleich.', 'Das Tier ist sauber.', 'Das Merkmal ist dominant.'], 'Reinerbig: rr oder ww. Mischerbig: rw.'),
  // 4 · Mutationen & Mukoviszidose
  hghm1: q(B, 'Was ist eine Mutation?', ['*Eine dauerhafte Veränderung der Erbinformation', 'Eine Krankheit durch Viren', 'Ein besonders starkes Merkmal'], 'Mutationen können ein Gen, ein ganzes Chromosom oder die Chromosomenzahl betreffen.'),
  hghm2: q(B, 'Mukoviszidose wird autosomal-rezessiv vererbt. Beide Eltern sind gesunde Überträger. Wie groß ist das Risiko für ein Kind?', ['*25 %', '50 %', '100 %'], 'Aa × Aa → 1 AA : 2 Aa : 1 aa.'),
  hghm3: q(B, 'Was passiert bei Mukoviszidose im Körper?', ['*Schleim in Lunge und Verdauungsorganen ist sehr zäh.', 'Die Knochen werden weich.', 'Das Blut gerinnt nicht.'], 'Darum brauchen Betroffene täglich Inhalationen, Physiotherapie und Enzyme zum Essen. Neue Medikamente helfen vielen sehr.'),
  hghm4: q(P, 'Welche Ursache hat Mukoviszidose auf molekularer Ebene?', ['*Ein defektes CFTR-Kanalprotein für Chlorid-Ionen – häufig durch die Deletion ΔF508', 'Zu viel Insulin', 'Ein zusätzliches Chromosom'], 'Weniger Chlorid- und damit Wasserausstrom → zäher Schleim; im Schweiß bleibt dagegen viel Salz.'),
  hghm5: q(P, 'Welche Mutation verschiebt das Leseraster?', ['*Insertion oder Deletion einer einzelnen Base', 'Austausch einer Base gegen eine andere', 'Eine stumme Mutation'], 'Ab der Stelle werden alle Tripletts falsch gelesen. ΔF508 fehlen drei Basen – das Raster bleibt, eine Aminosäure fehlt.'),
  hghm4_k: q(Kl, 'Wie stellt man Mukoviszidose oft fest?', ['*Mit dem Schweißtest – der Schweiß ist sehr salzig.', 'Mit einem Sehtest.', 'Am Haar.'], 'Heute wird auch beim Neugeborenen-Screening getestet.'),
  hghm5_k: q(Kl, 'Kann man sich mit Mukoviszidose anstecken?', ['*Nein – sie ist angeboren und erblich.', 'Ja, beim Händeschütteln.', 'Ja, durch Husten.'], 'Erbkrankheiten sind nicht ansteckend.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const HGEN = [
  { id: 'hgstamm', key: 'k_hgstamm', name: 'Der falsche Erbe', reward: 3600,
    giver: { name: 'Notarin Dr. Vera Lindqvist', x: at('hgstamm').g[0], z: at('hgstamm').g[1], rot: 0, cols: COLS('#1d3557', '#f1c27d', '#e9c46a', '#14213d'), o: { longHair: true } },
    intro: ['Der Reeder Don Alvarez ist gestorben und hat 40 Millionen hinterlassen. Jetzt taucht ein gewisser „Rico Alvarez“ auf und behauptet, sein verschollener Sohn zu sein.',
      'Ein DNA-Test wird abgelehnt – aber die Familie Alvarez hat eine auffällige erbliche Eigenschaft. Schnapp dir Rico, wenn er abhaut, und dann schauen wir uns den Stammbaum an.'],
    startOpt: 'Ich schnapp ihn mir.',
    steps: [
      { x: at('hgstamm').s[0][0], z: at('hgstamm').s[0][1], sign: ['HAFENBAR', 'Rico'], label: 'Rico stellen', goal: 'Stell Rico in der Hafenbar',
        doc: 'Rico hat eine Mappe dabei: „Stammbaum lesen für Anfänger“. Ordne die Symbole zu.',
        pz: () => assign('Stammbaum-Symbole', 'RÄTSEL · STAMMBAUM', 'Was bedeutet das Symbol?', ['männlich', 'weiblich', 'Beziehung / Abstammung'],
          kl() ? [['Quadrat', 1], ['Kreis', 2], ['waagerechte Linie zwischen zwei Personen', 3], ['senkrechte Linie zu den Kindern', 3], ['ausgefülltes Quadrat', 1]]
            : [['ausgefülltes Quadrat', 1], ['halb gefüllter Kreis (Konduktorin)', 2], ['Doppellinie (Verwandtenehe)', 3], ['Geschwisterlinie', 3], ['Quadrat mit Schrägstrich (verstorben)', 1], ['Kreis', 2]],
          'Richtig! Jetzt kannst du Stammbäume lesen.', 'Quadrat = männlich.') },
      { x: at('hgstamm').s[1][0], z: at('hgstamm').s[1][1], sign: ['NOTARIAT', 'Lindqvist'], label: 'Stammbaum prüfen', goal: 'Prüf im Notariat den Stammbaum der Alvarez',
        doc: 'Die Notarin: „Wie geht man vor, um einen Erbgang aus dem Stammbaum zu bestimmen?“',
        pz: () => order('Erbgang bestimmen', 'RÄTSEL · VORGEHEN', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Betroffene Personen im Stammbaum suchen', 'Schauen: Haben gesunde Eltern ein betroffenes Kind?', 'Wenn ja: rezessiv', 'Schauen: Sind fast nur Männer betroffen?', 'Erbgang festlegen und Genotypen eintragen']
          : ['Merkmalsträger markieren', 'Gesunde Eltern mit betroffenem Kind? → rezessiv, sonst Dominanz prüfen', 'Geschlechterverteilung prüfen (X-chromosomal?)', 'Ausschlusskriterien testen, z. B. Vater → Sohn', 'Genotypen aller Personen ableiten'],
          ['Die Haarfarbe der Notarin bestimmen'], 'Richtig! So geht man systematisch vor.', 'Zuerst die Merkmalsträger.') },
    ],
    back: 'Ist Rico der Sohn?', backOpt: 'Unmöglich. Hören Sie zu …',
    quiz: { profi: ['hghs1', 'hghs2', 'hghs3', 'hghs4', 'hghs5'], klein: ['hghs1', 'hghs2', 'hghs3', 'hghs4_k', 'hghs5_k'] },
    outro: 'Der Stammbaum beweist: Rico kann nicht der Sohn sein. Er hat gestanden – ein Betrüger mit gefälschten Papieren. Das Erbe geht an die Stiftung, die Don Alvarez gegründet hat.',
    after: () => K.askTrack('hgen'),
    merk: { profi: ['Stammbaum: Quadrat ♂, Kreis ♀, ausgefüllt = Merkmalsträger, halb gefüllt = Überträger.', 'Autosomal-rezessiv: gesunde Eltern können betroffene Kinder haben; überspringt Generationen.',
      'Autosomal-dominant: jede Generation, jeder Betroffene hat einen betroffenen Elternteil.', 'X-chromosomal-rezessiv: v. a. Männer betroffen, keine Vater-Sohn-Vererbung (z. B. Rot-Grün-Sehschwäche, Bluterkrankheit).'],
    klein: ['Im Stammbaum: Quadrat = Mann, Kreis = Frau, ausgefüllt = hat das Merkmal.', 'Rezessiv: Gesunde Eltern können ein betroffenes Kind bekommen.',
      'Dominant: Das Merkmal tritt in jeder Generation auf.', 'Überträger tragen die Anlage, sind aber selbst gesund.'] } },
  { id: 'hgkaryo', key: 'k_hgkaryo', name: 'Das Fake-Gen-Labor', reward: 3800,
    giver: { name: 'Humangenetikerin Dr. Amara Osei', x: at('hgkaryo').g[0], z: at('hgkaryo').g[1], rot: 0, cols: COLS('#ffffff', '#8d5524', '#111111', '#2b2d42'), o: { clipboard: true } },
    intro: ['Ein Online-Labor namens „GenoMagic“ verkauft für 499 Dollar Chromosomen-Tests – mit Ergebnissen, die ich für erfunden halte. Werdende Eltern bekommen Angst gemacht, andere werden in falscher Sicherheit gewiegt.',
      'Schleich dich in ihr Büro und hol Beweise. Danach legst du in meinem Labor ein echtes Karyogramm – dann siehst du, was die gefälscht haben.'],
    startOpt: 'Ich hol die Beweise.',
    steps: [
      { x: at('hgkaryo').s[0][0], z: at('hgkaryo').s[0][1], sign: ['GENOMAGIC', 'Ihr Gen-Horoskop'], label: 'Beweise holen', goal: 'Schleich dich ins Büro von GenoMagic',
        doc: 'Auf dem Schreibtisch: ein Werbeflyer. Was davon kann ein Karyogramm wirklich zeigen?',
        pz: () => assign('Was zeigt ein Karyogramm?', 'RÄTSEL · KARYOGRAMM', 'Ordne zu.', ['zeigt es', 'zeigt es nicht'],
          kl() ? [['Anzahl der Chromosomen', 1], ['ob Junge oder Mädchen (XX/XY)', 1], ['ein Chromosom zu viel', 1], ['Charakter und Talente', 2], ['Lieblingsessen', 2]]
            : [['Chromosomenzahl (z. B. Trisomie)', 1], ['Gonosomen XX/XY', 1], ['große Strukturveränderungen, z. B. Translokation', 1], ['Punktmutation im CFTR-Gen', 2], ['Intelligenz und Charakter', 2], ['„Ihr ideales Sternzeichen“', 2]],
          'Richtig! GenoMagic verspricht viel, was gar nicht geht.', 'Die Zahl der Chromosomen sieht man.') },
      { x: at('hgkaryo').s[1][0], z: at('hgkaryo').s[1][1], sign: ['GENETIK-LABOR', 'Uniklinik'], label: 'Karyogramm legen', goal: 'Leg im Genetik-Labor ein echtes Karyogramm',
        doc: 'Dr. Osei: „Wie entsteht ein Karyogramm? Bring die Schritte in die richtige Reihenfolge.“',
        pz: () => order('Ein Karyogramm erstellen', 'RÄTSEL · LABOR', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Blut abnehmen', 'Weiße Blutzellen zur Teilung anregen', 'Teilung stoppen, wenn die Chromosomen gut sichtbar sind', 'Chromosomen anfärben und fotografieren', 'Chromosomen nach Größe paarweise ordnen']
          : ['Lymphozyten aus Blut kultivieren', 'Mitose stimulieren, mit Colchicin in der Metaphase stoppen', 'Zellen in hypotoner Lösung platzen lassen', 'Chromosomen anfärben (Bandenmuster)', 'Nach Größe, Centromerlage und Banden paarweise ordnen'],
          ['Chromosomen mit der Pinzette aus dem Blut fischen'], 'Richtig! So arbeitet ein echtes Labor.', 'Zuerst braucht man Zellen.') },
    ],
    back: 'Was haben sie gefälscht?', backOpt: 'Alles. Hören Sie zu …',
    quiz: { profi: ['hghk1', 'hghk2', 'hghk3', 'hghk4', 'hghk5'], klein: ['hghk1', 'hghk2', 'hghk3', 'hghk4_k', 'hghk5_k'] },
    outro: 'GenoMagic hat für alle Kunden dasselbe Bild verschickt – nur den Namen geändert. Die Seite ist abgeschaltet, die Kunden bekommen ihr Geld zurück. Echte Beratung gibt es bei Humangenetikern.',
    merk: { profi: ['Mensch: 46 Chromosomen = 22 Autosomenpaare + Gonosomen (XX bzw. XY).', 'Karyogramm: Metaphase-Chromosomen nach Größe, Centromer und Bandenmuster geordnet.',
      'Numerische Aberration durch Non-Disjunction in der Meiose, z. B. Trisomie 21 (47,XX,+21), Turner (45,X), Klinefelter (47,XXY).', 'Punktmutationen sind im Karyogramm nicht sichtbar → DNA-Analyse.'],
    klein: ['Der Mensch hat 46 Chromosomen, also 23 Paare.', 'Frauen haben XX, Männer XY.',
      'Bei Trisomie 21 ist das Chromosom 21 dreimal da.', 'Ein Karyogramm zeigt die Chromosomen geordnet – aber nicht Charakter oder Talente.'] } },
  { id: 'hgerb', key: 'k_hgerb', name: 'Die rosa Wundersamen', reward: 3400,
    giver: { name: 'Gärtnerin Mei Tanaka', x: at('hgerb').g[0], z: at('hgerb').g[1], rot: 0, cols: COLS('#ffafcc', '#f1c27d', '#111111', '#3a5a40'), o: { longHair: true } },
    intro: ['Ein Händler verkauft „reinerbige rosa Wunderblumen-Samen – garantiert 100 % rosa, auch in der nächsten Generation!“. Meine Kundinnen kaufen das wie verrückt.',
      'Bring mir eine Packung aus seinem Kiosk in mein Gewächshaus. Ich wette, die Genetik entlarvt ihn.'],
    startOpt: 'Ich hol die Samen.',
    steps: [
      { x: at('hgerb').s[0][0], z: at('hgerb').s[0][1], sign: ['WUNDER-SAMEN', 'Kiosk'], label: 'Samen holen', goal: 'Hol die Wundersamen und bring sie ins Gewächshaus',
        doc: 'Auf der Packung stehen Fachbegriffe. Ordne sie zu.',
        pz: () => assign('Genetik-Begriffe', 'RÄTSEL · BEGRIFFE', 'Was passt?', kl() ? ['reinerbig', 'mischerbig'] : ['Genotyp', 'Phänotyp'],
          kl() ? [['rr – rote Blüte', 1], ['ww – weiße Blüte', 1], ['rw – rosa Blüte', 2], ['zwei verschiedene Allele', 2], ['zwei gleiche Allele', 1]]
            : [['rw', 1], ['rosa Blütenfarbe', 2], ['homozygot ww', 1], ['weiße Blüte', 2], ['Kombination der Allele', 1], ['sichtbares Erscheinungsbild', 2]],
          'Richtig!', kl() ? 'rr hat zwei gleiche Allele.' : 'rw ist ein Genotyp.') },
      { x: at('hgerb').s[1][0], z: at('hgerb').s[1][1], sign: ['GEWÄCHSHAUS', 'Tanaka'], label: 'Kreuzen', goal: 'Kreuze im Gewächshaus Wunderblumen',
        doc: 'Mei: „Bevor wir säen: In welcher Reihenfolge führt man eine Kreuzung durch?“',
        pz: () => order('Eine Kreuzung durchführen', 'RÄTSEL · KREUZUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Zwei Elternpflanzen auswählen', 'Pollen der einen auf die Narbe der anderen bringen', 'Blüte abdecken, damit keine Biene stört', 'Samen ernten und aussäen', 'Blütenfarben der Nachkommen zählen']
          : ['Reinerbige Elternpflanzen (P) auswählen', 'Staubblätter der Mutterpflanze entfernen (kastrieren)', 'Gezielt bestäuben, Blüte eintüten', 'F1 aufziehen und untereinander kreuzen', 'F2 auszählen und mit 1 : 2 : 1 vergleichen'],
          ['Die Samen rosa anmalen'], 'Richtig! So hat schon Mendel gearbeitet.', 'Zuerst die Eltern.') },
    ],
    back: 'Bleiben die rosa?', backOpt: 'Niemals. Hören Sie zu …',
    quiz: { profi: ['hghw1', 'hghw2', 'hghw3', 'hghw4', 'hghw5'], klein: ['hghw1', 'hghw2', 'hghw3', 'hghw4_k', 'hghw5_k'] },
    outro: 'Der Händler musste seine Werbung zurückziehen – „reinerbig rosa“ gibt es bei der Wunderblume nicht. Wer rosa will, kreuzt einfach rot mit weiß.',
    merk: { profi: ['Intermediärer Erbgang: Heterozygote zeigen eine Mischform (Wunderblume rw = rosa).', 'F1 einheitlich (Uniformitätsregel), F2 1 : 2 : 1 – Phänotyp verrät Genotyp.',
      'Kodominanz: beide Allele voll ausgeprägt (Blutgruppe AB).', 'Rückkreuzung rw × ww → 1 : 1.'],
    klein: ['Rot × weiß ergibt bei der Wunderblume rosa.', 'Rosa × rosa ergibt rot, rosa und weiß im Verhältnis 1 : 2 : 1.',
      'Reinerbig: zwei gleiche Allele; mischerbig: zwei verschiedene.', 'Gregor Mendel entdeckte die Vererbungsregeln.'] } },
  { id: 'hgmuko', key: 'k_hgmuko', name: 'Der Wunderheiler', reward: 4000,
    giver: { name: 'Lena Kowalski, Patientenvertreterin', x: at('hgmuko').g[0], z: at('hgmuko').g[1], rot: 0, cols: COLS('#90be6d', '#f1c27d', '#a0522d', '#277da1'), o: { longHair: true } },
    intro: ['Ich habe Mukoviszidose – und ich komme gut klar, mit Inhalieren, Sport und guten Medikamenten. Aber ein „Wunderheiler“ verkauft Familien jetzt ein Salzspray für 900 Dollar: „Heilt Mukoviszidose in 30 Tagen“.',
      'Manche setzen dafür ihre echten Medikamente ab. Das ist lebensgefährlich. Häng dich an seinen Wagen, und dann zeige ich dir in der Klinik, was wirklich in unseren Zellen los ist.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('hgmuko').s[0][0], z: at('hgmuko').s[0][1], sign: ['DR. MIRACLE', 'Heilsalz'], label: 'Wunderheiler beschatten', goal: 'Beschatte den Wagen des Wunderheilers',
        doc: 'Im Prospekt des Wunderheilers: Mutationsarten. Ordne zu.',
        pz: () => assign('Welche Mutation?', 'RÄTSEL · MUTATIONEN', 'Ordne zu.', ['Genmutation', 'Chromosomenmutation', 'Genommutation'],
          kl() ? [['Mukoviszidose (ein Gen verändert)', 1], ['Trisomie 21 (ein Chromosom zu viel)', 3], ['Rot-Grün-Sehschwäche', 1], ['ein Stück Chromosom fehlt', 2]]
            : [['ΔF508 im CFTR-Gen', 1], ['Basenaustausch bei Sichelzellanämie', 1], ['Deletion eines Chromosomenabschnitts (Katzenschrei-Syndrom)', 2], ['Translokation', 2], ['Trisomie 21', 3], ['Turner-Syndrom 45,X', 3]],
          'Richtig!', 'Ein einzelnes Gen = Genmutation.') },
      { x: at('hgmuko').s[1][0], z: at('hgmuko').s[1][1], sign: ['MUKO-AMBULANZ', 'Kinderklinik'], label: 'In die Ambulanz', goal: 'Lerne in der Mukoviszidose-Ambulanz, was in den Zellen passiert',
        doc: 'Die Ärztin: „Von der Mutation zum Symptom – bring die Kette in die richtige Reihenfolge.“',
        pz: () => order('Von der Mutation zum Symptom', 'RÄTSEL · MUKOVISZIDOSE', 'Bring die Kette in die richtige Reihenfolge.', kl()
          ? ['Ein Gen ist verändert', 'Ein Kanal in der Zellwand funktioniert nicht', 'Zu wenig Salz und Wasser gelangen nach außen', 'Der Schleim wird zäh', 'Husten, Infektionen, Verdauungsprobleme']
          : ['Deletion ΔF508 im CFTR-Gen', 'Fehlgefaltetes CFTR-Protein wird abgebaut', 'Kaum Chlorid-Kanäle in der Zellmembran', 'Weniger Chlorid- und Wasserausstrom → zäher Schleim', 'Bakterien siedeln sich in der Lunge an'],
          ['Das Salzspray repariert das Gen'], 'Richtig! Darum hilft kein Salzspray gegen die Ursache.', 'Am Anfang steht das Gen.') },
    ],
    back: 'Was ist mit dem Spray?', backOpt: 'Wirkungslos. Hören Sie zu …',
    quiz: { profi: ['hghm1', 'hghm2', 'hghm3', 'hghm4', 'hghm5'], klein: ['hghm1', 'hghm2', 'hghm3', 'hghm4_k', 'hghm5_k'] },
    outro: 'Der „Wunderheiler“ ist wegen Betrugs angezeigt. Die Familien sind gewarnt und bleiben bei ihren echten Therapien. Du hast die Akte „Humangenetik“ geschafft!',
    merk: { profi: ['Mutationsarten: Gen- (Punkt-), Chromosomen- (Struktur) und Genommutationen (Zahl).', 'Mukoviszidose: autosomal-rezessiv, CFTR-Chloridkanal defekt (häufig ΔF508), zäher Schleim.',
      'Rastermutation durch Insertion/Deletion einzelner Basen; ΔF508 = Deletion eines Tripletts (Phenylalanin fehlt).', 'Diagnose: Schweißtest (Chlorid > 60 mmol/l), Neugeborenen-Screening, DNA-Test.'],
    klein: ['Eine Mutation ist eine dauerhafte Veränderung der Erbinformation.', 'Mukoviszidose ist erblich, nicht ansteckend.',
      'Zwei gesunde Überträger: 25 % Risiko für ein betroffenes Kind.', 'Diagnose mit dem Schweißtest: Der Schweiß ist sehr salzig.'] } },
];
