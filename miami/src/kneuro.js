// Akte Neurobiologie (NRW: Sek I Kl. 10 „Signale senden, empfangen und verarbeiten“, Q-Phase „Neurobiologie“).
// Krimi-Stil nach den Missionsregeln: spannend, aber ohne Anleitungen zu Drogen oder Giften.
import * as W from './world.js';
import * as M from './mission.js';
import * as K from './kurs.js';
import { mkQ, order, assign } from './kbase.js';

const q = mkQ('Bio · Neurobiologie', 'neuro'), P = 'p', Kl = 'k', B = undefined;
const kl = () => K.isKlein('neuro');
const at = (id) => ({ g: W.KURS[id].g, s: W.KURS[id].s });

export const QN = {
  // N1 Reiz und Reaktion
  nr1: q(B, 'In welcher Reihenfolge läuft eine Reaktion auf einen Reiz ab?', ['*Reiz → Sinneszelle → Nerv → Gehirn/Rückenmark → Nerv → Muskel', 'Reiz → Muskel → Gehirn → Sinneszelle', 'Gehirn → Reiz → Muskel → Nerv'], 'Sinneszellen wandeln den Reiz in elektrische Signale um. Über Nerven gelangen sie ins Zentralnervensystem und von dort zu den Muskeln (Effektoren).'),
  nr2: q(B, 'Warum ist ein Reflex schneller als eine bewusste Reaktion?', ['*Er wird im Rückenmark verschaltet – ohne Umweg über das Großhirn.', 'Reflexe laufen über das Blut.', 'Bei Reflexen arbeiten die Muskeln ohne Nerven.'], 'Beim Kniesehnenreflex ist sogar nur eine einzige Synapse im Rückenmark beteiligt.'),
  nr3: q(B, 'Ein Fahrer braucht 1 Sekunde, um auf ein Hindernis zu reagieren. Wie weit fährt er bei 100 km/h in dieser Zeit ungebremst?', ['*Fast 28 Meter', 'Etwa 3 Meter', 'Etwa 100 Meter'], '100 km/h = 100.000 m : 3.600 s ≈ 27,8 m pro Sekunde. Ablenkung durchs Handy verlängert die Reaktionszeit deutlich.'),
  nr4: q(P, 'Was ist ein Rezeptorpotenzial?', ['*Die Spannungsänderung einer Sinneszelle, deren Höhe von der Reizstärke abhängt', 'Ein Aktionspotenzial im Gehirn', 'Die Spannung eines Muskels in Ruhe'], 'Sinneszellen codieren die Reizstärke zunächst analog (Amplitude). Am Axon wird daraus eine Frequenz von Aktionspotenzialen.'),
  nr4_k: q(Kl, 'Welches Organ gehört NICHT zum Zentralnervensystem (ZNS)?', ['*Der Ischiasnerv im Bein', 'Das Gehirn', 'Das Rückenmark'], 'Zum ZNS gehören Gehirn und Rückenmark. Die Nerven im Körper bilden das periphere Nervensystem.'),
  // N2 Nervenzelle
  nz1: q(B, 'Welcher Teil der Nervenzelle leitet Signale über weite Strecken weiter?', ['*Das Axon', 'Der Dendrit', 'Der Zellkern'], 'Dendriten empfangen Signale, das Axon leitet sie weiter bis zu den Endknöpfchen.'),
  nz2: q(P, 'Wodurch entsteht das Ruhepotenzial von etwa −70 mV hauptsächlich?', ['*K⁺-Ionen strömen durch offene Kaliumkanäle aus der Zelle; die Na⁺/K⁺-Pumpe hält die Konzentrationsunterschiede aufrecht.', 'Na⁺-Ionen strömen massenhaft in die Zelle.', 'Die Zelle nimmt Elektronen aus dem Blut auf.'], 'Innen sind viele K⁺-Ionen und negativ geladene Proteine. K⁺ diffundiert nach außen, bis elektrische Anziehung und Diffusion im Gleichgewicht sind.'),
  nz3: q(P, 'Was passiert in der Depolarisationsphase eines Aktionspotenzials?', ['*Spannungsgesteuerte Na⁺-Kanäle öffnen sich, Na⁺ strömt ein.', 'K⁺-Kanäle öffnen sich, K⁺ strömt aus.', 'Die Na⁺/K⁺-Pumpe schaltet ab.'], 'Ist der Schwellenwert erreicht, öffnen sich die Na⁺-Kanäle lawinenartig – Alles-oder-nichts-Prinzip.'),
  nz4: q(P, 'Warum leiten Axonen mit Myelinscheide schneller?', ['*Aktionspotenziale springen von Schnürring zu Schnürring (saltatorische Erregungsleitung).', 'Myelin enthält mehr Natrium.', 'Die Axonen sind dann kürzer.'], 'Nur an den Ranvier-Schnürringen entstehen Aktionspotenziale. Das spart Zeit und Energie.'),
  nz5: q(P, 'Wie codiert ein Axon eine stärkere Erregung?', ['*Durch eine höhere Frequenz von Aktionspotenzialen', 'Durch höhere Aktionspotenziale', 'Durch längere Axonen'], 'Aktionspotenziale sind immer gleich hoch (Alles-oder-nichts). Die Information steckt in ihrer Frequenz.'),
  nz2_k: q(Kl, 'Welcher Teil der Nervenzelle empfängt Signale von anderen Zellen?', ['*Die Dendriten', 'Das Axon', 'Die Endknöpfchen'], 'Dendriten sind die verzweigten „Antennen“ der Nervenzelle.'),
  nz3_k: q(Kl, 'Wie werden Signale in einer Nervenzelle weitergeleitet?', ['*Als elektrische Signale', 'Als Schallwellen', 'Als Lichtblitze'], 'Nervenzellen arbeiten mit winzigen elektrischen Spannungen – Ionen bewegen sich durch die Zellmembran.'),
  nz4_k: q(Kl, 'Wozu dient die Myelinscheide um das Axon?', ['*Sie isoliert und macht die Weiterleitung schneller.', 'Sie ernährt die Zelle.', 'Sie speichert Erinnerungen.'], 'Wie die Isolierung bei einem Kabel.'),
  // N3 Synapse & Gifte
  ns1: q(B, 'Wie wird ein Signal an einer chemischen Synapse übertragen?', ['*Durch Botenstoffe (Neurotransmitter), die in den synaptischen Spalt ausgeschüttet werden', 'Durch direkten Stromfluss zwischen den Zellen', 'Durch Blutkörperchen'], 'Das elektrische Signal wird an der Synapse in ein chemisches umgewandelt – und dahinter wieder in ein elektrisches.'),
  ns2: q(P, 'Welche Ionen lösen die Ausschüttung der Transmitter-Vesikel aus?', ['*Ca²⁺-Ionen', 'Cl⁻-Ionen', 'Fe²⁺-Ionen'], 'Das Aktionspotenzial öffnet spannungsgesteuerte Calciumkanäle. Ca²⁺ strömt ein, die Vesikel verschmelzen mit der Membran.'),
  ns3: q(P, 'Was bewirkt ein Gift, das die Acetylcholinesterase hemmt (z. B. bestimmte Insektizide)?', ['*Acetylcholin wird nicht abgebaut – Dauererregung und Krämpfe', 'Es wird kein Acetylcholin mehr ausgeschüttet – schlaffe Lähmung', 'Die Nervenzellen wachsen schneller'], 'Ohne Abbau bleibt der Transmitter im Spalt und erregt immer weiter.'),
  ns4: q(P, 'Wie wirkt Botulinumtoxin („Botox“)?', ['*Es verhindert die Ausschüttung von Acetylcholin – der Muskel bleibt schlaff.', 'Es blockiert den Abbau von Acetylcholin.', 'Es öffnet Natriumkanäle dauerhaft.'], 'In winzigen, ärztlich dosierten Mengen glättet es Falten. Gepanschte Ware ist lebensgefährlich – Atemmuskeln können gelähmt werden.'),
  ns2_k: q(Kl, 'Wie heißen die Botenstoffe an Synapsen?', ['*Neurotransmitter', 'Antikörper', 'Enzyme'], 'Ein wichtiger Neurotransmitter ist z. B. Acetylcholin – er gibt Muskeln das Signal zur Bewegung.'),
  ns3_k: q(Kl, 'Ein Gift verhindert, dass ein Muskel das Signal bekommt. Was passiert?', ['*Der Muskel ist gelähmt.', 'Der Muskel wird stärker.', 'Nichts – Muskeln brauchen keine Signale.'], 'Ohne Botenstoff an der Synapse bekommt der Muskel keinen Befehl.'),
  ns4_k: q(Kl, 'Wo liegt der synaptische Spalt?', ['*Zwischen dem Endknöpfchen und der nächsten Zelle', 'Im Zellkern', 'Zwischen zwei Dendriten derselben Zelle'], 'Der Spalt ist nur etwa 20–40 Nanometer breit.'),
  // N4 Drogen & Sucht
  nd1: q(B, 'Welcher Botenstoff spielt im Belohnungssystem des Gehirns die Hauptrolle?', ['*Dopamin', 'Insulin', 'Adrenalin'], 'Dopamin sorgt für das „Das-will-ich-wieder“-Gefühl. Viele Drogen greifen genau hier ein.'),
  nd2: q(B, 'Was bedeutet Toleranz bei Drogenkonsum?', ['*Der Körper gewöhnt sich – für dieselbe Wirkung braucht man immer mehr.', 'Man verträgt die Droge plötzlich gar nicht mehr.', 'Die Droge wirkt immer stärker.'], 'Nervenzellen passen sich an, z. B. indem sie weniger Rezeptoren bilden. Das ist ein Kennzeichen von Sucht.'),
  nd3: q(P, 'Wie wirkt Kokain an der Synapse?', ['*Es blockiert die Wiederaufnahme von Dopamin – der Transmitter bleibt länger im Spalt.', 'Es zerstört Dopamin.', 'Es blockiert Dopamin-Rezeptoren.'], 'Die Dauerreizung des Belohnungssystems erklärt Rausch und starkes Suchtpotenzial.'),
  nd4: q(P, 'Wie wirkt Nikotin im Nervensystem?', ['*Es bindet an bestimmte Acetylcholin-Rezeptoren und löst so auch Dopamin-Ausschüttung aus.', 'Es hemmt die Atmung direkt.', 'Es wirkt nur auf die Lunge, nicht aufs Gehirn.'], 'Nikotin ahmt Acetylcholin nach (Agonist). Über das Belohnungssystem macht es schnell abhängig.'),
  nd3_k: q(Kl, 'Was sind Entzugserscheinungen?', ['*Beschwerden, wenn ein Abhängiger die Droge plötzlich nicht mehr nimmt', 'Die Wirkung beim ersten Konsum', 'Eine Allergie gegen Drogen'], 'Zittern, Unruhe, Schlafprobleme – der Körper hat sich an den Stoff gewöhnt. Hilfe gibt es bei Suchtberatungsstellen.'),
  nd4_k: q(Kl, 'Warum sind Drogen für Jugendliche besonders riskant?', ['*Das Gehirn ist noch im Umbau und reagiert empfindlicher.', 'Jugendliche haben keine Synapsen.', 'Drogen wirken bei Jugendlichen gar nicht.'], 'Bis etwa Mitte 20 reift das Gehirn – besonders die Bereiche für Planen und Selbstkontrolle.'),
  // N5 Gehirn & Gedächtnis
  nh1: q(B, 'Welcher Hirnteil koordiniert Bewegungen und Gleichgewicht?', ['*Das Kleinhirn', 'Das Großhirn', 'Der Hirnstamm'], 'Ohne Kleinhirn wären Bewegungen ungenau und wackelig.'),
  nh2: q(B, 'Welcher Hirnteil steuert lebenswichtige Funktionen wie Atmung und Herzschlag?', ['*Der Hirnstamm (verlängertes Mark)', 'Das Großhirn', 'Das Kleinhirn'], 'Diese Funktionen laufen automatisch – auch im Schlaf.'),
  nh3: q(P, 'Was versteht man unter synaptischer Plastizität?', ['*Synapsen werden durch häufige Nutzung verstärkt oder durch seltene geschwächt.', 'Nervenzellen bestehen aus Kunststoff.', 'Das Gehirn kann keine neuen Verbindungen bilden.'], 'Langzeitpotenzierung (LTP) gilt als zelluläre Grundlage des Lernens – z. B. im Hippocampus.'),
  nh4: q(P, 'Welche Rolle spielt der Hippocampus?', ['*Er überführt Inhalte aus dem Kurzzeit- ins Langzeitgedächtnis.', 'Er steuert die Verdauung.', 'Er produziert Insulin.'], 'Menschen mit geschädigtem Hippocampus können sich oft keine neuen Erlebnisse mehr merken.'),
  nh3_k: q(Kl, 'Was hilft dem Gehirn, Gelerntes dauerhaft zu speichern?', ['*Wiederholen und ausreichend Schlaf', 'Alles in einer Nacht durchlernen', 'Nebenbei laut Musik und Handy'], 'Im Schlaf werden Erinnerungen gefestigt. Verteiltes Wiederholen wirkt besser als Pauken am Stück.'),
  nh4_k: q(Kl, 'Wo werden Denken, Sprache und Gedächtnis hauptsächlich verarbeitet?', ['*Im Großhirn', 'Im Rückenmark', 'Im Kleinhirn'], 'Die gefaltete Großhirnrinde ist der „Denker“ des Gehirns.'),
};
M.addQuestions(QN);

// Kurve des Aktionspotenzials (für das Profi-Rätsel)
const AP_SVG = `<svg viewBox="0 0 320 170" style="width:100%;max-width:420px;background:#fff;border-radius:10px">
<line x1="40" y1="10" x2="40" y2="155" stroke="#333"/><line x1="40" y1="155" x2="310" y2="155" stroke="#333"/>
<text x="6" y="28" font-size="11">+30</text><text x="12" y="87" font-size="11">0</text><text x="6" y="122" font-size="11">−70</text><text x="250" y="168" font-size="11">Zeit (ms)</text><text x="44" y="18" font-size="11">mV</text>
<line x1="40" y1="84" x2="310" y2="84" stroke="#bbb" stroke-dasharray="4 4"/><line x1="40" y1="108" x2="310" y2="108" stroke="#e76f51" stroke-dasharray="3 3"/><text x="250" y="104" font-size="10" fill="#e76f51">Schwelle</text>
<path d="M40 118 L95 118 L105 108 C112 60 116 30 122 26 C128 30 134 70 142 118 C148 132 160 132 175 126 C190 121 210 118 310 118" fill="none" stroke="#3a86ff" stroke-width="3"/>
<g font-size="13" font-weight="bold" fill="#fff"><circle cx="70" cy="118" r="10" fill="#ff4fa8"/><text x="66" y="123">1</text><circle cx="112" cy="66" r="10" fill="#ff4fa8"/><text x="108" y="71">2</text>
<circle cx="136" cy="70" r="10" fill="#ff4fa8"/><text x="132" y="75">3</text><circle cx="160" cy="138" r="10" fill="#ff4fa8"/><text x="156" y="143">4</text></g></svg>`;

const COLS = (shirt, skin, hair, pants) => ({ shirt, skin, hair, pants });
export const NEURO = [
  { id: 'nreiz', key: 'k_nreiz', name: 'Das Straßenrennen', reward: 2500,
    giver: { name: 'Nitro (Rennboss)', x: at('nreiz').g[0], z: at('nreiz').g[1], rot: 0, cols: COLS('#111111', '#c68e64', '#2b1b12', '#1d3557'), o: { shades: true } },
    intro: ['Heute Nacht steigt das große Straßenrennen auf dem Ocean Drive. Mein bester Fahrer, Tito, hat gestern eine Laterne mitgenommen – weil er beim Fahren aufs Handy geglotzt hat.',
      'Ich brauch einen neuen Fahrer, der kapiert, wie schnell ein Körper reagieren kann. Check die Unfallstelle und Titos Garage – dann reden wir übers Geschäft.'],
    startOpt: 'Ich bin dein Fahrer.',
    steps: [
      { x: at('nreiz').s[0][0], z: at('nreiz').s[0][1], sign: ['TITOS GARAGE', 'Tuning · Nitro'], label: 'Garage durchsuchen', goal: 'Durchsuch Titos Garage in Nice Beach',
        doc: 'An der Wand hängt ein Plakat aus Titos Fahrschule – völlig zerknickt: „Wie dein Körper auf Gefahr reagiert“. Daneben ein Reaktionstest-Gerät mit Titos Rekord: 0,9 Sekunden (mit Handy in der Hand).',
        pz: () => order('Vom Reiz zur Reaktion', 'RÄTSEL · REIZ-REAKTION', 'Bring die Stationen in die richtige Reihenfolge: Eine Ampel springt auf Rot – Tito tritt auf die Bremse.',
          kl() ? ['Reiz: rotes Licht', 'Sinneszellen im Auge', 'Sehnerv', 'Gehirn entscheidet', 'Nerv zum Bein', 'Beinmuskel tritt auf die Bremse']
            : ['Reiz: rotes Licht', 'Sinneszellen der Netzhaut (Rezeptoren)', 'Sensorische Nervenbahn (Sehnerv)', 'Verarbeitung im Gehirn (ZNS)', 'Motorische Nervenbahn', 'Effektor: Beinmuskel bremst'],
          ['Magen verdaut das Signal'], 'Richtig! Reiz → Rezeptor → Nerv → ZNS → Nerv → Effektor.', 'Erst wahrnehmen, dann verarbeiten, dann handeln.') },
      { x: at('nreiz').s[1][0], z: at('nreiz').s[1][1], sign: ['UNFALLSTELLE', 'Ocean Drive'], label: 'Unfallstelle untersuchen', goal: 'Untersuch die Unfallstelle am Ocean Drive',
        doc: 'Bremsspuren, Glas, eine verbogene Laterne. Ein Sanitäter erzählt: „Tito hat Glück gehabt. Sein Knie hat sogar noch gezuckt, als wir draufgeklopft haben – Reflexe funktionieren.“',
        pz: () => assign('Reflex oder bewusste Handlung?', 'RÄTSEL · REFLEXE', 'Entscheide für jede Situation, ob es ein Reflex ist oder eine bewusste Reaktion.', ['Reflex', 'bewusste Reaktion'],
          [['Das Knie zuckt beim Klopfen auf die Sehne', 1], ['Hand zuckt von der heißen Herdplatte zurück', 1], ['Bremsen, weil die Ampel rot wird', 2], ['Augenlid schließt sich, wenn etwas aufs Auge zufliegt', 1], ['Lenkrad drehen, um einem Auto auszuweichen', 2]],
          kl() ? 'Richtig! Reflexe laufen automatisch und superschnell ab – ohne nachzudenken.' : 'Richtig! Reflexe werden im Rückenmark bzw. Hirnstamm verschaltet – ohne Großhirn, deshalb schneller.') },
    ],
    back: 'Und? Hast du kapiert, warum Tito an der Laterne klebt?', backOpt: 'Ja. Und so funktioniert eine Reaktion …',
    quiz: { profi: ['nr1', 'nr2', 'nr3', 'nr4'], klein: ['nr1', 'nr2', 'nr3', 'nr4_k'] },
    outro: 'Fast 28 Meter blind bei 100 Sachen – und das Handy macht es noch schlimmer. Du fährst heute Nacht. Ohne Handy. Hier, Startgeld!',
    merk: { profi: ['Reiz-Reaktions-Kette: Reiz → Rezeptor → sensorische Nerven → ZNS → motorische Nerven → Effektor.', 'Rezeptorpotenzial: Reizstärke wird zunächst analog codiert, am Axon als Frequenz von Aktionspotenzialen.',
      'Reflexe werden im Rückenmark/Hirnstamm verschaltet – deshalb schneller als bewusste Reaktionen.', 'Reaktionszeit kostet Weg: Bei 100 km/h fährt man pro Sekunde fast 28 m.'],
    klein: ['Reiz → Sinneszellen → Nerv → Gehirn → Nerv → Muskel.', 'Gehirn und Rückenmark bilden das Zentralnervensystem (ZNS).', 'Reflexe laufen automatisch und schneller ab als bewusste Reaktionen.', 'Ablenkung (Handy!) verlängert die Reaktionszeit – bei 100 km/h fast 28 m pro Sekunde.'] },
    after: () => K.askTrack('neuro') },

  { id: 'nzelle', key: 'k_nzelle', name: 'Der Schocker-Deal', reward: 3000,
    giver: { name: 'Sparky (Elektriker)', x: at('nzelle').g[0], z: at('nzelle').g[1], rot: 0, cols: COLS('#ffb703', '#e0ac69', '#6b3a17', '#264653'), o: {} },
    intro: ['Eine Gang verkauft illegale Elektroschocker an Kids aus der Nachbarschaft. Die Dinger stören die Signale in den Nerven – und einer meiner Lehrlinge ist umgekippt.',
      'Ich will wissen, womit wir es zu tun haben. Ihr Lager ist in Coral Gables, ihr „Testlabor“ in Downtown. Und du lernst dabei gleich, wie Nerven funken.'],
    startOpt: 'Ich hol mir die Typen.',
    steps: [
      { x: at('nzelle').s[0][0], z: at('nzelle').s[0][1], sign: ['VOLT BROTHERS', 'Lager'], label: 'Plakat lesen', goal: 'Fackel das Lager der Volt Brothers in Coral Gables ab',
        doc: 'Von den Schocker-Kisten ist nur verkohltes Plastik übrig. Auf einem Werbeplakat der Gang ist eine Nervenzelle abgebildet – „Wir legen jeden Nerv lahm!“ Die Beschriftung ist abgerissen.',
        pz: () => ({ title: 'Bauplan einer Nervenzelle', tag: 'RÄTSEL · NERVENZELLE', intro: 'Ordne jedem Teil der Nervenzelle seine Aufgabe zu.', kind: 'build', slots: 5, unique: true,
          slotLabels: ['empfängt Signale (verzweigte „Antennen“)', 'Zellkörper mit Zellkern', 'leitet das Signal weiter (langer Fortsatz)', 'isoliert und beschleunigt', 'gibt das Signal an die nächste Zelle'],
          tiles: [{ id: 'den', label: 'Dendriten' }, { id: 'axon', label: 'Axon' }, { id: 'soma', label: 'Soma' }, { id: 'end', label: 'Endknöpfchen' }, { id: 'my', label: 'Myelinscheide' }, { id: 'mito', label: 'Ribosom' }],
          answer: ['den', 'soma', 'axon', 'my', 'end'], hint: 'Das Signal läuft: Dendriten → Soma → Axon → Endknöpfchen.',
          check: (s) => s.join() === 'den,soma,axon,my,end' ? { ok: true, msg: 'Richtig! Dendriten empfangen, das Axon leitet, Endknöpfchen geben weiter.' } : { ok: false, msg: 'Das passt noch nicht.' } }) },
      { x: at('nzelle').s[1][0], z: at('nzelle').s[1][1], sign: ['TESTLABOR', 'Zutritt verboten'], label: 'Messgerät auslesen', goal: 'Lies im Testlabor in Downtown das Messgerät aus',
        doc: 'Die Volt Brothers haben an einem Nerv vom Tintenfisch gemessen – so wie echte Forscher in den 1950ern. Auf dem Bildschirm: eine Kurve.',
        pz: () => kl()
          ? order('Der Weg des Signals', 'RÄTSEL · SIGNALWEG', 'In welcher Reihenfolge läuft das Signal durch die Nervenzelle?', ['Dendriten empfangen das Signal', 'Zellkörper (Soma) sammelt die Signale', 'Axon leitet das elektrische Signal weiter', 'Endknöpfchen geben das Signal an die nächste Zelle'],
            ['Das Signal läuft zurück zu den Dendriten'], 'Richtig! Immer nur in eine Richtung.', 'Antennen → Zentrale → Kabel → Ausgang.')
          : { ...assign('Die Kurve des Aktionspotenzials', 'RÄTSEL · AKTIONSPOTENZIAL', 'Ordne den markierten Stellen 1–4 die richtige Phase zu.', ['Ruhepotenzial', 'Depolarisation', 'Repolarisation', 'Hyperpolarisation'],
            [['Punkt 1', 1], ['Punkt 2', 2], ['Punkt 3', 3], ['Punkt 4', 4]], 'Richtig! Na⁺ strömt ein (Depolarisation), K⁺ strömt aus (Repolarisation), kurzes Unterschießen (Hyperpolarisation).', 'Erst steigt die Spannung (Na⁺ rein), dann fällt sie (K⁺ raus).'), ref: AP_SVG } },
    ],
    back: 'Und? Was machen die Dinger mit den Nerven?', backOpt: 'Nerven arbeiten elektrisch – und so funktioniert das …',
    quiz: { profi: ['nz1', 'nz2', 'nz3', 'nz4', 'nz5'], klein: ['nz1', 'nz2_k', 'nz3_k', 'nz4_k'] },
    outro: 'Das Lager der Volt Brothers ist Asche, die Schocker sind geschmolzen – und die Brüder haben sich aus der Stadt verzogen. Mein Lehrling ist wieder fit. Danke, Partner!',
    merk: { profi: ['Nervenzelle: Dendriten → Soma → Axon (mit Myelinscheide) → Endknöpfchen.', 'Ruhepotenzial ca. −70 mV: K⁺-Ausstrom durch Kaliumkanäle, Na⁺/K⁺-Pumpe erhält die Gradienten.',
      'Aktionspotenzial: Schwelle → Na⁺-Einstrom (Depolarisation) → K⁺-Ausstrom (Repolarisation) → Hyperpolarisation. Alles-oder-nichts.', 'Saltatorische Erregungsleitung an Ranvier-Schnürringen; Reizstärke = AP-Frequenz.'],
    klein: ['Nervenzellen bestehen aus Dendriten, Zellkörper, Axon und Endknöpfchen.', 'Signale laufen als elektrische Signale in eine Richtung: von den Dendriten zu den Endknöpfchen.',
      'Die Myelinscheide isoliert das Axon wie ein Kabel und macht die Leitung schneller.', 'An den Endknöpfchen wird das Signal an die nächste Zelle übergeben.'] } },

  { id: 'nsyn', key: 'k_nsyn', name: 'Die Botox-Klinik', reward: 3000,
    giver: { name: 'Schwester Inés', x: at('nsyn').g[0], z: at('nsyn').g[1], rot: 0, cols: COLS('#ffffff', '#a0704a', '#111111', '#90e0ef'), o: { longHair: true } },
    intro: ['Ich arbeite in der Notaufnahme. Diese Woche kamen fünf Frauen mit hängenden Augenlidern und Schluckproblemen. Alle waren in der „Glow Beauty Lounge“ – Botox zum Spottpreis.',
      'Das Zeug ist gepanscht, da bin ich sicher. Besorg mir Beweise aus der Klinik und dem Lieferanten-Lager. Die Polizei glaubt mir nicht.'],
    startOpt: 'Ich besorg die Beweise.',
    steps: [
      { x: at('nsyn').s[0][0], z: at('nsyn').s[0][1], sign: ['GLOW BEAUTY', 'Lounge · Falten weg!'], label: 'Behandlungsraum durchsuchen', goal: 'Schleich dich in die Glow Beauty Lounge',
        doc: 'Im Behandlungsraum: Ampullen ohne Etikett, keine Kühlung, kein Arzt weit und breit. An der Wand ein Schaubild „So wirkt Botox an der Synapse“ – zerschnitten in Streifen.',
        pz: () => kl()
          ? order('Signal über die Synapse', 'RÄTSEL · SYNAPSE', 'Bring die Schritte der Signalübertragung vom Nerv zum Muskel in die richtige Reihenfolge.',
            ['Elektrisches Signal erreicht das Endknöpfchen', 'Bläschen schütten Botenstoff in den Spalt', 'Botenstoff bindet an Andockstellen am Muskel', 'Muskel bekommt das Signal und zieht sich zusammen'],
            ['Der Muskel schickt Blut zurück'], 'Richtig! Botox blockiert Schritt 2 – der Muskel bekommt keinen Befehl.', 'Elektrisch → chemisch → elektrisch.')
          : order('Signal über die Synapse', 'RÄTSEL · SYNAPSE', 'Bring die Schritte an der neuromuskulären Synapse in die richtige Reihenfolge.',
            ['Aktionspotenzial erreicht das Endknöpfchen', 'Spannungsgesteuerte Ca²⁺-Kanäle öffnen, Ca²⁺ strömt ein', 'Vesikel verschmelzen, Acetylcholin wird ausgeschüttet', 'ACh bindet an Rezeptoren, Na⁺-Kanäle öffnen (EPSP)', 'Acetylcholinesterase spaltet ACh'],
            ['K⁺ strömt in die Vesikel'], 'Richtig! Botulinumtoxin verhindert Schritt 3 – die Ausschüttung.', 'Ca²⁺ kommt vor der Ausschüttung, der Abbau ganz am Ende.') },
      { x: at('nsyn').s[1][0], z: at('nsyn').s[1][1], sign: ['DR. FROST', 'Import-Export'], label: 'Kühlschrank öffnen', goal: 'Durchsuch das Lager von Lieferant „Dr. Frost“ in Brickell',
        doc: 'Dr. Frost handelt mit allem, was an Nerven wirkt. Im Kühlschrank stehen beschriftete Proben – Beweisstücke für die Polizei. Ordne sie richtig zu, damit die Anklage hält.',
        pz: () => kl()
          ? assign('Was macht welches Gift?', 'RÄTSEL · NERVENGIFTE', 'Was passiert mit dem Muskel?', ['Muskel gelähmt (schlaff)', 'Muskel verkrampft'],
            [['Gift verhindert, dass Botenstoff ausgeschüttet wird (Botox)', 1], ['Gift verstopft die Andockstellen am Muskel (Pfeilgift Curare)', 1], ['Gift verhindert, dass der Botenstoff abgebaut wird (manche Insektizide)', 2]],
            'Richtig! Kein Signal = Lähmung, Dauersignal = Krampf.')
          : assign('Wirkort der Gifte', 'RÄTSEL · SYNAPSENGIFTE', 'Ordne jedem Gift seinen Wirkort an der Synapse zu.', ['hemmt ACh-Ausschüttung', 'blockiert ACh-Rezeptoren', 'hemmt Acetylcholinesterase'],
            [['Botulinumtoxin (Botox)', 1], ['Curare (Pfeilgift)', 2], ['Organophosphat-Insektizid (z. B. E 605)', 3]],
            'Richtig! Botox und Curare lähmen schlaff, Esterase-Hemmer führen zu Dauererregung.') },
    ],
    back: 'Hast du was?', backOpt: 'Gepanschtes Botox. Und so wirkt es …',
    quiz: { profi: ['ns1', 'ns2', 'ns3', 'ns4'], klein: ['ns1', 'ns2_k', 'ns3_k', 'ns4_k'] },
    outro: 'Die Lounge ist dicht, Dr. Frost wurde am Hafen festgenommen. Meinen Patientinnen geht es langsam besser. Du hast was gut bei mir!',
    merk: { profi: ['Chemische Synapse: AP → Ca²⁺-Einstrom → Vesikel-Exocytose → Transmitter bindet an Rezeptoren → neues Potenzial → Abbau (Acetylcholinesterase).',
      'Botulinumtoxin hemmt die ACh-Ausschüttung → schlaffe Lähmung.', 'Curare blockiert ACh-Rezeptoren kompetitiv → Lähmung.', 'Hemmer der Acetylcholinesterase → ACh bleibt im Spalt → Dauererregung, Krämpfe.'],
    klein: ['An der Synapse wird das elektrische Signal in einen chemischen Botenstoff (Neurotransmitter) umgewandelt.', 'Der Botenstoff überquert den synaptischen Spalt und bindet an Andockstellen der nächsten Zelle.',
      'Nervengifte stören diesen Ablauf: kein Signal → Lähmung, Dauersignal → Krampf.', 'Botox nur beim Arzt: Gepanschte Ware kann lebensgefährlich sein.'] } },

  { id: 'nsucht', key: 'k_nsucht', name: 'Neon Nights', reward: 3000,
    giver: { name: 'Celia (Clubbesitzerin)', x: at('nsucht').g[0], z: at('nsucht').g[1], rot: 0, cols: COLS('#8338ec', '#8d5a3b', '#111111', '#111111'), o: { longHair: true, shades: true } },
    intro: ['Mein Club „Neon Nights“ hat einen Ruf zu verlieren. Ein Dealer namens Candy verteilt „Happy Pills“ an meine Gäste – letzte Woche ist ein Junge auf der Tanzfläche zusammengebrochen.',
      'Ich will Candy raus haben. Für immer. Finde sein Versteck und seine Ware – und versteh, was das Zeug im Kopf anrichtet, damit wir die Leute warnen können.'],
    startOpt: 'Candy ist erledigt.',
    steps: [
      { x: at('nsucht').s[0][0], z: at('nsucht').s[0][1], sign: ['CANDYS VERSTECK', 'Strandhütte'], label: 'Versteck durchsuchen', goal: 'Zerleg Candys Versteck am Nordstrand',
        doc: 'Zwischen den Trümmern: zerrissene Tütchen, eine Kasse – und ein Notizbuch. Candy hat sich Notizen über seine „Kunden“ gemacht: „Kommen immer wieder. Brauchen immer mehr.“ Daneben ein Info-Flyer einer Suchtberatung, den jemand weggeworfen hat.',
        pz: () => order('Der Weg in die Sucht', 'RÄTSEL · SUCHT', 'Bring die Stationen in die richtige Reihenfolge.',
          kl() ? ['Erster Konsum: das Belohnungssystem schüttet viel Dopamin aus', 'Das Gehirn merkt sich: „Das will ich wieder“', 'Gewöhnung: Für dieselbe Wirkung braucht man mehr', 'Ohne die Droge geht es einem schlecht (Entzug)']
            : ['Droge erhöht die Dopaminmenge im synaptischen Spalt', 'Starke Aktivierung des Belohnungssystems', 'Nervenzellen bilden weniger Dopamin-Rezeptoren (Toleranz)', 'Höhere Dosen nötig, ohne Droge Entzugssymptome (Abhängigkeit)'],
          ['Der Körper baut die Droge in Muskeln um'], 'Richtig! Genau dieser Kreislauf macht Drogen so gefährlich.', 'Erst die Belohnung, dann die Gewöhnung, dann der Entzug.') },
      { x: at('nsucht').s[1][0], z: at('nsucht').s[1][1], sign: ['CANDYS WAGEN', 'Parkplatz'], label: 'Kofferraum öffnen', goal: 'Knack Candys Wagen in Downtown',
        doc: 'Im Kofferraum: Ware, Bargeld – und ein Spickzettel, den Candy seinen „Kunden“ erzählt. Lauter Halbwahrheiten. Die Polizei braucht eine richtige Einordnung für die Anklage.',
        pz: () => kl()
          ? assign('Mythos oder Fakt?', 'RÄTSEL · DROGEN', 'Prüfe Candys Sprüche.', ['stimmt', 'Mythos'],
            [['„Einmal ist keinmal – davon wird man nicht süchtig.“', 2], ['Drogen verändern die Botenstoffe im Gehirn.', 1], ['„Pflanzlich heißt harmlos.“', 2], ['Das Gehirn von Jugendlichen ist besonders empfindlich.', 1], ['Bei einer Suchtberatung bekommt man kostenlos und vertraulich Hilfe.', 1]],
            'Richtig! Candys Sprüche sind Verkaufstricks.')
          : assign('Wie wirken die Stoffe an der Synapse?', 'RÄTSEL · DROGEN & SYNAPSE', 'Ordne zu, wie die Stoffe in die Signalübertragung eingreifen.', ['hemmt Dopamin-Wiederaufnahme', 'wirkt wie Acetylcholin (Agonist)', 'verstärkt die hemmende Wirkung von GABA', 'bindet an Opioid-Rezeptoren'],
            [['Kokain', 1], ['Nikotin', 2], ['Alkohol', 3], ['Heroin', 4]],
            'Richtig! Alle Wege enden im Belohnungssystem – deshalb machen sie abhängig.') },
    ],
    back: 'Und? Hast du Candy?', backOpt: 'Seine Ware ist bei der Polizei. Und so wirkt das Zeug …',
    quiz: { profi: ['nd1', 'nd2', 'nd3', 'nd4'], klein: ['nd1', 'nd2', 'nd3_k', 'nd4_k'] },
    outro: 'Candys Versteck ist Kleinholz, seine Ware liegt im Meer – der lässt sich hier nie wieder blicken. Und wir hängen ab heute an der Bar Infos von der Suchtberatung auf. Danke!',
    merk: { profi: ['Belohnungssystem: Dopamin vermittelt Motivation und Belohnung.', 'Drogen greifen an Synapsen ein: Kokain hemmt die Dopamin-Wiederaufnahme, Nikotin ist ACh-Agonist, Alkohol verstärkt GABA, Opioide binden an Opioid-Rezeptoren.',
      'Toleranz durch Anpassung (z. B. weniger Rezeptoren) → Dosissteigerung → Abhängigkeit und Entzug.', 'Hilfe: Suchtberatung ist kostenlos und vertraulich.'],
    klein: ['Drogen verändern die Botenstoffe im Gehirn, besonders das Belohnungssystem (Dopamin).', 'Gewöhnung (Toleranz): Man braucht immer mehr für dieselbe Wirkung.', 'Abhängigkeit: Ohne die Droge treten Entzugserscheinungen auf.',
      'Das Gehirn von Jugendlichen ist besonders empfindlich. Hilfe gibt es bei Suchtberatungsstellen – kostenlos und vertraulich.'] } },

  { id: 'nhirn', key: 'k_nhirn', name: 'Der Tresorcode', reward: 3500,
    giver: { name: 'Fingers (Safeknacker)', x: at('nhirn').g[0], z: at('nhirn').g[1], rot: 0, cols: COLS('#264653', '#e0ac69', '#cccccc', '#111111'), o: { cigarette: true } },
    intro: ['Ich bin der beste Safeknacker von Nice City. Gewesen. Seit meinem Sturz von der Leiter vergesse ich ständig Dinge – und morgen ist der größte Job meines Lebens.',
      'Mein Arzt hat mir einen Zettel über das Gehirn gegeben, und der alte Code steht in meinem Versteck. Hilf mir, mein Gedächtnis wieder auf Spur zu bringen.'],
    startOpt: 'Wir knacken das, Fingers.',
    steps: [
      { x: at('nhirn').s[0][0], z: at('nhirn').s[0][1], sign: ['DR. BRAIN', 'Neurologie-Praxis'], label: 'Arztzettel lesen', goal: 'Hol den Zettel aus der Praxis von Dr. Brain in Coral Gables',
        doc: 'Der Arztbrief: „Leichtes Schädel-Hirn-Trauma. Bitte Gedächtnistraining.“ Dazu ein Schaubild vom Gehirn – mit leeren Kästchen.',
        pz: () => assign('Wer macht was im Gehirn?', 'RÄTSEL · GEHIRN', 'Ordne jedem Hirnteil seine Hauptaufgabe zu.', ['Denken, Sprache, Gedächtnis', 'Bewegungen koordinieren, Gleichgewicht', 'Atmung, Herzschlag', 'Hormone, Körpertemperatur, Hunger'],
          [['Großhirn', 1], ['Kleinhirn', 2], ['Hirnstamm', 3], ['Zwischenhirn (Hypothalamus)', 4]], 'Richtig! Fingers’ Sturz hat vor allem das Gedächtnis erwischt.') },
      { x: at('nhirn').s[1][0], z: at('nhirn').s[1][1], sign: ['SCHLIESSFACH 47', 'Busbahnhof'], label: 'Schließfach öffnen', goal: 'Öffne Fingers’ Schließfach in Downtown',
        doc: 'Im Schließfach: Fingers’ alte Notizen zum Lernen – und der Code, versteckt in Fragen. Nur wer weiß, wie Gedächtnis funktioniert, kann ihn entziffern.',
        pz: () => kl()
          ? assign('Lerntipps vom Profi', 'RÄTSEL · LERNEN', 'Welche Tipps helfen dem Gedächtnis wirklich?', ['hilft', 'hilft nicht'],
            [['Über mehrere Tage verteilt wiederholen', 1], ['Ausreichend schlafen', 1], ['Alles in der Nacht vorher durchpauken', 2], ['Mit Bildern und Eselsbrücken lernen', 1], ['Beim Lernen ständig aufs Handy schauen', 2]],
            'Richtig! Code entschlüsselt: 4-7-1-1.')
          : assign('Wie speichert das Gehirn?', 'RÄTSEL · GEDÄCHTNIS', 'Stimmen Fingers’ Notizen?', ['stimmt', 'falsch'],
            [['Häufig genutzte Synapsen werden verstärkt (Langzeitpotenzierung).', 1], ['Der Hippocampus hilft, Inhalte ins Langzeitgedächtnis zu überführen.', 1], ['Das Kurzzeitgedächtnis speichert unbegrenzt viel.', 2], ['Im Schlaf werden Gedächtnisinhalte gefestigt.', 1], ['Erwachsene Gehirne können keine neuen Verbindungen mehr bilden.', 2]],
            'Richtig! Code entschlüsselt: 4-7-1-1. Synaptische Plastizität ist die Grundlage des Lernens.') },
    ],
    back: 'Na? Weißt du, wie mein Kopf tickt?', backOpt: 'Der Code ist 4-7-1-1. Und so funktioniert dein Gedächtnis …',
    quiz: { profi: ['nh1', 'nh2', 'nh3', 'nh4'], klein: ['nh1', 'nh2', 'nh3_k', 'nh4_k'] },
    outro: '4-7-1-1 … natürlich! Mein Hochzeitstag! Ich schreib’s mir ab heute auf. Und üb jeden Tag. Hier, dein Anteil.',
    merk: { profi: ['Großhirn: Denken, Sprache, Gedächtnis; Kleinhirn: Koordination; Hirnstamm: Atmung, Herzschlag; Hypothalamus: Hormone, Temperatur.',
      'Synaptische Plastizität: Synapsen werden durch Nutzung verstärkt (LTP) oder geschwächt.', 'Der Hippocampus überführt Inhalte vom Kurzzeit- ins Langzeitgedächtnis.', 'Schlaf festigt Gedächtnisinhalte.'],
    klein: ['Großhirn: Denken, Sprache, Gedächtnis.', 'Kleinhirn: Bewegungen und Gleichgewicht. Hirnstamm: Atmung, Herzschlag.', 'Das Gehirn lernt, indem es Verbindungen zwischen Nervenzellen stärkt.',
      'Gut lernen: verteilt wiederholen, ausreichend schlafen, Ablenkung vermeiden.'] } },
];
