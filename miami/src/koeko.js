// Akte Ökologie (NRW Sek I „Ökosysteme und ihre Veränderung“; Oberstufe Q-Phase „Ökologie“, Profi-Stufe vertieft).
// Krimi-Stil nach den Missionsregeln: Tierschmuggel, illegale Rodung, Fake News, Umweltverschmutzung – mit echten Fällen aus Florida.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Ökologie', 'oeko'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('oeko');
const at = (id) => W.KURS[id];

export const QO = {
  // Ö1 Nahrungsnetze
  on1: q(B, 'Was sind Produzenten in einem Ökosystem?', ['*Pflanzen und Algen, die mit Fotosynthese aus Sonnenlicht Biomasse aufbauen', 'Tiere, die Pflanzen fressen', 'Bakterien, die tote Tiere zersetzen'], 'Produzenten stehen am Anfang jeder Nahrungskette – ohne sie gäbe es keine Energie für die anderen.'),
  on2: q(B, 'Warum werden Nahrungsketten selten länger als vier bis fünf Glieder?', ['*Auf jeder Stufe gehen rund 90 % der Energie verloren (z. B. als Wärme bei der Atmung).', 'Weil die Tiere sonst zu groß werden.', 'Weil es nicht mehr Tierarten gibt.'], 'Faustregel: Nur etwa 10 % der Energie gelangt auf die nächste Stufe.'),
  on3: q(B, 'Warum vermehren sich Tigerpythons in den Everglades so stark?', ['*Sie haben dort keine natürlichen Feinde, und die heimischen Tiere erkennen sie nicht als Gefahr.', 'Weil es dort zu kalt für andere Schlangen ist.', 'Weil die Ranger sie füttern.'], 'Sie stammen aus Südostasien und wurden als ausgesetzte oder entlaufene Haustiere eingeschleppt – eine invasive Art.'),
  on4: q(P, 'Wie nennt man die Rolle von Pilzen und Bakterien, die tote Biomasse zu Mineralstoffen abbauen?', ['*Destruenten (Zersetzer) – sie schließen den Stoffkreislauf.', 'Sekundärkonsumenten', 'Primärproduzenten'], 'Ohne Destruenten würden Nährstoffe in toten Organismen festgehalten.'),
  on5: q(P, 'Nach dem Auftauchen der Pythons gingen Waschbären und Opossums in Teilen der Everglades um rund 90 % und mehr zurück. Was folgt daraus für das Nahrungsnetz?', ['*Auch andere Arten sind betroffen, z. B. Pflanzen (weniger Fraß) und Beutegreifer, die dieselbe Nahrung brauchen.', 'Nichts – nur die Pythons sind betroffen.', 'Alle Tiere werden automatisch mehr.'], 'In Nahrungsnetzen hängen viele Arten zusammen – eine neue Art kann eine Kettenreaktion auslösen.'),
  on4_k: q(Kl, 'Was ist eine invasive Art?', ['*Eine eingeschleppte Art, die sich stark ausbreitet und heimische Arten verdrängt', 'Eine besonders seltene heimische Art', 'Ein Tier, das im Zoo lebt'], 'Beispiele: Tigerpython in Florida, Waschbär in Deutschland.'),
  on5_k: q(Kl, 'Was fressen Pflanzenfresser?', ['*Pflanzen – sie sind Erstkonsumenten', 'Andere Tiere', 'Nur Sonnenlicht'], 'Fleischfresser, die Pflanzenfresser fressen, sind Zweitkonsumenten.'),
  // Ö2 Mangroven & abiotische Faktoren
  om1: q(B, 'Was ist ein abiotischer Umweltfaktor?', ['*Ein Faktor der unbelebten Umwelt, z. B. Temperatur, Licht oder Salzgehalt', 'Ein Fressfeind', 'Ein Parasit'], 'Biotische Faktoren kommen von Lebewesen: Fressfeinde, Konkurrenten, Parasiten, Partner.'),
  om2: q(B, 'Warum sind Mangrovenwälder für die Küste so wichtig?', ['*Ihre Wurzeln bremsen Wellen und Sturmfluten und sind eine Kinderstube für junge Fische.', 'Sie haben keine besondere Bedeutung.', 'Sie halten Haie vom Strand fern.'], 'Außerdem speichern Mangroven im Boden sehr viel Kohlenstoff („Blue Carbon“).'),
  om3: q(B, 'Was zeigt das Optimum einer Toleranzkurve?', ['*Den Bereich, in dem eine Art am besten gedeiht', 'Den Bereich, in dem sie gerade noch überlebt', 'Die Zahl der Tiere'], 'Am Rand des Toleranzbereichs (Pessimum) überlebt die Art nur noch knapp.'),
  om4: q(P, 'Rote Mangroven wachsen im Salzwasser. Wie kommen sie damit klar?', ['*Ihre Wurzeln filtern den größten Teil des Salzes heraus; überschüssiges Salz wird z. B. in alten Blättern abgelagert.', 'Sie brauchen kein Wasser.', 'Salz ist für alle Pflanzen ungefährlich.'], 'Schwarze Mangroven scheiden Salz sogar über Drüsen an den Blättern aus.'),
  om5: q(P, 'Eine Art mit sehr engem Toleranzbereich für einen Faktor nennt man …', ['*stenök (z. B. Riffkorallen bei der Temperatur)', 'euryök', 'eurytherm'], 'Euryöke Arten vertragen breite Schwankungen – stenöke reagieren empfindlich und taugen als Zeigerarten.'),
  om4_k: q(Kl, 'Wo leben Mangroven?', ['*An tropischen Küsten im Übergang zwischen Land und Meer', 'In Wüsten', 'Im Hochgebirge'], 'Sie stehen mit ihren Stelzwurzeln im Gezeitenbereich.'),
  om5_k: q(Kl, 'Welcher dieser Faktoren ist biotisch?', ['*Ein Fressfeind', 'Die Temperatur', 'Der Salzgehalt'], 'Biotisch = von Lebewesen ausgehend.'),
  // Ö3 Klimawandel
  ok1: q(B, 'Was ist der natürliche Treibhauseffekt?', ['*Gase in der Atmosphäre halten einen Teil der Wärmestrahlung der Erde zurück – ohne ihn wäre es im Mittel etwa −18 °C statt +15 °C.', 'Ein Loch in der Ozonschicht', 'Die Wärme aus Gewächshäusern'], 'Der Mensch verstärkt diesen natürlichen Effekt durch zusätzliche Treibhausgase.'),
  ok2: q(B, 'Welches Gas trägt am meisten zum menschengemachten Treibhauseffekt bei?', ['*Kohlenstoffdioxid (CO₂) aus Kohle, Öl und Gas', 'Sauerstoff', 'Stickstoff'], 'Dazu kommen u. a. Methan (Rinderhaltung, Reisfelder) und Lachgas (Dünger).'),
  ok3: q(B, 'Warum ist Miami vom Klimawandel besonders betroffen?', ['*Die Stadt liegt sehr tief – der steigende Meeresspiegel führt schon heute bei Springfluten zu Überschwemmungen.', 'Weil es dort schneit.', 'Weil es dort keine Strände gibt.'], 'Der Untergrund aus porösem Kalkstein lässt Meerwasser zusätzlich von unten eindringen.'),
  ok4: q(P, 'Wie stark ist die CO₂-Konzentration seit Beginn der Industrialisierung gestiegen?', ['*Von etwa 280 ppm auf über 420 ppm', 'Von 280 auf 290 ppm', 'Gar nicht'], 'So hoch war der Wert seit Hunderttausenden Jahren nicht – das zeigen Eisbohrkerne.'),
  ok5: q(P, 'Warum bleichen Korallen bei zu warmem Wasser aus?', ['*Sie stoßen ihre symbiotischen Algen (Zooxanthellen) ab – ohne diese fehlen Farbe und Nährstoffe.', 'Die Sonne bleicht sie wie Wäsche.', 'Das Salz löst die Farbe.'], 'Hält die Hitze lange an, verhungern die Korallen. 2023 erlebten die Florida Keys eine schwere Korallenbleiche.'),
  ok4_k: q(Kl, 'Was kann jeder selbst gegen den Klimawandel tun?', ['*Z. B. Rad, Bus und Bahn nutzen, Energie sparen, weniger Fleisch essen', 'Gar nichts', 'Mehr Auto fahren'], 'Große Wirkung haben außerdem politische Entscheidungen, z. B. für erneuerbare Energien.'),
  ok5_k: q(Kl, 'Was passiert, wenn das Eis an Land (z. B. auf Grönland) schmilzt?', ['*Der Meeresspiegel steigt.', 'Der Meeresspiegel sinkt.', 'Nichts.'], 'Auch die Wärmeausdehnung des Wassers lässt den Meeresspiegel steigen.'),
  // Ö4 Stoffkreisläufe & Eutrophierung
  os1: q(B, 'Was bedeutet Eutrophierung?', ['*Überdüngung eines Gewässers mit Nährstoffen wie Phosphat und Nitrat', 'Austrocknen eines Sees', 'Vereisung eines Sees'], 'Die Folge sind Algenblüten und Sauerstoffmangel.'),
  os2: q(B, 'Warum sterben Fische, wenn ein See „umkippt“?', ['*Abgestorbene Algen werden von Bakterien zersetzt, die dabei den Sauerstoff verbrauchen.', 'Weil das Wasser zu kalt wird.', 'Weil die Algen die Fische fressen.'], 'Am Grund entstehen dann sogar giftige Gase wie Schwefelwasserstoff.'),
  os3: q(B, 'Woher kommen die meisten Nährstoffe, die Seen überdüngen?', ['*Aus Dünger von Feldern und aus Abwässern', 'Aus dem Regen allein', 'Von den Fischen'], 'In Florida gelangt viel Phosphat aus der Landwirtschaft in den Lake Okeechobee.'),
  os4: q(P, 'Welche Rolle spielen Destruenten im Kohlenstoffkreislauf?', ['*Sie bauen tote Biomasse ab und setzen dabei CO₂ und Mineralstoffe frei.', 'Sie binden CO₂ durch Fotosynthese.', 'Sie haben keine Rolle.'], 'Produzenten binden CO₂, Konsumenten und Destruenten setzen es durch Atmung wieder frei.'),
  os5: q(P, 'Warum ist Phosphat in vielen Seen der „Minimumfaktor“?', ['*Er ist natürlicherweise am knappsten – schon kleine Mengen zusätzlich lassen die Algen explosionsartig wachsen.', 'Weil Phosphat giftig ist.', 'Weil Algen kein Phosphat brauchen.'], 'Das Wachstum richtet sich nach dem knappsten Faktor (Liebigs Minimumgesetz).'),
  os4_k: q(Kl, 'Wer stellt bei der Fotosynthese Sauerstoff her?', ['*Pflanzen und Algen', 'Fische', 'Bakterien beim Zersetzen'], 'Tagsüber produzieren Algen viel Sauerstoff – nachts und beim Absterben wird er verbraucht.'),
  os5_k: q(Kl, 'Warum sind Blaualgen-Blüten gefährlich?', ['*Manche Blaualgen bilden Giftstoffe, die für Hunde, Fische und Menschen gefährlich sind.', 'Sie sind nur hässlich.', 'Sie machen das Wasser zu salzig.'], 'Bei Algenblüten gilt: nicht baden, Hunde nicht trinken lassen.'),
};
M.addQuestions(QO);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const OEKO = [
  { id: 'onetz', key: 'k_onetz', name: 'Die Python-Plage', reward: 2800,
    giver: { name: 'Wildbiologin Dr. Maya Thompson', x: at('onetz').g[0], z: at('onetz').g[1], rot: 0, cols: COLS('#606c38', '#8d5a3b', '#111111', '#3a3a3a'), o: { longHair: true, clipboard: true } },
    intro: ['Ein Exotenhändler namens „Snake“ Silva hat jahrelang Tigerpythons verkauft – und wenn sie zu groß wurden, hat er sie in den Everglades ausgesetzt. Heute sind es Zehntausende.',
      'Waschbären, Opossums, Sumpfkaninchen – in manchen Gebieten fast verschwunden. Hilf beim großen Python-Fang. Und dann zeig ich dir, was diese Schlangen im Nahrungsnetz anrichten.'],
    startOpt: 'Ich fang die Pythons.',
    steps: [
      { x: at('onetz').s[0][0], z: at('onetz').s[0][1], sign: ['PYTHON CHALLENGE', 'Fangstation Everglades'], label: 'Fang melden', goal: 'Fang die Pythons am Rand der Everglades',
        doc: 'Im Magen einer gefangenen Python: Reste eines Sumpfkaninchens und Federn eines Reihers. Dr. Thompson will wissen, wer im Sumpf wen frisst.',
        pz: () => kl()
          ? assign('Wer ist wer?', 'RÄTSEL · NAHRUNGSNETZ', 'Ordne die Lebewesen zu.', ['Produzent', 'Konsument', 'Destruent'],
            [['Sägegras', 1], ['Sumpfkaninchen', 2], ['Tigerpython', 2], ['Pilze im Boden', 3], ['Algen im Wasser', 1], ['Bakterien', 3]], 'Richtig! Die Python ist ganz oben – und hat hier keine Feinde.')
          : assign('Trophiestufen', 'RÄTSEL · NAHRUNGSNETZ', 'Ordne die Trophiestufe zu.', ['Produzent', 'Primärkonsument', 'Sekundärkonsument', 'Destruent'],
            [['Sägegras', 1], ['Sumpfkaninchen', 2], ['Heuschrecke', 2], ['Laubfrosch', 3], ['Reiher', 3], ['Bodenbakterien', 4], ['Grünalgen', 1]], 'Richtig! Die Python frisst auf mehreren Stufen – Kaninchen UND Reiher.') },
      { x: at('onetz').s[1][0], z: at('onetz').s[1][1], sign: ['FORSCHUNGSSTATION', 'Everglades-Ökologie'], label: 'Zu Dr. Thompson', goal: 'Bring die Daten zur Forschungsstation in den Everglades',
        doc: 'Dr. Thompson: „Warum gibt es so wenige große Raubtiere? Rechne mit: Von der Sonnenenergie, die das Sägegras einfängt, kommt auf jeder Stufe nur ein Bruchteil an.“',
        pz: () => kl()
          ? order('Der Weg der Energie', 'RÄTSEL · ENERGIEFLUSS', 'Wohin fließt die Energie?', ['Sonne', 'Sägegras (Produzent)', 'Sumpfkaninchen (Pflanzenfresser)', 'Tigerpython (Fleischfresser)'], ['Die Energie fließt zurück zur Sonne'], 'Richtig! Und auf jeder Stufe geht viel Energie verloren.', 'Am Anfang steht das Licht.')
          : order('Die 10-%-Regel', 'RÄTSEL · ENERGIEFLUSS', 'Ordne die Stufen nach der Energie, die dort ankommt.', ['Sägegras: 10 000 kJ', 'Sumpfkaninchen: 1 000 kJ', 'Waschbär: 100 kJ', 'Tigerpython: 10 kJ'], ['Tigerpython: 10 000 kJ'], 'Richtig! Darum braucht ein großer Räuber ein riesiges Revier – oder er räumt eins leer.', 'Jede Stufe bekommt nur etwa ein Zehntel.') },
    ],
    back: 'Wie viele Pythons?', backOpt: 'Genug für deine Statistik. Hören Sie zu …',
    quiz: { profi: ['on1', 'on2', 'on3', 'on4', 'on5'], klein: ['on1', 'on2', 'on3', 'on4_k', 'on5_k'] },
    outro: '„Snake“ Silva ist wegen Aussetzens geschützter Exoten angezeigt. Die Pythons kriegen wir nie mehr ganz weg – aber jede gefangene hilft. Danke, Partner.',
    after: () => K.askTrack('oeko'),
    merk: { profi: ['Trophiestufen: Produzenten → Primär- → Sekundärkonsumenten; Destruenten schließen den Stoffkreislauf.', 'Energiefluss: pro Stufe nur ca. 10 % weitergegeben (Rest v. a. Wärme durch Atmung) → Nahrungspyramide.',
      'Invasive Arten (Tigerpython in den Everglades) ohne Fressfeinde können Nahrungsnetze stark verändern (Rückgang von Kleinsäugern um rund 90 % und mehr).', 'Energie fließt, Stoffe kreisen.'],
    klein: ['Produzenten (Pflanzen) – Konsumenten (Tiere) – Destruenten (Pilze, Bakterien).', 'Auf jeder Stufe einer Nahrungskette geht viel Energie verloren.',
      'Eingeschleppte Arten ohne Feinde können ein ganzes Ökosystem durcheinanderbringen.', 'Die Pythons in Florida sind ausgesetzte Haustiere.'] } },
  { id: 'omangrove', key: 'k_omangrove', name: 'Beton gegen Mangroven', reward: 3000,
    giver: { name: 'Fischer Tomás', x: at('omangrove').g[0], z: at('omangrove').g[1], rot: 0, cols: COLS('#457b9d', '#8d5a3b', '#cccccc', '#264653'), o: { shades: true } },
    intro: ['„Big Concrete“ Delgado will eine Luxus-Marina bauen. Dafür lässt er nachts die Mangroven am Nordstrand roden – ohne Genehmigung.',
      'Ohne Mangroven keine Jungfische, ohne Jungfische keine Fische für mich. Und beim nächsten Hurrikan steht das Wasser in der Stadt. Leg seine Bagger lahm – und lass im Meereslabor zeigen, warum dort nur Mangroven wachsen.'],
    startOpt: 'Ich mach die Fotos.',
    steps: [
      { x: at('omangrove').s[0][0], z: at('omangrove').s[0][1], sign: ['DELGADO MARINA', 'Baustelle · Zutritt verboten'], label: 'Beweise sichern', goal: 'Leg Delgados Bagger am Nordstrand lahm',
        doc: 'Die Bagger stehen still – und jetzt sieht man genau: Hier wirken viele Umweltfaktoren zusammen. Delgados Anwalt behauptet, „da wächst eh nichts Richtiges“. Du sortierst die Faktoren für die Anzeige.',
        pz: () => assign('Biotisch oder abiotisch?', 'RÄTSEL · UMWELTFAKTOREN', 'Ordne die Umweltfaktoren zu.', ['abiotisch', 'biotisch'],
          kl() ? [['Salzgehalt des Wassers', 1], ['Temperatur', 1], ['Fressfeinde der Jungfische', 2], ['Sonnenlicht', 1], ['Konkurrenz um Platz', 2], ['Ebbe und Flut', 1]]
            : [['Salzgehalt (Salinität)', 1], ['Wassertemperatur', 1], ['Fraßdruck durch Krabben', 2], ['Lichtintensität', 1], ['Konkurrenz zwischen Mangrovenarten', 2], ['Sauerstoffgehalt im Boden', 1], ['Parasiten', 2]],
          'Richtig! Und gerade beim Salz kann kaum eine Pflanze mit den Mangroven mithalten.') },
      { x: at('omangrove').s[1][0], z: at('omangrove').s[1][1], sign: ['MEERESLABOR', 'Universität Nice City'], label: 'Ins Labor', goal: 'Lass im Meereslabor in Nice Beach die Salztoleranz testen',
        doc: 'Die Laborleiterin: „Für das Gericht brauchen wir noch: Was passiert, wenn die Mangroven weg sind?“',
        pz: () => order('Folgen der Rodung', 'RÄTSEL · ÖKOSYSTEM', 'Bring die Folgen in eine sinnvolle Reihenfolge.', kl()
          ? ['Die Mangroven werden gerodet', 'Die Wurzeln halten den Boden nicht mehr fest', 'Wellen tragen die Küste ab', 'Jungfische verlieren ihr Versteck', 'Es gibt weniger Fische – auch für die Fischer']
          : ['Rodung der Mangroven', 'Wurzelgeflecht stirbt ab, Sediment wird nicht mehr festgehalten', 'Küstenerosion, Sturmfluten treffen ungebremst aufs Land', 'Verlust der Kinderstube für Jungfische und Krebse', 'Rückgang der Fischbestände; gespeicherter Kohlenstoff wird als CO₂ frei'],
          ['Es gibt mehr Fische, weil mehr Platz ist'], 'Richtig! Delgados Marina würde die Küste teuer zu stehen kommen.', 'Am Anfang steht die Rodung.') },
    ],
    back: 'Hast du was gegen Delgado?', backOpt: 'Fotos, Laborwerte, ein Gutachten. Hören Sie zu …',
    quiz: { profi: ['om1', 'om2', 'om3', 'om4', 'om5'], klein: ['om1', 'om2', 'om3', 'om4_k', 'om5_k'] },
    outro: 'Baustopp! Mit Schrott-Baggern rodet keiner mehr – und Delgado muss die Mangroven neu pflanzen und eine saftige Strafe zahlen. Und meine Jungfische haben ihr Zuhause zurück. Gracias, amigo.',
    merk: { profi: ['Abiotische Faktoren: Temperatur, Licht, Salinität, O₂ … Biotische Faktoren: Fressfeinde, Konkurrenz, Parasiten, Symbiose.', 'Toleranzkurve: Optimum, Pessimum, Toleranzbereich; stenök vs. euryök.',
      'Mangroven: Salztoleranz durch Ultrafiltration in den Wurzeln bzw. Salzdrüsen; Stelzwurzeln.', 'Ökosystemleistungen: Küstenschutz, Kinderstube für Fische, Kohlenstoffspeicher („Blue Carbon“).'],
    klein: ['Abiotisch = unbelebte Umwelt (Licht, Wärme, Salz), biotisch = Lebewesen.', 'Jede Art hat einen Bereich, in dem sie gut lebt (Toleranzbereich) – das Optimum ist der beste Wert.',
      'Mangroven vertragen Salzwasser, die meisten anderen Pflanzen nicht.', 'Mangroven schützen die Küste und sind die Kinderstube vieler Fische.'] } },
  { id: 'oklima', key: 'k_oklima', name: 'Fake News bei Flut', reward: 3300,
    giver: { name: 'Meteorologin Dr. Lena Brooks', x: at('oklima').g[0], z: at('oklima').g[1], rot: 0, cols: COLS('#1d3557', '#e0ac69', '#5c4a32', '#1d3557'), o: { longHair: true, clipboard: true } },
    intro: ['Der Influencer „Kyle Freeze“ hat zwei Millionen Follower. Er erzählt, Klimawandel sei erfunden – bezahlt von einer Ölfirma. Jetzt verkauft er auch noch „Flut-Versicherungen“, die nichts wert sind.',
      'Er dreht gerade ein Video in Downtown. Stell ihn zur Rede – und dann zeig ich dir in der Klimastation, was wirklich passiert.'],
    startOpt: 'Ich knöpf ihn mir vor.',
    steps: [
      { x: at('oklima').s[0][0], z: at('oklima').s[0][1], sign: ['FREEZE MEDIA', 'Videodreh · Ruhe bitte!'], label: 'Kamera checken', goal: 'Stell Kyle Freeze beim Videodreh in Downtown',
        doc: 'Auf Kyles Kamera: ein Skript mit dem Titel „10 Gründe, warum CO₂ egal ist“. Daneben eine Liste, was angeblich „gar nichts“ ausmacht. Du stellst die Fakten richtig.',
        pz: () => assign('Mehr oder weniger CO₂?', 'RÄTSEL · TREIBHAUSEFFEKT', 'Verstärkt oder verringert das den Treibhauseffekt?', ['verstärkt', 'verringert'],
          kl() ? [['Kohlekraftwerke', 1], ['Bäume pflanzen', 2], ['Viel Autofahren mit Benzin', 1], ['Solarstrom statt Kohle', 2], ['Mangroven schützen', 2], ['Wälder abholzen', 1]]
            : [['Verbrennung fossiler Brennstoffe', 1], ['Aufforstung', 2], ['Rinderhaltung (Methan)', 1], ['Wind- und Solarstrom statt Kohle', 2], ['Schutz von Mangroven und Mooren', 2], ['Brandrodung von Regenwald', 1], ['Stickstoffdünger (Lachgas)', 1]],
          'Richtig! Kyles Skript ist widerlegt.') },
      { x: at('oklima').s[1][0], z: at('oklima').s[1][1], sign: ['KLIMASTATION', 'Wetterdienst Nice City'], label: 'Zu Dr. Brooks', goal: 'Lass dir in der Klimastation den Treibhauseffekt zeigen',
        doc: 'Dr. Brooks: „Kyle wird vor Gericht sagen, er verstehe den Treibhauseffekt nicht. Dann erklär du ihn – Schritt für Schritt.“',
        pz: () => order('Der Treibhauseffekt', 'RÄTSEL · KLIMA', 'Ordne die Schritte.', kl()
          ? ['Sonnenlicht scheint auf die Erde', 'Der Boden wird warm', 'Die Erde strahlt Wärme ab', 'Treibhausgase halten einen Teil der Wärme zurück', 'Es wird wärmer auf der Erde']
          : ['Kurzwellige Sonnenstrahlung durchdringt die Atmosphäre', 'Die Erdoberfläche absorbiert sie und erwärmt sich', 'Die Erde gibt langwellige Wärmestrahlung (Infrarot) ab', 'Treibhausgase (CO₂, CH₄, H₂O) absorbieren Infrarot und strahlen es teils zurück', 'Mehr Treibhausgase → höhere globale Mitteltemperatur'],
          ['Das Ozonloch lässt mehr Wärme herein'], 'Richtig! Das Ozonloch ist ein anderes Problem – Kyle verwechselt das gern.', 'Licht rein, Wärme raus – aber nicht alles kommt raus.') },
    ],
    back: 'Und? Kyle?', backOpt: 'Fakten gegen Fake News. Hören Sie zu …',
    quiz: { profi: ['ok1', 'ok2', 'ok3', 'ok4', 'ok5'], klein: ['ok1', 'ok2', 'ok3', 'ok4_k', 'ok5_k'] },
    outro: 'Kyles „Versicherungen“ sind als Betrug aufgeflogen, sein Kanal hat einen Faktencheck-Hinweis. Und Miami baut weiter an Pumpen und Deichen. Danke für die Fakten.',
    merk: { profi: ['Natürlicher Treibhauseffekt: +15 °C statt −18 °C; anthropogener Treibhauseffekt v. a. durch CO₂ (280 → über 420 ppm), CH₄, N₂O.', 'Kurzwellige Strahlung rein, langwellige Infrarotstrahlung wird teilweise von Treibhausgasen zurückgehalten.',
      'Folgen: Meeresspiegelanstieg (Wärmeausdehnung, Landeis), Korallenbleiche durch Wärme, Extremwetter.', 'Klimasensitivität: Verdopplung von CO₂ → etwa +3 °C (Schätzbereich der Forschung).'],
    klein: ['Treibhausgase halten Wärme in der Atmosphäre zurück.', 'Der Mensch verstärkt den Effekt durch CO₂ aus Kohle, Öl und Gas.',
      'Folgen: Meeresspiegel steigt, Korallen bleichen aus, mehr Hitzewellen.', 'Fake News erkennt man, wenn man Quellen prüft.'] } },
  { id: 'ostoff', key: 'k_ostoff', name: 'Die grüne Brühe', reward: 3600,
    giver: { name: 'Anglerin Rosie Ruiz', x: at('ostoff').g[0], z: at('ostoff').g[1], rot: 0, cols: COLS('#ffb703', '#c68e64', '#2b1b12', '#264653'), o: { longHair: true } },
    intro: ['Am Sumpfsee in den Everglades treiben tote Fische, das Wasser ist grün wie Erbsensuppe. Mein Hund hat davon getrunken und musste zum Tierarzt.',
      'Ich hab einen Lkw der Firma „GreenGrow Dünger“ gesehen, der nachts was in den Kanal kippt. Häng dich dran – und dann lass das Wasser im Labor untersuchen.'],
    startOpt: 'Ich häng mich dran.',
    steps: [
      { x: at('ostoff').s[0][0], z: at('ostoff').s[0][1], sign: ['KANAL C-111', 'Everglades'], label: 'Einleitstelle prüfen', goal: 'Beschatte den Dünger-Lkw bis zur Einleitstelle',
        doc: 'An der Einleitstelle: leere Säcke „Phosphat-Dünger“. Für die Anzeige musst du zeigen, wie Stoffe in einem Ökosystem kreisen.',
        pz: () => assign('Wer macht was im Kreislauf?', 'RÄTSEL · STOFFKREISLAUF', 'Ordne zu.', ['Produzenten', 'Konsumenten', 'Destruenten'],
          kl() ? [['Bauen mit Sonnenlicht Zucker auf', 1], ['Fressen Pflanzen oder Tiere', 2], ['Zersetzen tote Lebewesen', 3], ['Geben Mineralstoffe an den Boden zurück', 3], ['Algen und Pflanzen', 1]]
            : [['Binden CO₂ durch Fotosynthese', 1], ['Nehmen organische Stoffe mit der Nahrung auf', 2], ['Mineralisieren tote Biomasse', 3], ['Setzen bei der Zersetzung CO₂ und Phosphat frei', 3], ['Nehmen Phosphat und Nitrat aus dem Wasser auf', 1], ['Atmen und geben CO₂ ab, ohne Fotosynthese zu betreiben', 2]],
          'Richtig! Normalerweise ist der Kreislauf im Gleichgewicht – GreenGrow kippt aber viel zu viel Phosphat hinein.') },
      { x: at('ostoff').s[1][0], z: at('ostoff').s[1][1], sign: ['WASSERLABOR', 'Umweltbehörde'], label: 'Proben abgeben', goal: 'Bring die Wasserproben ins Labor der Umweltbehörde in Little Havana',
        doc: 'Die Laborchefin: „Für den Bericht brauche ich die ganze Kette – vom Düngersack bis zum toten Fisch.“',
        pz: () => order('Ein See kippt um', 'RÄTSEL · EUTROPHIERUNG', 'Ordne die Kette.', kl()
          ? ['Dünger gelangt in den See', 'Algen wachsen explosionsartig', 'Die Algen sterben ab und sinken zu Boden', 'Bakterien zersetzen sie und verbrauchen Sauerstoff', 'Fische ersticken']
          : ['Phosphateintrag (Minimumfaktor wird aufgehoben)', 'Massenvermehrung von Algen und Cyanobakterien (Algenblüte)', 'Absterben der Algen, Sedimentation', 'Aerober Abbau durch Destruenten verbraucht O₂', 'Sauerstoffmangel, Fischsterben, Faulgase (H₂S) am Grund'],
          ['Die Algen fressen die Fische'], 'Richtig! Genau das ist im Sumpfsee passiert.', 'Erst Dünger, am Ende tote Fische.') },
    ],
    back: 'Hast du GreenGrow?', backOpt: 'Die ganze Kette, schwarz auf weiß. Hören Sie zu …',
    quiz: { profi: ['os1', 'os2', 'os3', 'os4', 'os5'], klein: ['os1', 'os2', 'os3', 'os4_k', 'os5_k'] },
    outro: 'GreenGrow muss den Kanal sanieren und zahlt eine Millionenstrafe. Mein Hund ist wieder fit. Die Akte Ökologie ist geschlossen – danke, du Umweltheld.',
    merk: { profi: ['Stoffkreislauf: Produzenten binden, Konsumenten und Destruenten setzen frei; Energie fließt nur in eine Richtung.', 'Eutrophierung: Phosphat (Minimumfaktor) → Algenblüte → Absterben → O₂-Zehrung durch Destruenten → Fischsterben.',
      'Minimumgesetz (Liebig): Der knappste Faktor begrenzt das Wachstum.', 'Cyanobakterien-Blüten können Giftstoffe bilden.'],
    klein: ['Überdüngung (Eutrophierung) lässt Algen stark wachsen.', 'Wenn die Algen absterben, verbrauchen Bakterien beim Zersetzen den Sauerstoff.',
      'Ohne Sauerstoff sterben die Fische – der See „kippt um“.', 'Dünger gehört aufs Feld, nicht ins Wasser.'] } },
];
