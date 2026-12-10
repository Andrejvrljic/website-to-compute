// Akte Wetter, Erde & Weltall (Physik/Erdkunde, VISION GEO-JZ, GEO-WK, GEO-UNW, GEO-VUL, PHY-ASTRO; Profi Kl. 7/8, Klein Kl. 5/6)
// Krimi-Stil: Reisebüro-Schwindel, gehackte Wetterstation, Fake-Evakuierung, Erdbeben-Orakel, Mondgrundstücke.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Erde & Weltall', 'erde'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('erde');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Jahreszeiten
  wej1: q(B, 'Warum gibt es Jahreszeiten?', ['*Die Erdachse ist geneigt – im Lauf des Jahres bekommt mal die Nord-, mal die Südhalbkugel die Sonnenstrahlen steiler ab.', 'Weil die Erde im Sommer näher an der Sonne ist.', 'Weil die Sonne mal stärker, mal schwächer scheint.'], 'Die Achse ist um etwa 23,4° geneigt.'),
  wej2: q(B, 'Bei uns ist im Juli Sommer. Was ist in Australien?', ['*Winter', 'Auch Sommer', 'Frühling'], 'Auf der Südhalbkugel sind die Jahreszeiten genau umgekehrt.'),
  wej3: q(B, 'Wie lange braucht die Erde für eine Runde um die Sonne?', ['*Ein Jahr (etwa 365 Tage)', 'Einen Tag', 'Einen Monat'], 'Für eine Drehung um sich selbst braucht sie einen Tag.'),
  wej4: q(P, 'Wann ist die Erde der Sonne am nächsten?', ['*Anfang Januar – im Nordwinter', 'Im Juli', 'Im März'], 'Der Abstand ändert sich nur um gut 3 % – zu wenig für Jahreszeiten. Entscheidend ist der Einfallswinkel.'),
  wej5: q(P, 'Warum wärmt steil einfallendes Sonnenlicht stärker?', ['*Die gleiche Strahlung verteilt sich auf eine kleinere Fläche.', 'Weil es näher an der Sonne ist.', 'Weil es mehr Farben hat.'], 'Flaches Licht verteilt dieselbe Energie auf eine viel größere Fläche.'),
  wej4_k: q(Kl, 'Wann sind die Tage bei uns am längsten?', ['*Um den 21. Juni', 'Um den 21. Dezember', 'Im März'], 'Am 21. Dezember sind sie am kürzesten.'),
  wej5_k: q(Kl, 'Wie heißen die Tage, an denen Tag und Nacht gleich lang sind?', ['*Tagundnachtgleiche (im März und September)', 'Sonnenwende', 'Schaltjahr'], 'Frühlings- und Herbstanfang.'),
  // 2 · Wetter & Klima
  wew1: q(B, 'Was ist der Unterschied zwischen Wetter und Klima?', ['*Wetter ist der Zustand jetzt, Klima der Durchschnitt über viele Jahre (meist 30).', 'Es gibt keinen.', 'Klima ist das Wetter von morgen.'], 'Ein kalter Tag widerlegt keine Klimaerwärmung.'),
  wew2: q(B, 'Womit misst man die Windgeschwindigkeit?', ['*Mit einem Anemometer (Schalenkreuz)', 'Mit einem Barometer', 'Mit einem Thermometer'], 'Die Windrichtung zeigt die Windfahne.'),
  wew3: q(B, 'Was zeigt ein Klimadiagramm?', ['*Durchschnittliche Temperatur und Niederschlag für jeden Monat', 'Das Wetter von heute', 'Die Zahl der Einwohner'], 'Temperatur als rote Linie, Niederschlag als blaue Säulen.'),
  wew4: q(P, 'Warum regnet es oft, wenn feuchte Luft an einem Berg aufsteigt?', ['*Sie kühlt sich ab – kalte Luft kann weniger Wasserdampf halten, er kondensiert zu Wolken.', 'Weil Berge Wasser anziehen.', 'Weil der Luftdruck steigt.'], 'Steigungsregen; auf der anderen Seite ist es oft trocken (Lee).'),
  wew5: q(P, 'Ein Klimadiagramm zeigt jeden Monat über 25 °C und viel Regen im Sommer. Welche Klimazone?', ['*Tropen bzw. Randtropen (wie Miami)', 'Polarzone', 'Gemäßigte Zone'], 'Miami hat feuchte Sommer mit Gewittern und milde, trockenere Winter.'),
  wew4_k: q(Kl, 'Was misst ein Barometer?', ['*Den Luftdruck', 'Die Temperatur', 'Den Regen'], 'Fällt der Luftdruck, kommt oft schlechtes Wetter.'),
  wew5_k: q(Kl, 'Woraus bestehen Wolken?', ['*Aus winzigen Wassertröpfchen oder Eiskristallen', 'Aus Rauch', 'Aus Watte'], 'Wenn die Tröpfchen zu schwer werden, regnet es.'),
  // 3 · Unwetter & Hurrikan
  wes1: q(B, 'Was braucht ein Hurrikan, um zu entstehen?', ['*Sehr warmes Meerwasser (mindestens etwa 26 °C)', 'Schnee', 'Eine Wüste'], 'Über Land verliert er seine Energiequelle und schwächt sich ab.'),
  wes2: q(B, 'Wie heißt die ruhige Mitte eines Hurrikans?', ['*Das Auge', 'Das Herz', 'Der Kern'], 'Rund um das Auge toben die stärksten Winde.'),
  wes3: q(B, 'Du siehst einen Blitz und zählst 9 Sekunden bis zum Donner. Wie weit ist das Gewitter weg?', ['*Etwa 3 km', 'Etwa 9 km', 'Etwa 300 m'], 'Schall braucht für 1 km etwa 3 Sekunden.'),
  wes4: q(P, 'Ab welcher Windgeschwindigkeit spricht man von einem Hurrikan (Kategorie 1)?', ['*ab etwa 119 km/h', 'ab 50 km/h', 'ab 300 km/h'], 'Kategorie 5 beginnt bei etwa 252 km/h (Saffir-Simpson-Skala).'),
  wes5: q(P, 'In welche Richtung dreht sich ein Hurrikan auf der Nordhalbkugel?', ['*Gegen den Uhrzeigersinn', 'Im Uhrzeigersinn', 'Gar nicht'], 'Ursache ist die Corioliskraft durch die Erddrehung; auf der Südhalbkugel ist es umgekehrt.'),
  wes4_k: q(Kl, 'Woher bekommst du echte Warnungen vor einem Sturm?', ['*Von offiziellen Stellen: Wetterdienst, Behörden, Warn-Apps, Radio', 'Aus irgendeiner Kettennachricht', 'Von Fremden an der Tür'], 'Betrüger verschicken bei Unwettern gefälschte Nachrichten.'),
  wes5_k: q(Kl, 'Wo bist du bei einem Gewitter draußen am sichersten?', ['*In einem Auto oder Gebäude', 'Unter einem einzelnen Baum', 'Auf einem Hügel'], 'Die Metallhülle des Autos leitet den Blitz außen herum (Faradayscher Käfig).'),
  // 4 · Vulkane & Erdbeben
  wev1: q(B, 'Warum gibt es Erdbeben?', ['*Die Platten der Erdkruste bewegen sich und verhaken sich; die Spannung löst sich ruckartig.', 'Weil Riesen laufen.', 'Wegen des Wetters.'], 'Die Platten bewegen sich etwa so schnell, wie Fingernägel wachsen.'),
  wev2: q(B, 'Kann man den genauen Tag eines Erdbebens vorhersagen?', ['*Nein – man kennt gefährdete Gebiete, aber nicht den genauen Zeitpunkt.', 'Ja, auf die Stunde genau.', 'Ja, mit Kristallkugeln.'], 'Wer genaue Vorhersagen verkauft, ist ein Betrüger.'),
  wev3: q(B, 'Was kommt bei einem Vulkanausbruch heraus?', ['*Lava, Asche und Gase', 'Nur Wasser', 'Nur Rauch'], 'Unter der Erde heißt das geschmolzene Gestein Magma.'),
  wev4: q(P, 'Ein Beben der Magnitude 7 setzt im Vergleich zu einem Beben der Magnitude 6 etwa wie viel Energie frei?', ['*etwa 32-mal so viel', 'etwa 2-mal so viel', 'etwa 10-mal so viel'], 'Die Skala ist logarithmisch: +1 = 10-fache Amplitude, rund 32-fache Energie.'),
  wev5: q(P, 'Zwischen P- und S-Welle liegen 10 s. Wie weit ist das Beben etwa entfernt?', ['*etwa 80 km', 'etwa 10 km', 'etwa 800 km'], 'Faustregel: Zeitabstand in s × 8 km.'),
  wev4_k: q(Kl, 'Was solltest du bei einem Erdbeben in einem Gebäude tun?', ['*Unter einen stabilen Tisch, Kopf schützen, festhalten', 'Sofort in den Aufzug', 'Ans Fenster laufen'], 'Die meisten Verletzungen entstehen durch herabfallende Dinge.'),
  wev5_k: q(Kl, 'Wo gibt es besonders viele Vulkane und Erdbeben?', ['*An den Grenzen der Erdplatten, z. B. rund um den Pazifik („Feuerring“)', 'In der Mitte der Kontinente', 'Überall gleich'], 'Auch Island und Italien liegen an Plattengrenzen.'),
  // 5 · Mond & Sterne
  wem1: q(B, 'Warum sieht der Mond mal rund, mal wie eine Sichel aus?', ['*Er wird immer zur Hälfte von der Sonne beleuchtet; je nach Stellung sehen wir mehr oder weniger von der hellen Seite.', 'Der Erdschatten verdeckt ihn.', 'Er schrumpft.'], 'Der Erdschatten fällt nur bei einer Mondfinsternis auf den Mond.'),
  wem2: q(B, 'Wie lange dauert es von Vollmond zu Vollmond?', ['*Etwa 29,5 Tage', 'Eine Woche', 'Ein Jahr'], 'Daher kommt unser Wort „Monat“.'),
  wem3: q(B, 'Warum leuchten Sterne, der Mond aber nicht selbst?', ['*Sterne sind Sonnen; der Mond wirft nur Sonnenlicht zurück.', 'Der Mond ist zu kalt zum Leuchten, Sterne sind Lampen.', 'Beide leuchten selbst.'], 'Auch Planeten leuchten nicht selbst.'),
  wem4: q(P, 'Kann man ein Grundstück auf dem Mond rechtsgültig kaufen?', ['*Nein – laut Weltraumvertrag von 1967 darf sich kein Staat den Mond aneignen; private „Urkunden“ sind wertlos.', 'Ja, beim Mondamt.', 'Ja, wenn man dort war.'], 'Die Zettel sind ein Scherzartikel – wer sie als Geldanlage verkauft, betrügt.'),
  wem5: q(P, 'Warum zeigt uns der Mond immer dieselbe Seite?', ['*Er dreht sich in derselben Zeit einmal um sich selbst, in der er die Erde umrundet (gebundene Rotation).', 'Er dreht sich gar nicht.', 'Die Rückseite ist immer dunkel.'], 'Die Rückseite ist nicht dunkel – bei Neumond ist sie voll beleuchtet.'),
  wem4_k: q(Kl, 'Woran erkennst du den abnehmenden Mond?', ['*Er sieht aus wie der Bogen eines kleinen „a“ (hell auf der linken Seite).', 'Er ist ganz rund.', 'Er ist grün.'], 'Merkhilfe: abnehmend wie das „a“ – zunehmend wie das „z“ (Bogen rechts).'),
  wem5_k: q(Kl, 'Welcher Stern zeigt nachts die Nordrichtung?', ['*Der Polarstern', 'Die Sonne', 'Der Abendstern'], 'Man findet ihn über den Großen Wagen.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const ERDE = [
  { id: 'wjahr', key: 'k_wjahr', name: 'Sommerurlaub im Juli', reward: 3000,
    giver: { name: 'Verbraucherschützerin Nina Petrović', x: at('wjahr').g[0], z: at('wjahr').g[1], rot: 0, cols: COLS('#e76f51', '#f1c27d', '#3d2b1f', '#264653'), o: { longHair: true } },
    intro: ['Ein Reisebüro wirbt: „Badeurlaub in Sydney im Juli – 35 °C, Sonne pur!“ Familien buchen und frieren dann bei 15 °C im australischen Winter. Kein Geld zurück.',
      'Hol die Flyer aus ihrem Büro als Beweis. Danach zeige ich dir am Modell, warum Juli nicht überall Sommer ist.'],
    startOpt: 'Ich hol die Flyer.',
    steps: [
      { x: at('wjahr').s[0][0], z: at('wjahr').s[0][1], sign: ['SUNNY TRAVEL', 'Reisebüro'], label: 'Flyer holen', goal: 'Hol drei Flyer aus dem Reisebüro „Sunny Travel“',
        doc: 'An der Wand: eine Weltkarte mit Reisezielen. Wann ist dort Sommer?',
        pz: () => assign('Wann ist Sommer?', 'RÄTSEL · JAHRESZEITEN', 'Ordne zu.', ['Sommer im Juli', 'Sommer im Januar'],
          kl() ? [['Deutschland', 1], ['Spanien', 1], ['Australien', 2], ['Südafrika', 2], ['Argentinien', 2]]
            : [['Kanada', 1], ['Japan', 1], ['Italien', 1], ['Neuseeland', 2], ['Chile', 2], ['Australien', 2]],
          'Richtig! Nord- und Südhalbkugel sind vertauscht.', 'Deutschland liegt auf der Nordhalbkugel.') },
      { x: at('wjahr').s[1][0], z: at('wjahr').s[1][1], sign: ['PLANETARIUM', 'Nice City'], label: 'Ins Planetarium', goal: 'Lerne im Planetarium, wie Jahreszeiten entstehen',
        doc: 'Nina: „Wie entsteht der Sommer auf der Nordhalbkugel? Bring es in die richtige Reihenfolge.“',
        pz: () => order('So entsteht der Sommer', 'RÄTSEL · ERDACHSE', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Die Erdachse ist schräg', 'Im Juni neigt sich der Norden zur Sonne', 'Die Sonne steht mittags hoch am Himmel', 'Die Strahlen treffen steil auf', 'Es wird warm, die Tage sind lang']
          : ['Erdachse ist um 23,4° gegen die Bahnebene geneigt', 'Die Achse zeigt immer in dieselbe Richtung im All', 'Im Juni ist die Nordhalbkugel der Sonne zugeneigt', 'Größerer Einfallswinkel: Energie auf kleinere Fläche', 'Dazu lange Tage: mehr Erwärmung – Sommer'],
          ['Die Erde fliegt näher an die Sonne'], 'Richtig!', 'Am Anfang steht die schräge Achse.') },
    ],
    back: 'Ist die Werbung falsch?', backOpt: 'Total. Hören Sie zu …',
    quiz: { profi: ['wej1', 'wej2', 'wej3', 'wej4', 'wej5'], klein: ['wej1', 'wej2', 'wej3', 'wej4_k', 'wej5_k'] },
    outro: 'Das Reisebüro muss allen Familien Geld zurückzahlen. Und wer jetzt Sydney bucht, fährt im Dezember – dann ist dort Hochsommer.',
    after: () => K.askTrack('erde'),
    merk: { profi: ['Jahreszeiten: Achsneigung 23,4° → wechselnder Einfallswinkel und Tageslänge.', 'Nicht der Abstand! Sonnennächster Punkt (Perihel) Anfang Januar.',
      'Sonnenwenden ≈ 21.6. / 21.12.; Tagundnachtgleichen ≈ 20.3. / 23.9.', 'Nord- und Südhalbkugel haben entgegengesetzte Jahreszeiten.'],
    klein: ['Die Erdachse ist schräg – darum gibt es Jahreszeiten.', 'Im Sommer steht die Sonne hoch, die Tage sind lang.',
      'Auf der Südhalbkugel ist im Juli Winter.', 'Ein Jahr = einmal um die Sonne, ein Tag = einmal um sich selbst.'] } },
  { id: 'wwetter', key: 'k_wwetter', name: 'Der Wetter-Hacker', reward: 3200,
    giver: { name: 'Meteorologe Dr. Kofi Mensah', x: at('wwetter').g[0], z: at('wwetter').g[1], rot: 0, cols: COLS('#457b9d', '#5c3a21', '#111111', '#1d3557'), o: { clipboard: true } },
    intro: ['Jemand hackt unsere Wetterstation! Gestern stand im Wetterbericht „Schneefall“ – in Nice City. Alle haben Schneeschaufeln gekauft. Rate mal, wer die verkauft: der Baumarkt „Frosty“.',
      'Der Hacker fährt in einem Lieferwagen herum. Häng dich dran! Danach zeige ich dir, wie echte Wettermessung funktioniert.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('wwetter').s[0][0], z: at('wwetter').s[0][1], sign: ['FROSTY', 'Baumarkt'], label: 'Hacker beschatten', goal: 'Beschatte den Wagen des Wetter-Hackers',
        doc: 'Im Wagen: ein Kasten mit Messgeräten. Was misst welches Gerät?',
        pz: () => assign('Messgeräte', 'RÄTSEL · WETTERSTATION', 'Ordne zu.', kl() ? ['Temperatur', 'Luftdruck', 'Wind', 'Regen'] : ['Temperatur', 'Luftdruck', 'Wind', 'Feuchte/Regen'],
          kl() ? [['Thermometer', 1], ['Barometer', 2], ['Windfahne', 3], ['Schalenkreuz', 3], ['Regenmesser', 4]]
            : [['Thermometer in der Wetterhütte', 1], ['Barometer (hPa)', 2], ['Anemometer', 3], ['Windfahne', 3], ['Hygrometer', 4], ['Niederschlagsmesser (mm)', 4]],
          'Richtig!', 'Das Thermometer misst die Temperatur.') },
      { x: at('wwetter').s[1][0], z: at('wwetter').s[1][1], sign: ['WETTERAMT', 'Nice City'], label: 'Ins Wetteramt', goal: 'Prüfe im Wetteramt die Messdaten',
        doc: 'Dr. Mensah: „Wie entsteht Regen? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Der Wasserkreislauf', 'RÄTSEL · REGEN', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Die Sonne erwärmt das Meer', 'Wasser verdunstet', 'Warme, feuchte Luft steigt auf', 'Oben kühlt sie ab und bildet Wolken', 'Die Tropfen werden schwer – es regnet']
          : ['Verdunstung über dem Meer', 'Feuchte Luft steigt auf und kühlt sich ab', 'Taupunkt erreicht: Kondensation an Staubteilchen', 'Tröpfchen wachsen zusammen', 'Niederschlag; Wasser fließt zurück ins Meer'],
          ['Wolken kommen aus Schornsteinen'], 'Richtig!', 'Zuerst verdunstet Wasser.') },
    ],
    back: 'Was hat der Hacker gemacht?', backOpt: 'Daten gefälscht. Hören Sie zu …',
    quiz: { profi: ['wew1', 'wew2', 'wew3', 'wew4', 'wew5'], klein: ['wew1', 'wew2', 'wew3', 'wew4_k', 'wew5_k'] },
    outro: 'Der Baumarkt-Chef hatte den Hacker bezahlt. Die Schneeschaufeln gehen zurück, das Geld auch. Schnee in Nice City – darauf fällt jetzt keiner mehr rein.',
    merk: { profi: ['Wetter = momentaner Zustand der Atmosphäre; Klima = Mittel über ≥ 30 Jahre.', 'Messgrößen: Temperatur, Luftdruck (hPa), Feuchte, Wind (Richtung/Geschwindigkeit), Niederschlag (mm).',
      'Klimadiagramm: Temperaturkurve + Niederschlagssäulen; arid/humid.', 'Steigungsregen: Luft steigt, kühlt ab, Wasserdampf kondensiert.'],
    klein: ['Wetter ist heute, Klima ist der Durchschnitt über viele Jahre.', 'Thermometer, Barometer, Windfahne, Regenmesser.',
      'Wasserkreislauf: verdunsten – aufsteigen – Wolken – Regen.', 'In Nice City ist es das ganze Jahr warm.'] } },
  { id: 'wsturm', key: 'k_wsturm', name: 'Die Fake-Evakuierung', reward: 3600,
    giver: { name: 'Katastrophenschützerin Rosa Delgado', x: at('wsturm').g[0], z: at('wsturm').g[1], rot: 0, cols: COLS('#ff9f1c', '#c68e64', '#111111', '#2b2d42'), o: { longHair: true } },
    intro: ['Ein Hurrikan zieht auf – aber er ist noch weit weg. Trotzdem bekommen Leute in Little Havana SMS: „SOFORT EVAKUIEREN! Haustür offen lassen für die Feuerwehr!“ Danach werden die leeren Häuser ausgeräumt.',
      'Der Typ, der die Nachrichten verschickt, ist da drüben. Schnapp ihn dir! Danach erkläre ich dir, wie echte Warnungen funktionieren – und wie ein Hurrikan überhaupt entsteht.'],
    startOpt: 'Ich schnapp ihn mir.',
    steps: [
      { x: at('wsturm').s[0][0], z: at('wsturm').s[0][1], sign: ['HANDY-SHOP', 'Prepaid'], label: 'Betrüger stellen', goal: 'Stell den Mann, der die falschen SMS verschickt',
        doc: 'Auf seinem Handy: Entwürfe. Welche Nachricht ist echt, welche Betrug?',
        pz: () => assign('Echt oder Betrug?', 'RÄTSEL · WARNUNGEN', 'Ordne zu.', ['seriöse Warnung', 'Betrug'],
          kl() ? [['Warn-App des Wetterdienstes', 1], ['Durchsage im Radio', 1], ['„Haustür offen lassen!“', 2], ['„Schick uns Geld für den Bus“', 2], ['Kettennachricht ohne Absender', 2]]
            : [['Amtliche Warnung mit Region und Uhrzeit', 1], ['Verweis auf offizielle Website', 1], ['Aufforderung, Türen offen zu lassen', 2], ['Link zu „Evakuierungsgebühr“', 2], ['Zeitdruck ohne Quelle', 2], ['Hurrikan-Kategorie und Zugbahn vom Wetterdienst', 1]],
          'Richtig! Echte Warnungen verlangen nie Geld oder offene Türen.', 'Die Warn-App ist seriös.') },
      { x: at('wsturm').s[1][0], z: at('wsturm').s[1][1], sign: ['HURRIKAN-ZENTRUM', 'Katastrophenschutz'], label: 'Ins Hurrikan-Zentrum', goal: 'Verfolge im Hurrikan-Zentrum den Sturm',
        doc: 'Rosa: „Wie entsteht ein Hurrikan? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Ein Hurrikan entsteht', 'RÄTSEL · HURRIKAN', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Das Meer ist sehr warm', 'Viel Wasser verdunstet, warme Luft steigt auf', 'Riesige Gewitterwolken bilden sich', 'Die Wolken beginnen sich zu drehen', 'Ein Hurrikan mit Auge in der Mitte ist entstanden']
          : ['Meerwasser ≥ 26 °C, feuchtwarme Luft', 'Aufsteigende Luft kondensiert, setzt Wärme frei', 'Unten strömt Luft nach, Tiefdruck verstärkt sich', 'Corioliskraft lenkt ab: Rotation gegen den Uhrzeigersinn', 'Wirbel mit Auge; Abschwächung über Land'],
          ['Der Hurrikan entsteht in der Wüste'], 'Richtig!', 'Zuerst braucht es warmes Wasser.') },
    ],
    back: 'Wie gefährlich ist der Sturm?', backOpt: 'Noch weit weg. Hören Sie zu …',
    quiz: { profi: ['wes1', 'wes2', 'wes3', 'wes4', 'wes5'], klein: ['wes1', 'wes2', 'wes3', 'wes4_k', 'wes5_k'] },
    outro: 'Die falschen SMS sind gestoppt, die Diebe gefasst. Der Hurrikan ist übers Meer abgezogen. Und Little Havana hört jetzt nur noch auf echte Warnungen.',
    merk: { profi: ['Hurrikan: Meer ≥ 26 °C, Kondensationswärme als Antrieb, Corioliskraft, Auge.', 'Saffir-Simpson: Kat. 1 ab 119 km/h … Kat. 5 ab 252 km/h.',
      'Gewitter-Entfernung: Sekunden zwischen Blitz und Donner : 3 = km.', 'Seriöse Warnungen: amtliche Quellen; nie Geld, Daten oder offene Türen verlangen.'],
    klein: ['Hurrikane entstehen über warmem Meer.', 'In der Mitte ist das ruhige Auge.',
      'Blitz – Donner: Sekunden geteilt durch 3 = Kilometer.', 'Nur offiziellen Warnungen trauen.'] } },
  { id: 'wvulkan', key: 'k_wvulkan', name: 'Das Erdbeben-Orakel', reward: 3800,
    giver: { name: 'Geologin Dr. Yuki Tanaka', x: at('wvulkan').g[0], z: at('wvulkan').g[1], rot: 0, cols: COLS('#bc6c25', '#f1c27d', '#111111', '#283618'), o: { longHair: true } },
    intro: ['Ein „Erdbeben-Orakel“ verkauft Vorhersagen: „Großes Beben am 13. um 14 Uhr – kaufen Sie jetzt meine Erdbeben-Versicherung!“ Die Leute geraten in Panik.',
      'Bring unser Seismometer ins Labor – wir zeigen allen, was die Wissenschaft wirklich weiß. Und was nicht.'],
    startOpt: 'Ich bring es hin.',
    steps: [
      { x: at('wvulkan').s[0][0], z: at('wvulkan').s[0][1], sign: ['GEO-INSTITUT', 'Seismik'], label: 'Seismometer bringen', goal: 'Bring das Seismometer ins Geo-Labor',
        doc: 'Auf der Kiste: eine Karte mit Plattengrenzen. Was passiert wo?',
        pz: () => assign('Plattengrenzen', 'RÄTSEL · PLATTENTEKTONIK', 'Ordne zu.', ['Platten gehen auseinander', 'Platten stoßen zusammen', 'Platten gleiten aneinander vorbei'],
          kl() ? [['Island (Mittelatlantischer Rücken)', 1], ['Himalaya', 2], ['Anden mit Vulkanen', 2], ['San-Andreas-Graben in Kalifornien', 3]]
            : [['Mittelatlantischer Rücken', 1], ['Ostafrikanischer Graben', 1], ['Himalaya (Kontinent–Kontinent)', 2], ['Anden (Ozean taucht ab, Subduktion)', 2], ['San-Andreas-Störung', 3], ['Nordanatolische Verwerfung', 3]],
          'Richtig!', 'Island liegt dort, wo Platten auseinandergehen.') },
      { x: at('wvulkan').s[1][0], z: at('wvulkan').s[1][1], sign: ['GEO-LABOR', 'Uni Nice City'], label: 'Ins Geo-Labor', goal: 'Werte im Geo-Labor das Seismogramm aus',
        doc: 'Yuki: „Wie kommt es zu einem Vulkanausbruch? Bring es in die richtige Reihenfolge.“',
        pz: () => order('Ein Vulkan bricht aus', 'RÄTSEL · VULKAN', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Tief unten ist Gestein geschmolzen (Magma)', 'Das Magma steigt nach oben', 'Es sammelt sich in einer Magmakammer', 'Der Druck wird immer größer', 'Lava, Asche und Gas brechen aus']
          : ['Subduktion: Ozeanplatte taucht ab und wird aufgeschmolzen', 'Magma ist leichter und steigt auf', 'Magmakammer füllt sich, Gase lösen sich', 'Gasdruck übersteigt die Festigkeit des Gesteins', 'Eruption: Lava, Asche, pyroklastische Ströme'],
          ['Der Vulkan saugt Wasser aus dem Meer'], 'Richtig!', 'Am Anfang steht geschmolzenes Gestein.') },
    ],
    back: 'Stimmt die Vorhersage?', backOpt: 'Unsinn. Hören Sie zu …',
    quiz: { profi: ['wev1', 'wev2', 'wev3', 'wev4', 'wev5'], klein: ['wev1', 'wev2', 'wev3', 'wev4_k', 'wev5_k'] },
    outro: 'Am 13. um 14 Uhr: nichts. Das Orakel ist mit der Kasse verschwunden – aber die Polizei hat es am Flughafen erwischt. Und die Stadt übt jetzt echte Erdbeben-Sicherheit.',
    merk: { profi: ['Plattentektonik: divergente, konvergente (Subduktion, Kollision), Transform-Grenzen.', 'Magnitude logarithmisch: +1 ≈ 10-fache Amplitude, ≈ 32-fache Energie.',
      'P-Wellen schneller als S-Wellen; Entfernung ≈ (t_S − t_P) · 8 km/s.', 'Genaue Erdbebenvorhersage ist nicht möglich – nur Gefährdungskarten.'],
    klein: ['Die Erdkruste besteht aus Platten, die sich bewegen.', 'An Plattengrenzen gibt es Erdbeben und Vulkane.',
      'Magma unter der Erde, Lava an der Oberfläche.', 'Bei Erdbeben: unter den Tisch, Kopf schützen.'] } },
  { id: 'wmond', key: 'k_wmond', name: 'Grundstücke auf dem Mond', reward: 4000,
    giver: { name: 'Astronomin Prof. Leila Haddad', x: at('wmond').g[0], z: at('wmond').g[1], rot: 0, cols: COLS('#3a0ca3', '#c68e64', '#111111', '#14213d'), o: { longHair: true } },
    intro: ['Eine Firma verkauft „Grundstücke auf dem Mond – mit Meerblick aufs Mare Tranquillitatis!“ – als Geldanlage für 5000 Dollar. Rentner kaufen das.',
      'Schleich dich in ihr Büro und hol die Kundenliste. Danach zeige ich dir in der Sternwarte, was der Mond wirklich ist.'],
    startOpt: 'Ich schleich mich rein.',
    steps: [
      { x: at('wmond').s[0][0], z: at('wmond').s[0][1], sign: ['LUNAR ESTATES', 'Immobilien'], label: 'Kundenliste holen', goal: 'Schleich dich ins Büro von Lunar Estates',
        doc: 'An der Wand hängt ein Poster vom Sonnensystem. Ordne zu.',
        pz: () => assign('Himmelskörper', 'RÄTSEL · WELTALL', 'Was ist das?', ['Stern', 'Planet', 'Mond'],
          kl() ? [['Sonne', 1], ['Erde', 2], ['Mars', 2], ['Erdmond', 3], ['Polarstern', 1]]
            : [['Sonne', 1], ['Sirius', 1], ['Jupiter', 2], ['Venus („Abendstern“)', 2], ['Erdmond', 3], ['Europa (umkreist Jupiter)', 3]],
          'Richtig! Sterne leuchten selbst, Planeten und Monde nicht.', 'Die Sonne ist ein Stern.') },
      { x: at('wmond').s[1][0], z: at('wmond').s[1][1], sign: ['STERNWARTE', 'Nice City'], label: 'In die Sternwarte', goal: 'Beobachte in der Sternwarte die Mondphasen',
        doc: 'Leila: „Bring die Mondphasen in die richtige Reihenfolge – ab Neumond.“',
        pz: () => order('Die Mondphasen', 'RÄTSEL · MOND', 'Bring die Phasen in die richtige Reihenfolge.', kl()
          ? ['Neumond (unsichtbar)', 'Zunehmende Sichel', 'Halbmond (zunehmend)', 'Vollmond', 'Abnehmender Halbmond']
          : ['Neumond: Mond zwischen Erde und Sonne', 'Zunehmende Sichel am Abendhimmel', 'Erstes Viertel: rechte Hälfte hell', 'Vollmond: Erde zwischen Sonne und Mond', 'Letztes Viertel: linke Hälfte hell, am Morgenhimmel'],
          ['Der Mond wird grün'], 'Richtig!', 'Es beginnt mit dem Neumond.') },
    ],
    back: 'Sind die Grundstücke echt?', backOpt: 'Wertlos. Hören Sie zu …',
    quiz: { profi: ['wem1', 'wem2', 'wem3', 'wem4', 'wem5'], klein: ['wem1', 'wem2', 'wem3', 'wem4_k', 'wem5_k'] },
    outro: 'Lunar Estates muss allen Kunden das Geld zurückzahlen. Der Mond gehört niemandem – oder allen. Du hast die Akte „Wetter, Erde & Weltall“ geschafft!',
    merk: { profi: ['Mondphasen: Sonne beleuchtet stets eine Hälfte; Phase hängt von der Stellung Sonne–Erde–Mond ab.', 'Synodischer Monat ≈ 29,5 Tage; gebundene Rotation: immer dieselbe Seite.',
      'Finsternisse: Mondfinsternis bei Vollmond (Erdschatten), Sonnenfinsternis bei Neumond.', 'Weltraumvertrag 1967: keine Aneignung von Himmelskörpern.'],
    klein: ['Der Mond leuchtet nicht selbst – er wird von der Sonne angestrahlt.', 'Von Vollmond zu Vollmond: etwa 29,5 Tage.',
      'Abnehmend wie das „a“, zunehmend wie das „z“.', 'Sterne sind Sonnen; der Polarstern zeigt nach Norden.'] } },
];
