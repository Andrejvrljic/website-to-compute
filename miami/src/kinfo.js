// Akte Informationsübertragung (Physik, NRW Sek I Kl. 9: elektromagnetisches Spektrum, Funk, digitale Daten, Glasfaser, Internet;
// Profi-Stufe vertieft). Krimi-Stil nach den Missionsregeln: Funkpiraten, Spionage, Sabotage, Datenraub – keine Hacking-Anleitungen.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Physik · Informationsübertragung', 'info'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('info');
const at = (id) => W.KURS[id];

export const QD = {
  // D1 Wellen & Spektrum
  dw1: q(B, 'Was haben Radiowellen, Licht und Röntgenstrahlung gemeinsam?', ['*Es sind alles elektromagnetische Wellen – sie unterscheiden sich nur in Frequenz und Wellenlänge.', 'Sie brauchen alle Luft, um sich auszubreiten.', 'Nichts.'], 'Alle breiten sich im Vakuum mit Lichtgeschwindigkeit aus: rund 300 000 km/s.'),
  dw2: q(B, 'Wie hängen Frequenz und Wellenlänge zusammen?', ['*Je höher die Frequenz, desto kürzer die Wellenlänge (c = λ · f).', 'Je höher die Frequenz, desto länger die Wellenlänge.', 'Gar nicht.'], 'Weil c fest ist, muss λ kleiner werden, wenn f größer wird.'),
  dw3: q(B, 'Welche Strahlung hat die meiste Energie pro „Lichtteilchen“?', ['*Gammastrahlung', 'Radiowellen', 'Infrarot'], 'Hohe Frequenz = hohe Energie. UV, Röntgen und Gamma können ionisieren und Zellen schädigen.'),
  dw4: q(P, 'Ein UKW-Sender funkt mit 100 MHz. Wie lang ist die Welle?', ['*3 m', '30 cm', '300 m'], 'λ = c / f = 3 · 10⁸ m/s : 1 · 10⁸ Hz = 3 m.'),
  dw5: q(P, 'Warum gilt Mobilfunkstrahlung als nicht ionisierend?', ['*Ihre Frequenz ist zu niedrig – die Energie reicht nicht, um Elektronen aus Atomen zu lösen.', 'Weil sie nur nachts gesendet wird.', 'Weil Handys aus Plastik sind.'], 'Ihre bekannte Wirkung ist Erwärmung. Dafür gibt es Grenzwerte (SAR-Wert).'),
  dw4_k: q(Kl, 'Welche Wellen nutzt deine Fernbedienung?', ['*Infrarot', 'Röntgenstrahlung', 'Gammastrahlung'], 'Infrarot ist für unsere Augen unsichtbar – eine Handykamera kann es oft sehen.'),
  dw5_k: q(Kl, 'Welche Reihenfolge stimmt – von langer zu kurzer Wellenlänge?', ['*Radio – Mikrowellen – Infrarot – Licht – UV – Röntgen – Gamma', 'Gamma – Licht – Radio', 'Licht – Radio – Röntgen'], 'Merkhilfe: „Rudi Muss In Lila Unterhosen Rumgammeln“.'),
  // D2 Funk & Mobilfunk
  df1: q(B, 'Was braucht man mindestens für eine Funkverbindung?', ['*Einen Sender mit Antenne und einen Empfänger mit Antenne', 'Ein Kabel zwischen beiden Geräten', 'Nur einen Lautsprecher'], 'Die Antenne strahlt elektromagnetische Wellen ab bzw. fängt sie ein.'),
  df2: q(B, 'Warum hat man im Aufzug aus Metall oft keinen Empfang?', ['*Die Metallhülle wirkt wie ein Faraday-Käfig und schirmt die Funkwellen ab.', 'Weil der Aufzug zu schnell fährt.', 'Weil dort zu viele Menschen sind.'], 'Auch ein Auto schützt so bei Gewitter – und die Mikrowelle hält ihre Wellen drinnen.'),
  df3: q(B, 'Warum besteht das Mobilfunknetz aus vielen kleinen Funkzellen?', ['*Jeder Mast versorgt nur seine Umgebung – so können viele Handys gleichzeitig telefonieren.', 'Weil ein einzelner Mast zu teuer wäre.', 'Damit es schöner aussieht.'], 'Beim Weitergehen wird dein Gespräch automatisch an die nächste Zelle übergeben.'),
  df4: q(P, 'Warum schirmt das Metallgitter in der Tür einer Mikrowelle ab, obwohl es Löcher hat?', ['*Die Löcher sind viel kleiner als die Wellenlänge (ca. 12 cm) – die Mikrowellen kommen nicht hindurch.', 'Die Löcher sind mit Glas gefüllt.', 'Weil das Gitter heiß ist.'], 'Sichtbares Licht (Wellenlänge unter 1 µm) passt dagegen durch – deshalb kannst du hineinsehen.'),
  df5: q(P, 'Was ist der Unterschied zwischen AM und FM?', ['*Bei AM wird die Amplitude, bei FM die Frequenz der Trägerwelle im Takt des Signals verändert.', 'AM ist digital, FM analog.', 'AM funktioniert nur nachts.'], 'FM ist weniger störanfällig, weil Störungen meist die Amplitude verändern.'),
  df4_k: q(Kl, 'Was ist ein Faraday-Käfig?', ['*Eine geschlossene Hülle aus Metall, die elektrische Felder und Funkwellen abschirmt', 'Ein Käfig für Vögel', 'Ein Gerät, das Funk verstärkt'], 'Benannt nach dem Physiker Michael Faraday.'),
  df5_k: q(Kl, 'Was passiert beim Telefonieren, wenn du von einer Funkzelle in die nächste fährst?', ['*Das Gespräch wird automatisch an den nächsten Mast übergeben.', 'Das Gespräch bricht immer ab.', 'Das Handy muss neu starten.'], 'Diese Übergabe nennt man „Handover“.'),
  // D3 Digital
  dd1: q(B, 'Was ist ein Bit?', ['*Die kleinste Informationseinheit: 0 oder 1', 'Ein kleines Byte mit 10 Stellen', 'Eine Datei'], '8 Bit = 1 Byte. Mit 8 Bit kann man 256 verschiedene Werte darstellen.'),
  dd2: q(B, 'Was passiert beim Digitalisieren eines Tons?', ['*Das Signal wird in kurzen Abständen gemessen (abgetastet) und jeder Messwert als Zahl gespeichert.', 'Der Ton wird lauter gemacht.', 'Der Ton wird auf Kassette aufgenommen.'], 'Je öfter und genauer gemessen wird, desto besser die Qualität – aber desto größer die Datei.'),
  dd3: q(B, 'Warum sind digitale Signale weniger störanfällig als analoge?', ['*Der Empfänger muss nur 0 und 1 unterscheiden – kleine Störungen ändern daran nichts.', 'Weil sie schneller sind.', 'Weil sie keinen Strom brauchen.'], 'Ein verrauschtes analoges Signal bleibt verrauscht; ein digitales lässt sich fehlerfrei wiederherstellen.'),
  dd4: q(P, 'Eine CD speichert 44 100 Messwerte pro Sekunde mit 16 Bit, in Stereo. Wie viele Bit sind das pro Sekunde?', ['*1 411 200 Bit (≈ 1,4 Mbit/s)', '44 100 Bit', '705 600 Bit'], '44 100 · 16 · 2 = 1 411 200 Bit pro Sekunde.'),
  dd5: q(P, 'Warum muss man mindestens doppelt so oft abtasten wie die höchste Frequenz im Signal?', ['*Sonst lässt sich die Schwingung nicht eindeutig rekonstruieren (Abtasttheorem).', 'Weil der Computer sonst überhitzt.', 'Das muss man nicht.'], 'Menschen hören bis ca. 20 kHz – darum tastet die CD mit 44,1 kHz ab.'),
  dd4_k: q(Kl, 'Wie viele Bit hat ein Byte?', ['*8', '10', '2'], '1 Kilobyte ≈ 1000 Byte, 1 Megabyte ≈ 1 Million Byte.'),
  dd5_k: q(Kl, 'Welche Zahl ist 101 im Binärsystem?', ['*5', '101', '3'], '1·4 + 0·2 + 1·1 = 5.'),
  // D4 Glasfaser
  dg1: q(B, 'Was passiert bei der Totalreflexion?', ['*Licht trifft so flach auf die Grenze zu einem dünneren Stoff, dass es vollständig zurückgespiegelt wird.', 'Licht wird vollständig verschluckt.', 'Licht wird zu Strom.'], 'Ab dem Grenzwinkel tritt kein Licht mehr aus – es bleibt im Glas.'),
  dg2: q(B, 'Wie werden Daten durch ein Glasfaserkabel übertragen?', ['*Als Lichtpulse, die durch Totalreflexion in der Faser gehalten werden', 'Als elektrischer Strom', 'Als Schallwellen'], 'Licht an = 1, Licht aus = 0 – milliardenfach pro Sekunde.'),
  dg3: q(B, 'Was ist ein Vorteil von Glasfaser gegenüber Kupferkabel?', ['*Viel höhere Datenrate über große Entfernungen, kaum störanfällig', 'Glasfaser ist biegsamer als Gummi.', 'Glasfaser braucht keinen Sender.'], 'Darum verlaufen auch die großen Seekabel zwischen den Kontinenten als Glasfaser.'),
  dg4: q(P, 'Wann tritt Totalreflexion auf?', ['*Beim Übergang vom optisch dichteren in den dünneren Stoff, wenn der Einfallswinkel größer als der Grenzwinkel ist', 'Beim Übergang von Luft in Glas, bei jedem Winkel', 'Nur bei senkrechtem Einfall'], 'Für Glas → Luft liegt der Grenzwinkel bei etwa 42°.'),
  dg5: q(P, 'Wie schnell ist Licht in Glas ungefähr?', ['*Etwa 200 000 km/s – langsamer als im Vakuum', 'Genau 300 000 km/s', 'Etwa 340 m/s'], 'Brechungsindex n = c / c_Glas ≈ 1,5.'),
  dg4_k: q(Kl, 'Wohin wird Licht abgelenkt, wenn es von Luft schräg in Glas eintritt?', ['*Zum Lot hin', 'Vom Lot weg', 'Gar nicht'], 'Umgekehrt, von Glas in Luft, wird es vom Lot weg gebrochen – und ab dem Grenzwinkel total reflektiert.'),
  dg5_k: q(Kl, 'Wofür nutzt man Glasfaserkabel?', ['*Für schnelles Internet und Telefon über große Entfernungen', 'Als Stromkabel für Herde', 'Zum Heizen'], 'Auch in der Medizin (Endoskop) leitet Glasfaser Licht und Bilder.'),
  // D5 Internet
  dn1: q(B, 'Was macht ein Router?', ['*Er leitet Datenpakete auf dem passenden Weg zum Ziel weiter.', 'Er speichert alle Webseiten.', 'Er macht das WLAN schneller, indem er es heizt.'], 'Das Internet ist ein Netz aus Netzen, verbunden durch viele Router.'),
  dn2: q(B, 'Wie werden große Dateien im Internet übertragen?', ['*In viele kleine Datenpakete zerlegt, die einzeln reisen und am Ziel wieder zusammengesetzt werden', 'Als ein einziges großes Paket', 'Per Post'], 'Fällt eine Leitung aus, können Pakete einen anderen Weg nehmen.'),
  dn3: q(B, 'Woran erkennt man eine verschlüsselte Verbindung im Browser?', ['*An „https://“ und dem Schloss-Symbol', 'An einer bunten Webseite', 'An vielen Werbebannern'], 'Verschlüsselung schützt Daten unterwegs vor Mitlesern – sie schützt aber nicht vor Betrugsseiten.'),
  dn4: q(P, 'Was macht das DNS (Domain Name System)?', ['*Es übersetzt Namen wie „schule.de“ in IP-Adressen.', 'Es verschlüsselt Daten.', 'Es baut Glasfaser.'], 'Wie ein Telefonbuch des Internets.'),
  dn5: q(P, 'Wie gelangt der Großteil des Datenverkehrs zwischen den Kontinenten ans Ziel?', ['*Über Glasfaser-Seekabel am Meeresgrund', 'Über Satelliten', 'Über Mobilfunkmasten'], 'Satelliten spielen nur eine Nebenrolle. Florida ist ein wichtiger Knotenpunkt für Seekabel nach Lateinamerika.'),
  dn4_k: q(Kl, 'Was ist eine IP-Adresse?', ['*Eine Adresse, unter der ein Gerät im Netz erreichbar ist', 'Dein Wohnort', 'Ein Passwort'], 'Ohne Adresse wüssten die Datenpakete nicht, wohin.'),
  dn5_k: q(Kl, 'Welches Passwort ist am sichersten?', ['*Ein langer Satz aus mehreren Wörtern mit Zahlen und Zeichen', '123456', 'Dein Vorname'], 'Und: für jeden Dienst ein eigenes Passwort.'),
};
M.addQuestions(QD);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const INFO = [
  { id: 'dwelle', key: 'k_dwelle', name: 'Der Funkpirat', reward: 3000,
    giver: { name: 'Polizeifunkerin Officer Kim', x: at('dwelle').g[0], z: at('dwelle').g[1], rot: 0, cols: COLS('#1d3b6b', '#f1c27d', '#111111', '#1a2638'), o: { longHair: true } },
    intro: ['Jemand stört unseren Polizeifunk! Seit Tagen hören wir nur Rauschen und Musik – ein Funkpirat namens „DJ Static“. Die Gangs feiern, weil wir uns nicht mehr absprechen können.',
      'Mit einem Peilgerät kannst du seinen Sender finden: Je stärker das Signal, desto näher bist du dran. Und dann brauchen wir jemanden, der Wellen versteht.'],
    startOpt: 'Ich peil ihn an.',
    steps: [
      { x: at('dwelle').s[0][0], z: at('dwelle').s[0][1], sign: ['RADIO STATIC', 'Piratensender'], label: 'Sender abschalten', goal: 'Peil den Piratensender in Little Havana an',
        doc: 'Der Sender steht auf einem Dach: ein Schrank voller Elektronik und eine lange Antenne. An der Wand hängt DJ Statics Spickzettel – ein durcheinandergeworfenes Spektrum.',
        pz: () => order('Das elektromagnetische Spektrum', 'RÄTSEL · SPEKTRUM', 'Ordne von der längsten zur kürzesten Wellenlänge.', kl()
          ? ['Radiowellen', 'Mikrowellen', 'Infrarot', 'Sichtbares Licht', 'UV-Strahlung', 'Röntgenstrahlung']
          : ['Radiowellen (m bis km)', 'Mikrowellen (mm bis cm)', 'Infrarot (µm)', 'Sichtbares Licht (380–780 nm)', 'Ultraviolett (10–380 nm)', 'Röntgenstrahlung (pm bis nm)', 'Gammastrahlung (< pm)'],
          ['Schallwellen'], 'Richtig! Schall ist übrigens keine elektromagnetische Welle – er braucht Luft.', 'Ganz vorne die Wellen fürs Radio.') },
      { x: at('dwelle').s[1][0], z: at('dwelle').s[1][1], sign: ['FUNKMESSSTELLE', 'Bundesnetzagentur Nice City'], label: 'Zur Messstelle', goal: 'Bring den Sender zur Funkmessstelle in Downtown',
        doc: 'Der Techniker der Messstelle: „Jeder Dienst hat seine Frequenz – sonst stört einer den anderen. DJ Static hat genau auf dem Polizeikanal gesendet.“',
        pz: () => assign('Wer funkt wo?', 'RÄTSEL · FREQUENZEN', 'Welche Wellen nutzt das Gerät?', ['Radiowellen', 'Mikrowellen', 'Infrarot', 'UV / Röntgen'],
          kl() ? [['UKW-Radio', 1], ['WLAN-Router', 2], ['Fernbedienung', 3], ['Röntgengerät beim Arzt', 4], ['Mikrowellenherd', 2], ['Wärmebildkamera', 3]]
            : [['Polizeifunk (ca. 400 MHz)', 1], ['WLAN (2,4 / 5 GHz)', 2], ['5G-Mobilfunk (3,6 GHz)', 2], ['Fernbedienung (ca. 940 nm)', 3], ['Solarium', 4], ['Gepäckscanner am Flughafen', 4], ['Langwellen-Zeitsignal (77,5 kHz)', 1]],
          'Richtig! Und alle sind elektromagnetische Wellen – nur mit anderer Frequenz.') },
    ],
    back: 'Ist der Funk wieder sauber?', backOpt: 'Sender aus, DJ Static festgenommen. Hör zu …',
    quiz: { profi: ['dw1', 'dw2', 'dw3', 'dw4', 'dw5'], klein: ['dw1', 'dw2', 'dw3', 'dw4_k', 'dw5_k'] },
    outro: 'Der Polizeifunk läuft wieder – und DJ Static darf seine Musik jetzt im Gefängnisradio spielen. Danke, Funker.',
    after: () => K.askTrack('info'),
    merk: { profi: ['Elektromagnetische Wellen: Radio, Mikrowellen, IR, Licht, UV, Röntgen, Gamma – alle mit c ≈ 3 · 10⁸ m/s.', 'c = λ · f: hohe Frequenz ↔ kurze Wellenlänge ↔ hohe Energie.',
      'Ab UV wirkt Strahlung ionisierend; Mobilfunk und WLAN sind nicht ionisierend (Wirkung: Erwärmung, Grenzwerte).', 'Frequenzen werden behördlich zugeteilt, damit Dienste sich nicht stören.'],
    klein: ['Radio, WLAN, Licht und Röntgen sind alles elektromagnetische Wellen.', 'Sie unterscheiden sich in Frequenz und Wellenlänge.',
      'Reihenfolge: Radio – Mikrowellen – Infrarot – Licht – UV – Röntgen – Gamma.', 'Je kürzer die Welle, desto mehr Energie – UV, Röntgen und Gamma können schaden.'] } },
  { id: 'dfunk', key: 'k_dfunk', name: 'Der falsche Funkmast', reward: 3200,
    giver: { name: 'Technikerin Ana Torres', x: at('dfunk').g[0], z: at('dfunk').g[1], rot: 0, cols: COLS('#ff7b00', '#8d5a3b', '#111111', '#264653'), o: { longHair: true, clipboard: true } },
    intro: ['In Nice Beach steht ein Handymast, der nicht auf unserer Karte ist. Ich glaube, eine Bande fängt damit Handys ab – sie gibt sich als echte Funkzelle aus.',
      'Mach Fotos vom Mast. Und dann zeig ich dir im Labor, wie man Handys wirklich abschirmt – die Bande nutzt das nämlich auch.'],
    startOpt: 'Ich hol die Fotos.',
    steps: [
      { x: at('dfunk').s[0][0], z: at('dfunk').s[0][1], sign: ['FUNKMAST 404', 'Kein Zutritt'], label: 'Mast untersuchen', goal: 'Fotografiere den falschen Funkmast in Nice Beach',
        doc: 'Der falsche Mast ist billig zusammengeschraubt. Für den Bericht an die Polizei erklärst du, wie Mobilfunk eigentlich funktioniert.',
        pz: () => order('Ein Anruf reist', 'RÄTSEL · MOBILFUNK', 'Ordne den Weg eines Anrufs.', kl()
          ? ['Du sprichst ins Handy', 'Das Handy wandelt den Ton in ein Funksignal', 'Der nächste Funkmast empfängt es', 'Über Kabel geht es zum Mast in der Nähe deines Freundes', 'Sein Handy macht wieder Ton daraus']
          : ['Mikrofon wandelt Schall in ein elektrisches Signal', 'Das Signal wird digitalisiert und einer Trägerwelle aufmoduliert', 'Die Antenne strahlt elektromagnetische Wellen zur Funkzelle', 'Das Netz leitet die Daten (meist über Glasfaser) zur Zielzelle', 'Das Zielhandy demoduliert, dekodiert und gibt Schall aus'],
          ['Der Anruf fliegt als Schallwelle durch die Luft'], 'Richtig! Die Bande hat sich mit ihrem Mast genau in Schritt 3 eingeschlichen.', 'Am Anfang steht deine Stimme.') },
      { x: at('dfunk').s[1][0], z: at('dfunk').s[1][1], sign: ['FUNKLABOR', 'Abschirmung & Messtechnik'], label: 'Ins Labor', goal: 'Teste im Funklabor in Nice Beach, was Funkwellen abschirmt',
        doc: 'Ana: „Die Bande versteckt geklaute Handys in Alu-Taschen, damit man sie nicht orten kann. Ordne mal, was abschirmt und was nicht.“',
        pz: () => assign('Abschirmung', 'RÄTSEL · FARADAY-KÄFIG', 'Schirmt das Funkwellen (ziemlich) gut ab?', ['schirmt ab', 'schirmt kaum ab'],
          kl() ? [['Dose aus Metall mit Deckel', 1], ['Holzkiste', 2], ['Auto mit Metallkarosserie', 1], ['Plastikbox', 2], ['Aufzug aus Stahl', 1], ['Pappkarton', 2]]
            : [['Geschlossene Alu-Hülle', 1], ['Metallgitter mit Maschen viel kleiner als die Wellenlänge', 1], ['Metallgitter mit Maschen größer als die Wellenlänge', 2], ['Holz', 2], ['Stahlbeton-Keller (teilweise)', 1], ['Glasscheibe ohne Metallbeschichtung', 2]],
          'Richtig! Metall ja, Holz und Plastik nein – das ist der Faraday-Käfig.') },
    ],
    back: 'Und, was war mit dem Mast?', backOpt: 'Fotos und Messwerte. Hör zu …',
    quiz: { profi: ['df1', 'df2', 'df3', 'df4', 'df5'], klein: ['df1', 'df2', 'df3', 'df4_k', 'df5_k'] },
    outro: 'Der Mast ist abgebaut, die Bande sitzt. Und die Leute in Nice Beach telefonieren wieder über echte Funkzellen. Gut gemacht!',
    merk: { profi: ['Funk: Sender/Antenne strahlt elektromagnetische Wellen ab; Information wird auf eine Trägerwelle moduliert (AM, FM, digital).', 'Mobilfunk: zellulares Netz, Handover zwischen Zellen; Kernnetz meist über Glasfaser.',
      'Faraday-Käfig: geschlossene leitende Hülle schirmt ab; Gitter wirkt, wenn die Maschen ≪ Wellenlänge.', 'Holz, Kunststoff, normales Glas lassen Funkwellen weitgehend durch.'],
    klein: ['Für Funk braucht man Sender und Empfänger mit Antennen.', 'Das Handynetz besteht aus vielen Funkzellen.',
      'Metall schirmt Funkwellen ab (Faraday-Käfig): Aufzug, Auto, Mikrowelle.', 'Holz und Plastik lassen Funkwellen durch.'] } },
  { id: 'ddigital', key: 'k_ddigital', name: 'Der Code-Knacker', reward: 3400,
    giver: { name: 'Detective Ray Mendez', x: at('ddigital').g[0], z: at('ddigital').g[1], rot: 0, cols: COLS('#5c4a32', '#c68e64', '#111111', '#2b2d42'), o: { shades: true } },
    intro: ['Die Bande „Los Binarios“ verschickt ihre Befehle als Nullen und Einsen. Ein Kurier bringt heute einen USB-Stick mit Sprachnachrichten zum Boss.',
      'Schnapp dir den Kurier. Dann zeigt dir unsere Technikerin im Rechenzentrum, wie aus Stimme Zahlen werden – und wie wir die Nachricht knacken.'],
    startOpt: 'Ich schnapp mir den Kurier.',
    steps: [
      { x: at('ddigital').s[0][0], z: at('ddigital').s[0][1], sign: ['ÜBERGABEPUNKT', 'Brickell Park'], label: 'Stick sichern', goal: 'Schnapp dir den Kurier in Brickell',
        doc: 'Auf dem Stick: eine Datei „BEFEHL.txt“ – voller Nullen und Einsen. Daneben ein Zettel mit einer Tabelle, wie Zahlen binär geschrieben werden.',
        pz: () => assign('Binärzahlen', 'RÄTSEL · BITS', kl() ? 'Welche Dezimalzahl ist gemeint?' : 'Welcher Wert gehört zur Bitfolge (8 Bit)?', kl() ? ['1', '2', '5', '8'] : ['65 („A“)', '72 („H“)', '255', '0'],
          kl() ? [['0001', 1], ['0010', 2], ['0101', 3], ['1000', 4]] : [['01000001', 1], ['01001000', 2], ['11111111', 3], ['00000000', 4]],
          kl() ? 'Richtig! Jede Stelle ist doppelt so viel wert wie die rechts daneben: 8 – 4 – 2 – 1.' : 'Richtig! Im ASCII-Code steht 65 für „A“ und 72 für „H“. Die Bande schreibt: „HAU AB“.') },
      { x: at('ddigital').s[1][0], z: at('ddigital').s[1][1], sign: ['RECHENZENTRUM', 'Polizei Nice City'], label: 'Ins Rechenzentrum', goal: 'Bring den Stick ins Rechenzentrum in Downtown',
        doc: 'Die Technikerin: „Analog oder digital – erklär dem Staatsanwalt mal, was der Unterschied ist.“',
        pz: () => assign('Analog oder digital?', 'RÄTSEL · SIGNALE', 'Ordne zu.', ['analog', 'digital'],
          kl() ? [['Zeigeruhr', 1], ['MP3-Datei', 2], ['Schallplatte', 1], ['Foto auf dem Handy', 2], ['Quecksilber-Thermometer', 1], ['Textnachricht', 2]]
            : [['Kontinuierlicher Spannungsverlauf eines Mikrofons', 1], ['Abgetastete und quantisierte Messwerte', 2], ['Rauschen addiert sich dauerhaft zum Signal', 1], ['Fehler lassen sich durch Prüfsummen erkennen', 2], ['Rillen einer Schallplatte', 1], ['Bitstrom auf einer Glasfaser', 2]],
          'Richtig! Die Sprachnachricht auf dem Stick ist digital – deshalb ist sie auch nach dem Kopieren noch glasklar.') },
    ],
    back: 'Konntet ihr die Nachricht lesen?', backOpt: 'Jedes Bit. Hör zu …',
    quiz: { profi: ['dd1', 'dd2', 'dd3', 'dd4', 'dd5'], klein: ['dd1', 'dd2', 'dd3', 'dd4_k', 'dd5_k'] },
    outro: 'Los Binarios sind geknackt: Ihr nächster Coup stand in der Datei. Wir waren vor ihnen da. 01000100 01000001 01001110 01001011 01000101 – „DANKE“!',
    merk: { profi: ['Analog: kontinuierlicher Verlauf; digital: diskrete Werte (Bits). 1 Byte = 8 Bit → 256 Werte.', 'Digitalisierung: Abtastung (Abtastrate) und Quantisierung (Bittiefe); Abtasttheorem: f_Abtast > 2 · f_max.',
      'Datenmenge = Abtastrate · Bittiefe · Kanäle · Zeit (CD: 44,1 kHz · 16 Bit · 2 ≈ 1,4 Mbit/s).', 'Digitale Signale sind robust gegen Störungen und verlustfrei kopierbar.'],
    klein: ['Ein Bit ist 0 oder 1, ein Byte hat 8 Bit.', 'Binärzahlen: Stellenwerte 8 – 4 – 2 – 1.',
      'Digitalisieren: Ein Signal wird oft gemessen und jeder Wert als Zahl gespeichert.', 'Digitale Daten lassen sich ohne Qualitätsverlust kopieren.'] } },
  { id: 'dglas', key: 'k_dglas', name: 'Sabotage im Kabelschacht', reward: 3600,
    giver: { name: 'Netzingenieur Malik', x: at('dglas').g[0], z: at('dglas').g[1], rot: 0, cols: COLS('#2a9d8f', '#5c3a21', '#111111', '#3a3a3a'), o: { clipboard: true } },
    intro: ['Heute Nacht ist in halb Coral Gables das Internet ausgefallen. Jemand hat sich in unseren Kabelschacht geschlichen und an den Glasfasern rumgeschnitten – die Bande „Los Cortadores“ will Lösegeld.',
      'Schleich dich in den Schacht, bevor sie noch mehr kaputt machen. Und dann zeig ich dir, warum in einer Glasfaser das Licht nicht einfach rausfällt.'],
    startOpt: 'Ich schleich mich rein.',
    steps: [
      { x: at('dglas').s[0][0], z: at('dglas').s[0][1], sign: ['KABELSCHACHT 7', 'Nice City Net'], label: 'Fasern prüfen', goal: 'Schleich dich in den Kabelschacht in Little Havana',
        doc: 'Im Schacht: durchtrennte Glasfasern, haarfein. Am Ende leuchtet rotes Licht heraus. Die Saboteure haben einen Zettel liegen lassen: „Wie geht das Licht um die Kurve??“',
        pz: () => order('Licht in der Glasfaser', 'RÄTSEL · TOTALREFLEXION', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Ein Laser schickt Lichtpulse in die Faser', 'Das Licht trifft flach auf die Wand der Faser', 'Es wird komplett zurückgespiegelt (Totalreflexion)', 'So läuft es im Zickzack bis ans Ende', 'Am Ende wandelt ein Empfänger Licht wieder in Daten um']
          : ['Laserdiode erzeugt Lichtpulse (Bits)', 'Licht tritt in den Faserkern (höherer Brechungsindex) ein', 'An der Grenze zum Mantel: Einfallswinkel > Grenzwinkel', 'Totalreflexion – das Licht bleibt im Kern', 'Fotodiode am Ende wandelt Lichtpulse in elektrische Signale'],
          ['Das Licht wird durch Strom in der Faser geschoben'], 'Richtig! Und genau deshalb ist ein Schnitt so schlimm: Das Licht kommt nie an.', 'Am Anfang der Laser.') },
      { x: at('dglas').s[1][0], z: at('dglas').s[1][1], sign: ['NICE CITY NET', 'Netzzentrale'], label: 'Zur Netzzentrale', goal: 'Bring die Faserprobe zur Netzzentrale in Coral Gables',
        doc: 'Malik: „Für die Versicherung: Warum setzen wir überhaupt auf Glasfaser statt Kupfer?“',
        pz: () => assign('Glasfaser oder Kupfer?', 'RÄTSEL · LEITUNGEN', 'Was trifft eher zu?', ['Glasfaser', 'Kupferkabel'],
          kl() ? [['Überträgt Lichtpulse', 1], ['Überträgt elektrischen Strom', 2], ['Sehr hohe Datenraten über viele Kilometer', 1], ['Wird durch Funk und Blitze leichter gestört', 2]]
            : [['Daten als Lichtpulse, Totalreflexion im Kern', 1], ['Daten als elektrische Spannungsänderungen', 2], ['Kaum elektromagnetische Störungen', 1], ['Dämpfung steigt mit Frequenz und Länge stark an', 2], ['Seekabel zwischen Kontinenten', 1], ['„Letzte Meile“ in vielen älteren Häusern', 2]],
          'Richtig! Darum bauen Städte das Glasfasernetz aus.') },
    ],
    back: 'Läuft das Netz wieder?', backOpt: 'Fasern gespleißt, Saboteure gefasst. Hör zu …',
    quiz: { profi: ['dg1', 'dg2', 'dg3', 'dg4', 'dg5'], klein: ['dg1', 'dg2', 'dg3', 'dg4_k', 'dg5_k'] },
    outro: 'Coral Gables ist wieder online, Los Cortadores sind festgenommen – und ihre Lösegeld-Mail kam nie an. Ohne Internet. Ironisch, oder?',
    merk: { profi: ['Brechung: Luft → Glas zum Lot hin, Glas → Luft vom Lot weg; n = c / c_Medium (Glas ≈ 1,5).', 'Totalreflexion: vom dichteren ins dünnere Medium, Einfallswinkel > Grenzwinkel (Glas → Luft ≈ 42°).',
      'Glasfaser: Kern mit höherem n als Mantel, Lichtpulse = Bits; hohe Bandbreite, geringe Dämpfung, störsicher.', 'Kupfer: elektrische Signale, störanfälliger, starke Dämpfung bei hohen Frequenzen.'],
    klein: ['Totalreflexion: Licht wird an der Grenze komplett zurückgespiegelt, wenn es flach genug auftrifft.', 'In einer Glasfaser läuft Licht im Zickzack – auch um Kurven.',
      'Licht an/aus = 1/0: So werden Daten übertragen.', 'Glasfaser ist schneller und störsicherer als Kupferkabel.'] } },
  { id: 'dnetz', key: 'k_dnetz', name: 'Der Datenraub', reward: 3800,
    giver: { name: 'Hackerin „Pixel“', x: at('dnetz').g[0], z: at('dnetz').g[1], rot: 0, cols: COLS('#8338ec', '#f1c27d', '#ff4fa8', '#111111'), o: { longHair: true, shades: true } },
    intro: ['Ich bin eine von den Guten – ich teste Sicherheitslücken, mit Erlaubnis. Aber die Bande „Phish & Chips“ hat Daten einer Bank gestohlen und will sie über das Seekabel nach Übersee schicken.',
      'Ihr Lieferwagen fährt gerade die Server zur Kabelstation am Strand. Häng dich dran. Und dann leiten wir ihre Datenpakete um.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('dnetz').s[0][0], z: at('dnetz').s[0][1], sign: ['PHISH & CHIPS', 'Imbiss · Hinterhof'], label: 'Server sichern', goal: 'Beschatte den Lieferwagen von Phish & Chips',
        doc: 'Im Wagen: ein Laptop mit einem Plan, wie die Daten reisen sollen. Die Bande hat die Begriffe durcheinandergebracht – du ordnest sie für Pixel.',
        pz: () => assign('Wer macht was im Netz?', 'RÄTSEL · INTERNET', 'Ordne die Aufgabe zu.', kl() ? ['Router', 'Server', 'IP-Adresse', 'WLAN'] : ['Router', 'Server', 'DNS', 'Verschlüsselung (HTTPS)'],
          kl() ? [['Leitet Datenpakete weiter', 1], ['Speichert Webseiten und liefert sie aus', 2], ['Adresse eines Geräts im Netz', 3], ['Funkverbindung im Haus', 4]]
            : [['Wählt für jedes Paket den nächsten Abschnitt', 1], ['Stellt Dienste und Daten bereit', 2], ['Übersetzt Domainnamen in IP-Adressen', 3], ['Macht Daten unterwegs unlesbar für Mitleser', 4], ['Verbindet verschiedene Netze miteinander', 1]],
          'Richtig! Jetzt wissen wir, wo wir eingreifen können.') },
      { x: at('dnetz').s[1][0], z: at('dnetz').s[1][1], sign: ['SEEKABEL-STATION', 'Landungspunkt Nice Beach'], label: 'Zur Kabelstation', goal: 'Leite in der Seekabel-Station die Datenpakete um',
        doc: 'Pixel: „Geschafft! Für den Bericht: Wie kommt eine Datei eigentlich von hier nach Europa?“',
        pz: () => order('Eine Datei reist um die Welt', 'RÄTSEL · DATENPAKETE', 'Ordne die Schritte.', kl()
          ? ['Die Datei wird in kleine Pakete zerlegt', 'Jedes Paket bekommt die Zieladresse', 'Router schicken die Pakete weiter', 'Durch das Seekabel geht es nach Europa', 'Am Ziel werden die Pakete wieder zusammengesetzt']
          : ['Zerlegung in Pakete mit Kopfdaten (Absender-/Ziel-IP, Nummer)', 'DNS liefert die IP-Adresse des Zielservers', 'Router leiten jedes Paket abschnittsweise weiter', 'Übertragung als Lichtpulse über das Glasfaser-Seekabel', 'Zielrechner sortiert die Pakete und fordert fehlende neu an'],
          ['Die Datei fliegt als Ganzes per Satellit'], 'Richtig! Die Bankdaten sind sicher – und Phish & Chips hat nur noch Pommes.', 'Zuerst wird zerlegt.') },
    ],
    back: 'Sind die Bankdaten sicher?', backOpt: 'Jedes Paket. Hör zu …',
    quiz: { profi: ['dn1', 'dn2', 'dn3', 'dn4', 'dn5'], klein: ['dn1', 'dn2', 'dn3', 'dn4_k', 'dn5_k'] },
    outro: 'Phish & Chips ist aufgeflogen, die Bank hat ihre Daten zurück. Die Akte Informationsübertragung ist geschlossen – willkommen im Team, Netzwerk-Profi.',
    merk: { profi: ['Internet = Netz aus Netzen; Router leiten Pakete abschnittsweise weiter (Paketvermittlung).', 'IP-Adresse adressiert Geräte, DNS übersetzt Namen in IP-Adressen, Server stellen Dienste bereit.',
      'Pakete können unterschiedliche Wege nehmen; der Empfänger setzt sie zusammen und fordert fehlende neu an.', 'Interkontinental vor allem über Glasfaser-Seekabel; HTTPS verschlüsselt den Transport.'],
    klein: ['Daten reisen im Internet in kleinen Paketen.', 'Router leiten die Pakete weiter, die IP-Adresse sagt, wohin.',
      'Zwischen den Kontinenten liegen Glasfaserkabel am Meeresgrund.', 'https und Schloss-Symbol = verschlüsselte Verbindung.'] } },
];
