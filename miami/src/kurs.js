// Lehrplan (NRW): Jedes Fach ist eine „Akte“ mit nummerierten Kapiteln, die nacheinander freigeschaltet werden.
// Nach der ersten Mission eines Fachs wählt man den Modus: „Profi“ (Oberstufe) oder „Kleinkrimineller“ (Sek I).
// Dazu das Gangster-Logbuch als Lernprotokoll.
import * as M from './mission.js';
import * as UI from './ui.js';

export const SUBJECTS = [
  { id: 'genetik', name: 'Genetik', short: 'G', icon: '🧬', chapters: [
    { n: 1, id: 'dna', title: 'DNA-Aufbau', mission: 'Spuren am Tatort', ids: ['k_dna'] },
    { n: 2, id: 'rep', title: 'DNA-Replikation', mission: 'Die Fälscherwerkstatt', ids: ['k_rep'] },
    { n: 3, id: 'zell', title: 'Mitose & Meiose', mission: 'Die Wunderpille', ids: ['k_zell'] },
    { n: 4, id: 'mendel', title: 'Mendelsche Regeln', mission: 'Grüner Daumen', ids: ['k_mendel'] },
    { n: 5, id: 'pbs', title: 'Proteinbiosynthese', mission: 'Bittere Medizin', ids: ['k_pbs'] },
    { n: 6, id: 'epi', title: 'Epigenetik', mission: 'Die Zwillinge', ids: ['k_epi'] },
    { n: 7, id: 'rnai', title: 'RNA-Interferenz', mission: 'Stille Post', ids: ['k_rnai'] },
    { n: 8, id: 'klon', title: 'DNA-Klonierung', mission: 'Der Plasmid-Coup', ids: ['k_klon'] },
  ] },
  { id: 'neuro', name: 'Neurobiologie', short: 'N', icon: '🧠', chapters: [
    { n: 1, id: 'nreiz', title: 'Reiz und Reaktion', mission: 'Das Straßenrennen', ids: ['k_nreiz'] },
    { n: 2, id: 'nzelle', title: 'Die Nervenzelle', mission: 'Der Schocker-Deal', ids: ['k_nzelle'] },
    { n: 3, id: 'nsyn', title: 'Synapse & Nervengifte', mission: 'Die Botox-Klinik', ids: ['k_nsyn'] },
    { n: 4, id: 'nsucht', title: 'Drogen & Sucht', mission: 'Neon Nights', ids: ['k_nsucht'] },
    { n: 5, id: 'nhirn', title: 'Gehirn & Gedächtnis', mission: 'Der Tresorcode', ids: ['k_nhirn'] },
  ] },
  { id: 'immun', name: 'Immunbiologie', short: 'I', icon: '🛡️', chapters: [
    { n: 1, id: 'ierreger', title: 'Bakterien & Viren', mission: 'Schwarzmarkt-Pillen', ids: ['k_ierreger'] },
    { n: 2, id: 'iabwehr', title: 'Die Immunabwehr', mission: 'Der Bank-Job', ids: ['k_iabwehr'] },
    { n: 3, id: 'iimpf', title: 'Impfung', mission: 'Der Impfstoff-Schmuggel', ids: ['k_iimpf'] },
    { n: 4, id: 'iallerg', title: 'Allergie & Immunstörungen', mission: 'Das Erdnuss-Komplott', ids: ['k_iallerg'] },
    { n: 5, id: 'iresist', title: 'Antibiotikaresistenz', mission: 'Pillen vom Markt', ids: ['k_iresist'] },
  ] },
  { id: 'forensik', name: 'Gentechnik & Forensik', short: 'F', icon: '🔬', chapters: [
    { n: 1, id: 'fpcr', title: 'PCR – DNA vervielfältigen', mission: 'Der Tropfen Blut', ids: ['k_fpcr'] },
    { n: 2, id: 'fgel', title: 'Gelelektrophorese', mission: 'Die Spur im Gel', ids: ['k_fgel'] },
    { n: 3, id: 'ffinger', title: 'Genetischer Fingerabdruck', mission: 'Der Juwelenprozess', ids: ['k_ffinger'] },
    { n: 4, id: 'fcrispr', title: 'CRISPR/Cas9', mission: 'Die Gen-Schere', ids: ['k_fcrispr'] },
    { n: 5, id: 'fethik', title: 'Gentechnik bewerten', mission: 'Die DNA-Datenbank', ids: ['k_fethik'] },
  ] },
  { id: 'oeko', name: 'Ökologie', short: 'Ö', icon: '🌿', chapters: [
    { n: 1, id: 'onetz', title: 'Nahrungsnetze & Energiefluss', mission: 'Die Python-Plage', ids: ['k_onetz'] },
    { n: 2, id: 'omangrove', title: 'Umweltfaktoren & Toleranz', mission: 'Beton gegen Mangroven', ids: ['k_omangrove'] },
    { n: 3, id: 'oklima', title: 'Klimawandel', mission: 'Fake News bei Flut', ids: ['k_oklima'] },
    { n: 4, id: 'ostoff', title: 'Stoffkreisläufe & Eutrophierung', mission: 'Die grüne Brühe', ids: ['k_ostoff'] },
    { n: 5, id: 'owald', title: 'Lebensraum Wald & Klimaregeln', mission: 'Der Polarfuchs aus der Wüste', ids: ['k_owald'] },
  ] },
  { id: 'evo', name: 'Evolution', short: 'E', icon: '🦎', chapters: [
    { n: 1, id: 'evsel', title: 'Variation & Selektion', mission: 'Die Echsen-Schmuggler', ids: ['k_evsel'] },
    { n: 2, id: 'evart', title: 'Artbildung', mission: 'Die Finken-Wette', ids: ['k_evart'] },
    { n: 3, id: 'evbeleg', title: 'Belege der Evolution', mission: 'Der Fossilien-Fälscher', ids: ['k_evbeleg'] },
    { n: 4, id: 'evmensch', title: 'Evolution des Menschen', mission: 'Lucys Zwilling', ids: ['k_evmensch'] },
    { n: 5, id: 'evsynth', title: 'Synthetische Evolutionstheorie', mission: 'Das Gen-Fitnessstudio', ids: ['k_evsynth'] },
  ] },
  { id: 'stoff', name: 'Stoffwechsel', short: 'St', icon: '🍃', chapters: [
    { n: 1, id: 'swenz', title: 'Enzyme', mission: 'Der Waschmittel-Betrug', ids: ['k_swenz'] },
    { n: 2, id: 'sfoto', title: 'Fotosynthese', mission: 'Das Geheimnis im Gewächshaus', ids: ['k_sfoto'] },
    { n: 3, id: 'satmung', title: 'Zellatmung & Gärung', mission: 'Die Bäckerei-Sabotage', ids: ['k_satmung'] },
    { n: 4, id: 'smuskel', title: 'Energie im Muskel', mission: 'Der Marathon-Coup', ids: ['k_smuskel'] },
    { n: 5, id: 'scalvin', title: 'Lichtreaktion & Calvin-Zyklus', mission: 'Das grüne Licht', ids: ['k_scalvin'] },
  ] },
  { id: 'hormon', name: 'Hormone', short: 'H', icon: '⚗️', chapters: [
    { n: 1, id: 'hstress', title: 'Hormonsystem & Stress', mission: 'Der Adrenalin-Kick', ids: ['k_hstress'] },
    { n: 2, id: 'hzucker', title: 'Blutzuckerregulation', mission: 'Zuckerschock', ids: ['k_hzucker'] },
    { n: 3, id: 'hdiab', title: 'Diabetes', mission: 'Die Insulin-Mafia', ids: ['k_hdiab'] },
    { n: 4, id: 'hdoping', title: 'Regelkreise & Doping', mission: 'Muscle Beach', ids: ['k_hdoping'] },
  ] },
  { id: 'koerper', levels: ['Kl. 9/10', 'Kl. 5–8'], name: 'Ernährung, Atmung & Kreislauf', short: 'K', icon: '❤️', chapters: [
    { n: 1, id: 'kverd', title: 'Nährstoffe & Verdauung', mission: 'Der Burger-Schwindel', ids: ['k_kverd'] },
    { n: 2, id: 'katem', title: 'Atmung & Rauchen', mission: 'Die Zigaretten-Schmuggler', ids: ['k_katem'] },
    { n: 3, id: 'kherz', title: 'Herz & Blutkreislauf', mission: 'Der Puls-Betrug', ids: ['k_kherz'] },
    { n: 4, id: 'kblut', title: 'Blut & Blutgruppen', mission: 'Blutgruppe Null', ids: ['k_kblut'] },
  ] },
  { id: 'sinne', levels: ['Kl. 9/10', 'Kl. 7/8'], name: 'Sinnesorgane', short: 'Si', icon: '👁️', chapters: [
    { n: 1, id: 'sauge', title: 'Aufbau des Auges', mission: 'Die Augenzeugin', ids: ['k_sauge'] },
    { n: 2, id: 'sseh', title: 'Akkommodation & Sehfehler', mission: 'Brillen-Bert', ids: ['k_sseh'] },
    { n: 3, id: 'sohr', title: 'Ohr & Lärmschutz', mission: 'Der Lärm-Club', ids: ['k_sohr'] },
    { n: 4, id: 'shaut', title: 'Haut & Tastsinn', mission: 'Der Safeknacker', ids: ['k_shaut'] },
  ] },
  { id: 'zelle', name: 'Zellbiologie', short: 'Z', icon: '🧫', chapters: [
    { n: 1, id: 'zmikro', title: 'Mikroskop & Zelltypen', mission: 'Der Veggie-Schwindel', ids: ['k_zmikro'] },
    { n: 2, id: 'zorgan', title: 'Zellorganellen', mission: 'Golgi Logistics', ids: ['k_zorgan'] },
    { n: 3, id: 'zmembran', title: 'Biomembran & Transport', mission: 'Der Membran-Dealer', ids: ['k_zmembran'] },
    { n: 4, id: 'zosmose', title: 'Diffusion & Osmose', mission: 'Die Salz-Brüder', ids: ['k_zosmose'] },
  ] },
  { id: 'pflanze', levels: ['Kl. 9/10', 'Kl. 5/6'], name: 'Pflanzen & Blüten', short: 'Pf', icon: '🌸', chapters: [
    { n: 1, id: 'pbau', title: 'Pflanzenorgane & Wassertransport', mission: 'Der Palmen-Klau', ids: ['k_pbau'] },
    { n: 2, id: 'pbluete', title: 'Blütenaufbau', mission: 'Die blauen Rosen', ids: ['k_pbluete'] },
    { n: 3, id: 'pbestaeub', title: 'Bestäubung & Befruchtung', mission: 'Der Bienen-Krieg', ids: ['k_pbestaeub'] },
    { n: 4, id: 'psamen', title: 'Samen, Früchte & Keimung', mission: 'Das tote Saatgut', ids: ['k_psamen'] },
  ] },
  { id: 'leben', levels: ['Oberstufe', 'Kl. 8–10'], name: 'Stationen des Lebens', short: 'L', icon: '🩺', chapters: [
    { n: 1, id: 'lniere', title: 'Aufbau und Funktion der Niere', mission: 'Die Wartezimmer-Haie', ids: ['k_lniere'] },
    { n: 2, id: 'lhandel', title: 'Transplantation & Organhandel', mission: 'Die Container-Klinik', ids: ['k_lhandel'] },
    { n: 3, id: 'ltod', title: 'Definition von Tod: Hirntod', mission: 'Die Gerüchteküche', ids: ['k_ltod'] },
    { n: 4, id: 'lspende', title: 'Organspende', mission: 'Dr. Ersatzteils letzter Deal', ids: ['k_lspende'] },
  ] },
  { id: 'tiere', levels: ["Kl. 7/8", "Kl. 5/6"], name: 'Haus- und Nutztiere', short: 'Ti', icon: '🐕', chapters: [
    { n: 1, id: 'thund', title: 'Vom Wolf zum Hund', mission: 'Die Welpen-Mafia', ids: ['k_thund'] },
    { n: 2, id: 'trind', title: 'Das Rind – ein Wiederkäuer', mission: 'Die Milch-Panscher', ids: ['k_trind'] },
    { n: 3, id: 'thuhn', title: 'Das Huhn und das Ei', mission: 'Der Eier-Schwindel', ids: ['k_thuhn'] },
  ] },
  { id: 'hgen', levels: ["Oberstufe", "Kl. 9/10"], name: 'Humangenetik', short: 'Hg', icon: '👪', chapters: [
    { n: 1, id: 'hgstamm', title: 'Stammbäume & Erbgänge', mission: 'Der falsche Erbe', ids: ['k_hgstamm'] },
    { n: 2, id: 'hgkaryo', title: 'Chromosomen & Karyogramm', mission: 'Das Fake-Gen-Labor', ids: ['k_hgkaryo'] },
    { n: 3, id: 'hgerb', title: 'Intermediärer Erbgang', mission: 'Die rosa Wundersamen', ids: ['k_hgerb'] },
    { n: 4, id: 'hgmuko', title: 'Mutationen & Mukoviszidose', mission: 'Der Wunderheiler', ids: ['k_hgmuko'] },
  ] },
  { id: 'bewap', levels: ["Kl. 7/8", "Kl. 5/6"], name: 'Bewegungsapparat', short: 'Bw', icon: '🦴', chapters: [
    { n: 1, id: 'bskel', title: 'Skelett & Knochen', mission: 'Die Röntgen-Fälscher', ids: ['k_bskel'] },
    { n: 2, id: 'bgelenk', title: 'Gelenke', mission: 'Der Roboterarm-Klau', ids: ['k_bgelenk'] },
    { n: 3, id: 'bmuskel', title: 'Muskeln & Sehnen', mission: 'Die Armdrück-Mafia', ids: ['k_bmuskel'] },
  ] },
  { id: 'biomol', levels: ["Oberstufe", "Kl. 9/10"], name: 'Biomoleküle', short: 'Bm', icon: '🔗', chapters: [
    { n: 1, id: 'bmkh', title: 'Kohlenhydrate & Nachweise', mission: 'Der Honig-Panscher', ids: ['k_bmkh'] },
    { n: 2, id: 'bmfett', title: 'Lipide', mission: 'Das Olivenöl-Kartell', ids: ['k_bmfett'] },
    { n: 3, id: 'bmprot', title: 'Proteine', mission: 'Das Protein-Pulver', ids: ['k_bmprot'] },
    { n: 4, id: 'bmglyk', title: 'Glykolyse & Gärung', mission: 'Der Teig-Saboteur', ids: ['k_bmglyk'] },
  ] },
  { id: 'erw', levels: ["Kl. 7/8", "Kl. 5/6"], name: 'Erwachsenwerden', short: 'Ew', icon: '🌱', chapters: [
    { n: 1, id: 'epub', title: 'Pubertät', mission: 'Die Gerüchte-App', ids: ['k_epub'] },
    { n: 2, id: 'ezyklus', title: 'Der Zyklus', mission: 'Die „SafeDays“-App', ids: ['k_ezyklus'] },
    { n: 3, id: 'everhuet', title: 'Verhütung & Selbstbestimmung', mission: 'Die Fake-Kondome', ids: ['k_everhuet'] },
  ] },
  { id: 'radio', fach: 'Physik', name: 'Radioaktivität', short: 'R', icon: '☢️', chapters: [
    { n: 1, id: 'rkern', title: 'Atomkern & Strahlungsarten', mission: 'Die heiße Ware', ids: ['k_rkern'] },
    { n: 2, id: 'rschutz', title: 'Nachweis & Abschirmung', mission: 'Der Geigerzähler', ids: ['k_rschutz'] },
    { n: 3, id: 'rhwz', title: 'Halbwertszeit & Strahlenwirkung', mission: 'Der Schrottplatz', ids: ['k_rhwz'] },
    { n: 4, id: 'rakw', title: 'Kernspaltung & Atomkraftwerk', mission: 'Blackout in Turkey Bay', ids: ['k_rakw'] },
    { n: 5, id: 'rbombe', title: 'Die Atombombe', mission: 'Projekt Trinity', ids: ['k_rbombe'] },
    { n: 6, id: 'rfus', title: 'Kernfusion', mission: 'Die Sonnenmaschine', ids: ['k_rfus'] },
    { n: 7, id: 'rend', title: 'Atommüll & Endlager', mission: 'Fässer im Sumpf', ids: ['k_rend'] },
  ] },
  { id: 'info', fach: 'Physik', name: 'Informationsübertragung', short: 'D', icon: '📡', chapters: [
    { n: 1, id: 'dwelle', title: 'Elektromagnetische Wellen & Spektrum', mission: 'Der Funkpirat', ids: ['k_dwelle'] },
    { n: 2, id: 'dfunk', title: 'Funk, Mobilfunk & Abschirmung', mission: 'Der falsche Funkmast', ids: ['k_dfunk'] },
    { n: 3, id: 'ddigital', title: 'Analog & digital: Bits und Bytes', mission: 'Der Code-Knacker', ids: ['k_ddigital'] },
    { n: 4, id: 'dglas', title: 'Totalreflexion & Glasfaser', mission: 'Sabotage im Kabelschacht', ids: ['k_dglas'] },
    { n: 5, id: 'dnetz', title: 'Aufbau des Internets', mission: 'Der Datenraub', ids: ['k_dnetz'] },
  ] },
  { id: 'strom', fach: 'Physik', name: 'Energieversorgung', short: 'S', icon: '⚡', chapters: [
    { n: 1, id: 'eind', title: 'Induktion & Dynamo', mission: 'Der Dynamo-Dieb', ids: ['k_eind'] },
    { n: 2, id: 'egen', title: 'Generator & Netzfrequenz', mission: 'Sabotage im Pumpwerk', ids: ['k_egen'] },
    { n: 3, id: 'etrafo', title: 'Transformator', mission: 'Der Trafo-Klau', ids: ['k_etrafo'] },
    { n: 4, id: 'enetz', title: 'Energieübertragung im Netz', mission: 'Operation Blackout', ids: ['k_enetz'] },
    { n: 5, id: 'ekraft', title: 'Kraftwerke, Energieformen & Wirkungsgrad', mission: 'Mr. Joules Kraftwerk', ids: ['k_ekraft'] },
    { n: 6, id: 'emagnet', title: 'Magnete & regenerative Energien', mission: 'Der Windpark-Saboteur', ids: ['k_emagnet'] },
  ] },
  { id: 'mech', fach: 'Physik', name: 'Bewegung & Kraft', short: 'M', icon: '🏎️', chapters: [
    { n: 1, id: 'mgesch', title: 'Geschwindigkeit', mission: 'Die Radarfalle', ids: ['k_mgesch'] },
    { n: 2, id: 'mbrems', title: 'Reaktionsweg & Bremsweg', mission: 'Der Bremsweg-Betrug', ids: ['k_mbrems'] },
    { n: 3, id: 'mkraft', title: 'Kraft & Trägheit', mission: 'Der Crashtest', ids: ['k_mkraft'] },
    { n: 4, id: 'mdruck', title: 'Dichte & Auftrieb', mission: 'Das Schmugglerboot', ids: ['k_mdruck'] },
  ] },
  { id: 'elek', fach: 'Physik', name: 'Elektrische Stromkreise', short: 'El', icon: '🔌', chapters: [
    { n: 1, id: 'ekreis', title: 'Stromkreis, Leiter & Isolatoren', mission: 'Die stumme Alarmanlage', ids: ['k_ekreis'] },
    { n: 2, id: 'eohm', title: 'Spannung, Stromstärke & Widerstand', mission: 'Die Fake-Ladegeräte', ids: ['k_eohm'] },
    { n: 3, id: 'eschalt', title: 'Reihen- & Parallelschaltung', mission: 'Dunkle Neonmeile', ids: ['k_eschalt'] },
    { n: 4, id: 'eleist', title: 'Leistung, Energiekosten & Sicherung', mission: 'Die Krypto-Farm', ids: ['k_eleist'] },
  ] },
  { id: 'optik', fach: 'Physik', name: 'Licht & Optik', short: 'Op', icon: '🔦', chapters: [
    { n: 1, id: 'olicht', title: 'Lichtausbreitung & Schatten', mission: 'Der Schatten-Beweis', ids: ['k_olicht'] },
    { n: 2, id: 'ospiegel', title: 'Reflexion & Spiegel', mission: 'Das Spiegel-Kasino', ids: ['k_ospiegel'] },
    { n: 3, id: 'obrech', title: 'Brechung & Totalreflexion', mission: 'Der falsche Diamant', ids: ['k_obrech'] },
    { n: 4, id: 'olinse', title: 'Linsen & Bilder', mission: 'Das Teleobjektiv', ids: ['k_olinse'] },
  ] },
  { id: 'schall', fach: 'Physik', name: 'Schall & Wärme', short: 'Sw', icon: '🔊', chapters: [
    { n: 1, id: 'aschall', title: 'Schallausbreitung', mission: 'Der Böller-Alarm', ids: ['k_aschall'] },
    { n: 2, id: 'afreq', title: 'Tonhöhe & Lautstärke', mission: 'Der Mosquito-Ton', ids: ['k_afreq'] },
    { n: 3, id: 'atemp', title: 'Temperatur & Ausdehnung', mission: 'Der Kühlhaus-Coup', ids: ['k_atemp'] },
    { n: 4, id: 'adaemm', title: 'Wärmetransport & Dämmung', mission: 'Der Eiswagen-Krieg', ids: ['k_adaemm'] },
    { n: 5, id: 'ateilchen', title: 'Teilchenmodell & Aggregatzustände', mission: 'Die Trockeneis-Bande', ids: ['k_ateilchen'] },
  ] },
  { id: 'kraftw', fach: 'Physik', name: 'Mechanik: Kraftwandler', short: 'Kw', icon: '🔧', chapters: [
    { n: 1, id: 'kwfeder', title: 'Kräfte & Hookesches Gesetz', mission: 'Die gezinkte Waage', ids: ['k_kwfeder'] },
    { n: 2, id: 'kwhebel', title: 'Der Hebel', mission: 'Die Brechstangen-Bande', ids: ['k_kwhebel'] },
    { n: 3, id: 'kwrolle', title: 'Rollen & Flaschenzug', mission: 'Der Tresor im Keller', ids: ['k_kwrolle'] },
    { n: 4, id: 'kwenergie', title: 'Arbeit, Energie & Leistung', mission: 'Der Halfpipe-Dieb', ids: ['k_kwenergie'] },
  ] },
  { id: 'druck', fach: 'Physik', name: 'Druck & Fliegen', short: 'Dr', icon: '🪂', chapters: [
    { n: 1, id: 'dluft', title: 'Luftdruck', mission: 'Der Saugnapf-Kletterer', ids: ['k_dluft'] },
    { n: 2, id: 'dhydro', title: 'Schweredruck & Hydraulik', mission: 'Die Schrottpresse', ids: ['k_dhydro'] },
    { n: 3, id: 'dfall', title: 'Freier Fall & Fallschirm', mission: 'Pakete vom Himmel', ids: ['k_dfall'] },
    { n: 4, id: 'dflug', title: 'Fliegen', mission: 'Die Drohnen-Schmuggler', ids: ['k_dflug'] },
  ] },
  { id: 'erde', fach: 'Physik', levels: ["Kl. 7/8", "Kl. 5/6"], name: 'Wetter, Erde & Weltall', short: 'We', icon: '🌎', chapters: [
    { n: 1, id: 'wjahr', title: 'Jahreszeiten', mission: 'Sommerurlaub im Juli', ids: ['k_wjahr'] },
    { n: 2, id: 'wwetter', title: 'Wetter & Klima', mission: 'Der Wetter-Hacker', ids: ['k_wwetter'] },
    { n: 3, id: 'wsturm', title: 'Unwetter & Hurrikan', mission: 'Die Fake-Evakuierung', ids: ['k_wsturm'] },
    { n: 4, id: 'wvulkan', title: 'Vulkane & Erdbeben', mission: 'Das Erdbeben-Orakel', ids: ['k_wvulkan'] },
    { n: 5, id: 'wmond', title: 'Mond & Sterne', mission: 'Grundstücke auf dem Mond', ids: ['k_wmond'] },
  ] },
  { id: 'elektro', fach: 'Physik', name: 'Elektronik & Codes', short: 'Ek', icon: '🔌', chapters: [
    { n: 1, id: 'ediode', title: 'Diode & LED', mission: 'Die Ampel-Hacker', ids: ['k_ediode'] },
    { n: 2, id: 'etrans', title: 'Transistor', mission: 'Der Dämmerungs-Trick', ids: ['k_etrans'] },
    { n: 3, id: 'emorse', title: 'Morsen & Codes', mission: 'Lichtsignale vom Frachter', ids: ['k_emorse'] },
    { n: 4, id: 'espeaker', title: 'Lautsprecher & Mikrofon', mission: 'Die Wanzen im Rathaus', ids: ['k_espeaker'] },
  ] },
];
// Sonderakte „Erwachsenwerden“ (Sexualerziehung): standardmäßig ausgeblendet. Freischaltung je Gerät durch die Lehrkraft
// (Lehreransicht) oder per Link mit „#erwachsen“. Wirkt nach einem Neuladen. Kein Manipulationsschutz – organisatorische Sperre.
export const ERW_ON = (() => { try { if (/erwachsen/i.test(location.hash)) localStorage.setItem('nc_erw', '1'); return localStorage.getItem('nc_erw') === '1'; } catch (e) { return false; } })();
export function setErw(on) { try { localStorage.setItem('nc_erw', on ? '1' : '0'); } catch (e) { /* egal */ } }
if (!ERW_ON) { const i = SUBJECTS.findIndex((s) => s.id === 'erw'); if (i >= 0) SUBJECTS.splice(i, 1); }
export const CHAPTERS = SUBJECTS.flatMap((s) => s.chapters.map((c) => Object.assign(c, { subj: s.id })));
const byId = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
const subjOf = (sid) => SUBJECTS.find((s) => s.id === sid);
const fin = () => M.save.finished || [];
export const chapter = (id) => byId[id];
export const subjectOf = (id) => byId[id].subj;
export const done = (id) => byId[id].ids.every((f) => fin().includes(f));
export function started(id) {
  const c = byId[id];
  if (c.started && c.started()) return true;
  if (c.ids.some((f) => fin().includes(f))) return true;
  return (((M.save.kurs || {})[id] || {}).s || 0) > 0;
}
export function unlocked(id) {
  if (M.TEACHER) return true;
  const list = subjOf(byId[id].subj).chapters, i = list.findIndex((c) => c.id === id);
  return i === 0 || done(list[i - 1].id) || started(id);
}
export const prev = (id) => { const list = subjOf(byId[id].subj).chapters; return list[list.findIndex((c) => c.id === id) - 1]; };
export const fullName = (id) => `${subjOf(byId[id].subj).name} ${byId[id].n}: ${byId[id].title}`;
export const lockText = (id) => `Erst wenn du „${fullName(prev(id).id)}“ abgeschlossen hast, reden wir weiter.`;
export const label = (id) => `${subjOf(byId[id].subj).short}${byId[id].n}`;

// ---------- Modus je Fach ----------
export const TRACKS = { profi: 'Profi (Oberstufe)', klein: 'Kleinkrimineller (Sek I)' };
// Physik nur Sek I: dort heißen die Stufen „Kl. 9/10“ und „Kl. 7/8“ statt Oberstufe/Sek I
export const PHYS_TRACKS = { profi: 'Profi (Kl. 9/10)', klein: 'Kleinkrimineller (Kl. 7/8)' };
const lv = (s) => (s && s.levels) || (s && s.fach === 'Physik' ? ['Kl. 9/10', 'Kl. 7/8'] : null);
export const trackName = (subj, t) => { if (subj === 'erw') return t === 'profi' ? 'Ausführlich (Kl. 7/8)' : 'Grundlagen (Kl. 5/6)'; const L2 = lv(subjOf(subj)); return L2 ? (t === 'profi' ? `Profi (${L2[0]})` : `Kleinkrimineller (${L2[1]})`) : TRACKS[t]; };
export const trackShort = (subj, t) => { const L2 = lv(subjOf(subj)); return L2 ? (t === 'profi' ? L2[0] : L2[1]) : t === 'profi' ? 'Profi' : 'Sek I'; };
export const track = (subj = 'genetik') => ((M.save.track || {})[subj]) || null;
export const isKlein = (subj = 'genetik') => track(subj) === 'klein';
export const subjOfChapter = (id) => (byId[id] || {}).subj;   // Fach eines Kapitels (für den Schwierigkeitsgrad von Aktionen)
export function setTrack(t, subj = 'genetik') { if (!M.save.track || typeof M.save.track !== 'object') M.save.track = {}; M.save.track[subj] = t; M.persist(); }
for (const s of SUBJECTS) {
  M.addNodes({
    [`K_track_${s.id}`]: { who: 'Mastermind (Anruf)', text: `${s.icon} ${s.name}: Nicht schlecht für den Anfang. Jetzt entscheidest du, wie du in dieser Akte weitermachst:\n\n${lv(s) ? `🕴️ PROFI – die großen Fische. Schwere Jobs, Fachbegriffe und Formeln, Niveau ${lv(s)[0]}.\n🧢 KLEINKRIMINELLER – kleinere Jobs, einfachere Rätsel, Niveau ${lv(s)[1]}.` : '🕴️ PROFI – die großen Fische. Schwere Jobs, Fachbegriffe, Oberstufen-Niveau.\n🧢 KLEINKRIMINELLER – kleinere Jobs, einfachere Rätsel, Sek-I-Niveau.'}\n\n(Deine Lehrkraft sagt dir, was für deine Klasse passt. Ändern kannst du es später im Gangster-Logbuch.)`,
      opts: [{ t: '🕴️ Ich bin Profi.', go: `K_track_ok_${s.id}`, fx: () => setTrack('profi', s.id) }, { t: '🧢 Ich fang klein an.', go: `K_track_ok_${s.id}`, fx: () => setTrack('klein', s.id) }] },
    [`K_track_ok_${s.id}`]: () => ({ who: 'Mastermind (Anruf)', text: `${track(s.id) === 'profi' ? 'Profi also. Dann erwarte ich auch Profi-Arbeit.' : 'Klein anfangen ist klug – die Großen fallen tiefer.'} Dein nächster Job: ${s.name} 2 – such auf der Karte nach „${s.short}2“.`, opts: [{ t: 'Verstanden.', go: null }] }),
  });
}
if (SUBJECTS.some((s) => s.id === 'erw')) M.addNodes({   // eigener, ruhiger Ton statt „Mastermind“
  K_track_erw: { who: 'Aylin Demir (Schulsozialarbeit)', text: '🌱 Erwachsenwerden: Wie möchtest du weitermachen?\n\n📘 AUSFÜHRLICH – mit Fachbegriffen, Hormonen und einem Vergleich der Verhütungsmethoden (Kl. 7/8).\n📗 GRUNDLAGEN – das Wichtigste in einfachen Worten (Kl. 5/6).\n\n(Deine Lehrkraft sagt dir, was für deine Klasse passt. Ändern kannst du es später im Logbuch.)',
    opts: [{ t: '📘 Ausführlich.', go: 'K_track_ok_erw', fx: () => setTrack('profi', 'erw') }, { t: '📗 Grundlagen.', go: 'K_track_ok_erw', fx: () => setTrack('klein', 'erw') }] },
  K_track_ok_erw: () => ({ who: 'Aylin Demir (Schulsozialarbeit)', text: 'Gut. Weiter geht es mit „Ew2“ auf der Karte. Und denk dran: Fragen sind immer erlaubt.', opts: [{ t: 'Okay.', go: null }] }),
});
export const askTrack = (subj = 'genetik') => M.runDialog(`K_track_${subj}`);
M.setTrackResolver((mid) => { const c = CHAPTERS.find((x) => x.ids.includes(mid)); return c ? track(c.subj) : null; });

// ---------- Gangster-Logbuch ----------
const $ = (id) => document.getElementById(id);
const fmt = (t) => t ? new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ', ' + new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : 'Datum unbekannt';
const OTHER = { start: 'Ein guter Start (Sexualkunde · Drogen in der Schwangerschaft)' };
function entries() {
  const log = Array.isArray(M.save.log) ? M.save.log : [];
  const out = [...log];
  for (const id of fin()) if (!log.some((e) => e.id === id)) out.push({ id, title: OTHER[id] || id, t: 0, facts: [] });   // ältere Spielstände
  return out;
}
const chapterOf = (missionId) => CHAPTERS.find((c) => c.ids.includes(missionId));
export function logText() {
  const L = [`GANGSTER-LOGBUCH · ${M.currentName ? M.currentName() : ''}`, `Abgeschlossene Missionen: ${fin().length} · Wissensfragen: ${M.save.score} von ${M.save.total} richtig`];
  for (const s of SUBJECTS) {
    L.push('', `${s.name.toUpperCase()} – Modus: ${track(s.id) ? trackName(s.id, track(s.id)) : 'noch nicht gewählt'}`);
    for (const c of s.chapters) L.push(`  ${done(c.id) ? '[x]' : started(c.id) ? '[~]' : '[ ]'} ${s.name} ${c.n}: ${c.title}`);
  }
  L.push('', 'ERLEDIGTE MISSIONEN UND LERNZIELE');
  for (const e of entries()) {
    const c = chapterOf(e.id);
    L.push(`- ${fmt(e.t)} · ${e.title}${c && e.trk ? ` (${trackName(c.subj, e.trk)})` : ''}`);
    for (const f of e.facts || []) L.push(`    • ${f}`);
  }
  return L.join('\n');
}
export function openLog() {
  const box = $('logList'); box.innerHTML = '';
  $('logSub').textContent = `${M.currentName ? M.currentName() + ' · ' : ''}${fin().length} Missionen · Wissensfragen ${M.save.score}/${M.save.total} richtig`;
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let lastFach = null;
  for (const s of SUBJECTS) {
    const fach = s.fach || 'Biologie';
    if (fach !== lastFach) { box.appendChild(h('div', 'logFach', fach)); lastFach = fach; }
    const ndone = s.chapters.filter((c) => done(c.id)).length;
    const akte = h('details', 'logAkte'); akte.open = s.chapters.some((c) => started(c.id));
    akte.appendChild(h('summary', 'sgroup', `${s.icon} Akte ${s.name} · ${ndone}/${s.chapters.length} erledigt${track(s.id) ? ' · ' + trackShort(s.id, track(s.id)) : ''}`));
    box.appendChild(akte);
    const mode = h('div', 'logMode');
    mode.append(h('span', null, 'Modus: '), h('b', null, track(s.id) ? trackName(s.id, track(s.id)) : `noch nicht gewählt (nach ${s.name} 1)`));
    if (track(s.id)) {
      const b = h('button', 'pb small', 'Modus wechseln');
      b.onclick = () => { setTrack(track(s.id) === 'profi' ? 'klein' : 'profi', s.id); M.refresh(); openLog(); UI.toast(`${s.name}: ${trackName(s.id, track(s.id))}. Gilt für alle künftigen Aufgaben.`, 3); };
      mode.appendChild(b);
    }
    akte.appendChild(mode);
    for (const c of s.chapters) {
      const st = done(c.id) ? 'done' : started(c.id) ? 'run' : unlocked(c.id) ? 'open' : 'lock';
      const row = h('div', 'logCh ' + st);
      row.append(h('span', 'logIc', { done: '✅', run: '▶️', open: '📍', lock: '🔒' }[st]),
        h('span', 'logT', `${s.name} ${c.n}: ${c.title}`), h('small', null, { done: 'erledigt', run: 'läuft', open: `bereit – „${c.mission}“, Startpunkt ${label(c.id)} auf der Karte`, lock: 'gesperrt' }[st]));
      akte.appendChild(row);
    }
  }
  box.appendChild(h('div', 'sgroup', '📓 Erledigte Missionen & Lernziele'));
  const es = entries().slice().reverse();
  if (!es.length) box.appendChild(h('p', 'logEmpty', 'Noch keine Einträge. Erledige deine erste Mission!'));
  for (const e of es) {
    const c = chapterOf(e.id);
    const d = h('details', 'logE');
    const sm = h('summary'); sm.append(h('b', null, e.title), h('small', null, ` · ${fmt(e.t)}${e.trk && c ? ' · ' + trackShort(c.subj, e.trk) : ''}`));
    d.appendChild(sm);
    const ul = h('ul'); for (const f of e.facts || []) ul.appendChild(h('li', null, f)); d.appendChild(ul);
    box.appendChild(d);
  }
  $('logCopy').onclick = async () => {
    const t = logText();
    try { await navigator.clipboard.writeText(t); UI.toast('Logbuch kopiert – z. B. in eine Nachricht an die Lehrkraft einfügen.', 4); }
    catch (e) { $('logRaw').value = t; $('logRaw').classList.add('on'); $('logRaw').select(); }
  };
  $('log').classList.add('on');
}
