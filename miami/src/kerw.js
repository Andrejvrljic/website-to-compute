// Sonderakte Erwachsenwerden (Biologie/Sexualerziehung, VISION BIO-SEX-PUB, BIO-SEX-ZYK, BIO-SEX-VER; „Ausführlich“ = Kl. 7/8, „Grundlagen“ = Kl. 5/6)
// Behutsam gebaut: keine Kriminalität gegen Personen, keine Polizei, keine Fahndung; nur Gerüchte prüfen und Fakten klären.
// Nur schematische Grafiken (Zeitleisten, Kreise, Balken), keine Körperdarstellungen.
// Standardmäßig AUSGEBLENDET – Freischaltung durch die Lehrkraft in der Lehreransicht (Elterninformation!) oder per Link „#erwachsen“.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Erwachsenwerden', 'erw'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('erw');
const at = (id) => W.KURS[id];

export const QS = {
  // 1 · Pubertät
  ewp1: q(B, 'Wann beginnt die Pubertät?', ['*Bei jedem zu einer anderen Zeit – meist zwischen 8 und 14 Jahren.', 'Bei allen genau mit 12.', 'Erst mit 18.'], 'Früher oder später ist beides normal. Jeder Körper hat sein eigenes Tempo.'),
  ewp2: q(B, 'Was steuert die Veränderungen in der Pubertät?', ['*Hormone – Botenstoffe im Blut', 'Das Wetter', 'Die Ernährung allein'], 'Das Gehirn gibt das Startsignal, dann bilden Eierstöcke bzw. Hoden mehr Geschlechtshormone.'),
  ewp3: q(B, 'Welche Veränderung betrifft Mädchen und Jungen gleichermaßen?', ['*Wachstumsschub, mehr Schweiß, oft Pickel, Achsel- und Schambehaarung', 'Nur der Stimmbruch', 'Nur die erste Periode'], 'Viele Veränderungen erleben alle – nur in unterschiedlichem Tempo.'),
  ewp4: q(P, 'Welche Geschlechtshormone werden in der Pubertät vermehrt gebildet?', ['*Vor allem Östrogene (Eierstöcke) und Testosteron (Hoden)', 'Insulin und Adrenalin', 'Nur Wachstumshormon'], 'Beide Geschlechter bilden beide Hormone – nur in unterschiedlicher Menge.'),
  ewp5: q(P, 'Warum fühlen sich viele in der Pubertät stimmungsmäßig wie auf einer Achterbahn?', ['*Hormone verändern sich und das Gehirn baut sich um – das ist normal.', 'Weil sie sich anstellen.', 'Das betrifft niemanden.'], 'Darüber zu reden hilft – mit Freunden, Eltern, Lehrkräften oder der Schulsozialarbeit.'),
  ewp4_k: q(Kl, 'Was hilft gegen unangenehmen Schweißgeruch?', ['*Regelmäßig waschen, frische Kleidung, ggf. ein Deo', 'Gar nichts', 'Weniger trinken'], 'Schweiß selbst riecht kaum – erst Bakterien auf der Haut erzeugen den Geruch.'),
  ewp5_k: q(Kl, 'Mit wem kannst du über Fragen zur Pubertät sprechen?', ['*Mit Menschen, denen du vertraust: Eltern, Lehrkräfte, Schulsozialarbeit, Ärztin oder Arzt', 'Mit niemandem – das ist peinlich', 'Nur mit einer Gerüchte-App'], 'Fragen sind normal. Gute Ansprechpartner antworten ehrlich.'),
  // 2 · Zyklus
  ewz1: q(B, 'Was passiert bei der Periode (Menstruation)?', ['*Die Gebärmutterschleimhaut wird abgestoßen und blutet einige Tage.', 'Ein Organ wird verletzt.', 'Das passiert nur einmal im Leben.'], 'Die Periode dauert meist 3 bis 7 Tage und kommt etwa einmal im Monat.'),
  ewz2: q(B, 'Wie lang ist ein Zyklus ungefähr?', ['*Etwa 21 bis 35 Tage – oft um die 28 Tage', 'Genau 7 Tage', 'Ein Jahr'], 'Gerade am Anfang der Pubertät ist der Zyklus oft noch unregelmäßig.'),
  ewz3: q(B, 'Was ist der Eisprung?', ['*Eine reife Eizelle wird aus dem Eierstock freigesetzt.', 'Die Periode beginnt.', 'Ein Hormon wird ausgeschüttet und verschwindet.'], 'Danach wandert die Eizelle durch den Eileiter Richtung Gebärmutter.'),
  ewz4: q(P, 'Warum ist die „Kalendermethode“ (sichere Tage zählen) unzuverlässig?', ['*Der Eisprung verschiebt sich, wenn der Zyklus kürzer oder länger ist – und Spermien überleben mehrere Tage.', 'Weil Kalender falsch gehen.', 'Sie ist völlig sicher.'], 'Der Eisprung liegt etwa 14 Tage VOR der nächsten Periode – die kennt man aber vorher nicht genau.'),
  ewz5: q(P, 'Welches Hormon hält die Gebärmutterschleimhaut nach dem Eisprung aufrecht?', ['*Progesteron (Gelbkörperhormon)', 'Testosteron', 'Insulin'], 'Sinkt das Progesteron, beginnt die nächste Periode.'),
  ewz4_k: q(Kl, 'Ist es normal, dass die erste Periode bei Freundinnen zu ganz verschiedenen Zeiten kommt?', ['*Ja – meist zwischen 10 und 15 Jahren, bei jeder anders.', 'Nein, alle bekommen sie gleichzeitig.', 'Nur im Sommer.'], 'Jeder Körper hat sein eigenes Tempo.'),
  ewz5_k: q(Kl, 'Darf man mit der Periode Sport machen?', ['*Ja – wenn man sich wohlfühlt, ist Bewegung kein Problem und kann sogar gegen Bauchweh helfen.', 'Nein, auf keinen Fall.', 'Nur Schwimmen ist verboten.'], 'Mit Tampon oder Menstruationstasse ist auch Schwimmen möglich.'),
  // 3 · Verhütung
  ewv1: q(B, 'Wozu dient Verhütung?', ['*Sie verhindert eine ungewollte Schwangerschaft; das Kondom schützt zusätzlich vor vielen sexuell übertragbaren Infektionen.', 'Sie macht krank.', 'Sie ist nur für Erwachsene über 30.'], 'Wer verhütet, übernimmt Verantwortung – für sich und für andere.'),
  ewv2: q(B, 'Welche Verhütungsmethode schützt auch vor sexuell übertragbaren Infektionen wie HIV?', ['*Das Kondom', 'Die Pille', 'Die Kalendermethode'], 'Hormonelle Methoden schützen nur vor Schwangerschaft.'),
  ewv3: q(B, 'Wer entscheidet, ob und wann man mit jemandem intim wird?', ['*Jede Person selbst – niemand darf drängen. Ein Nein ist ein Nein.', 'Die Freunde', 'Wer älter ist'], 'Man darf seine Meinung auch jederzeit ändern.'),
  ewv4: q(P, 'Was gibt der Pearl-Index an?', ['*Wie viele von 100 Frauen ein Jahr lang trotz dieser Methode schwanger werden', 'Den Preis einer Methode', 'Wie viele Methoden es gibt'], 'Je kleiner der Pearl-Index, desto sicherer die Methode. Anwendungsfehler erhöhen ihn deutlich.'),
  ewv5: q(P, 'Woran erkennt man ein sicheres Kondom?', ['*CE-Kennzeichen, unbeschädigte Verpackung, Haltbarkeitsdatum nicht abgelaufen; nicht in Hitze oder im Portemonnaie aufbewahren', 'Am bunten Aufdruck', 'Am Preis'], 'Billige Fälschungen ohne Prüfzeichen können reißen.'),
  ewv4_k: q(Kl, 'Wo bekommst du vertrauliche Beratung zu Verhütung und Körper?', ['*Bei Ärztinnen und Ärzten, Beratungsstellen (z. B. pro familia) oder der Schulsozialarbeit', 'Nur in Online-Foren', 'Nirgends'], 'Beratung ist vertraulich und oft kostenlos.'),
  ewv5_k: q(Kl, 'Jemand sagt: „Alle in deinem Alter haben schon …“ Stimmt das?', ['*Nein – solche Sprüche stimmen meist nicht. Jeder entscheidet in seinem eigenen Tempo.', 'Ja, immer.', 'Ja, sonst ist man komisch.'], 'Umfragen zeigen: Die meisten Jugendlichen lassen sich viel mehr Zeit, als Gerüchte behaupten.'),
};
M.addQuestions(QS);

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const ERW = [
  { id: 'epub', key: 'k_epub', name: 'Die Gerüchte-App', reward: 2500,
    giver: { name: 'Schulsozialarbeiterin Aylin Demir', x: at('epub').g[0], z: at('epub').g[1], rot: 0, cols: COLS('#2a9d8f', '#e0ac69', '#3d2b1f', '#264653'), o: { longHair: true } },
    intro: ['Eine App namens „TeenTruth“ verbreitet gerade lauter Unsinn über die Pubertät. Auf dem Schulhof hängen schon Zettel damit. Manche Kinder machen sich jetzt richtig Sorgen, ob mit ihnen etwas nicht stimmt.',
      'Sammle die Zettel ein. Dann prüfen wir im Jugendzentrum gemeinsam, was davon stimmt – ganz in Ruhe.'],
    startOpt: 'Ich sammle sie ein.',
    steps: [
      { x: at('epub').s[0][0], z: at('epub').s[0][1], sign: ['SCHULHOF', 'Infobrett'], label: 'Gerüchte-Zettel einsammeln', goal: 'Sammle drei Gerüchte-Zettel ein',
        doc: 'Auf der Rückseite eines Zettels: eine Liste von Veränderungen. Wen betrifft was?',
        pz: () => assign('Veränderungen in der Pubertät', 'RÄTSEL · PUBERTÄT', 'Ordne zu.', ['alle', 'vor allem Mädchen', 'vor allem Jungen'],
          kl() ? [['Wachstumsschub', 1], ['mehr Schweiß und Pickel', 1], ['Achselhaare', 1], ['erste Periode', 2], ['Brust wächst', 2], ['Stimmbruch', 3]]
            : [['Wachstumsschub', 1], ['Haut wird fettiger, Pickel', 1], ['Achsel- und Schambehaarung', 1], ['erste Menstruation', 2], ['Brustentwicklung', 2], ['Stimmbruch, Bartwuchs', 3], ['erster Samenerguss', 3]],
          'Richtig! Und das Tempo ist bei jedem anders.', 'Ein Wachstumsschub betrifft alle.') },
      { x: at('epub').s[1][0], z: at('epub').s[1][1], sign: ['JUGENDZENTRUM', 'Treffpunkt'], label: 'Ins Jugendzentrum', goal: 'Prüfe im Jugendzentrum die Gerüchte',
        doc: 'Frau Demir: „Wer gibt eigentlich das Startsignal für die Pubertät? Bring die Kette in die richtige Reihenfolge.“',
        pz: () => order('Das Startsignal', 'RÄTSEL · HORMONE', 'Bring die Schritte in die richtige Reihenfolge.', kl()
          ? ['Das Gehirn gibt ein Signal', 'Botenstoffe (Hormone) gehen ins Blut', 'Eierstöcke bzw. Hoden werden aktiv', 'Sie bilden Geschlechtshormone', 'Der Körper verändert sich nach und nach']
          : ['Hypothalamus im Gehirn sendet ein Signal', 'Hirnanhangsdrüse (Hypophyse) schüttet Hormone aus', 'Diese wirken auf Eierstöcke bzw. Hoden', 'Östrogene bzw. Testosteron werden vermehrt gebildet', 'Körperliche Veränderungen (sekundäre Geschlechtsmerkmale)'],
          ['Die Pubertät beginnt durch Fernsehen'], 'Richtig!', 'Das Startsignal kommt aus dem Gehirn.') },
    ],
    back: 'Was stimmt denn nun?', backOpt: 'Fast nichts. Hören Sie zu …',
    quiz: { profi: ['ewp1', 'ewp2', 'ewp3', 'ewp4', 'ewp5'], klein: ['ewp1', 'ewp2', 'ewp3', 'ewp4_k', 'ewp5_k'] },
    outro: 'Die Schule hat die App melden lassen, und am Infobrett hängt jetzt ein Plakat mit echten Fakten – und wo man Fragen stellen kann. Danke!',
    after: () => K.askTrack('erw'),
    merk: { profi: ['Pubertät: hormonell gesteuert (Hypothalamus → Hypophyse → Eierstöcke/Hoden).', 'Östrogene, Progesteron, Testosteron – alle Menschen bilden alle, in unterschiedlicher Menge.',
      'Sekundäre Geschlechtsmerkmale entwickeln sich in individuellem Tempo (Beginn ca. 8–14 J.).', 'Gefühle schwanken – das ist normal; Ansprechpartner suchen.'],
    klein: ['Pubertät = der Körper wird erwachsen; Hormone steuern das.', 'Beginn bei jedem verschieden (etwa 8–14 Jahre).',
      'Viele Veränderungen betreffen alle: Wachstum, Schweiß, Haare, Pickel.', 'Fragen? Vertrauenspersonen fragen, nicht Gerüchte-Apps.'] } },
  { id: 'ezyklus', key: 'k_ezyklus', name: 'Die „SafeDays“-App', reward: 2800,
    giver: { name: 'Frauenärztin Dr. Miriam Kaya', x: at('ezyklus').g[0], z: at('ezyklus').g[1], rot: 0, cols: COLS('#ffffff', '#c68e64', '#111111', '#3a5a40'), o: { longHair: true, clipboard: true } },
    intro: ['Eine Zyklus-App namens „SafeDays“ wirbt mit: „Wir sagen dir deine 100 % sicheren Tage!“ Das ist gefährlicher Unsinn – kein Kalender kann das versprechen.',
      'Bring die Info-Broschüren zur Schule, damit alle Bescheid wissen. Danach zeige ich dir in der Praxis an einem Modell, wie der Zyklus wirklich funktioniert.'],
    startOpt: 'Ich bring sie hin.',
    steps: [
      { x: at('ezyklus').s[0][0], z: at('ezyklus').s[0][1], sign: ['GESAMTSCHULE', 'Nice City'], label: 'Broschüren bringen', goal: 'Bring die Info-Broschüren zur Schule',
        doc: 'In der Broschüre: die Phasen des Zyklus. Ordne zu.',
        pz: () => assign('Der Zyklus', 'RÄTSEL · ZYKLUS', 'Was passiert in welcher Phase?', kl() ? ['Periode', 'Aufbau', 'Eisprung'] : ['Menstruation', 'Eireifung / Aufbau', 'Eisprung', 'Gelbkörperphase'],
          kl() ? [['Schleimhaut wird abgestoßen', 1], ['Blutung für einige Tage', 1], ['Schleimhaut wird wieder dicker', 2], ['Eizelle reift', 2], ['Eizelle verlässt den Eierstock', 3]]
            : [['Abstoßung der Schleimhaut', 1], ['Follikel reift, Östrogen steigt', 2], ['Schleimhaut baut sich auf', 2], ['LH-Gipfel, Freisetzung der Eizelle', 3], ['Progesteron hält die Schleimhaut', 4], ['ohne Befruchtung sinken die Hormone', 4]],
          'Richtig!', 'Bei der Periode wird die Schleimhaut abgestoßen.') },
      { x: at('ezyklus').s[1][0], z: at('ezyklus').s[1][1], sign: ['PRAXIS DR. KAYA', 'Frauenärztin'], label: 'In die Praxis', goal: 'Untersuche in der Praxis das Zyklus-Modell',
        doc: 'Dr. Kaya: „Bring die Abschnitte eines Zyklus in die richtige Reihenfolge – ab dem ersten Tag der Periode.“',
        pz: () => order('Ein Zyklus', 'RÄTSEL · REIHENFOLGE', 'Bring die Abschnitte in die richtige Reihenfolge.', kl()
          ? ['Periode beginnt (Tag 1)', 'Schleimhaut baut sich wieder auf', 'Eine Eizelle reift', 'Eisprung', 'Ohne Befruchtung: nächste Periode']
          : ['Tag 1: Menstruation', 'Follikelphase: Östrogen steigt, Schleimhaut wächst', 'LH-Gipfel löst den Eisprung aus', 'Gelbkörper bildet Progesteron', 'Hormone fallen ab → neue Menstruation'],
          ['Der Zyklus dauert immer genau 28 Tage'], 'Richtig!', 'Tag 1 ist der erste Tag der Periode.') },
    ],
    back: 'Gibt es sichere Tage?', backOpt: 'Nein. Hören Sie zu …',
    quiz: { profi: ['ewz1', 'ewz2', 'ewz3', 'ewz4', 'ewz5'], klein: ['ewz1', 'ewz2', 'ewz3', 'ewz4_k', 'ewz5_k'] },
    outro: 'Die Verbraucherzentrale hat „SafeDays“ abgemahnt: Die Werbung mit „100 % sicheren Tagen“ ist verboten. Danke fürs Verteilen der Broschüren!',
    merk: { profi: ['Zyklus ≈ 21–35 Tage: Menstruation – Follikelphase – Eisprung – Gelbkörperphase.', 'Steuerung: FSH/LH (Hypophyse), Östrogen, Progesteron.',
      'Eisprung ≈ 14 Tage vor der nächsten Menstruation; Spermien überleben mehrere Tage.', 'Kalendermethode unzuverlässig – keine „sicheren Tage“.'],
    klein: ['Die Periode kommt etwa einmal im Monat und dauert ein paar Tage.', 'Am Anfang ist der Zyklus oft unregelmäßig – das ist normal.',
      'Beim Eisprung wird eine Eizelle frei.', 'Mit der Periode darf man alles machen, wenn man sich wohlfühlt.'] } },
  { id: 'everhuet', key: 'k_everhuet', name: 'Die Fake-Kondome', reward: 3000,
    giver: { name: 'Beraterin Jana Nowak (Beratungszentrum)', x: at('everhuet').g[0], z: at('everhuet').g[1], rot: 0, cols: COLS('#e76f51', '#f1c27d', '#a0522d', '#1d3557'), o: { longHair: true } },
    intro: ['Am Boardwalk verkauft jemand Kondome ohne Prüfzeichen – billige Fälschungen, viele schon abgelaufen. Das Ordnungsamt hat einen Karton beschlagnahmt.',
      'Bring ihn zum Gesundheitsamt, damit er untersucht wird. Danach vergleichen wir bei uns im Beratungszentrum die Verhütungsmethoden – sachlich und ohne Druck.'],
    startOpt: 'Ich bring ihn hin.',
    steps: [
      { x: at('everhuet').s[0][0], z: at('everhuet').s[0][1], sign: ['GESUNDHEITSAMT', 'Nice City'], label: 'Karton bringen', goal: 'Bring den beschlagnahmten Karton zum Gesundheitsamt',
        doc: 'Auf dem Karton: ein Merkblatt. Was schützt wovor?',
        pz: () => assign('Was schützt wovor?', 'RÄTSEL · VERHÜTUNG', 'Ordne zu.', kl() ? ['schützt vor Schwangerschaft und Infektionen', 'schützt nur vor Schwangerschaft', 'schützt vor gar nichts'] : ['Barriere', 'hormonell', 'natürlich / unsicher'],
          kl() ? [['Kondom', 1], ['Pille', 2], ['„Aufpassen“', 3], ['abgelaufenes Kondom ohne Prüfzeichen', 3]]
            : [['Kondom', 1], ['Pille', 2], ['Hormonspirale', 2], ['Verhütungsring', 2], ['Kalendermethode', 3], ['„Aufpassen“ (Coitus interruptus)', 3]],
          'Richtig!', 'Das Kondom schützt als einzige Methode auch vor Infektionen.') },
      { x: at('everhuet').s[1][0], z: at('everhuet').s[1][1], sign: ['BERATUNGSZENTRUM', 'vertraulich'], label: 'Ins Beratungszentrum', goal: 'Vergleiche im Beratungszentrum die Methoden',
        doc: 'Jana Nowak: „Was macht eine gute, eigene Entscheidung aus? Bring die Schritte in eine sinnvolle Reihenfolge.“',
        pz: () => order('Eine eigene Entscheidung', 'RÄTSEL · VERANTWORTUNG', 'Bring die Schritte in eine sinnvolle Reihenfolge.', kl()
          ? ['Auf das eigene Gefühl hören', 'Sich gut informieren', 'Fragen an Vertrauenspersonen stellen', 'Selbst entscheiden – ohne Druck', 'Jederzeit Nein sagen dürfen']
          : ['Eigene Grenzen und Wünsche klären', 'Verlässliche Informationen einholen (Ärztin, Beratung)', 'Mit der Partnerin bzw. dem Partner offen reden', 'Gemeinsam für eine Methode entscheiden – ohne Druck', 'Kondom zusätzlich zum Schutz vor Infektionen'],
          ['Machen, was die Clique sagt'], 'Richtig! Niemand darf dich drängen.', 'Am Anfang steht das eigene Gefühl.') },
    ],
    back: 'Was ist mit den Kondomen?', backOpt: 'Gefälscht. Hören Sie zu …',
    quiz: { profi: ['ewv1', 'ewv2', 'ewv3', 'ewv4', 'ewv5'], klein: ['ewv1', 'ewv2', 'ewv3', 'ewv4_k', 'ewv5_k'] },
    outro: 'Das Gesundheitsamt hat bestätigt: Die Kondome waren gefälscht und rissen im Test. Der Verkauf ist gestoppt. Du hast die Akte „Erwachsenwerden“ geschafft – und weißt jetzt, wo es echte Antworten gibt.',
    merk: { profi: ['Methoden: Barriere (Kondom), hormonell (Pille, Ring, Hormonspirale), Kupferspirale, natürliche Methoden (unsicher).', 'Pearl-Index: Schwangerschaften pro 100 Frauenjahre; Anwendungsfehler erhöhen ihn.',
      'Nur Kondome schützen auch vor sexuell übertragbaren Infektionen (HIV, Chlamydien …).', 'Selbstbestimmung: Ja nur freiwillig, Nein jederzeit; vertrauliche Beratung (Ärztin, pro familia).'],
    klein: ['Verhütung verhindert eine Schwangerschaft.', 'Das Kondom schützt auch vor Infektionen.',
      'Jeder entscheidet selbst – niemand darf drängen.', 'Fragen? Ärztin, Beratungsstelle, Schulsozialarbeit.'] } },
];
