// Akte Elektrische Energieversorgung (Physik, NRW Sek I Kl. 9/10: Induktion, Dynamo/Generator, Transformator,
// Energieübertragung im Netz, Kraftwerke, Energieumwandlung und Wirkungsgrad). Krimi-Stil: Stromdiebe, Sabotage, Blackout-Coup.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Physik · Energieversorgung', 'strom'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('strom');
const at = (id) => W.KURS[id];

export const QE = {
  // S1 Induktion
  ei1: q(B, 'Wann wird in einer Spule eine Spannung induziert?', ['*Wenn sich das Magnetfeld in der Spule ändert – z. B. weil ein Magnet bewegt wird.', 'Immer, wenn ein Magnet in der Nähe liegt.', 'Nur, wenn eine Batterie angeschlossen ist.'], 'Ein ruhender Magnet in der Spule erzeugt keine Spannung – es kommt auf die Änderung an.'),
  ei2: q(B, 'Wie bekommt man eine größere Induktionsspannung?', ['*Magnet schneller bewegen, stärkeren Magneten nehmen, mehr Windungen', 'Die Spule rot anmalen', 'Den Magneten langsamer bewegen'], 'Schnellere Änderung und mehr Windungen = mehr Spannung.'),
  ei3: q(B, 'Welche Energieumwandlung findet in einem Fahrraddynamo statt?', ['*Bewegungsenergie wird in elektrische Energie umgewandelt.', 'Elektrische Energie wird in Bewegungsenergie umgewandelt.', 'Wärme wird in Licht umgewandelt.'], 'Darum tritt es sich mit eingeschaltetem Dynamo etwas schwerer.'),
  ei4: q(P, 'Warum schlägt das Messgerät beim Herausziehen des Magneten in die andere Richtung aus?', ['*Das Magnetfeld nimmt ab statt zu – die Induktionsspannung kehrt ihr Vorzeichen um (Lenzsche Regel).', 'Weil der Magnet umgedreht wurde.', 'Weil die Spule warm wird.'], 'Der induzierte Strom wirkt immer seiner Ursache entgegen.'),
  ei5: q(P, 'Was beschreibt das Induktionsgesetz U = −N · ΔΦ/Δt?', ['*Die Spannung ist proportional zur Windungszahl und zur Änderungsrate des magnetischen Flusses.', 'Die Spannung hängt nur vom Material der Spule ab.', 'Die Spannung ist proportional zum Widerstand.'], 'Φ = B · A: Ändern kann sich das Feld B oder die durchsetzte Fläche A.'),
  ei4_k: q(Kl, 'Was passiert, wenn der Magnet ruhig in der Spule liegt?', ['*Es wird keine Spannung induziert.', 'Es fließt ein sehr großer Strom.', 'Die Spule wird magnetisch und zieht Eisen an.'], 'Nur eine Änderung des Magnetfelds erzeugt Spannung.'),
  ei5_k: q(Kl, 'Welche Geräte nutzen Induktion?', ['*Dynamo, Generator, Induktionsherd, kabelloses Ladegerät', 'Taschenlampe mit Batterie', 'Kerze'], 'Überall dort, wo sich Magnetfelder ändern und dadurch Spannung entsteht.'),
  // S2 Generator
  eg1: q(B, 'Wie funktioniert ein Generator?', ['*Eine Spule dreht sich im Magnetfeld (oder ein Magnet in der Spule) – dabei wird Spannung induziert.', 'Er speichert Strom wie eine Batterie.', 'Er verbrennt Kohle direkt zu Strom.'], 'Fast jedes Kraftwerk hat einen Generator – angetrieben von Dampf, Wasser oder Wind.'),
  eg2: q(B, 'Warum liefert ein Generator Wechselspannung?', ['*Bei jeder Umdrehung ändert sich die Richtung des Magnetfelds in der Spule zweimal.', 'Weil der Strom müde wird.', 'Weil die Kabel wechseln.'], 'Die Spannung verläuft sinusförmig.'),
  eg3: q(B, 'Mit welcher Frequenz läuft das Stromnetz in Europa?', ['*50 Hertz', '230 Hertz', '1 Hertz'], '50-mal pro Sekunde wiederholt sich der Spannungsverlauf.'),
  eg4: q(P, 'Warum sinkt die Netzfrequenz, wenn plötzlich viele Verbraucher eingeschaltet werden?', ['*Den Generatoren wird mehr elektrische Energie entnommen als zugeführt wird – sie werden gebremst.', 'Weil die Kabel länger werden.', 'Die Frequenz steigt dann.'], 'Darum regeln Kraftwerke ständig nach – Angebot und Nachfrage müssen sich die Waage halten.'),
  eg5: q(P, 'Ein Generator hat ein Polpaar. Wie oft dreht er sich bei 50 Hz?', ['*50-mal pro Sekunde (3000 Umdrehungen pro Minute)', '1-mal pro Sekunde', '230-mal pro Sekunde'], 'Mit mehr Polpaaren reichen weniger Umdrehungen – z. B. bei langsamen Wasserturbinen.'),
  eg4_k: q(Kl, 'Was treibt den Generator in einem Wasserkraftwerk an?', ['*Eine Turbine, die vom strömenden Wasser gedreht wird', 'Eine Batterie', 'Die Sonne direkt'], 'Lageenergie des Wassers → Bewegungsenergie → elektrische Energie.'),
  eg5_k: q(Kl, 'Was ist der Unterschied zwischen Dynamo und Generator?', ['*Im Prinzip keiner – beide wandeln Bewegung durch Induktion in elektrische Energie um.', 'Ein Dynamo braucht Benzin.', 'Ein Generator braucht keine Magneten.'], 'Kleine Generatoren (z. B. am Fahrrad) nennt man oft Dynamo.'),
  // S3 Transformator
  et1: q(B, 'Wozu dient ein Transformator?', ['*Er wandelt Wechselspannungen um – höher oder niedriger.', 'Er erzeugt elektrische Energie aus dem Nichts.', 'Er verwandelt Gleichstrom in Licht.'], 'Dein Handy-Ladegerät macht z. B. aus 230 V eine kleine Spannung.'),
  et2: q(B, 'Primärspule 1000 Windungen, Sekundärspule 100 Windungen, 230 V Eingang. Wie groß ist die Ausgangsspannung?', ['*23 V', '2300 V', '230 V'], 'U₂ : U₁ = N₂ : N₁ → 230 V · 100/1000 = 23 V.'),
  et3: q(B, 'Warum funktioniert ein Transformator nicht mit einer Batterie?', ['*Gleichstrom erzeugt ein konstantes Magnetfeld – es ändert sich nichts, also wird nichts induziert.', 'Batterien sind zu schwach.', 'Weil Batterien aus Plastik sind.'], 'Nur beim Ein- und Ausschalten zuckt das Messgerät kurz.'),
  et4: q(P, 'Ein idealer Trafo setzt die Spannung auf ein Zehntel herab. Was passiert mit der Stromstärke?', ['*Sie wird zehnmal so groß (I₂ : I₁ = N₁ : N₂).', 'Sie bleibt gleich.', 'Sie wird auch ein Zehntel.'], 'Die Leistung P = U · I bleibt (fast) gleich – deshalb haben Schweißtrafos dicke Kabel.'),
  et5: q(P, 'Wozu dient der Eisenkern im Transformator?', ['*Er bündelt das Magnetfeld und leitet es von der Primär- zur Sekundärspule.', 'Er macht den Trafo schwerer, damit er nicht umfällt.', 'Er isoliert die Spulen.'], 'Der Kern ist geblättert, damit sich darin keine großen Wirbelströme bilden.'),
  et4_k: q(Kl, 'Woran erkennt man einen Transformator?', ['*Zwei Spulen auf einem gemeinsamen Eisenkern', 'Ein großer Akku', 'Ein Propeller'], 'Die Spulen sind elektrisch nicht verbunden – nur über das Magnetfeld.'),
  et5_k: q(Kl, 'Die Sekundärspule hat mehr Windungen als die Primärspule. Was passiert?', ['*Die Spannung wird hochtransformiert (größer).', 'Die Spannung wird kleiner.', 'Es passiert nichts.'], 'Mehr Windungen auf der Ausgangsseite = höhere Spannung.'),
  // S4 Netz
  en1: q(B, 'Warum wird Strom über weite Strecken mit Hochspannung übertragen?', ['*Bei hoher Spannung ist die Stromstärke klein – dadurch geht viel weniger Energie in den Leitungen verloren.', 'Weil Hochspannung schneller ist.', 'Damit niemand die Leitungen anfasst.'], 'Die Verluste wachsen mit dem Quadrat der Stromstärke (P = I² · R).'),
  en2: q(B, 'Wo wird die Hochspannung wieder heruntertransformiert?', ['*In Umspannwerken und Ortsnetzstationen – zuletzt auf 230 V für die Steckdose', 'In der Steckdose selbst', 'Gar nicht'], '380 kV → 110 kV → 10 kV → 400/230 V.'),
  en3: q(B, 'Was ist ein Blackout?', ['*Ein großflächiger Stromausfall', 'Ein Kraftwerk, das schwarzen Rauch macht', 'Eine Sonnenfinsternis'], 'Ein Ausfall kann sich ausbreiten, wenn andere Leitungen überlastet werden.'),
  en4: q(P, 'Die Übertragungsspannung wird verdoppelt (gleiche Leistung). Wie ändern sich die Leitungsverluste?', ['*Sie sinken auf ein Viertel.', 'Sie halbieren sich.', 'Sie verdoppeln sich.'], 'Doppelte Spannung → halbe Stromstärke → (½)² = ¼ der Verluste.'),
  en5: q(P, 'Warum gibt es Hochspannungs-Gleichstrom-Übertragung (HGÜ) für sehr lange Strecken?', ['*Bei sehr langen Leitungen und Seekabeln sind die Verluste mit Gleichspannung geringer.', 'Weil Gleichstrom billiger zu erzeugen ist.', 'Weil Trafos dort verboten sind.'], 'Wechselstrom verursacht zusätzliche Verluste durch das ständige Umladen der Leitungen.'),
  en4_k: q(Kl, 'Wie hoch ist die Spannung in großen Überlandleitungen?', ['*Bis zu 380 000 Volt', '230 Volt', '12 Volt'], 'Deshalb: Niemals auf Strommasten klettern – schon die Nähe ist lebensgefährlich!'),
  en5_k: q(Kl, 'Was passiert mit der Energie, die in Leitungen „verloren“ geht?', ['*Sie wird in Wärme umgewandelt.', 'Sie verschwindet einfach.', 'Sie fließt zurück ins Kraftwerk.'], 'Energie geht nie verloren – sie wird nur in nicht nutzbare Formen umgewandelt (Energieentwertung).'),
  // S5 Kraftwerke & Wirkungsgrad
  ek1: q(B, 'Was gibt der Wirkungsgrad an?', ['*Welcher Anteil der zugeführten Energie in nutzbare Energie umgewandelt wird', 'Wie schnell ein Kraftwerk arbeitet', 'Wie groß ein Kraftwerk ist'], 'η = nutzbare Energie : zugeführte Energie, z. B. 40 %.'),
  ek2: q(B, 'Welche Energieumwandlungskette hat ein Kohlekraftwerk?', ['*Chemische Energie → Wärme → Bewegungsenergie → elektrische Energie', 'Licht → elektrische Energie', 'Elektrische Energie → Kohle'], 'Kohle wird verbrannt, Wasserdampf treibt eine Turbine, die den Generator dreht.'),
  ek3: q(B, 'Warum ist eine LED sparsamer als eine Glühlampe?', ['*Sie wandelt einen viel größeren Anteil der Energie in Licht um – weniger wird zu Wärme.', 'Weil sie kleiner ist.', 'Weil sie weniger Licht macht.'], 'Glühlampe ca. 5 % Licht, LED ca. 40 %.'),
  ek4: q(P, 'Ein Kraftwerk hat η = 40 % und liefert 400 MW elektrische Leistung. Wie viel Wärmeleistung wird ungenutzt abgegeben?', ['*600 MW', '160 MW', '400 MW'], 'Zugeführt: 400 MW / 0,4 = 1000 MW. Ungenutzt: 1000 − 400 = 600 MW (Kühlturm, Fluss).'),
  ek5: q(P, 'Warum steigt der Gesamtwirkungsgrad bei Kraft-Wärme-Kopplung?', ['*Die Abwärme wird zum Heizen genutzt statt in die Umwelt abgegeben.', 'Weil mehr Kohle verbrannt wird.', 'Weil der Generator schneller dreht.'], 'Blockheizkraftwerke erreichen so Gesamtwirkungsgrade von 80–90 %.'),
  ek4_k: q(Kl, 'Welches Kraftwerk nutzt eine erneuerbare Energiequelle?', ['*Windkraftanlage', 'Kohlekraftwerk', 'Gaskraftwerk'], 'Auch Sonne, Wasser, Biomasse und Erdwärme sind erneuerbar.'),
  ek5_k: q(Kl, 'Was wird aus der Energie, die nicht nutzbar umgewandelt wird?', ['*Meist Wärme an die Umgebung', 'Sie wird zu Müll.', 'Gar nichts – es gibt keine Verluste.'], 'Energieerhaltung: Die Gesamtenergie bleibt gleich, aber sie wird entwertet.'),
};
M.addQuestions(QE);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const STROM = [
  { id: 'eind', key: 'k_eind', name: 'Der Dynamo-Dieb', reward: 3000,
    giver: { name: 'Fahrradhändler Kofi', x: at('eind').g[0], z: at('eind').g[1], rot: 0, cols: COLS('#2a9d8f', '#5c3a21', '#111111', '#264653'), o: {} },
    intro: ['Irgendein Typ klaut nachts die Nabendynamos aus meinen E-Bikes! Mein Lehrling sagt, er verkauft sie an „Sparky“, der damit eine illegale Stromtankstelle in Little Havana betreibt.',
      'Schnapp ihn dir. Und dann zeig ich dir in meiner Werkstatt, wie so ein Dynamo überhaupt Strom macht – ganz ohne Batterie.'],
    startOpt: 'Ich hol mir den Dieb.',
    steps: [
      { x: at('eind').s[0][0], z: at('eind').s[0][1], sign: ['SPARKY’S', 'Strom-Tankstelle · Bar'], label: 'Sparky stellen', goal: 'Schnapp dir Sparky in Little Havana',
        doc: 'In Sparkys Kiste: geklaute Dynamos, Fahrradlampen, Handys an Ladekabeln. Auf einem Zettel hat Sparky notiert, welche Geräte „Strom machen“ und welche „Strom brauchen“ – völlig durcheinander.',
        pz: () => assign('Wandler oder Verbraucher?', 'RÄTSEL · ENERGIEUMWANDLUNG', 'Was wandelt Bewegung in elektrische Energie um – und was elektrische Energie in etwas anderes?', ['Bewegung → elektrische Energie', 'elektrische Energie → etwas anderes'],
          kl() ? [['Fahrraddynamo', 1], ['Windrad', 1], ['Kurbel-Taschenlampe', 1], ['Elektromotor', 2], ['Fahrradlampe', 2], ['Wasserkocher', 2]]
            : [['Fahrraddynamo', 1], ['Generator im Wasserkraftwerk', 1], ['Rekuperation beim E-Auto (Bremsen)', 1], ['Elektromotor', 2], ['LED-Rücklicht', 2], ['Tauchsieder', 2], ['Lautsprecher', 2]],
          'Richtig! Und das Spannende: Ein Elektromotor ist ein umgekehrter Generator.') },
      { x: at('eind').s[1][0], z: at('eind').s[1][1], sign: ['KOFI BIKES', 'Werkstatt'], label: 'In die Werkstatt', goal: 'Bring die Dynamos zurück in Kofis Werkstatt in Downtown',
        doc: 'Kofi: „Jetzt weißt du, warum Sparkys Bude lief. Schreib mir auf, wie so ein Dynamo arbeitet – für die Polizei.“',
        pz: () => order('So arbeitet der Dynamo', 'RÄTSEL · INDUKTION', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Das Rad dreht sich', 'Der Magnet im Dynamo dreht sich mit', 'Das Magnetfeld in der Spule ändert sich ständig', 'In der Spule entsteht eine Spannung', 'Die Lampe leuchtet']
          : ['Muskelkraft dreht das Rad (Bewegungsenergie)', 'Der Dauermagnet rotiert vor der Spule', 'Der magnetische Fluss durch die Spule ändert sich periodisch', 'Es wird eine Wechselspannung induziert (U ~ N · ΔΦ/Δt)', 'Der Strom verrichtet in der Lampe Arbeit – Licht und Wärme'],
          ['Die Batterie im Dynamo entlädt sich'], 'Richtig! Sparky ist überführt.', 'Am Anfang steht die Bewegung.') },
    ],
    back: 'Und? Hast du meine Dynamos?', backOpt: 'Alle zurück. Und ich weiß jetzt, wie sie funktionieren …',
    quiz: { profi: ['ei1', 'ei2', 'ei3', 'ei4', 'ei5'], klein: ['ei1', 'ei2', 'ei3', 'ei4_k', 'ei5_k'] },
    outro: 'Sparky sitzt, die Stromtankstelle ist dicht. Und du verstehst mehr von Dynamos als mein Lehrling. Willkommen in der Akte Energieversorgung!',
    after: () => K.askTrack('strom'),
    merk: { profi: ['Elektromagnetische Induktion: Ändert sich der magnetische Fluss Φ = B · A durch eine Spule, wird eine Spannung induziert.', 'Induktionsgesetz: U = −N · ΔΦ/Δt – größer bei mehr Windungen, stärkerem Magneten, schnellerer Änderung.',
      'Lenzsche Regel: Der Induktionsstrom wirkt seiner Ursache entgegen (Vorzeichenwechsel beim Herausziehen).', 'Dynamo: Bewegungsenergie → elektrische Energie; Elektromotor: umgekehrt.'],
    klein: ['Bewegt man einen Magneten in einer Spule, entsteht eine Spannung (Induktion).', 'Ruht der Magnet, entsteht keine Spannung – es kommt auf die Änderung an.',
      'Mehr Spannung: schneller bewegen, stärkerer Magnet, mehr Windungen.', 'Ein Dynamo wandelt Bewegungsenergie in elektrische Energie um.'] } },
  { id: 'egen', key: 'k_egen', name: 'Sabotage im Pumpwerk', reward: 3200,
    giver: { name: 'Ingenieurin Dr. Wen Li', x: at('egen').g[0], z: at('egen').g[1], rot: 0, cols: COLS('#ffb703', '#f1c27d', '#111111', '#023047'), o: { longHair: true, clipboard: true } },
    intro: ['Das Pumpkraftwerk an den Everglades liefert Strom für halb Nice City. Seit gestern schwankt die Netzfrequenz – die Uhren in den Ampeln gehen falsch, Maschinen fallen aus.',
      'Jemand ist ins Pumpwerk eingestiegen und hat am Generator rumgespielt. Schleich dich rein, find raus, was die gemacht haben – und dann übernimmst du in der Leitwarte die Steuerung.'],
    startOpt: 'Ich schleich mich rein.',
    steps: [
      { x: at('egen').s[0][0], z: at('egen').s[0][1], sign: ['PUMPWERK', 'Everglades · Betreten verboten'], label: 'Generatorhalle', goal: 'Schleich dich ins Pumpwerk an den Everglades',
        doc: 'In der Halle: Die Saboteure haben den Generator teilweise zerlegt. Daneben liegen die Bauteile – mit falschen Schildchen.',
        pz: () => assign('Bauteile des Kraftwerks', 'RÄTSEL · GENERATOR', 'Was gehört wozu?', kl() ? ['Turbine', 'Generator'] : ['Turbine', 'Generator (Läufer)', 'Generator (Ständer)'],
          kl() ? [['Schaufelrad, das vom Wasser gedreht wird', 1], ['Wandelt Bewegung in Strom um', 2], ['Magnet, der sich dreht', 2], ['Spulen mit Kupferdraht', 2], ['Wasser drückt dagegen', 1]]
            : [['Schaufelrad, vom Wasser angetrieben', 1], ['Leitapparat regelt den Wasserzufluss', 1], ['Rotierender Elektromagnet (Erregerwicklung)', 2], ['Welle, mit der Turbine gekoppelt', 2], ['Feststehende Induktionsspulen', 3], ['Hier wird die Wechselspannung abgegriffen', 3]],
          'Richtig! Die Saboteure haben den Wasserzufluss verstellt – deshalb schwankt die Frequenz.') },
      { x: at('egen').s[1][0], z: at('egen').s[1][1], sign: ['LEITWARTE', 'Netzbetrieb Nice City'], label: 'Steuerung übernehmen', goal: 'Halte in der Leitwarte die Netzfrequenz stabil',
        doc: 'Dr. Li: „Das Netz ist wieder stabil. Für den Bericht brauche ich noch die Energiekette des Pumpwerks.“',
        pz: () => order('Energiekette Wasserkraft', 'RÄTSEL · ENERGIEFORMEN', 'Von der Quelle bis zur Steckdose.', kl()
          ? ['Wasser oben im Speichersee (Lageenergie)', 'Wasser stürzt herab (Bewegungsenergie)', 'Turbine dreht sich', 'Generator erzeugt elektrische Energie', 'Strom fließt in die Stadt']
          : ['Potenzielle Energie des Wassers im Oberbecken', 'Kinetische Energie des Wassers in der Druckleitung', 'Rotationsenergie von Turbine und Läufer', 'Elektrische Energie durch Induktion im Ständer', 'Übertragung ins Netz mit 50 Hz'],
          ['Chemische Energie der Kohle'], 'Richtig! Und nachts pumpt das Werk mit überschüssigem Strom Wasser wieder nach oben – ein riesiger Speicher.', 'Es beginnt mit dem Wasser ganz oben.') },
    ],
    back: 'Läuft das Netz wieder?', backOpt: 'Stabile 50 Hertz. Hören Sie zu …',
    quiz: { profi: ['eg1', 'eg2', 'eg3', 'eg4', 'eg5'], klein: ['eg1', 'eg2', 'eg3', 'eg4_k', 'eg5_k'] },
    outro: 'Die Saboteure wollten die Stadt in Unruhe versetzen – dank dir blieben die Lichter an. Die Polizei sucht jetzt ihren Auftraggeber. Irgendwer plant etwas Größeres …',
    merk: { profi: ['Generator: Läufer (Magnet) dreht sich im Ständer (Spulen) → sinusförmige Wechselspannung durch Induktion.', 'Frequenz f = Drehzahl · Polpaarzahl; Netz in Europa: 50 Hz.',
      'Mehr Last bremst die Generatoren → Frequenz sinkt; Kraftwerke regeln die Antriebsleistung nach (Gleichgewicht Erzeugung = Verbrauch).', 'Pumpspeicherkraftwerk: Lageenergie ↔ elektrische Energie, speichert Überschussstrom.'],
    klein: ['Im Generator dreht sich ein Magnet in Spulen (oder umgekehrt) – so entsteht Wechselspannung.', 'Das Stromnetz hat 50 Hertz.',
      'Schalten viele Menschen gleichzeitig Geräte ein, müssen die Kraftwerke mehr leisten.', 'Wasserkraft: Lageenergie → Bewegungsenergie → elektrische Energie.'] } },
  { id: 'etrafo', key: 'k_etrafo', name: 'Der Trafo-Klau', reward: 3400,
    giver: { name: 'Stadtwerke-Chef Mr. Oduya', x: at('etrafo').g[0], z: at('etrafo').g[1], rot: 0, cols: COLS('#e9ecef', '#5c3a21', '#cccccc', '#343a40'), o: { shades: true } },
    intro: ['Aus einer Ortsnetzstation wurde ein kompletter Transformator geklaut – drei Tonnen Kupfer und Eisen! Ein ganzes Viertel hat keinen Strom.',
      'Trafos brummen mit 100 Hz, wenn sie unter Spannung stehen – mit einem Magnetfeld-Sensor findest du ihn. Danach brauche ich dich in der Werkstatt: Wir müssen Ersatz-Trafos richtig einstellen.'],
    startOpt: 'Ich such den Trafo.',
    steps: [
      { x: at('etrafo').s[0][0], z: at('etrafo').s[0][1], sign: ['SCHROTT KING', 'Kupfer · Metalle · Ankauf'], label: 'Trafo sichern', goal: 'Find den geklauten Trafo mit dem Magnetfeld-Sensor',
        doc: 'Auf dem Schrottplatz: Der Trafo steht noch – die Diebe wollten ihn ausschlachten. Auf dem Typenschild sind die Daten zerkratzt. Ordne zu, was du darüber weißt.',
        pz: () => assign('Primär oder sekundär?', 'RÄTSEL · TRANSFORMATOR', 'Ein Trafo macht aus 10 000 V die 400 V für die Häuser. Was gehört zu welcher Seite?', ['Primärseite (Eingang)', 'Sekundärseite (Ausgang)'],
          kl() ? [['10 000 V', 1], ['400 V', 2], ['viele Windungen', 1], ['wenige Windungen', 2], ['Kabel zu den Häusern', 2]]
            : [['U₁ = 10 kV', 1], ['U₂ = 400 V', 2], ['N = 2500 Windungen', 1], ['N = 100 Windungen', 2], ['kleine Stromstärke, dünner Draht', 1], ['große Stromstärke, dicker Draht', 2]],
          'Richtig! Spannungen verhalten sich wie die Windungszahlen – Stromstärken genau umgekehrt.') },
      { x: at('etrafo').s[1][0], z: at('etrafo').s[1][1], sign: ['STADTWERKE', 'Trafo-Werkstatt'], label: 'In die Werkstatt', goal: 'Stell in der Trafo-Werkstatt die Ersatz-Trafos ein',
        doc: 'Mr. Oduya: „Gute Arbeit. Für die Versicherung: Erklär kurz, wie ein Trafo funktioniert.“',
        pz: () => order('So arbeitet ein Transformator', 'RÄTSEL · TRAFO', 'Ordne die Schritte.', kl()
          ? ['Wechselstrom fließt durch die Primärspule', 'Er erzeugt ein Magnetfeld, das sich ständig ändert', 'Der Eisenkern leitet das Feld zur Sekundärspule', 'In der Sekundärspule wird eine Spannung induziert', 'Die Spannung hängt vom Windungsverhältnis ab']
          : ['Wechselspannung U₁ an der Primärspule', 'Periodisch wechselndes Magnetfeld (Wechselfluss)', 'Eisenkern führt den magnetischen Fluss zur Sekundärspule', 'Induktion einer Wechselspannung U₂ in der Sekundärspule', 'U₂/U₁ = N₂/N₁ und I₂/I₁ = N₁/N₂ (idealer Trafo)'],
          ['Gleichstrom aus einer Batterie'], 'Richtig! Das Viertel hat wieder Strom.', 'Ganz am Anfang steht Wechselstrom.') },
    ],
    back: 'Haben wir den Trafo?', backOpt: 'Gefunden – und die Ersatz-Trafos laufen. Hören Sie zu …',
    quiz: { profi: ['et1', 'et2', 'et3', 'et4', 'et5'], klein: ['et1', 'et2', 'et3', 'et4_k', 'et5_k'] },
    outro: 'Die Kupferdiebe haben ausgepackt: Sie wurden bezahlt – von einer Bande namens „Dark Hour“. Die wollen die ganze Stadt lahmlegen. Halt dich bereit.',
    merk: { profi: ['Transformator: zwei Spulen auf gemeinsamem (geblättertem) Eisenkern; funktioniert nur mit Wechselspannung.', 'Spannungsübersetzung: U₂ : U₁ = N₂ : N₁ (unbelastet).',
      'Stromübersetzung (idealer Trafo): I₂ : I₁ = N₁ : N₂; P₁ ≈ P₂.', 'Anwendungen: Netzteile, Umspannwerke, Schweiß- und Hochspannungstrafos.'],
    klein: ['Ein Trafo hat zwei Spulen auf einem Eisenkern.', 'Mehr Windungen am Ausgang → höhere Spannung; weniger Windungen → niedrigere Spannung.',
      'Er funktioniert nur mit Wechselstrom.', 'Wird die Spannung kleiner, wird die Stromstärke größer.'] } },
  { id: 'enetz', key: 'k_enetz', name: 'Operation Blackout', reward: 3600,
    giver: { name: 'Agentin Morgan (Stromnetz-Sicherheit)', x: at('enetz').g[0], z: at('enetz').g[1], rot: 0, cols: COLS('#212529', '#e0ac69', '#3d2b1f', '#212529'), o: { longHair: true, shades: true } },
    intro: ['„Dark Hour“ will Nice City heute Nacht in einen Blackout stürzen – und im Dunkeln das Casino ausräumen. Ihr Plan: die Überlandleitung mit falscher Spannung betreiben, bis sie durchbrennt.',
      'Häng dich an ihren Transporter und hör mit. Dann zeigst du mir am Netzsimulator, warum ihr Plan funktionieren würde – und wie wir ihn stoppen.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('enetz').s[0][0], z: at('enetz').s[0][1], sign: ['UMSPANNWERK', 'Brickell · 380 kV'], label: 'Umspannwerk sichern', goal: 'Beschatte den Transporter von Dark Hour',
        doc: 'Am Umspannwerk: Die Bande hat einen Plan der Spannungsebenen dagelassen. Leider in falscher Reihenfolge.',
        pz: () => order('Vom Kraftwerk zur Steckdose', 'RÄTSEL · STROMNETZ', 'Bring die Stationen in die richtige Reihenfolge.', kl()
          ? ['Kraftwerk (Generator)', 'Trafo: Spannung hoch auf 380 000 V', 'Überlandleitung', 'Umspannwerk: Spannung runter', 'Steckdose zu Hause: 230 V']
          : ['Generator: ca. 21 kV', 'Maschinentrafo: 380 kV (Höchstspannung)', 'Überlandleitung, Hunderte km', 'Umspannwerk: 110 kV, dann 10 kV', 'Ortsnetzstation: 400/230 V'],
          ['Batteriespeicher im Keller: 380 kV'], 'Richtig! Und genau den Maschinentrafo will Dark Hour umgehen.', 'Am Anfang steht der Generator.') },
      { x: at('enetz').s[1][0], z: at('enetz').s[1][1], sign: ['NETZLEITSTELLE', 'Krisenstab'], label: 'Zum Netzsimulator', goal: 'Zeig in der Netzleitstelle, warum Hochspannung nötig ist',
        doc: 'Morgan: „Damit ist klar, was sie vorhaben. Für den Einsatz brauche ich eine kurze Erklärung: Was passiert, wenn die Spannung zu niedrig ist?“',
        pz: () => assign('Hohe oder niedrige Übertragungsspannung?', 'RÄTSEL · LEITUNGSVERLUSTE', 'Gleiche Leistung, gleiche Leitung – was trifft zu?', ['hohe Spannung (380 kV)', 'niedrige Spannung (10 kV)'],
          kl() ? [['kleine Stromstärke', 1], ['große Stromstärke', 2], ['Leitung bleibt kühl', 1], ['Leitung wird heiß', 2], ['wenig Energieverlust', 1]]
            : [['I = P/U ist klein', 1], ['I = P/U ist groß', 2], ['P_Verlust = I² · R gering', 1], ['Leitung überhitzt, Seile hängen durch', 2], ['Schutzschalter lösen aus → Blackout', 2], ['Trafos an beiden Enden nötig', 1]],
          'Richtig! Die Polizei schnappt Dark Hour am Umspannwerk.') },
    ],
    back: 'Ist der Blackout verhindert?', backOpt: 'Ja. Und so hätten sie es gemacht …',
    quiz: { profi: ['en1', 'en2', 'en3', 'en4', 'en5'], klein: ['en1', 'en2', 'en3', 'en4_k', 'en5_k'] },
    outro: 'Dark Hour ist hochgenommen, das Casino bleibt hell. Aber ihr Boss ist entkommen – angeblich hat er Anteile an einem Kraftwerk. Er nennt sich „Mr. Joule“.',
    merk: { profi: ['Übertragungsleistung P = U · I → bei hoher Spannung kleine Stromstärke.', 'Leitungsverluste P_V = I² · R: doppelte Spannung → ¼ der Verluste.',
      'Spannungsebenen: Höchstspannung 380/220 kV, Hochspannung 110 kV, Mittelspannung 10–30 kV, Niederspannung 400/230 V – verbunden durch Transformatoren.', 'HGÜ für sehr lange Strecken und Seekabel.'],
    klein: ['Strom wird mit sehr hoher Spannung über weite Strecken transportiert.', 'Hohe Spannung → kleine Stromstärke → wenig Wärmeverlust in den Leitungen.',
      'Trafos setzen die Spannung hoch und am Ziel wieder herunter.', 'Hochspannung ist lebensgefährlich – Abstand halten!'] } },
  { id: 'ekraft', key: 'k_ekraft', name: 'Mr. Joules Kraftwerk', reward: 3800,
    giver: { name: 'Klimaaktivistin Sol', x: at('ekraft').g[0], z: at('ekraft').g[1], rot: 0, cols: COLS('#80b918', '#c68e64', '#2b1b12', '#55a630'), o: { longHair: true } },
    intro: ['Mr. Joule verkauft der Stadt angeblich „100 % Ökostrom“ aus seinem neuen Kraftwerk am Strand. Aber nachts qualmt da ein Schornstein …',
      'Mach Beweisfotos. Danach rechnen wir im Energielabor der Uni nach, was in so einem Kraftwerk wirklich passiert – und wie viel Energie dabei verpufft.'],
    startOpt: 'Ich mach Fotos.',
    steps: [
      { x: at('ekraft').s[0][0], z: at('ekraft').s[0][1], sign: ['JOULE ENERGY', '100 % Öko?!'], label: 'Kraftwerk fotografieren', goal: 'Fotografiere Mr. Joules Kraftwerk in Nice Beach',
        doc: 'Die Fotos zeigen: hinter den Solarpaneelen ein Ölkessel. In Joules Büro liegt eine Liste – welche Kraftwerke sind erneuerbar? Er hat geschummelt.',
        pz: () => assign('Erneuerbar oder nicht?', 'RÄTSEL · ENERGIEQUELLEN', 'Ordne die Energiequellen zu.', ['erneuerbar', 'nicht erneuerbar (fossil/nuklear)'],
          kl() ? [['Sonne', 1], ['Wind', 1], ['Wasser', 1], ['Erdöl', 2], ['Kohle', 2], ['Erdgas', 2]]
            : [['Photovoltaik', 1], ['Windkraft', 1], ['Biomasse', 1], ['Geothermie', 1], ['Braunkohle', 2], ['Erdgas (GuD)', 2], ['Uran (Kernspaltung)', 2]],
          'Richtig! Joules „Ökostrom“ kommt zum Teil aus Öl.') },
      { x: at('ekraft').s[1][0], z: at('ekraft').s[1][1], sign: ['ENERGIELABOR', 'Universität Nice City'], label: 'Ins Energielabor', goal: 'Vergleiche im Energielabor die Kraftwerke',
        doc: 'Sol: „Jetzt haben wir alles für die Anzeige. Noch eine Sache: Wo landet die Energie, die nicht als Strom ankommt?“',
        pz: () => order('Energieentwertung im Kohlekraftwerk', 'RÄTSEL · WIRKUNGSGRAD', 'Ordne die Kette von 100 % bis zum Licht in deiner Lampe.', kl()
          ? ['100 % chemische Energie in der Kohle', 'Verbrennung: Wärme', 'Turbine dreht sich', 'Generator: ca. 40 % werden Strom', 'Der Rest: Abwärme über den Kühlturm']
          : ['Primärenergie: 100 % chemische Energie', 'Kessel: Verbrennung, ca. 10 % Verluste', 'Dampfturbine: großer Teil als Abwärme im Kondensator', 'Generator: ca. 40 % elektrische Energie', 'Netz und LED: am Ende ca. 15 % als Licht'],
          ['Energie entsteht neu aus dem Nichts'], 'Richtig! Mr. Joule ist erledigt – und die Stadt baut ein echtes Windrad.', 'Starte mit der Kohle.') },
    ],
    back: 'Was hast du rausgefunden?', backOpt: 'Joule schummelt – und verschwendet Energie. Hören Sie zu …',
    quiz: { profi: ['ek1', 'ek2', 'ek3', 'ek4', 'ek5'], klein: ['ek1', 'ek2', 'ek3', 'ek4_k', 'ek5_k'] },
    outro: 'Mr. Joule ist festgenommen – Betrug mit Ökostrom. Die Akte Energieversorgung ist geschlossen. Und du weißt jetzt, wo der Strom herkommt – und wohin die Energie geht. Stark!',
    merk: { profi: ['Energieerhaltung: Energie wird nur umgewandelt; nicht nutzbare Anteile werden entwertet (meist Abwärme).', 'Wirkungsgrad η = E_nutz / E_zu; Kohle ≈ 40 %, GuD ≈ 60 %, Wasser ≈ 90 %, Kern ≈ 33 %, PV ≈ 20 %.',
      'Kraftwerkskette: Primärenergie → Wärme/Bewegung → Generator → elektrische Energie.', 'Erneuerbar: Sonne, Wind, Wasser, Biomasse, Geothermie; Kraft-Wärme-Kopplung nutzt Abwärme.'],
    klein: ['Energie geht nicht verloren – sie wird umgewandelt, oft in Wärme.', 'Der Wirkungsgrad sagt, wie viel Prozent nutzbar ankommen.',
      'Kohlekraftwerk: ca. 40 %, LED viel besser als Glühlampe.', 'Erneuerbar: Sonne, Wind, Wasser, Biomasse.'] } },
];
