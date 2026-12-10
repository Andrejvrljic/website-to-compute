// Akte Hormone (NRW Sek I Kl. 9/10 „Hormonelle Regulation“: Stress, Blutzucker, Diabetes, Regelkreise; Profi-Stufe vertieft).
// Krimi-Stil nach den Missionsregeln: Gangs, Schmuggel, Betrug – kein Drogen-/Doping-Know-how, nur Wirkung und Risiken.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Hormone', 'hormon'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('hormon');
const at = (id) => W.KURS[id];

export const QH = {
  // H1 Hormonsystem & Stress
  hs1: q(B, 'Was sind Hormone?', ['*Botenstoffe, die Drüsen ins Blut abgeben und die an Zielzellen wirken', 'Nervenzellen im Gehirn', 'Vitamine aus der Nahrung'], 'Hormone reisen mit dem Blut durch den ganzen Körper – wirken aber nur dort, wo passende Rezeptoren sitzen.'),
  hs2: q(B, 'Warum wirkt ein Hormon nur an bestimmten Zellen?', ['*Nur diese Zellen haben den passenden Rezeptor (Schlüssel-Schloss-Prinzip).', 'Das Hormon weiß, wohin es muss.', 'Das Blut fließt nur zu diesen Zellen.'], 'Hormon und Rezeptor passen zusammen wie Schlüssel und Schloss.'),
  hs3: q(B, 'Wo wird Adrenalin gebildet?', ['*Im Nebennierenmark', 'In der Bauchspeicheldrüse', 'In der Schilddrüse'], 'Die Nebennieren sitzen wie Kappen auf den Nieren. Ihr Mark schüttet bei Gefahr Adrenalin aus.'),
  hs4: q(P, 'Welche Wirkung hat Adrenalin?', ['*Bronchien weiten sich, Glukose wird aus Glykogen freigesetzt, das Herz schlägt schneller.', 'Die Verdauung wird angeregt.', 'Die Pupillen werden eng und der Puls sinkt.'], 'Kampf oder Flucht: Energie und Sauerstoff für die Muskeln, Verdauung wird gedrosselt.'),
  hs5: q(P, 'Welche Rolle spielt Cortisol bei Dauerstress?', ['*Es wird bei länger anhaltendem Stress ausgeschüttet; dauerhaft erhöht schwächt es u. a. das Immunsystem.', 'Es senkt den Blutzucker.', 'Es wird nur im Schlaf gebildet.'], 'Cortisol stammt aus der Nebennierenrinde. Kurzfristig hilfreich, dauerhaft schädlich.'),
  hs4_k: q(Kl, 'Was passiert bei Schreck und Stress im Körper?', ['*Das Herz schlägt schneller und die Atmung wird schneller.', 'Man wird sofort müde.', 'Das Herz schlägt langsamer.'], 'Adrenalin macht den Körper in Sekunden bereit für Kampf oder Flucht.'),
  hs5_k: q(Kl, 'Warum ist Dauerstress ungesund?', ['*Der Körper bleibt im Alarmzustand – das kann krank machen (z. B. Schlafprobleme, häufigere Infekte).', 'Stress ist immer gesund.', 'Stress macht stärker, je länger er dauert.'], 'Pausen, Schlaf, Bewegung und Gespräche helfen, Stress abzubauen.'),
  // H2 Blutzucker
  hz1: q(B, 'Welches Organ regelt den Blutzucker mit Insulin und Glukagon?', ['*Die Bauchspeicheldrüse', 'Das Herz', 'Die Lunge'], 'In der Bauchspeicheldrüse liegen die Langerhans-Inseln – sie messen den Blutzucker und schütten die Hormone aus.'),
  hz2: q(B, 'Was bewirkt Insulin?', ['*Es senkt den Blutzucker: Zellen nehmen Glukose auf, die Leber speichert sie als Glykogen.', 'Es erhöht den Blutzucker.', 'Es baut Muskeln ab.'], 'Insulin öffnet den Zellen sozusagen die Tür für Glukose.'),
  hz3: q(B, 'Wann schüttet die Bauchspeicheldrüse Glukagon aus?', ['*Wenn der Blutzucker zu niedrig ist, z. B. bei Hunger oder Sport', 'Direkt nach dem Essen', 'Nur nachts'], 'Glukagon lässt die Leber Glykogen abbauen – Glukose strömt ins Blut.'),
  hz4: q(P, 'Wie nennt man das Zusammenspiel von Insulin und Glukagon?', ['*Antagonismus (Gegenspieler) in einem Regelkreis mit negativer Rückkopplung', 'Synergie (sie verstärken sich)', 'Diffusion'], 'Sollwert ca. 70–100 mg/dl nüchtern: Abweichungen werden durch das jeweilige Gegenspieler-Hormon ausgeglichen.'),
  hz5: q(P, 'Welche Zellen bilden Insulin?', ['*Die B-Zellen (β-Zellen) der Langerhans-Inseln', 'Die A-Zellen (α-Zellen) der Langerhans-Inseln', 'Leberzellen'], 'A-Zellen bilden Glukagon, B-Zellen Insulin.'),
  hz4_k: q(Kl, 'Wie hoch ist der Blutzucker nüchtern ungefähr?', ['*Etwa 70–100 mg/dl', 'Etwa 500 mg/dl', 'Etwa 5 mg/dl'], 'Nach dem Essen steigt er kurz an, bei Gesunden aber selten über 140 mg/dl.'),
  hz5_k: q(Kl, 'In welcher Form speichert die Leber Zucker?', ['*Als Glykogen', 'Als Insulin', 'Als Salz'], 'Glykogen ist eine Speicherform aus vielen Glukose-Bausteinen.'),
  // H3 Diabetes
  hd1: q(B, 'Was ist die Ursache von Diabetes Typ 1?', ['*Das Immunsystem zerstört die insulinbildenden Zellen (Autoimmunerkrankung).', 'Zu viele Süßigkeiten.', 'Bewegungsmangel allein.'], 'Typ 1 beginnt oft schon im Kindes- oder Jugendalter. Betroffene müssen lebenslang Insulin zuführen.'),
  hd2: q(B, 'Was hilft bei Typ-2-Diabetes oft schon im frühen Stadium?', ['*Mehr Bewegung, gesunde Ernährung und Abnehmen', 'Gar nichts', 'Nur mehr Schlaf'], 'Typ 2 hängt stark mit Lebensstil und Veranlagung zusammen; später helfen Medikamente oder Insulin.'),
  hd3: q(B, 'Warum wird Insulin gespritzt und nicht als Tablette geschluckt?', ['*Insulin ist ein Eiweiß und würde im Magen-Darm-Trakt verdaut.', 'Tabletten wären zu klein.', 'Es schmeckt zu bitter.'], 'Darum: Pen, Spritze oder Insulinpumpe ins Unterhautfettgewebe.'),
  hd4: q(P, 'Was ist Insulinresistenz?', ['*Körperzellen reagieren schlechter auf Insulin – trotz Insulin bleibt der Blutzucker hoch.', 'Insulin fehlt völlig.', 'Das Immunsystem greift Insulin im Blut an.'], 'Typisch für Typ-2-Diabetes. Die Bauchspeicheldrüse arbeitet zunächst auf Hochtouren und erschöpft sich mit der Zeit.'),
  hd5: q(P, 'Woran erkennt man einen Unterzucker (Hypoglykämie)?', ['*Zittern, Schwitzen, Heißhunger, Verwirrtheit', 'Großer Durst und häufiges Wasserlassen', 'Hohes Fieber'], 'Durst und häufiges Wasserlassen sind dagegen Zeichen für zu HOHEN Blutzucker.'),
  hd4_k: q(Kl, 'Wie misst ein Mensch mit Diabetes seinen Blutzucker?', ['*Mit einem Messgerät aus einem Blutstropfen oder mit einem Sensor auf der Haut', 'Mit einem Fieberthermometer', 'Am Puls'], 'Viele tragen heute Sensoren, die den Wert ans Handy schicken.'),
  hd5_k: q(Kl, 'Was gibt man bei Unterzucker?', ['*Schnell Traubenzucker oder Saft', 'Eine Insulinspritze', 'Ein Glas Wasser'], 'Ist die Person bewusstlos: nichts in den Mund, Notruf 112.'),
  // H4 Regelkreise & Doping
  ho1: q(B, 'Was bewirken Anabolika?', ['*Muskelaufbau – mit Nebenwirkungen wie Akne, Leberschäden und Herzproblemen', 'Nur mehr Ausdauer, ohne Risiko', 'Sie senken den Blutzucker'], 'Anabolika sind künstliche Abkömmlinge des Sexualhormons Testosteron.'),
  ho2: q(B, 'Was ist EPO?', ['*Ein Hormon aus der Niere, das die Bildung roter Blutkörperchen anregt', 'Ein Vitamin', 'Ein Schmerzmittel'], 'Mehr rote Blutkörperchen = mehr Sauerstofftransport. Darum wird EPO im Ausdauersport missbraucht.'),
  ho3: q(B, 'Was bedeutet negative Rückkopplung?', ['*Ein hoher Hormonspiegel bremst die weitere Ausschüttung des Hormons.', 'Ein hoher Hormonspiegel verstärkt die Ausschüttung immer weiter.', 'Hormone wirken nur einmal.'], 'So halten Regelkreise Werte stabil – wie ein Thermostat.'),
  ho4: q(P, 'Warum schrumpfen bei Anabolika-Missbrauch die Hoden?', ['*Das zugeführte Hormon hemmt über negative Rückkopplung LH und FSH – die Hoden werden nicht mehr stimuliert.', 'Die Hoden werden direkt vergiftet.', 'Die Muskeln brauchen den Platz.'], 'Hypothalamus und Hypophyse „messen“ den Hormonspiegel und drosseln ihre Signale.'),
  ho5: q(P, 'Warum ist EPO-Doping lebensgefährlich?', ['*Zu viele rote Blutkörperchen machen das Blut dickflüssig – Gefahr von Thrombose, Herzinfarkt, Schlaganfall.', 'EPO senkt den Sauerstoff im Blut.', 'Es ist völlig harmlos.'], 'Gerade nachts, wenn der Puls niedrig ist, kann das dicke Blut zum Problem werden.'),
  ho4_k: q(Kl, 'Welches Hormon wird bei Anabolika-Doping künstlich nachgeahmt?', ['*Testosteron', 'Melatonin', 'Adrenalin'], 'Testosteron fördert den Muskelaufbau – künstlich zugeführt bringt es den Hormonhaushalt durcheinander.'),
  ho5_k: q(Kl, 'Warum ist Doping im Jugendalter besonders gefährlich?', ['*Der Körper wächst noch – Hormonsystem und Organe können dauerhaft geschädigt werden.', 'Es ist ungefährlich, weil Jugendliche gesund sind.', 'Es macht nur schlauer.'], 'Zum Beispiel können sich die Wachstumsfugen der Knochen zu früh schließen.'),
};
M.addQuestions(QH);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const HORMON = [
  { id: 'hstress', key: 'k_hstress', name: 'Der Adrenalin-Kick', reward: 2600,
    giver: { name: 'Sanitäterin Lola', x: at('hstress').g[0], z: at('hstress').g[1], rot: 0, cols: COLS('#e63946', '#c68e64', '#2b1b12', '#1d3557'), o: { longHair: true } },
    intro: ['Die Straßenrenn-Gang „Los Pulsos“ verkauft „Adrenalin-Shots“ an Kids. Zwei sind schon mit Herzrasen umgekippt – ich hab sie selbst ins Krankenhaus gefahren.',
      'Ich will wissen, was in den Shots ist. Schau dich in ihrer Garage in Coral Gables um. Aber pass auf – die Pulsos mögen keine Schnüffler.'],
    startOpt: 'Ich schau mir die Garage an.',
    steps: [
      { x: at('hstress').s[0][0], z: at('hstress').s[0][1], sign: ['PULSOS GARAGE', 'Rennszene'], label: 'Garage durchsuchen', goal: 'Zerschlag die Shot-Kisten in der Garage der Pulsos in Coral Gables',
        doc: 'Zwischen den Scherben: Fläschchen „PURE ADRENALIN“ – laut Etikett Koffein, Taurin und viel Zucker. Daneben ein geklautes Biobuch, aufgeschlagen beim Hormonsystem. Die Pulsos haben alles durcheinandergeworfen.',
        pz: () => kl()
          ? assign('Welche Drüse?', 'RÄTSEL · HORMONDRÜSEN', 'Welches Hormon kommt aus welcher Drüse?', ['Nebenniere', 'Bauchspeicheldrüse', 'Schilddrüse'],
            [['Adrenalin', 1], ['Insulin', 2], ['Thyroxin', 3], ['Glukagon', 2], ['Cortisol', 1]], 'Richtig! Und echtes Adrenalin ist in den Shots nicht – nur Koffein und Zucker.')
          : assign('Nerven oder Hormone?', 'RÄTSEL · INFORMATIONSÜBERTRAGUNG', 'Gilt die Aussage für das Nervensystem oder das Hormonsystem?', ['Nervensystem', 'Hormonsystem'],
            [['Signale in Millisekunden über Axone', 1], ['Botenstoffe werden mit dem Blut verteilt', 2], ['Wirkung hält oft Minuten bis Tage an', 2], ['Gezielt an einen einzelnen Muskel', 1], ['Wirkt an allen Zellen mit passendem Rezeptor', 2]],
            'Richtig! Bei Stress arbeiten beide zusammen: Nerven schlagen sofort Alarm, Hormone halten den Alarm aufrecht.') },
      { x: at('hstress').s[1][0], z: at('hstress').s[1][1], sign: ['RETTUNGSWACHE 3', 'Notfall · Tag und Nacht'], label: 'Zu Lola', goal: 'Die Pulsos haben dich entdeckt – flieh zu Lolas Rettungswache in Downtown',
        doc: 'Lola misst deinen Puls: 142. „Willkommen in der Welt des Adrenalins. Dein Körper hat gerade genau das gemacht, was die Pulsos in Flaschen verkaufen wollen – nur gratis.“ Sie zeigt dir die Stressreaktion auf ihrem Tablet.',
        pz: () => kl()
          ? order('Die Stressreaktion', 'RÄTSEL · STRESS', 'Was passierte in deinem Körper? Bring es in die richtige Reihenfolge.', ['Du siehst die Pulsos – Gefahr!', 'Das Gehirn schlägt Alarm', 'Die Nebenniere schüttet Adrenalin aus', 'Herz und Atmung werden schneller, die Muskeln bekommen Energie'], ['Du wirst müde und schläfst ein'], 'Richtig! So konntest du schneller rennen als je zuvor.', 'Erst kommt die Gefahr, ganz am Ende die Wirkung.')
          : order('Die Stressreaktion', 'RÄTSEL · STRESS', 'Ordne die Stressreaktion.', ['Sinnesorgane melden Gefahr an das Gehirn', 'Der Hypothalamus aktiviert den Sympathikus', 'Das Nebennierenmark schüttet Adrenalin ins Blut aus', 'Adrenalin bindet an Rezeptoren der Zielzellen', 'Puls, Blutdruck und Blutzucker steigen'], ['Insulin senkt den Blutzucker'], 'Richtig! Bei Dauerstress übernimmt später Cortisol aus der Nebennierenrinde.', 'Erst Wahrnehmung, dann Nerven, dann Hormon, dann Wirkung.') },
    ],
    back: 'Und? Was ist in den Shots?', backOpt: 'Zucker und Koffein – und ich weiß jetzt, was echtes Adrenalin macht.',
    quiz: { profi: ['hs1', 'hs2', 'hs3', 'hs4', 'hs5'], klein: ['hs1', 'hs2', 'hs3', 'hs4_k', 'hs5_k'] },
    outro: 'Ich bring das zur Polizei. Die Pulsos verkaufen Zuckerwasser mit Koffein als „Adrenalin“ – und schicken Kids mit Herzrasen in meinen Wagen. Danke, Partner.',
    after: () => K.askTrack('hormon'),
    merk: { profi: ['Hormone: Botenstoffe endokriner Drüsen, über das Blut verteilt, Wirkung nur an Zielzellen mit passendem Rezeptor.', 'Nervensystem: schnell, gezielt, kurz. Hormonsystem: langsamer, breit, länger anhaltend.',
      'Stress: Hypothalamus → Sympathikus → Nebennierenmark → Adrenalin (Puls ↑, Bronchien weit, Glukose ↑, Verdauung ↓).', 'Dauerstress: Cortisol (Nebennierenrinde) – dauerhaft erhöht schwächt es u. a. das Immunsystem.'],
    klein: ['Hormone sind Botenstoffe, die mit dem Blut im Körper verteilt werden.', 'Sie wirken nur an Zellen mit passendem Rezeptor (Schlüssel-Schloss).',
      'Bei Gefahr schüttet die Nebenniere Adrenalin aus: Herz und Atmung werden schneller.', 'Dauerstress schadet dem Körper – Pausen und Schlaf helfen.'] } },
  { id: 'hzucker', key: 'k_hzucker', name: 'Zuckerschock', reward: 2900,
    giver: { name: 'Notärztin Dr. Rosa Fuentes', x: at('hzucker').g[0], z: at('hzucker').g[1], rot: 0, cols: COLS('#f1faee', '#8d5a3b', '#111111', '#457b9d'), o: { longHair: true, clipboard: true } },
    intro: ['Die „Sugar Kings“ verkaufen in ganz Nice Beach „Zero“-Energydrinks. Angeblich ohne Zucker. Gestern kam ein Junge mit Diabetes zu mir – Blutzucker über 400.',
      'Ich glaube, die Drinks sind voller Zucker. Besorg mir Proben vom Kiosk der Sugar Kings – und dann zeig ich dir in der Klinik, was Zucker im Blut eigentlich macht.'],
    startOpt: 'Ich hol die Proben.',
    steps: [
      { x: at('hzucker').s[0][0], z: at('hzucker').s[0][1], sign: ['SUGAR KINGS', 'Kiosk · „Zero“-Drinks'], label: 'Kiosk durchsuchen', goal: 'Sichere Drink-Proben am Kiosk der Sugar Kings in Nice Beach',
        doc: 'Im Lager hinter dem Kiosk: Säcke mit Haushaltszucker und Etiketten „ZERO SUGAR“. Daneben ein Zettel aus Rosas Klinik, den jemand mitgenommen hat – Insulin und Glukagon, völlig durcheinander.',
        pz: () => assign('Insulin oder Glukagon?', 'RÄTSEL · BLUTZUCKER', 'Welches Hormon passt?', ['Insulin', 'Glukagon'],
          kl() ? [['Wird nach dem Essen ausgeschüttet', 1], ['Senkt den Blutzucker', 1], ['Wird bei Hunger ausgeschüttet', 2], ['Hebt den Blutzucker', 2], ['Hilft der Leber, Zucker zu speichern', 1]]
            : [['Fördert die Glukoseaufnahme in Muskel- und Fettzellen', 1], ['Fördert den Glykogenabbau in der Leber', 2], ['Wird von B-Zellen der Langerhans-Inseln gebildet', 1], ['Wird von A-Zellen der Langerhans-Inseln gebildet', 2], ['Fördert den Glykogenaufbau', 1], ['Wird bei Blutzucker unter dem Sollwert ausgeschüttet', 2]],
          'Richtig! Zwei Gegenspieler – und die Sugar Kings bringen das System bei Diabetikern gefährlich durcheinander.') },
      { x: at('hzucker').s[1][0], z: at('hzucker').s[1][1], sign: ['KLINIKUM', 'Station 4 · Diabetologie'], label: 'Zu Dr. Fuentes', goal: 'Bring die Proben zu Dr. Fuentes ins Klinikum in Downtown',
        doc: 'Dr. Fuentes: „Labor bestätigt: 11 Stück Würfelzucker pro Dose. Ein gesunder Körper regelt das von allein – so, wie du es gerade selbst gesteuert hast. Für den Bericht brauche ich den Regelkreis.“',
        pz: () => kl()
          ? order('Der Blutzucker-Regelkreis', 'RÄTSEL · REGELKREIS', 'Bring den Ablauf nach einer „Zero“-Dose in die richtige Reihenfolge.', ['Zucker aus der Dose gelangt ins Blut', 'Die Bauchspeicheldrüse merkt: zu viel Zucker!', 'Sie schüttet Insulin aus', 'Die Zellen nehmen Zucker auf, der Blutzucker sinkt'], ['Glukagon wird ausgeschüttet'], 'Richtig! Bei Menschen mit Diabetes klappt genau das nicht richtig.', 'Am Anfang steht die Dose, am Ende ein normaler Blutzucker.')
          : order('Der Blutzucker-Regelkreis', 'RÄTSEL · REGELKREIS', 'Ordne den Regelkreis nach einer Mahlzeit.', ['Glukose aus dem Darm erhöht den Blutzucker (Störgröße)', 'B-Zellen der Langerhans-Inseln messen den Anstieg (Fühler)', 'Insulin wird ins Blut abgegeben (Stellgröße)', 'Zellen nehmen Glukose auf, Leber bildet Glykogen', 'Blutzucker sinkt auf den Sollwert (negative Rückkopplung)'], ['A-Zellen schütten Glukagon aus'], 'Richtig! Ein klassischer Regelkreis mit negativer Rückkopplung.', 'Störgröße – Fühler – Stellgröße – Wirkung – Sollwert.') },
    ],
    back: 'Na, haben wir die Sugar Kings?', backOpt: 'Elf Würfel Zucker pro „Zero“-Dose. Hören Sie zu …',
    quiz: { profi: ['hz1', 'hz2', 'hz3', 'hz4', 'hz5'], klein: ['hz1', 'hz2', 'hz3', 'hz4_k', 'hz5_k'] },
    outro: 'Die Lebensmittelaufsicht hat den Kiosk geschlossen, die Sugar Kings kriegen eine Anzeige wegen Betrugs und Körperverletzung. Und du weißt jetzt, wie deine Bauchspeicheldrüse jeden Tag schuftet.',
    merk: { profi: ['Blutzucker-Sollwert nüchtern ca. 70–100 mg/dl; Regelorgan: Langerhans-Inseln der Bauchspeicheldrüse.', 'Insulin (B-Zellen): Glukoseaufnahme in Zellen, Glykogenaufbau → Blutzucker sinkt.',
      'Glukagon (A-Zellen): Glykogenabbau in der Leber → Blutzucker steigt. Antagonisten.', 'Regelkreis: Störgröße → Fühler → Regler → Stellgröße → negative Rückkopplung.'],
    klein: ['Die Bauchspeicheldrüse regelt den Blutzucker.', 'Insulin senkt den Blutzucker, Glukagon hebt ihn – sie sind Gegenspieler.',
      'Die Leber speichert Zucker als Glykogen.', 'Normaler Blutzucker nüchtern: etwa 70–100 mg/dl.'] } },
  { id: 'hdiab', key: 'k_hdiab', name: 'Die Insulin-Mafia', reward: 3200,
    giver: { name: 'Señora Ortiz', x: at('hdiab').g[0], z: at('hdiab').g[1], rot: 0, cols: COLS('#9b5de5', '#c68e64', '#cccccc', '#3a3a3a'), o: { longHair: true } },
    intro: ['Mein Enkel Mateo hat Diabetes Typ 1. Er braucht jeden Tag Insulin. Aber die Gang „El Dulce“ kauft in den Apotheken alles auf und verkauft es für das Zehnfache weiter.',
      'Mateos Vorrat reicht nur noch bis morgen. Bitte – finde heraus, wo El Dulce das Insulin bunkert, und bring Mateo eine Packung.'],
    startOpt: 'Mateo kriegt sein Insulin.',
    steps: [
      { x: at('hdiab').s[0][0], z: at('hdiab').s[0][1], sign: ['EL DULCE', 'Lager · Privat'], label: 'Lager öffnen', goal: 'Beschatte den Lieferwagen von El Dulce bis zu ihrem Lager',
        doc: 'Im Lager: Kühlschränke voller Insulin-Pens. An der Wand ein Plakat, mit dem El Dulce Kunden ködert: „Typ 1, Typ 2 – egal, Insulin hilft immer gleich!“ Für die Polizei stellst du die Fakten richtig.',
        pz: () => assign('Typ 1 oder Typ 2?', 'RÄTSEL · DIABETES', 'Ordne zu: Diabetes Typ 1 oder Typ 2?', ['Typ 1', 'Typ 2'],
          kl() ? [['Beginnt oft schon im Kindes- oder Jugendalter', 1], ['Häufigste Form, oft mit Übergewicht und Bewegungsmangel', 2], ['Der Körper bildet gar kein Insulin mehr', 1], ['Im frühen Stadium helfen oft Bewegung und gesunde Ernährung', 2]]
            : [['Autoimmune Zerstörung der B-Zellen', 1], ['Insulinresistenz der Zielzellen', 2], ['Absoluter Insulinmangel – Insulin von Anfang an nötig', 1], ['Rund 90 % aller Diabetesfälle', 2], ['Lebensstil (Ernährung, Bewegung) beeinflusst den Verlauf stark', 2]],
          'Richtig! El Dulce lügt – und Mateo braucht sein Insulin wirklich jeden Tag.') },
      { x: at('hdiab').s[1][0], z: at('hdiab').s[1][1], sign: ['FAMILIE ORTIZ', 'Wohnung 2B'], label: 'Zu Mateo', goal: 'Bring das Insulin zu Mateo nach Brickell',
        doc: 'Mateo ist blass und zittert, als du ankommst: Er hat aus Angst, dass das Insulin nicht reicht, zu wenig gegessen und trotzdem gespritzt. Señora Ortiz ist panisch. Du weißt, was zu tun ist.',
        pz: () => kl()
          ? order('Erste Hilfe bei Unterzucker', 'RÄTSEL · NOTFALL', 'Was tust du in welcher Reihenfolge?', ['Anzeichen erkennen: Zittern, Schwitzen, Blässe', 'Sofort Traubenzucker oder Saft geben', 'Nach 15 Minuten den Blutzucker messen', 'Wird er bewusstlos: Notruf 112, nichts in den Mund'], ['Noch mehr Insulin spritzen'], 'Richtig! Mateo geht es nach dem Saft schnell besser.', 'Erst erkennen, dann Zucker, dann kontrollieren.')
          : order('Erste Hilfe bei Unterzucker', 'RÄTSEL · NOTFALL', 'Ordne die Maßnahmen.', ['Symptome erkennen (Zittern, Schwitzen, Verwirrtheit)', 'Schnell wirkende Kohlenhydrate geben (Traubenzucker, Saft)', 'Nach ca. 15 Minuten Blutzucker kontrollieren', 'Danach langsam wirkende Kohlenhydrate essen', 'Bei Bewusstlosigkeit: stabile Seitenlage, Notruf 112, ggf. Glukagon-Notfallset'], ['Zusätzlich Insulin spritzen'], 'Richtig! Mateo ist wieder stabil.', 'Schnelle Kohlenhydrate zuerst, langsame danach.') },
    ],
    back: 'Wie geht es Mateo?', backOpt: 'Er ist stabil – und hat Insulin für drei Monate.',
    quiz: { profi: ['hd1', 'hd2', 'hd3', 'hd4', 'hd5'], klein: ['hd1', 'hd2', 'hd3', 'hd4_k', 'hd5_k'] },
    outro: 'Die Polizei hat das Lager von El Dulce ausgeräumt – das Insulin geht zurück an die Apotheken. Mateo hat mir eine Zeichnung für dich mitgegeben: du, mit einem Insulin-Pen als Laserschwert.',
    merk: { profi: ['Typ 1: autoimmune Zerstörung der B-Zellen → absoluter Insulinmangel → lebenslang Insulin.', 'Typ 2: Insulinresistenz, später Erschöpfung der B-Zellen; Risikofaktoren Übergewicht, Bewegungsmangel, Veranlagung.',
      'Insulin ist ein Protein (Peptidhormon) → wird verdaut → muss injiziert werden.', 'Hypoglykämie: Zittern, Schwitzen, Verwirrtheit → schnelle Kohlenhydrate; Hyperglykämie: Durst, häufiges Wasserlassen.'],
    klein: ['Diabetes Typ 1: Der Körper bildet kein Insulin mehr – man muss es spritzen.', 'Diabetes Typ 2: Die Zellen reagieren schlecht auf Insulin; Bewegung und Ernährung helfen.',
      'Insulin wird gespritzt, weil es im Magen verdaut würde.', 'Bei Unterzucker: sofort Traubenzucker oder Saft; bei Bewusstlosigkeit 112.'] } },
  { id: 'hdoping', key: 'k_hdoping', name: 'Muscle Beach', reward: 3500,
    giver: { name: 'Coach Marisol', x: at('hdoping').g[0], z: at('hdoping').g[1], rot: 0, cols: COLS('#06d6a0', '#8d5a3b', '#111111', '#111111'), o: { longHair: true, shades: true } },
    intro: ['Mein bester Läufer, Diego, ist im Training zusammengebrochen. Er ist 17. Im Krankenhaus haben sie viel zu dickes Blut festgestellt.',
      'Er hat zugegeben, dass er im „Iron Gold Gym“ am Ocean Drive „Kraftkuren“ gekauft hat. Ich will diesen Laden dichtmachen – mit Beweisen.'],
    startOpt: 'Ich mach Fotos im Gym.',
    steps: [
      { x: at('hdoping').s[0][0], z: at('hdoping').s[0][1], sign: ['IRON GOLD GYM', 'Ocean Drive · 24/7'], label: 'Hinterzimmer prüfen', goal: 'Zerleg die Doping-Kühlschränke im Iron Gold Gym am Ocean Drive',
        doc: 'Zwischen den zerbeulten Kühlschränken ist klar: Iron Gold verkauft Anabolika, EPO und Aufputschmittel an Jugendliche. Für die Anzeige musst du zeigen, was die Mittel anrichten.',
        pz: () => assign('Welches Mittel?', 'RÄTSEL · DOPING', 'Ordne Wirkung und Nebenwirkung dem Mittel zu.', ['Anabolika', 'EPO', 'Aufputschmittel'],
          kl() ? [['Mehr Muskeln', 1], ['Mehr rote Blutkörperchen', 2], ['Man spürt keine Müdigkeit mehr', 3], ['Pickel und Hodenschrumpfen', 1], ['Dickes Blut – Gefahr von Blutgerinnseln', 2], ['Herzrasen', 3]]
            : [['Verstärkte Proteinsynthese im Muskel', 1], ['Erhöhter Hämatokrit (Anteil roter Blutkörperchen)', 2], ['Überdecken Erschöpfungssignale', 3], ['Leberschäden, Hodenatrophie', 1], ['Thrombose-, Infarkt- und Schlaganfallrisiko', 2], ['Herzrhythmusstörungen, Überhitzung', 3]],
          'Richtig! Diego hatte EPO bekommen – deshalb sein dickes Blut.') },
      { x: at('hdoping').s[1][0], z: at('hdoping').s[1][1], sign: ['SPORTMEDIZIN', 'Dr. Okafor'], label: 'Zu Dr. Okafor', goal: 'Lass dir in der Sportmedizin in Little Havana den Hormon-Regelkreis erklären',
        doc: 'Dr. Okafor: „Der Gym-Besitzer behauptet vor Gericht, Anabolika seien ‚natürlich‘, weil der Körper ja selbst Testosteron macht. Dann erklär mal dem Richter, wie der Körper das regelt.“',
        pz: () => kl()
          ? order('Der Testosteron-Regelkreis', 'RÄTSEL · REGELKREIS', 'Bring den Regelkreis in die richtige Reihenfolge.', ['Das Gehirn schickt ein Signal-Hormon los', 'Die Hoden bilden Testosteron', 'Das Gehirn misst: Es ist genug Testosteron da', 'Das Gehirn drosselt sein Signal'], ['Die Testosteron-Menge steigt immer weiter'], 'Richtig! Wer Anabolika spritzt, legt diesen Regelkreis lahm.', 'Signal – Produktion – Messung – Bremse.')
          : order('Der Testosteron-Regelkreis', 'RÄTSEL · REGELKREIS', 'Ordne die Hormonachse.', ['Hypothalamus gibt GnRH ab', 'Hypophyse schüttet LH und FSH aus', 'Hoden bilden Testosteron', 'Hoher Testosteronspiegel hemmt Hypothalamus und Hypophyse'], ['Hoher Testosteronspiegel verstärkt die LH-Ausschüttung'], 'Richtig! Darum fährt künstliches Testosteron die eigene Produktion herunter.', 'Gehirn – Hirnanhangdrüse – Hoden – Rückmeldung.') },
    ],
    back: 'Haben wir genug gegen Iron Gold?', backOpt: 'Fotos, Laborwerte, ein Gutachten. Hören Sie zu …',
    quiz: { profi: ['ho1', 'ho2', 'ho3', 'ho4', 'ho5'], klein: ['ho1', 'ho2', 'ho3', 'ho4_k', 'ho5_k'] },
    outro: 'Iron Golds Vorrat ist Schrott, der Laden ist versiegelt. Diego erholt sich – und will wieder laufen, ohne Abkürzungen. Die Akte Hormone ist geschlossen. Danke, Champion.',
    merk: { profi: ['Anabolika: Testosteron-Derivate; Muskelaufbau, aber Leberschäden, Herzrisiko, Akne, Hodenatrophie.', 'EPO: Nierenhormon, fördert Erythropoese → mehr O₂-Transport; Missbrauch: Blut dickflüssig → Thrombose, Infarkt.',
      'Hormonachse: Hypothalamus (GnRH) → Hypophyse (LH/FSH) → Hoden (Testosteron) – negative Rückkopplung.', 'Zugeführte Hormone hemmen die körpereigene Produktion (negative Rückkopplung).'],
    klein: ['Doping = verbotene Mittel zur Leistungssteigerung – mit gefährlichen Nebenwirkungen.', 'Anabolika ahmen Testosteron nach: mehr Muskeln, aber Schäden an Leber, Herz und Hoden.',
      'EPO macht mehr rote Blutkörperchen – das Blut wird dick, Gefahr von Blutgerinnseln.', 'Negative Rückkopplung: Ist genug Hormon da, bremst der Körper die eigene Produktion.'] } },
];
