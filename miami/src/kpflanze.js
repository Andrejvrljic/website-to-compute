// Akte Pflanzen & Blüten (Biologie, NRW Sek I – Kl. 5/6 und 9/10): Pflanzenorgane & Wassertransport, Blütenaufbau, Bestäubung & Befruchtung, Samen & Keimung.
// Krimi-Stil: geklaute Palmen für Villenbesitzer, gefärbte „Naturblau“-Rosen, Insektengift-Drohnen gegen Bienen, totes „Super-Saatgut“.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Pflanzen & Blüten', 'pflanze'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('pflanze');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Pflanzenorgane & Wassertransport
  pp1: q(B, 'Welche Grundorgane hat eine Samenpflanze?', ['*Wurzel, Sprossachse und Blätter', 'Wurzel, Herz und Blätter', 'Nur Blätter und Blüten'], 'Die Blüte ist ein umgewandelter Spross mit besonderen Blättern.'),
  pp2: q(B, 'Wozu dienen die feinen Wurzelhaare?', ['*Sie vergrößern die Oberfläche und nehmen Wasser und Mineralstoffe auf.', 'Sie halten die Pflanze warm.', 'Sie machen Fotosynthese.'], 'Darum vertrocknen Pflanzen, wenn die Wurzeln beim Ausreißen abreißen.'),
  pp3: q(B, 'Warum steigt bei warmem, windigem Wetter mehr Wasser in einer Pflanze nach oben?', ['*An den Blättern verdunstet mehr Wasser – das zieht Wasser von unten nach.', 'Weil die Wurzeln dann stärker pumpen.', 'Weil Wind Wasser in die Blätter drückt.'], 'Die Verdunstung über die Blätter heißt Transpiration.'),
  pp4: q(P, 'Was hält die Wassersäule in den Leitgefäßen (Xylem) beim Transpirationssog zusammen?', ['*Die Kohäsion: Anziehungskräfte zwischen den Wassermolekülen', 'Der Druck der Luft im Blatt', 'Die Zellwände der Blüten'], 'Dazu kommt die Adhäsion an den Gefäßwänden; der Wurzeldruck spielt nur eine kleine Rolle.'),
  pp5: q(P, 'Wie regelt die Pflanze die Transpiration?', ['*Über die Spaltöffnungen: Schließzellen öffnen oder schließen sie.', 'Über die Blütenfarbe', 'Über die Länge der Wurzeln'], 'Bei Trockenheit schließen sie sich – dann wird aber auch weniger CO₂ für die Fotosynthese aufgenommen.'),
  pp4_k: q(Kl, 'Wo verdunstet bei einer Pflanze das meiste Wasser?', ['*An den Blättern, vor allem auf der Unterseite', 'An den Wurzeln', 'An der Blüte'], 'Dort liegen viele winzige Spaltöffnungen.'),
  pp5_k: q(Kl, 'Welche Aufgabe hat die Sprossachse (der Stängel)?', ['*Sie trägt Blätter und Blüten und leitet Wasser und Nährstoffe.', 'Sie nimmt Wasser aus dem Boden auf.', 'Sie lockt Insekten an.'], 'Bei Bäumen ist der Stamm die Sprossachse.'),
  // 2 · Blütenaufbau
  pb1: q(B, 'In welcher Reihenfolge liegen die Blütenteile von außen nach innen?', ['*Kelchblätter – Kronblätter – Staubblätter – Fruchtblatt (Stempel)', 'Staubblätter – Kelchblätter – Kronblätter – Stempel', 'Stempel – Staubblätter – Kronblätter – Kelchblätter'], 'Am besten sieht man das beim Zerlegen und Auslegen (Legebild).'),
  pb2: q(B, 'Wo entsteht der Blütenstaub (Pollen)?', ['*In den Staubbeuteln der Staubblätter', 'In der Narbe', 'In den Kelchblättern'], 'Staubblätter sind die männlichen Teile der Blüte.'),
  pb3: q(B, 'Woraus besteht der Stempel?', ['*Aus Narbe, Griffel und Fruchtknoten', 'Aus Staubbeutel und Staubfaden', 'Aus Kelch und Krone'], 'Im Fruchtknoten liegen die Samenanlagen mit den Eizellen.'),
  pb4: q(P, 'Was bedeutet die Blütenformel der Kirsche: K5 C5 A∞ G1?', ['*5 Kelchblätter, 5 Kronblätter, viele Staubblätter, 1 Fruchtblatt', '5 Kirschen, 5 Blätter, unendlich viele Samen', '5 Kronblätter, 5 Kelchblätter, keine Staubblätter'], 'K = Kelch, C = Krone (Corolla), A = Staubblätter (Andrözeum), G = Fruchtblätter (Gynözeum).'),
  pb5: q(P, 'Warum färbt sich eine weiße Rose blau, wenn man sie in Tinte stellt?', ['*Die Tinte steigt mit dem Wasser in den Leitbündeln bis in die Kronblätter.', 'Die Rose bildet einen neuen Farbstoff.', 'Die Tinte dringt durch die Kronblätter von außen ein.'], 'Genau so funktioniert Rosas Betrug mit den „naturblauen“ Rosen.'),
  pb4_k: q(Kl, 'Wozu sind die bunten Kronblätter da?', ['*Sie locken Insekten an.', 'Sie stellen Pollen her.', 'Sie nehmen Wasser auf.'], 'Viele Blüten haben auch Duft und Nektar als Lockmittel.'),
  pb5_k: q(Kl, 'Welche Aufgabe haben die grünen Kelchblätter?', ['*Sie schützen die Blütenknospe.', 'Sie locken Bienen an.', 'Sie bilden die Samen.'], 'Sie liegen ganz außen.'),
  // 3 · Bestäubung & Befruchtung
  pe1: q(B, 'Was ist Bestäubung?', ['*Pollen gelangt auf die Narbe einer Blüte.', 'Die Blüte wird gegossen.', 'Die Samen fallen auf den Boden.'], 'Bei Kreuzbestäubung kommt der Pollen von einer anderen Pflanze derselben Art.'),
  pe2: q(B, 'Was passiert bei der Befruchtung?', ['*Die Kerne von Pollenkorn und Eizelle verschmelzen in der Samenanlage.', 'Die Biene trinkt Nektar.', 'Die Blüte öffnet sich.'], 'Aus der Samenanlage wird der Samen, aus dem Fruchtknoten die Frucht.'),
  pe3: q(B, 'Warum schaden Insektengifte den Obstbauern?', ['*Ohne Bienen und andere Bestäuber werden viele Blüten nicht bestäubt – es entstehen kaum Früchte.', 'Weil die Äpfel dann giftig schmecken.', 'Weil die Bäume schneller wachsen.'], 'Ein großer Teil unserer Nutzpflanzen ist auf Insektenbestäubung angewiesen.'),
  pe4: q(P, 'Wie gelangt die Spermazelle vom Pollenkorn zur Eizelle?', ['*Das Pollenkorn keimt auf der Narbe und bildet einen Pollenschlauch, der durch den Griffel zur Samenanlage wächst.', 'Die Biene trägt sie direkt in den Fruchtknoten.', 'Sie schwimmt im Regenwasser dorthin.'], 'Bei Blütenpflanzen verschmilzt eine Spermazelle mit der Eizelle, eine zweite mit der Zentralzelle (doppelte Befruchtung → Nährgewebe).'),
  pe5: q(P, 'Warum tragen viele Apfelsorten nur, wenn eine andere Sorte in der Nähe wächst?', ['*Sie sind selbstunverträglich: Eigener Pollen führt nicht zur Befruchtung – sie brauchen Kreuzbestäubung.', 'Weil sie sonst zu viel Wasser verbrauchen.', 'Weil Bienen nur eine Sorte besuchen.'], 'Selbstunverträglichkeit fördert die genetische Vielfalt.'),
  pe4_k: q(Kl, 'Was wird nach der Befruchtung aus dem Fruchtknoten?', ['*Die Frucht, zum Beispiel ein Apfel', 'Ein neues Blatt', 'Eine Wurzel'], 'Die Samenanlagen werden zu den Kernen (Samen).'),
  pe5_k: q(Kl, 'Warum besuchen Bienen Blüten?', ['*Sie sammeln Nektar und Pollen als Nahrung – dabei bestäuben sie die Blüten.', 'Um sich auszuruhen.', 'Um die Blüten zu fressen.'], 'Beide haben etwas davon – das nennt man Wechselbeziehung.'),
  // 4 · Samen & Keimung
  ps1: q(B, 'Was braucht ein Bohnensamen zum Keimen?', ['*Wasser, Wärme und Sauerstoff (Luft)', 'Nur Licht', 'Dünger und Licht'], 'Licht brauchen die meisten Samen zum Keimen nicht – erst die junge Pflanze braucht es für die Fotosynthese.'),
  ps2: q(B, 'Woher bekommt der Keimling in den ersten Tagen seine Nährstoffe?', ['*Aus den Keimblättern (Speichergewebe im Samen)', 'Aus dem Licht', 'Aus der Luft'], 'Bei der Bohne sind die beiden dicken Keimblätter voller Stärke.'),
  ps3: q(B, 'Wie werden die Früchte des Löwenzahns verbreitet?', ['*Durch den Wind – sie haben einen Schirmchen-Flugapparat.', 'Durch Tiere, die sie fressen.', 'Durch Wasser.'], 'Kletten haften an Fell, Kirschen werden gefressen, Kokosnüsse schwimmen.'),
  ps4: q(P, 'Was passiert bei der Quellung zu Beginn der Keimung?', ['*Der Samen nimmt Wasser auf, Enzyme werden aktiv und bauen Stärke zu Zucker ab – Energie für das Wachstum.', 'Der Samen trocknet aus.', 'Der Samen macht Fotosynthese.'], 'Ein Enzym dafür ist die Amylase; Pflanzenhormone wie Gibberelline steuern das.'),
  ps5: q(P, 'Im Versuch keimen Bohnen im Dunkeln genauso wie im Hellen. Was folgt daraus?', ['*Licht ist für die Keimung dieser Samen kein notwendiger Faktor.', 'Licht schadet der Keimung.', 'Die Bohnen machen im Dunkeln Fotosynthese.'], 'Wichtig im Versuch: Immer nur einen Faktor ändern (Variablenkontrolle).'),
  ps4_k: q(Kl, 'Warum ändert man im Keimungsversuch immer nur eine Bedingung?', ['*Damit man weiß, welche Bedingung die Ursache für das Ergebnis ist.', 'Damit es schneller geht.', 'Weil man nur eine Schale hat.'], 'Die Schale mit allen guten Bedingungen ist die Kontrolle.'),
  ps5_k: q(Kl, 'Was wächst beim Keimen zuerst aus dem Bohnensamen?', ['*Die Keimwurzel', 'Die Blüte', 'Die Frucht'], 'Danach streckt sich der Spross mit den ersten Laubblättern ans Licht.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const PFLANZE = [
  { id: 'pbau', key: 'k_pbau', name: 'Der Palmen-Klau', reward: 3000,
    giver: { name: 'Gartenkuratorin Dr. Mei Lin', x: at('pbau').g[0], z: at('pbau').g[1], rot: 0, cols: COLS('#2d6a4f', '#f1c27d', '#111111', '#5c4a32'), o: { longHair: true, clipboard: true } },
    intro: ['Die Bande „Los Raíces“ klaut nachts seltene Palmen und Bonsais aus meinem Botanischen Garten – für die Villen auf Star Island. Sie reißen sie einfach aus dem Boden. Die Hälfte ist schon vertrocknet.',
      'Hol die geklauten Jungpflanzen aus ihrem Zwischenlager zurück. Im Uni-Gewächshaus zeige ich dir dann, warum eine Pflanze ohne ihre Wurzeln verdurstet.'],
    startOpt: 'Ich hol die Pflanzen zurück.',
    steps: [
      { x: at('pbau').s[0][0], z: at('pbau').s[0][1], sign: ['LOS RAÍCES', 'Gartenbau'], label: 'Pflanzen zurückholen', goal: 'Hol die geklauten Jungpflanzen zurück',
        doc: 'Auf dem Lieferschein der Bande: „Wurzeln abschneiden – spart Platz.“ Wer macht was an der Pflanze?',
        pz: () => assign('Wer macht was?', 'RÄTSEL · PFLANZENORGANE', 'Ordne die Aufgabe zu.', ['Wurzel', 'Sprossachse', 'Blatt'],
          kl() ? [['Verankert die Pflanze im Boden', 1], ['Nimmt Wasser und Mineralstoffe auf', 1], ['Trägt Blätter und Blüten', 2], ['Leitet Wasser nach oben', 2], ['Stellt mit Licht Traubenzucker her', 3], ['Lässt Wasser verdunsten', 3]]
            : [['Wurzelhaarzone: Oberflächenvergrößerung', 1], ['Wurzeldruck', 1], ['Leitbündel mit Xylem und Phloem im Stängel', 2], ['Festigungsgewebe trägt die Krone', 2], ['Palisadengewebe: Fotosynthese', 3], ['Spaltöffnungen: Gasaustausch und Transpiration', 3]],
          'Richtig! Ohne Wurzeln kein Wassernachschub – die Palmen verdursten.', 'Die Wurzel nimmt Wasser auf.') },
      { x: at('pbau').s[1][0], z: at('pbau').s[1][1], sign: ['UNI-GEWÄCHSHAUS', 'Botanik'], label: 'Ins Gewächshaus', goal: 'Untersuche im Gewächshaus den Wassertransport',
        doc: 'Dr. Lin: „Beschreib für die Polizei den Weg des Wassers durch die Pflanze.“',
        pz: () => kl()
          ? order('Der Weg des Wassers', 'RÄTSEL · WASSERTRANSPORT', 'Bring die Stationen in die richtige Reihenfolge.', ['Wurzelhaare nehmen Wasser aus dem Boden auf', 'Das Wasser gelangt in die Wurzel', 'Es steigt in feinen Röhren durch den Stängel', 'Es erreicht die Blätter', 'Es verdunstet durch winzige Öffnungen an der Blattunterseite'],
            ['Das Wasser fließt aus der Blüte zurück in den Boden'], 'Richtig! Und genau dieser Nachschub fehlt den ausgerissenen Palmen.', 'Am Anfang stehen die Wurzelhaare.')
          : order('Transpirationssog', 'RÄTSEL · WASSERTRANSPORT', 'Bring die Schritte in die richtige Reihenfolge.', ['Osmotische Wasseraufnahme über die Wurzelhaare', 'Transport durch die Wurzelrinde bis in das Xylem', 'Aufstieg im Xylem als zusammenhängende Wassersäule (Kohäsion, Adhäsion)', 'Wasser verdunstet in die Interzellularen des Blattes', 'Abgabe als Wasserdampf durch die Spaltöffnungen – der Sog zieht Wasser nach'],
            ['Das Phloem pumpt Wasser aktiv nach oben'], 'Richtig! Der Motor ist die Verdunstung an den Blättern.', 'Es beginnt an der Wurzel.') },
    ],
    back: 'Können wir die Palmen retten?', backOpt: 'Ein paar schon. Hören Sie zu …',
    quiz: { profi: ['pp1', 'pp2', 'pp3', 'pp4', 'pp5'], klein: ['pp1', 'pp2', 'pp3', 'pp4_k', 'pp5_k'] },
    outro: 'Die Jungpflanzen stehen wieder in feuchter Erde, und Los Raíces hat Hausverbot in ganz Coral Gables. Die Villenbesitzer müssen ihre Palmen jetzt in der Gärtnerei kaufen – mit Wurzeln.',
    after: () => K.askTrack('pflanze'),
    merk: { profi: ['Grundorgane: Wurzel (Aufnahme, Verankerung), Sprossachse (Leitung, Festigung), Blatt (Fotosynthese, Gasaustausch, Transpiration).', 'Wasserweg: Wurzelhaare → Rinde → Xylem → Blatt → Spaltöffnungen.',
      'Antrieb: Transpirationssog; Kohäsion hält die Wassersäule, Adhäsion an den Gefäßwänden.', 'Spaltöffnungen (Schließzellen) regeln Transpiration und CO₂-Aufnahme.'],
    klein: ['Eine Pflanze hat Wurzel, Sprossachse und Blätter.', 'Die Wurzeln nehmen Wasser auf, der Stängel leitet es nach oben.',
      'An den Blättern verdunstet Wasser – das zieht neues Wasser nach.', 'Wind und Wärme verstärken die Verdunstung.'] } },
  { id: 'pbluete', key: 'k_pbluete', name: 'Die blauen Rosen', reward: 3200,
    giver: { name: 'Blumenhändlerin Grace Okoye', x: at('pbluete').g[0], z: at('pbluete').g[1], rot: 0, cols: COLS('#ffafcc', '#5c3a21', '#111111', '#3a0ca3'), o: { longHair: true } },
    intro: ['Meine Konkurrentin „Rosa Azul“ verkauft „naturblaue Rosen“ für 50 Dollar das Stück – angeblich eine Geheimzüchtung. Alle Hochzeiten wollen jetzt nur noch ihre Rosen. Ich bin fast pleite.',
      'Ich glaube, die sind gefärbt. Schleich dich hinter ihr Gewächshaus und schau nach. In meinem Laden zerlegen wir dann eine ihrer Rosen – Blüten lügen nicht.'],
    startOpt: 'Ich schleich mich hin.',
    steps: [
      { x: at('pbluete').s[0][0], z: at('pbluete').s[0][1], sign: ['ROSA AZUL', 'Gewächshaus'], label: 'Hinters Gewächshaus', goal: 'Schleich dich hinter das Gewächshaus von Rosa Azul',
        doc: 'An der Wand hängt Rosas Schulungsplakat – jemand hat die Blütenteile verwechselt.',
        pz: () => kl()
          ? assign('Wozu ist das da?', 'RÄTSEL · BLÜTE', 'Ordne die Aufgabe zu.', ['schützt die Knospe', 'lockt Insekten an', 'bildet Pollen', 'fängt Pollen auf', 'enthält die Samenanlagen'],
            [['Kelchblatt', 1], ['Kronblatt', 2], ['Staubblatt', 3], ['Narbe', 4], ['Fruchtknoten', 5]],
            'Richtig! Und blau wird keines dieser Teile von allein.', 'Die Kelchblätter liegen außen.')
          : assign('Männlich, weiblich oder Blütenhülle?', 'RÄTSEL · BLÜTE', 'Ordne zu.', ['Blütenhülle', 'männlich', 'weiblich'],
            [['Kelchblätter', 1], ['Kronblätter', 1], ['Staubbeutel mit Pollensäcken', 2], ['Staubfaden', 2], ['Narbe', 3], ['Griffel', 3], ['Fruchtknoten mit Samenanlagen', 3]],
            'Richtig! Die Rose ist eine Zwitterblüte – beides in einer Blüte.', 'Kelch- und Kronblätter bilden die Hülle.') },
      { x: at('pbluete').s[1][0], z: at('pbluete').s[1][1], sign: ['BLUMEN GRACE', 'Floristik'], label: 'In Graces Laden', goal: 'Zerlege in Graces Laden eine der blauen Rosen',
        doc: 'Grace: „Wie kommt die Farbe in die Blüte? Erklär es Schritt für Schritt – für den Artikel in der Zeitung.“',
        pz: () => order('Der Färbetrick', 'RÄTSEL · LEITBÜNDEL', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Rosa schneidet weiße Rosen ab', 'Sie stellt sie in blaue Tinte', 'Die Rose saugt das gefärbte Wasser auf', 'Es steigt im Stängel nach oben', 'Die Kronblätter färben sich blau']
          : ['Weiße Rosen werden frisch angeschnitten', 'Die Stiele stehen in Lebensmittelfarbe', 'Transpiration an Blättern und Blüte erzeugt einen Sog', 'Die Farbe steigt mit dem Wasser im Xylem der Leitbündel', 'Der Farbstoff lagert sich in den Kronblättern ab'],
          ['Die Rose bildet von selbst blauen Farbstoff'], 'Richtig! Beim Anschneiden sieht man die blauen Punkte der Leitbündel – Beweis!', 'Zuerst werden die Rosen geschnitten.') },
    ],
    back: 'Sind die Rosen echt?', backOpt: 'Gefärbt. Hören Sie zu …',
    quiz: { profi: ['pb1', 'pb2', 'pb3', 'pb4', 'pb5'], klein: ['pb1', 'pb2', 'pb3', 'pb4_k', 'pb5_k'] },
    outro: 'Rosa Azul musste allen Brautpaaren das Geld zurückzahlen – Betrug mit „Geheimzüchtung“. Und ich verkaufe jetzt ganz offen gefärbte Rosen. Für 5 Dollar. Mit Etikett.',
    merk: { profi: ['Blütenaufbau von außen nach innen: Kelch – Krone – Staubblätter (Staubbeutel, Staubfaden) – Fruchtblätter (Narbe, Griffel, Fruchtknoten).', 'Blütenformel z. B. Kirsche: K5 C5 A∞ G1; Blütendiagramm als Grundriss.',
      'Zwitterblüte: männliche und weibliche Organe in einer Blüte.', 'Leitbündel transportieren Wasser (Xylem) – auch gelöste Farbstoffe.'],
    klein: ['Von außen nach innen: Kelchblätter, Kronblätter, Staubblätter, Stempel.', 'Kronblätter locken Insekten an, Kelchblätter schützen die Knospe.',
      'Staubblätter bilden Pollen; der Stempel hat Narbe, Griffel und Fruchtknoten.', 'Gefärbtes Wasser steigt im Stängel bis in die Blüte.'] } },
  { id: 'pbestaeub', key: 'k_pbestaeub', name: 'Der Bienen-Krieg', reward: 3400,
    giver: { name: 'Imker Hassan Yilmaz', x: at('pbestaeub').g[0], z: at('pbestaeub').g[1], rot: 0, cols: COLS('#f4d35e', '#c68e64', '#2b1d14', '#5c4a32'), o: {} },
    intro: ['Der Agrarkonzern „AgroMax“ sprüht nachts mit Drohnen ein Insektengift, das längst verboten ist. Meine Bienen finden nicht mehr nach Hause, und die Apfelbauern hier ernten fast nichts mehr.',
      'Leg die Drohnen lahm! Danach zeige ich dir im Lehrbienenstand, warum ohne Bienen keine Äpfel wachsen.'],
    startOpt: 'Ich leg die Drohnen lahm.',
    steps: [
      { x: at('pbestaeub').s[0][0], z: at('pbestaeub').s[0][1], sign: ['AGROMAX', 'Betriebsgelände'], label: 'Drohnen lahmlegen', goal: 'Leg die Sprühdrohnen von AgroMax lahm',
        doc: 'Im Drohnenhangar: ein Ordner „Ertragsprognose“. Bestäubung oder Befruchtung?',
        pz: () => assign('Bestäubung oder Befruchtung?', 'RÄTSEL · FORTPFLANZUNG', 'Was ist gemeint?', ['Bestäubung', 'Befruchtung'],
          kl() ? [['Eine Biene bringt Pollen auf die Narbe', 1], ['Der Wind trägt Pollen zu einer anderen Blüte', 1], ['Pollenkern und Eizelle verschmelzen', 2], ['Danach entwickelt sich ein Samen', 2]]
            : [['Pollenübertragung durch Insekten (Zoogamie)', 1], ['Pollenübertragung durch Wind (Anemogamie)', 1], ['Kreuzbestäubung zwischen zwei Apfelsorten', 1], ['Verschmelzung von Spermazelle und Eizelle', 2], ['Pollenschlauch erreicht die Samenanlage, dann Kernverschmelzung', 2], ['Zweite Spermazelle verschmilzt mit der Zentralzelle (Nährgewebe)', 2]],
          'Richtig! Ohne Bestäubung keine Befruchtung – und ohne Bienen kaum Bestäubung.', 'Die Biene bestäubt.') },
      { x: at('pbestaeub').s[1][0], z: at('pbestaeub').s[1][1], sign: ['LEHRBIENENSTAND', 'Imkerverein'], label: 'Zum Bienenstand', goal: 'Untersuche am Lehrbienenstand die Bestäubung',
        doc: 'Hassan: „Für den Bericht an die Behörde: Vom Pollen bis zum Apfel – in der richtigen Reihenfolge.“',
        pz: () => order('Vom Pollen zum Apfel', 'RÄTSEL · FRUCHTBILDUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Eine Biene sammelt Nektar und bekommt Pollen ab', 'Sie fliegt zu einem anderen Apfelbaum', 'Pollen bleibt an der Narbe kleben (Bestäubung)', 'Pollen und Eizelle verschmelzen (Befruchtung)', 'Aus dem Fruchtknoten wächst ein Apfel']
          : ['Pollen einer anderen Sorte gelangt auf die Narbe', 'Das Pollenkorn keimt und bildet einen Pollenschlauch', 'Der Pollenschlauch wächst durch den Griffel zur Samenanlage', 'Doppelte Befruchtung: Zygote und Nährgewebe entstehen', 'Der Fruchtknoten entwickelt sich zur Frucht, die Samenanlagen zu Samen'],
          ['Die Biene legt Eier in den Fruchtknoten'], 'Richtig! AgroMax hat genau die erste Station zerstört.', 'Am Anfang steht der Pollen.') },
    ],
    back: 'Kommen meine Bienen zurück?', backOpt: 'Wenn das Gift weg ist. Hören Sie zu …',
    quiz: { profi: ['pe1', 'pe2', 'pe3', 'pe4', 'pe5'], klein: ['pe1', 'pe2', 'pe3', 'pe4_k', 'pe5_k'] },
    outro: 'Die Behörde hat AgroMax die Drohnen und das Gift abgenommen – Riesenstrafe. Meine Völker erholen sich, und im Frühjahr blühen die Apfelbäume wieder mit Besuch.',
    merk: { profi: ['Bestäubung = Pollenübertragung auf die Narbe (Insekten, Wind); Kreuz- vs. Selbstbestäubung, Selbstunverträglichkeit.', 'Befruchtung: Pollenschlauch → Samenanlage; doppelte Befruchtung (Zygote + Nährgewebe).',
      'Fruchtknoten → Frucht, Samenanlage → Samen.', 'Bestäuber sind für viele Nutzpflanzen unverzichtbar; Insektizide gefährden sie.'],
    klein: ['Bestäubung: Pollen kommt auf die Narbe.', 'Befruchtung: Pollen und Eizelle verschmelzen.',
      'Aus dem Fruchtknoten wird die Frucht, aus der Samenanlage der Samen.', 'Bienen und Blüten helfen sich gegenseitig.'] } },
  { id: 'psamen', key: 'k_psamen', name: 'Das tote Saatgut', reward: 3600,
    giver: { name: 'Bäuerin Carmen Ruiz', x: at('psamen').g[0], z: at('psamen').g[1], rot: 0, cols: COLS('#e76f51', '#a0704a', '#5a3825', '#264653'), o: { longHair: true } },
    intro: ['Ein Händler namens „Mister Seed“ hat mir „Super-Saatgut“ verkauft: „Keimt in einem Tag – sogar ohne Wasser!“ Mein ganzes Feld ist leer geblieben. Und ich bin nicht die Einzige.',
      'Häng dich an seinen Lieferwagen, dann wissen wir, wo sein Lager ist. Und im Strandlabor testen wir sein Saatgut – mit einem richtigen Keimungsversuch.'],
    startOpt: 'Ich häng mich an den Wagen.',
    steps: [
      { x: at('psamen').s[0][0], z: at('psamen').s[0][1], sign: ['MISTER SEED', 'Super-Saat'], label: 'Wagen beschatten', goal: 'Beschatte den Lieferwagen von Mister Seed',
        doc: 'Im Lager von Mister Seed: Kisten mit Früchten, die er als „Wunderpflanzen“ anbietet. Wie verbreiten sie ihre Samen?',
        pz: () => assign('Wie reisen die Samen?', 'RÄTSEL · VERBREITUNG', 'Ordne zu.', ['Wind', 'Tiere', 'Wasser', 'Selbstverbreitung'],
          kl() ? [['Löwenzahn mit Schirmchen', 1], ['Ahorn mit Flügel', 1], ['Klette mit Haken', 2], ['Kirsche wird gefressen', 2], ['Kokosnuss', 3], ['Springkraut schleudert', 4]]
            : [['Flugfrüchte mit Haarkranz (Löwenzahn)', 1], ['Schraubenflieger (Ahorn)', 1], ['Klettfrüchte (Klette) im Fell', 2], ['Lockfrüchte, Samen unverdaut ausgeschieden (Kirsche)', 2], ['Schwimmfrüchte mit Luftgewebe (Kokospalme)', 3], ['Schleuderfrüchte durch Spannung (Springkraut)', 4]],
          'Richtig! Und keine dieser Früchte keimt „ohne Wasser“.', 'Löwenzahn fliegt mit dem Wind.') },
      { x: at('psamen').s[1][0], z: at('psamen').s[1][1], sign: ['STRANDLABOR', 'Saatgutprüfung'], label: 'Ins Strandlabor', goal: 'Teste im Strandlabor die Keimung',
        doc: 'Die Laborantin: „So läuft eine Keimung ab – bring die Schritte in Ordnung, dann setzen wir Schalen an.“',
        pz: () => order('Vom Samen zur Pflanze', 'RÄTSEL · KEIMUNG', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Der Bohnensamen liegt in feuchter Erde', 'Er nimmt Wasser auf und quillt', 'Die Keimwurzel wächst nach unten', 'Der Spross wächst nach oben', 'Die ersten grünen Laubblätter entfalten sich']
          : ['Quellung: Wasseraufnahme, die Samenschale reißt', 'Enzyme bauen Stärke in den Keimblättern zu Zucker ab', 'Zellatmung liefert Energie, die Keimwurzel tritt aus', 'Der Spross streckt sich zum Licht', 'Laubblätter beginnen mit der Fotosynthese – die Keimblätter schrumpfen'],
          ['Die Blüte erscheint zuerst'], 'Richtig! Und Mister Seeds Samen kommen nicht mal über den ersten Schritt hinaus.', 'Am Anfang braucht der Samen Wasser.') },
    ],
    back: 'Was ist mit dem Saatgut los?', backOpt: 'Es ist tot. Hören Sie zu …',
    quiz: { profi: ['ps1', 'ps2', 'ps3', 'ps4', 'ps5'], klein: ['ps1', 'ps2', 'ps3', 'ps4_k', 'ps5_k'] },
    outro: 'Mister Seeds „Super-Saat“ war alt und tot – die Polizei hat sein Lager geräumt. Mit frischem Saatgut und deinem Keimungsplan sprießt mein Feld schon. Du hast die ganze Akte „Pflanzen & Blüten“ geschafft!',
    merk: { profi: ['Keimungsbedingungen: Wasser, geeignete Temperatur, Sauerstoff; Licht für die meisten Samen nicht nötig.', 'Quellung → Enzyme (Amylase) mobilisieren Stärke → Zellatmung liefert Energie.',
      'Samen: Samenschale, Keimblätter (Speicher), Keimling (Keimwurzel, Keimspross).', 'Verbreitung: Wind, Tiere (Klett-, Lockfrüchte), Wasser, Selbstverbreitung. Versuche: nur einen Faktor variieren, Kontrollansatz.'],
    klein: ['Samen brauchen zum Keimen Wasser, Wärme und Luft.', 'Die Keimblätter versorgen den Keimling mit Nährstoffen.',
      'Zuerst wächst die Keimwurzel, dann der Spross.', 'Samen werden durch Wind, Tiere, Wasser oder selbst verbreitet.'] } },
];
