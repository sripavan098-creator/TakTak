/* TakTak trilingual UI strings. No DOM work at load time.
 * English values for static HTML are also used as the lookup keys, so applyLang()
 * can translate the existing markup without data-i18n on every node.
 */
(function (root) {
  'use strict';

  var EN = {
    'sub': 'Know your gas before it runs out. Tap the cylinder with a spoon, bottom to top.',
    'install': 'Install TakTak',
    'install.note': 'A phone-ready app prototype. Install from your browser menu.',
    'install.added': 'Add TakTak to your home screen.',
    'install.installed': 'TakTak is installed on this phone.',
    'setup.title': '1. Your cylinder',
    'brand.label': 'Gas company',
    'size.label': 'Cylinder size (kg)',
    'custom.label': 'Nominal LPG fill capacity (kg)',
    'otherbrand.label': 'Company name',
    'photo.cyl': 'Cylinder photo (optional)',
    'photo.spoon': 'Spoon reference photo (optional)',
    'scan.btn': 'Read visible label on this device',
    'scan.status': 'Optional photo text scan suggests a company or size when the label is readable; always confirm it.',
    'scan.apply': 'Use these suggestions',
    'setup.note': "Use the same spoon each time, a wooden or steel spoon of similar size. Capacity means net LPG fill in kg, not litres or the cylinder's tare/gross weight. A still photo cannot tell how much gas remains in an opaque steel cylinder.",
    'record.title': '2. Choose how to record',
    'record.video': 'Video (camera + sound)',
    'record.upload': 'Upload audio or video',
    'record.note': 'Choose video recording, upload an existing audio/video clip, or use live microphone capture with “Start tapping” below. Record taps bottom-to-top, about one second apart; the short small/big/big ringing peaks after one strike are grouped as one tap. For the truest ring sound prefer Start tapping (live microphone) or a recorder-app audio file - camera apps process the sound and can shorten the ring.',
    'range.initial': 'of the cylinder height',
    'msg.initial': 'Press Start, then tap the cylinder near the bottom.',
    'sim.tag': 'SIMULATION: made-up taps, not a real measurement.',
    'start': 'Start tapping',
    'undo': 'Undo last tap',
    'done': 'Get result',
    'reset': 'Start over',
    'voice.label': 'Voice guidance',
    'taps.label': 'Taps per test',
    'taps.note': 'Tap straight down the steel body in equal steps, about 3 to 4 cm apart, bottom to top. Use the same spoon, hold the phone close to the cylinder, and keep the room quiet.',
    'lab.summary': 'Check against the weight (lab log)',
    'lab.note': 'Weigh the cylinder after a test. The gas weight is gross minus the empty (tare) weight stamped on the collar. Repeat tests on the same cylinder count as one cylinder, not extra evidence, so give each physical cylinder its own ID.',
    'lab.cyl': 'Cylinder ID',
    'lab.gross': 'Gross weight (kg)',
    'lab.tare': 'Tare weight (kg)',
    'lab.net': 'Gas capacity (kg)',
    'lab.save': 'Save this test with weight',
    'lab.csv': 'Download CSV',
    'lab.clear': 'Clear',
    'lab.manual': 'Manual TakTak reading (%)',
    'lab.addmanual': 'Add record manually',
    'lab.note2': 'Use this for a field test or a reading from another phone. A record with only the weight has no prediction to compare, so it is saved and exported but not counted in accuracy. Rows are marked app (tapped here), man (typed manually) or wt (weight only).'
  };
  Object.assign(EN, {
    'cal.summary': 'Calibrate this phone (two clips)',
    'cal.note': "Record one clip with a full cylinder and one with an almost-empty cylinder, on the same phone, at the same distance you will use live. TakTak learns this phone's own full and near-empty sound instead of relying only on the general thresholds. Use the same spoon and a quiet room.",
    'cal.full': 'Full cylinder clip',
    'cal.empty': 'Almost-empty clip',
    'cal.fill': 'Empty clip fill (%)',
    'cal.save': 'Save calibration',
    'cal.clear': 'Clear calibration',
    'cal.none': 'No calibration saved. Uncalibrated readings use the general full/dull thresholds.',
    'demo.summary': 'Demo without a cylinder',
    'demo.note': 'Runs made-up taps through the same detector, to see how the app behaves.',
    'demo.30': 'Simulate 30% full',
    'demo.70': 'Simulate 70% full',
    'demo.bad': 'Simulate unclear taps',
    'safety': 'If you smell gas, do not use the app. Open windows, avoid flames and switches, move away, and call the LPG emergency line 1906.',
    'footer': 'TakTak is a research prototype, not a certified gauge. A reading is an experimental estimate of liquid height. Audio and the cylinder photo are processed in this browser and are not uploaded by TakTak. The optional OCR engine/model must be downloaded the first time, so photo text scanning needs internet access.',
    'aria.gauge': 'Cylinder gauge',
    'alt.cyl': 'Cylinder photo',
    'alt.spoon': 'Spoon reference photo',
    'lang.ui': 'Language',
    'lang.en': 'English', 'lang.te': 'తెలుగు', 'lang.hi': 'हिन्दी', 'lang.off': 'Off',
    'ph.cyl': 'e.g. 14.2-A', 'ph.gross': 'e.g. 22.4', 'ph.tare': 'e.g. 15.3',
    'ph.custom': 'e.g. 16.5', 'ph.otherbrand': 'Enter your gas company', 'ph.mest': 'blank = weight only'
  });
  Object.assign(EN, {
    'msg.micBlocked': 'Microphone is blocked. Allow the microphone for this page and try again.',
    'msg.listenFirst': 'Listening. Tap near the bottom of the cylinder.',
    'msg.listenNext': 'Listening. Tap the next spot, a little higher.',
    'msg.tapFaint': 'That tap was very faint. Move the phone closer or tap a little more firmly.',
    'msg.tapClipped': 'That tap looks hard-clipped. Tap a little softer or move the phone back.',
    'msg.allTaps': 'All {n} taps recorded. Press Get result.',
    'msg.tapProgress': 'Tap {n} of {total} recorded. Move up and tap again.',
    'msg.tapUndo': 'Last tap removed. Tap that spot again.',
    'last.tap': 'Last tap: {hz} Hz pitch, rings for {ms} ms',
    'result.noReading': 'no reading',
    'result.range': 'of the height, likely {lo} to {hi}%',
    'result.conf.fullUniform': 'Matches the calibrated full-cylinder sound. Weigh it to confirm.',
    'result.conf.anchorFull': "Matches this phone's full-cylinder calibration. Weigh it to confirm.",
    'result.conf.anchorEmpty': "Matches this phone's near-empty calibration ({pct}%). Weigh it to confirm.",
    'result.msg.fullUniform': 'Uniform long-ring sound along the whole cylinder - matches the calibrated FULL signature.',
    'result.msg.anchorFull': 'All taps match the saved full-cylinder anchor.',
    'result.msg.anchorEmpty': 'All taps match the saved near-empty anchor.',
    'result.boundary': 'Gas level found between tap {k} and tap {k1}{rev}.',
    'result.rev': ' (taps ran top to bottom; adjusted)',
    'refusal.few': 'Need at least 6 taps.',
    'refusal.level': 'Too few usable taps ({n} of {total}). Tap a little more firmly, about one second apart, and repeat.',
    'refusal.uniform': 'Taps sound the same all the way up, with a long hollow ring. That can happen when a cylinder is nearly empty. Weigh it to confirm.',
    'refusal.dull': 'All taps sound dull and stop quickly, with no change along the height. Use Start tapping with the live microphone and sweep the full height, bottom to top.',
    'refusal.weak': 'No clear sound boundary was found. This does not tell whether the cylinder is full or empty. Repeat with evenly spaced taps, or compare against a measured weight.',
    'refusal.anchorsWeak': 'The taps are between the full and near-empty anchors, but there is no clear boundary. Tap the full height, bottom to top, about one second apart.',
    'file.reading': 'Reading the sound from the file...',
    'file.clipped': 'This recording appears hard-clipped. Record again with the phone a little farther away or lower the input level.',
    'file.silent': 'This recording is silent or too quiet to analyze.',
    'file.few': 'Found only {n} taps in the file. Tap about once a second, at least 6 times, firmly and close to the phone.',
    'file.many': 'Found {n} possible sounds, which is too many to trust. Record a shorter clip with only the taps.',
    'file.error': 'Could not read the sound from this file. Try an MP4 video or an M4A, WAV or MP3 audio file.'
  });
  Object.assign(EN, {
    'lab.badWeights': 'Check the weights. Gross must be above the tare, and gas must not exceed the capacity.',
    'lab.badManual': 'The manual TakTak reading must be between 0 and 100%.',
    'lab.saved': 'Saved. Scroll down to see the measured accuracy.',
    'lab.savedNoCyl': 'Saved without a cylinder ID. Add one so this test counts as independent evidence.',
    'lab.weightSaved': 'Weight-only record saved. It has no prediction, so it is not counted in accuracy.',
    'lab.manualSaved': 'Manual record saved and marked as manually entered.',
    'lab.manualNoCyl': 'Manual record saved. Add a cylinder ID so it can count in accuracy.',
    'cal.statusSaved': 'Calibration saved: full anchor {full} ms, near-empty {empty} ms (empty clip {pct}%). Applies to this phone and this room.',
    'cal.fullRead': 'Full clip: {n} taps read.',
    'cal.emptyRead': 'Almost-empty clip: {n} taps read.',
    'cal.saved': 'Calibration saved for this phone. New readings use it.',
    'cal.cleared': 'Calibration cleared. General thresholds are back.',
    'cal.err.close': 'The full and near-empty clips are too close in decay time ({full} ms vs {empty} ms). Record the near-empty clip again with the lowest tap close to the base, and tap in order, bottom to top.',
    'scan.loading': 'Loading the on-device text reader; this may take a moment.',
    'scan.saved': 'Photo saved on this phone. Run the optional label scan to look for visible company and kg text.',
    'scan.error': 'Could not load or run the text reader. Check internet access or select the company and capacity manually.',
    'scan.applied': 'Suggestion applied. Please verify the company and net LPG capacity on the cylinder label.',
    'forecast.headOne': '≈ {n} day of gas left',
    'forecast.headMany': '≈ {n} days of gas left',
    'forecast.empty': 'Usage too low to estimate yet',
    'forecast.sub': 'Likely empty around {empty}. Book by {refill}.',
    'forecast.book': 'Book by {date}',
    'forecast.basisPrior': 'Typical-household estimate until TakTak learns your usage.',
    'forecast.basisMixed': 'Blended with your last {n} readings.',
    'forecast.basisObserved': 'Based on your usage over {n} readings.',
    'forecast.using': 'Using about {kg} kg/day ({pct}%/day). Confidence: {conf}.',
    'forecast.lead': 'Remind me before (days)',
    'forecast.enable': 'Enable refill alerts',
    'forecast.last': '{n} reading(s) saved on this phone. Last: {pct}% on {date}.',
    'forecast.reminder': 'Refill reminder',
    'forecast.dismiss': 'Dismiss until next reading',
    'forecast.notifyTitle': 'TakTak refill reminder',
    'forecast.notifyBody': 'About {n} days of gas left. Book by {date}.',
    'forecast.tooLow': 'Usage too low to estimate yet.'
  });
  Object.assign(EN, {
    'acc.notMeasured': 'Accuracy not measured yet. Log a weighed test with a cylinder ID.',
    'acc.notEstablished': 'Accuracy not established: {why}.',
    'acc.noCyl': '{n} weighed test(s) have no cylinder ID',
    'acc.weightOnly': '{n} weight-only record(s) have no prediction',
    'acc.cylOne': 'cylinder',
    'acc.cylMany': 'cylinders',
    'acc.manual': ' ({n} manual)',
    'acc.leadProvisional': 'Provisional: ',
    'acc.leadMeasured': 'Measured: ',
    'acc.lineMet': '{lead}MAE {mae} pp over {n} {cyl}{manual}; 90% of logged tests were within ±{p90} pp. {note}',
    'acc.lineMissed': '{lead}MAE {mae} pp over {n} {cyl}{manual}. Outside the ±{tol} pp target, so do not claim it.',
    'acc.lineIns': 'Accuracy not established: {n} of {need} cylinders. Treat the reading as an estimate.',
    'acc.small': 'Small sample, not a guarantee.',
    'acc.target': 'Target met, not a guarantee.',
    'acc.headMet': 'Within target',
    'acc.headMissed': 'Outside target',
    'acc.headIns': 'Accuracy not established',
    'acc.grid.cyl': 'Cylinders',
    'acc.grid.labelled': 'Labelled tests',
    'acc.grid.low': 'Under 25%',
    'acc.grid.mid': '25-75%',
    'acc.grid.high': 'Over 75%',
    'acc.grid.unlabelled': 'Unlabelled tests',
    'acc.grid.median': 'Median error',
    'acc.grid.bias': 'Bias',
    'acc.grid.within': 'Within ±{tol} pp',
    'acc.grid.ci': '95% CI for MAE',
    'acc.grid.provisional': 'provisional',
    'acc.grid.more': 'more cylinders needed',
    'acc.big.mae': 'MAE {mae} pp',
    'acc.big.ins': '{n} / {need} cylinders',
    'acc.big.none': 'No measured accuracy yet',
    'acc.notGuaranteed': 'Measured, not guaranteed.',
    'acc.warn.manual': '{n} of {total} accuracy tests were entered manually; check them against the original field notes.',
    'acc.warn.range': 'The stated ± range contained the weighed truth in only {hits} of {n} tests. Treat it as a resolution hint, not a confidence interval.',
    'acc.warn.resolution': 'Tap resolution is about ±{resolution} pp at {taps} taps; that leaves little headroom under a ±{tol} pp target.'
  });
  var TE = Object.assign({}, EN, {
    'sub': 'మీ గ్యాస్ అయిపోయే ముందే తెలుసుకోండి. సిలిండర్‌ను చెంచాతో అడుగు నుండి పైకి తట్టండి.',
    'install': 'TakTak ఇన్‌స్టాల్ చేయండి',
    'install.note': 'ఫోన్ కోసం సిద్ధమైన యాప్ ప్రోటోటైప్. బ్రౌజర్ మెనూ నుండి ఇన్‌స్టాల్ చేయండి.',
    'install.added': 'TakTakను హోమ్ స్క్రీన్‌కు జోడించండి.',
    'install.installed': 'TakTak ఈ ఫోన్‌లో ఇన్‌స్టాల్ అయింది.',
    'setup.title': '1. మీ సిలిండర్',
    'brand.label': 'గ్యాస్ కంపెనీ',
    'size.label': 'సిలిండర్ పరిమాణం (కిలోలు)',
    'custom.label': 'నామినల్ LPG నింపు సామర్థ్యం (కిలోలు)',
    'otherbrand.label': 'కంపెనీ పేరు',
    'photo.cyl': 'సిలిండర్ ఫోటో (ఐచ్ఛికం)',
    'photo.spoon': 'చెంచా సూచన ఫోటో (ఐచ్ఛికం)',
    'scan.btn': 'ఈ పరికరంలో కనిపించే లేబుల్ చదవండి',
    'scan.status': 'లేబుల్ స్పష్టంగా ఉంటే ఐచ్ఛిక ఫోటో టెక్స్ట్ స్కాన్ కంపెనీ లేదా సైజును సూచిస్తుంది; ఎప్పుడూ నిర్ధారించుకోండి.',
    'scan.apply': 'ఈ సూచనలను ఉపయోగించండి',
    'setup.note': 'ప్రతిసారి అదే చెంచా (చెక్క లేదా ఉక్కు, సమాన పరిమాణం) ఉపయోగించండి. సామర్థ్యం అంటే నికర LPG నింపు కిలోలు, లీటర్లు లేదా సిలిండర్ టేర్/గ్రాస్ బరువు కాదు. నిశ్చల ఫోటో ద్వారా అపారదర్శక ఉక్కు సిలిండర్‌లో ఎంత గ్యాస్ ఉందో తెలియదు.',
    'record.title': '2. రికార్డ్ చేసే విధానం ఎంచుకోండి',
    'record.video': 'వీడియో (కెమెరా + శబ్దం)',
    'record.upload': 'ఆడియో లేదా వీడియో అప్‌లోడ్ చేయండి',
    'record.note': 'వీడియో రికార్డింగ్ ఎంచుకోండి, ఉన్న ఆడియో/వీడియో క్లిప్ అప్‌లోడ్ చేయండి, లేదా క్రింద “తట్టడం ప్రారంభించండి”తో లైవ్ మైక్రోఫోన్ ఉపయోగించండి. ట్యాప్‌లను అడుగు నుండి పైకి, దాదాపు ఒక సెకన్ విరామంతో రికార్డ్ చేయండి; ఒక దెబ్బ తర్వాత వచ్చే చిన్న/పెద్ద/పెద్ద రింగింగ్ శిఖరాలు ఒకే ట్యాప్‌గా కలుపుతాయి. నిజమైన రింగ్ కోసం లైవ్ మైక్రోఫోన్ లేదా రికార్డర్ యాప్ ఆడియో ఉత్తమం - కెమెరా యాప్‌లు శబ్దాన్ని ప్రాసెస్ చేసి రింగ్‌ను తగ్గించవచ్చు.',
    'range.initial': 'సిలిండర్ ఎత్తులో',
    'msg.initial': 'ప్రారంభించండి నొక్కి, సిలిండర్ అడుగున ట్యాప్ చేయండి.',
    'sim.tag': 'అనుకరణ: కల్పిత ట్యాప్‌లు, నిజమైన కొలత కాదు.',
    'start': 'తట్టడం ప్రారంభించండి',
    'undo': 'చివరి ట్యాప్ తీసివేయండి',
    'done': 'ఫలితం పొందండి',
    'reset': 'మళ్లీ ప్రారంభించండి',
    'voice.label': 'వాయిస్ మార్గదర్శనం',
    'lang.off': 'ఆఫ్',
    'taps.label': 'పరీక్షకు ట్యాప్‌లు',
    'taps.note': 'ఉక్కు శరీరంపై నేరుగా, సమాన దూరంలో (దాదాపు 3-4 సెం.మీ), అడుగు నుండి పైకి ట్యాప్ చేయండి. అదే చెంచా ఉపయోగించండి, ఫోన్‌ను సిలిండర్‌కు దగ్గరగా ఉంచండి, గది నిశ్శబ్దంగా ఉండాలి.'
  });
  Object.assign(TE, {
    'lab.summary': 'బరువుతో సరిపోల్చండి (ల్యాబ్ లాగ్)',
    'lab.note': 'పరీక్ష తర్వాత సిలిండర్ తూకం వేయండి. గ్యాస్ బరువు = గ్రాస్ మైనస్ కాలర్‌పై ఉన్న ఖాళీ (టేర్) బరువు. ఒకే సిలిండర్‌పై పునరావృత పరీక్షలు ఒకే సిలిండర్‌గా లెక్కించబడతాయి, అదనపు ఆధారం కాదు; ప్రతి సిలిండర్‌కు ప్రత్యేక ID ఇవ్వండి.',
    'lab.cyl': 'సిలిండర్ ID',
    'lab.gross': 'గ్రాస్ బరువు (కిలోలు)',
    'lab.tare': 'టేర్ బరువు (కిలోలు)',
    'lab.net': 'గ్యాస్ సామర్థ్యం (కిలోలు)',
    'lab.save': 'ఈ పరీక్షను బరువుతో సేవ్ చేయండి',
    'lab.csv': 'CSV డౌన్‌లోడ్',
    'lab.clear': 'తొలగించండి',
    'lab.manual': 'మాన్యువల్ TakTak రీడింగ్ (%)',
    'lab.addmanual': 'రికార్డ్‌ను మాన్యువల్‌గా జోడించండి',
    'lab.note2': 'ఫీల్డ్ పరీక్ష లేదా మరో ఫోన్ రీడింగ్ కోసం ఉపయోగించండి. బరువు మాత్రమే ఉన్న రికార్డ్‌కు పోల్చడానికి అంచనా లేదు, కాబట్టి సేవ్/ఎగుమతి అవుతుంది కానీ ఖచ్చితత్వంలో లెక్కించబడదు. వరుసలు app (ఇక్కడ ట్యాప్), man (మాన్యువల్), wt (బరువు మాత్రమే) అని గుర్తించబడతాయి.',
    'cal.summary': 'ఈ ఫోన్‌ను కాలిబ్రేట్ చేయండి (రెండు క్లిప్‌లు)',
    'cal.note': 'నిండిన సిలిండర్‌తో ఒక క్లిప్, దాదాపు ఖాళీ సిలిండర్‌తో మరో క్లిప్, అదే ఫోన్‌లో, లైవ్‌లో ఉపయోగించే అదే దూరంలో రికార్డ్ చేయండి. TakTak సాధారణ థ్రెషోల్డ్‌లపై ఆధారపడకుండా ఈ ఫోన్ నిండిన/ఖాళీ శబ్దాన్ని నేర్చుకుంటుంది. అదే చెంచా, నిశ్శబ్ద గది ఉపయోగించండి.',
    'cal.full': 'నిండిన సిలిండర్ క్లిప్',
    'cal.empty': 'దాదాపు ఖాళీ క్లిప్',
    'cal.fill': 'ఖాళీ క్లిప్ నింపు (%)',
    'cal.save': 'కాలిబ్రేషన్ సేవ్ చేయండి',
    'cal.clear': 'కాలిబ్రేషన్ తొలగించండి',
    'cal.none': 'కాలిబ్రేషన్ సేవ్ చేయలేదు. కాలిబ్రేట్ చేయని రీడింగ్‌లు సాధారణ నిండిన/మందమైన థ్రెషోల్డ్‌లను ఉపయోగిస్తాయి.',
    'demo.summary': 'సిలిండర్ లేకుండా డెమో',
    'demo.note': 'అదే డిటెక్టర్ ద్వారా కల్పిత ట్యాప్‌లను నడిపిస్తుంది, యాప్ ఎలా పనిచేస్తుందో చూడటానికి.',
    'demo.30': '30% నిండినట్లు అనుకరించండి',
    'demo.70': '70% నిండినట్లు అనుకరించండి',
    'demo.bad': 'అస్పష్ట ట్యాప్‌లను అనుకరించండి',
    'safety': 'గ్యాస్ వాసన వస్తే యాప్ ఉపయోగించవద్దు. కిటికీలు తెరవండి, మంటలు/స్విచ్‌లకు దూరంగా ఉండండి, బయటకు వెళ్లి LPG అత్యవసర లైన్ 1906కు కాల్ చేయండి.',
    'footer': 'TakTak ఒక పరిశోధన ప్రోటోటైప్, ధృవీకరించిన గేజ్ కాదు. రీడింగ్ ద్రవ ఎత్తుకు ప్రయోగాత్మక అంచనా. ఆడియో, సిలిండర్ ఫోటో ఈ బ్రౌజర్‌లోనే ప్రాసెస్ అవుతాయి, TakTakకు అప్‌లోడ్ కావు. ఐచ్ఛిక OCR ఇంజిన్/మోడల్ మొదటిసారి డౌన్‌లోడ్ కావాలి, కాబట్టి ఫోటో టెక్స్ట్ స్కాన్‌కు ఇంటర్నెట్ అవసరం.',
    'aria.gauge': 'సిలిండర్ గేజ్',
    'alt.cyl': 'సిలిండర్ ఫోటో',
    'alt.spoon': 'చెంచా సూచన ఫోటో',
    'lang.ui': 'భాష'
  });
  Object.assign(TE, {
    'msg.micBlocked': 'మైక్రోఫోన్ నిరోధించబడింది. ఈ పేజీకి మైక్రోఫోన్ అనుమతి ఇచ్చి మళ్లీ ప్రయత్నించండి.',
    'msg.listenFirst': 'వింటున్నాను. సిలిండర్ అడుగున ట్యాప్ చేయండి.',
    'msg.listenNext': 'వింటున్నాను. తదుపరి స్థానంలో కొంచెం పైన ట్యాప్ చేయండి.',
    'msg.tapFaint': 'ఆ ట్యాప్ చాలా బలహీనంగా ఉంది. ఫోన్‌ను దగ్గరగా ఉంచండి లేదా కొంచెం గట్టిగా ట్యాప్ చేయండి.',
    'msg.tapClipped': 'ఆ ట్యాప్ క్లిప్ అయినట్లుంది. కొంచెం మెత్తగా ట్యాప్ చేయండి లేదా ఫోన్‌ను వెనక్కి ఉంచండి.',
    'msg.allTaps': 'మొత్తం {n} ట్యాప్‌లు రికార్డ్ అయ్యాయి. ఫలితం పొందండి నొక్కండి.',
    'msg.tapProgress': '{total}లో {n} ట్యాప్ రికార్డ్ అయింది. పైకి వెళ్లి మళ్లీ ట్యాప్ చేయండి.',
    'msg.tapUndo': 'చివరి ట్యాప్ తీసివేయబడింది. ఆ స్థానంలో మళ్లీ ట్యాప్ చేయండి.',
    'last.tap': 'చివరి ట్యాప్: {hz} Hz పిచ్, {ms} ms రింగ్',
    'result.noReading': 'రీడింగ్ లేదు',
    'result.range': 'ఎత్తులో, సుమారు {lo} నుండి {hi}%',
    'result.conf.fullUniform': 'కాలిబ్రేట్ చేసిన నిండిన సిలిండర్ శబ్దంతో సరిపోతుంది. బరువుతో నిర్ధారించండి.',
    'result.conf.anchorFull': 'ఈ ఫోన్ నిండిన సిలిండర్ కాలిబ్రేషన్‌తో సరిపోతుంది. బరువుతో నిర్ధారించండి.',
    'result.conf.anchorEmpty': 'ఈ ఫోన్ దాదాపు ఖాళీ కాలిబ్రేషన్‌తో ({pct}%) సరిపోతుంది. బరువుతో నిర్ధారించండి.',
    'result.msg.fullUniform': 'మొత్తం సిలిండర్‌లో ఒకేలా పొడవైన రింగ్ - కాలిబ్రేట్ చేసిన FULL సంతకంతో సరిపోతుంది.',
    'result.msg.anchorFull': 'అన్ని ట్యాప్‌లు సేవ్ చేసిన నిండిన సిలిండర్ యాంకర్‌తో సరిపోతాయి.',
    'result.msg.anchorEmpty': 'అన్ని ట్యాప్‌లు సేవ్ చేసిన దాదాపు ఖాళీ యాంకర్‌తో సరిపోతాయి.',
    'result.boundary': 'గ్యాస్ స్థాయి ట్యాప్ {k} మరియు ట్యాప్ {k1} మధ్య కనుగొనబడింది{rev}.',
    'result.rev': ' (ట్యాప్‌లు పై నుండి క్రిందకు; సర్దుబాటు చేయబడింది)',
    'refusal.few': 'కనీసం 6 ట్యాప్‌లు అవసరం.',
    'refusal.level': 'ఉపయోగించదగిన ట్యాప్‌లు చాలా తక్కువ ({total}లో {n}). కొంచెం గట్టిగా, ఒక సెకన్ విరామంతో ట్యాప్ చేసి మళ్లీ ప్రయత్నించండి.',
    'refusal.uniform': 'ట్యాప్‌లు పైవరకు ఒకేలా, పొడవైన డోలనంతో ఉన్నాయి. సిలిండర్ దాదాపు ఖాళీగా ఉన్నప్పుడు ఇలా జరగవచ్చు. బరువుతో నిర్ధారించండి.',
    'refusal.dull': 'అన్ని ట్యాప్‌లు మందంగా, త్వరగా ఆగిపోతున్నాయి; ఎత్తులో మార్పు లేదు. లైవ్ మైక్రోఫోన్‌తో పూర్తి ఎత్తు అడుగు నుండి పైకి ట్యాప్ చేయండి.',
    'refusal.weak': 'స్పష్టమైన ధ్వని సీమ కనుగొనబడలేదు. సిలిండర్ నిండా ఉందా ఖాళీగా ఉందా ఇది చెప్పదు. సమాన దూరంలో ట్యాప్ చేసి మళ్లీ ప్రయత్నించండి లేదా తూకంతో పోల్చండి.',
    'refusal.anchorsWeak': 'ట్యాప్‌లు నిండిన మరియు దాదాపు ఖాళీ యాంకర్‌ల మధ్య ఉన్నాయి, స్పష్టమైన సీమ లేదు. పూర్తి ఎత్తు అడుగు నుండి పైకి, ఒక సెకన్ విరామంతో ట్యాప్ చేయండి.',
    'file.reading': 'ఫైల్ నుండి శబ్దాన్ని చదువుతున్నాను...',
    'file.clipped': 'ఈ రికార్డింగ్ క్లిప్ అయినట్లుంది. ఫోన్‌ను కొంచెం దూరంగా ఉంచి లేదా ఇన్‌పుట్ స్థాయి తగ్గించి మళ్లీ రికార్డ్ చేయండి.',
    'file.silent': 'ఈ రికార్డింగ్ నిశ్శబ్దంగా లేదా విశ్లేషించడానికి చాలా నిమ్నంగా ఉంది.',
    'file.few': 'ఫైల్‌లో {n} ట్యాప్‌లు మాత్రమే ఉన్నాయి. ఒక సెకన్ విరామంతో, కనీసం 6 సార్లు, గట్టిగా ఫోన్ దగ్గర ట్యాప్ చేయండి.',
    'file.many': '{n} శబ్దాలు కనిపించాయి, అవి నమ్మడానికి చాలా ఎక్కువ. ట్యాప్‌లు మాత్రమే ఉన్న చిన్న క్లిప్ రికార్డ్ చేయండి.',
    'file.error': 'ఈ ఫైల్ నుండి శబ్దం చదవలేకపోయాను. MP4 వీడియో లేదా M4A, WAV, MP3 ఆడియో ప్రయత్నించండి.'
  });
  Object.assign(TE, {
    'lab.badWeights': 'బరువులు తనిఖీ చేయండి. గ్రాస్ టేర్ కంటే ఎక్కువగా ఉండాలి, గ్యాస్ సామర్థ్యాన్ని మించకూడదు.',
    'lab.badManual': 'మాన్యువల్ TakTak రీడింగ్ 0 నుండి 100% మధ్య ఉండాలి.',
    'lab.saved': 'సేవ్ అయింది. కొలిచిన ఖచ్చితత్వం కోసం క్రిందికి స్క్రోల్ చేయండి.',
    'lab.savedNoCyl': 'సిలిండర్ ID లేకుండా సేవ్ అయింది. ఈ పరీక్ష స్వతంత్ర ఆధారంగా లెక్కించబడేలా ID జోడించండి.',
    'lab.weightSaved': 'బరువు మాత్రమే రికార్డ్ సేవ్ అయింది. దానికి అంచనా లేదు, కాబట్టి ఖచ్చితత్వంలో లెక్కించబడదు.',
    'lab.manualSaved': 'మాన్యువల్ రికార్డ్ సేవ్ అయి, మాన్యువల్‌గా గుర్తించబడింది.',
    'lab.manualNoCyl': 'మాన్యువల్ రికార్డ్ సేవ్ అయింది. ఖచ్చితత్వంలో లెక్కించడానికి సిలిండర్ ID జోడించండి.',
    'cal.statusSaved': 'కాలిబ్రేషన్ సేవ్ అయింది: నిండిన యాంకర్ {full} ms, దాదాపు ఖాళీ {empty} ms (ఖాళీ క్లిప్ {pct}%). ఈ ఫోన్ మరియు ఈ గదికి వర్తిస్తుంది.',
    'cal.fullRead': 'నిండిన క్లిప్: {n} ట్యాప్‌లు చదవబడ్డాయి.',
    'cal.emptyRead': 'దాదాపు ఖాళీ క్లిప్: {n} ట్యాప్‌లు చదవబడ్డాయి.',
    'cal.saved': 'ఈ ఫోన్ కోసం కాలిబ్రేషన్ సేవ్ అయింది. కొత్త రీడింగ్‌లు దీన్ని ఉపయోగిస్తాయి.',
    'cal.cleared': 'కాలిబ్రేషన్ తొలగించబడింది. సాధారణ థ్రెషోల్డ్‌లు తిరిగి వచ్చాయి.',
    'cal.err.close': 'నిండిన మరియు దాదాపు ఖాళీ క్లిప్‌ల డికే టైమ్ చాలా దగ్గరగా ఉంది ({full} ms vs {empty} ms). దాదాపు ఖాళీ క్లిప్‌ను అడుగున ఉన్న ట్యాప్ బేస్‌కు దగ్గరగా ఉంచి, అడుగు నుండి పైకి క్రమంగా మళ్లీ రికార్డ్ చేయండి.',
    'scan.loading': 'ఆన్-డివైస్ టెక్స్ట్ రీడర్ లోడ్ అవుతోంది; కొంత సమయం పట్టవచ్చు.',
    'scan.saved': 'ఫోటో ఈ ఫోన్‌లో సేవ్ అయింది. కనిపించే కంపెనీ మరియు kg టెక్స్ట్ కోసం ఐచ్ఛిక లేబుల్ స్కాన్ నడపండి.',
    'scan.error': 'టెక్స్ట్ రీడర్ లోడ్/నడపలేకపోయాను. ఇంటర్నెట్ తనిఖీ చేయండి లేదా కంపెనీ, సామర్థ్యాన్ని మాన్యువల్‌గా ఎంచుకోండి.',
    'scan.applied': 'సూచన వర్తించబడింది. సిలిండర్ లేబుల్‌పై కంపెనీ మరియు నికర LPG సామర్థ్యాన్ని నిర్ధారించుకోండి.',
    'forecast.headOne': '≈ {n} రోజు గ్యాస్ మిగిలి ఉంది',
    'forecast.headMany': '≈ {n} రోజుల గ్యాస్ మిగిలి ఉంది',
    'forecast.empty': 'వినియోగం చాలా తక్కువ, ఇంకా అంచనా వేయలేము',
    'forecast.sub': '{empty} నాటికి ఖాళీ అయ్యే అవకాశం. {refill} నాటికి బుక్ చేయండి.',
    'forecast.book': '{date} నాటికి బుక్ చేయండి',
    'forecast.basisPrior': 'TakTak మీ వినియోగాన్ని నేర్చుకునే వరకు సాధారణ ఇంటి అంచనా.',
    'forecast.basisMixed': 'మీ చివరి {n} రీడింగ్‌లతో కలిపి.',
    'forecast.basisObserved': 'మీ {n} రీడింగ్‌ల వినియోగం ఆధారంగా.',
    'forecast.using': 'రోజుకు సుమారు {kg} కిలోలు ({pct}%/రోజు). విశ్వాసం: {conf}.',
    'forecast.lead': 'ఎన్ని రోజుల ముందు గుర్తు చేయాలి',
    'forecast.enable': 'రీఫిల్ హెచ్చరికలు ప్రారంభించండి',
    'forecast.last': 'ఈ ఫోన్‌లో {n} రీడింగ్(లు) సేవ్ అయ్యాయి. చివరిది: {pct}% {date}.',
    'forecast.reminder': 'రీఫిల్ గుర్తుచేసే',
    'forecast.dismiss': 'తదుపరి రీడింగ్ వరకు దాచండి',
    'forecast.notifyTitle': 'TakTak రీఫిల్ గుర్తుచేసే',
    'forecast.notifyBody': 'సుమారు {n} రోజుల గ్యాస్ మిగిలి ఉంది. {date} నాటికి బుక్ చేయండి.',
    'forecast.tooLow': 'వినియోగం చాలా తక్కువ, ఇంకా అంచనా వేయలేము.'
  });
  Object.assign(TE, {
    'acc.notMeasured': 'ఖచ్చితత్వం ఇంకా కొలవబడలేదు. సిలిండర్ IDతో తూకం వేసిన పరీక్షను నమోదు చేయండి.',
    'acc.notEstablished': 'ఖచ్చితత్వం నిర్ధారించబడలేదు: {why}.',
    'acc.noCyl': '{n} తూకం పరీక్ష(ల)కు సిలిండర్ ID లేదు',
    'acc.weightOnly': '{n} బరువు మాత్రమే రికార్డ్(ల)కు అంచనా లేదు',
    'acc.cylOne': 'సిలిండర్',
    'acc.cylMany': 'సిలిండర్లు',
    'acc.manual': ' ({n} మాన్యువల్)',
    'acc.leadProvisional': 'తాత్కాలికం: ',
    'acc.leadMeasured': 'కొలిచినది: ',
    'acc.lineMet': '{lead}MAE {mae} pp, {n} {cyl}{manual}; 90% పరీక్షలు ±{p90} pp లో. {note}',
    'acc.lineMissed': '{lead}MAE {mae} pp, {n} {cyl}{manual}. ±{tol} pp లక్ష్యం వెలుపల, కాబట్టి చెప్పకూడదు.',
    'acc.lineIns': 'ఖచ్చితత్వం నిర్ధారించబడలేదు: {need}లో {n} సిలిండర్లు. రీడింగ్‌ను అంచనాగా పరిగణించండి.',
    'acc.small': 'చిన్న నమూనా, హామీ కాదు.',
    'acc.target': 'లక్ష్యం చేరింది, హామీ కాదు.',
    'acc.headMet': 'లక్ష్యంలో',
    'acc.headMissed': 'లక్ష్యం వెలుపల',
    'acc.headIns': 'ఖచ్చితత్వం నిర్ధారించబడలేదు',
    'acc.grid.cyl': 'సిలిండర్లు',
    'acc.grid.labelled': 'లేబుల్ పరీక్షలు',
    'acc.grid.low': '25% కంటే తక్కువ',
    'acc.grid.mid': '25-75%',
    'acc.grid.high': '75% కంటే ఎక్కువ',
    'acc.grid.unlabelled': 'లేబుల్ లేని పరీక్షలు',
    'acc.grid.median': 'మధ్యస్థ లోపం',
    'acc.grid.bias': 'పక్షపాతం',
    'acc.grid.within': '±{tol} pp లో',
    'acc.grid.ci': 'MAE 95% CI',
    'acc.grid.provisional': 'తాత్కాలికం',
    'acc.grid.more': 'మరిన్ని సిలిండర్లు అవసరం',
    'acc.big.mae': 'MAE {mae} pp',
    'acc.big.ins': '{need}లో {n} సిలిండర్లు',
    'acc.big.none': 'ఇంకా కొలిచిన ఖచ్చితత్వం లేదు',
    'acc.notGuaranteed': 'కొలిచినది, హామీ కాదు.',
    'acc.warn.manual': '{total} ఖచ్చితత్వ పరీక్షలలో {n} మాన్యువల్‌గా నమోదు చేయబడ్డాయి; అసలు ఫీల్డ్ నోట్స్‌తో తనిఖీ చేయండి.',
    'acc.warn.range': 'చెప్పిన ± పరిధి {n} పరీక్షలలో {hits}లో మాత్రమే తూకం నిజాన్ని కలిగి ఉంది. దీన్ని రిజల్యూషన్ సూచనగా మాత్రమే పరిగణించండి.',
    'acc.warn.resolution': '{taps} ట్యాప్‌ల వద్ద ట్యాప్ రిజల్యూషన్ సుమారు ±{resolution} pp; ±{tol} pp లక్ష్యం కోసం ఇది చాలా తక్కువ.'
  });
  var HI = Object.assign({}, EN, {
    'sub': 'गैस खत्म होने से पहले जानें। सिलेंडर पर चम्मच से नीचे से ऊपर तक टैप करें।',
    'install': 'TakTak इंस्टॉल करें',
    'install.note': 'फोन के लिए तैयार ऐप प्रोटोटाइप। ब्राउज़र मेनू से इंस्टॉल करें।',
    'install.added': 'TakTak को होम स्क्रीन पर जोड़ें।',
    'install.installed': 'TakTak इस फोन पर इंस्टॉल है।',
    'setup.title': '1. आपका सिलेंडर',
    'brand.label': 'गैस कंपनी',
    'size.label': 'सिलेंडर का आकार (किलो)',
    'custom.label': 'नाममात्र LPG भराव क्षमता (किलो)',
    'otherbrand.label': 'कंपनी का नाम',
    'photo.cyl': 'सिलेंडर फोटो (वैकल्पिक)',
    'photo.spoon': 'चम्मच संदर्भ फोटो (वैकल्पिक)',
    'scan.btn': 'इस डिवाइस पर दिखने वाला लेबल पढ़ें',
    'scan.status': 'लेबल साफ हो तो वैकल्पिक फोटो टेक्स्ट स्कैन कंपनी या आकार सुझाता है; हमेशा पुष्टि करें।',
    'scan.apply': 'इन सुझावों का उपयोग करें',
    'setup.note': 'हर बार एक ही चम्मच (लकड़ी या स्टील, समान आकार) इस्तेमाल करें। क्षमता का मतलब शुद्ध LPG भराव किलो है, लीटर या सिलेंडर का टेयर/ग्रॉस वजन नहीं। एक स्थिर फोटो से अपारदर्शी स्टील सिलेंडर में बची गैस नहीं पता चलती।',
    'record.title': '2. रिकॉर्ड करने का तरीका चुनें',
    'record.video': 'वीडियो (कैमरा + आवाज़)',
    'record.upload': 'ऑडियो या वीडियो अपलोड करें',
    'record.note': 'वीडियो रिकॉर्डिंग चुनें, मौजूदा ऑडियो/वीडियो क्लिप अपलोड करें, या नीचे “टैप शुरू करें” से लाइव माइक्रोफोन इस्तेमाल करें। टैप नीचे से ऊपर, लगभग एक सेकंड के अंतर पर रिकॉर्ड करें; एक हिट के बाद आने वाले छोटे/बड़े/बड़े रिंगिंग शिखर एक ही टैप में जुड़ते हैं। सबसे साफ रिंग के लिए लाइव माइक्रोफोन या रिकॉर्डर ऐप ऑडियो बेहतर है - कैमरा ऐप आवाज़ को प्रोसेस करके रिंग छोटा कर सकते हैं।',
    'range.initial': 'सिलेंडर की ऊंचाई में',
    'msg.initial': 'शुरू करें दबाएं, फिर सिलेंडर के निचले हिस्से पर टैप करें।',
    'sim.tag': 'सिमुलेशन: काल्पनिक टैप, असली माप नहीं।',
    'start': 'टैप शुरू करें',
    'undo': 'आखिरी टैप हटाएं',
    'done': 'नतीजा पाएं',
    'reset': 'फिर से शुरू करें',
    'voice.label': 'आवाज़ मार्गदर्शन',
    'lang.off': 'बंद',
    'taps.label': 'प्रति परीक्षण टैप',
    'taps.note': 'स्टील बॉडी पर सीधे, बराबर दूरी (लगभग 3-4 सेमी) पर, नीचे से ऊपर टैप करें। एक ही चम्मच इस्तेमाल करें, फोन को सिलेंडर के पास रखें और कमरा शांत रखें।'
  });
  Object.assign(HI, {
    'lab.summary': 'वजन से मिलाएं (लैब लॉग)',
    'lab.note': 'परीक्षण के बाद सिलेंडर तौलें। गैस का वजन = ग्रॉस घटा कॉलर पर छपा खाली (टेयर) वजन। एक ही सिलेंडर पर दोहराए गए परीक्षण एक ही सिलेंडर माने जाते हैं, अलग सबूत नहीं; हर सिलेंडर को अपनी ID दें।',
    'lab.cyl': 'सिलेंडर ID',
    'lab.gross': 'ग्रॉस वजन (किलो)',
    'lab.tare': 'टेयर वजन (किलो)',
    'lab.net': 'गैस क्षमता (किलो)',
    'lab.save': 'यह परीक्षण वजन के साथ सेव करें',
    'lab.csv': 'CSV डाउनलोड',
    'lab.clear': 'साफ करें',
    'lab.manual': 'मैनुअल TakTak रीडिंग (%)',
    'lab.addmanual': 'रिकॉर्ड मैनुअल जोड़ें',
    'lab.note2': 'फील्ड परीक्षण या दूसरे फोन की रीडिंग के लिए। सिर्फ वजन वाले रिकॉर्ड में तुलना के लिए कोई अनुमान नहीं, इसलिए वह सेव/एक्सपोर्ट होता है पर सटीकता में नहीं गिना जाता। पंक्तियां app (यहां टैप), man (मैनुअल), wt (सिर्फ वजन) से चिह्नित होती हैं।',
    'cal.summary': 'इस फोन को कैलिब्रेट करें (दो क्लिप)',
    'cal.note': 'भरे सिलेंडर की एक क्लिप और लगभग खाली सिलेंडर की एक क्लिप, उसी फोन पर, लाइव में इस्तेमाल होने वाली उसी दूरी पर रिकॉर्ड करें। TakTak सामान्य थ्रेशोल्ड पर निर्भर रहने के बजाय इस फोन की भरी/खाली आवाज़ सीखता है। एक ही चम्मच और शांत कमरा इस्तेमाल करें।',
    'cal.full': 'भरे सिलेंडर की क्लिप',
    'cal.empty': 'लगभग खाली क्लिप',
    'cal.fill': 'खाली क्लिप भराव (%)',
    'cal.save': 'कैलिब्रेशन सेव करें',
    'cal.clear': 'कैलिब्रेशन हटाएं',
    'cal.none': 'कोई कैलिब्रेशन सेव नहीं। बिना कैलिब्रेशन की रीडिंग सामान्य भरी/धीमी थ्रेशोल्ड इस्तेमाल करती हैं।',
    'demo.summary': 'सिलेंडर के बिना डेमो',
    'demo.note': 'उसी डिटेक्टर से काल्पनिक टैप चलाता है, ऐप कैसे काम करता है देखने के लिए।',
    'demo.30': '30% भरा दिखाएं',
    'demo.70': '70% भरा दिखाएं',
    'demo.bad': 'अस्पष्ट टैप दिखाएं',
    'safety': 'गैस की गंध आए तो ऐप इस्तेमाल न करें। खिड़कियां खोलें, आग/स्विच से दूर रहें, बाहर जाएं और LPG आपातकालीन लाइन 1906 पर कॉल करें।',
    'footer': 'TakTak एक रिसर्च प्रोटोटाइप है, प्रमाणित गेज नहीं। रीडिंग तरल ऊंचाई का प्रयोगात्मक अनुमान है। ऑडियो और सिलेंडर फोटो इसी ब्राउज़र में प्रोसेस होते हैं, TakTak पर अपलोड नहीं होते। वैकल्पिक OCR इंजन/मॉडल पहली बार डाउनलोड करना पड़ता है, इसलिए फोटो टेक्स्ट स्कैन के लिए इंटरनेट चाहिए।',
    'aria.gauge': 'सिलेंडर गेज',
    'alt.cyl': 'सिलेंडर फोटो',
    'alt.spoon': 'चम्मच संदर्भ फोटो',
    'lang.ui': 'भाषा'
  });
  Object.assign(HI, {
    'msg.micBlocked': 'माइक्रोफोन ब्लॉक है। इस पेज के लिए माइक्रोफोन की अनुमति दें और फिर कोशिश करें।',
    'msg.listenFirst': 'सुन रहा हूं। सिलेंडर के निचले हिस्से पर टैप करें।',
    'msg.listenNext': 'सुन रहा हूं। अगली जगह थोड़ा ऊपर टैप करें।',
    'msg.tapFaint': 'यह टैप बहुत हल्का था। फोन पास लाएं या थोड़ा जोर से टैप करें।',
    'msg.tapClipped': 'यह टैप क्लिप हो गया लगता है। थोड़ा धीमे टैप करें या फोन पीछे करें।',
    'msg.allTaps': 'सभी {n} टैप रिकॉर्ड हो गए। नतीजा पाएं दबाएं।',
    'msg.tapProgress': '{total} में से {n} टैप रिकॉर्ड। ऊपर बढ़ें और फिर टैप करें।',
    'msg.tapUndo': 'आखिरी टैप हट गया। उस जगह फिर टैप करें।',
    'last.tap': 'आखिरी टैप: {hz} Hz पिच, {ms} ms रिंग',
    'result.noReading': 'कोई रीडिंग नहीं',
    'result.range': 'ऊंचाई में, लगभग {lo} से {hi}%',
    'result.conf.fullUniform': 'कैलिब्रेटेड भरे सिलेंडर की आवाज़ से मेल खाता है। वजन से पुष्टि करें।',
    'result.conf.anchorFull': 'इस फोन के भरे सिलेंडर कैलिब्रेशन से मेल खाता है। वजन से पुष्टि करें।',
    'result.conf.anchorEmpty': 'इस फोन के लगभग खाली कैलिब्रेशन ({pct}%) से मेल खाता है। वजन से पुष्टि करें।',
    'result.msg.fullUniform': 'पूरे सिलेंडर में एक जैसी लंबी रिंग - कैलिब्रेटेड FULL हस्ताक्षर से मेल।',
    'result.msg.anchorFull': 'सभी टैप सेव किए भरे सिलेंडर एंकर से मेल खाते हैं।',
    'result.msg.anchorEmpty': 'सभी टैप सेव किए लगभग खाली एंकर से मेल खाते हैं।',
    'result.boundary': 'गैस स्तर टैप {k} और टैप {k1} के बीच मिला{rev}।',
    'result.rev': ' (टैप ऊपर से नीचे; समायोजित)',
    'refusal.few': 'कम से कम 6 टैप चाहिए।',
    'refusal.level': 'उपयोगी टैप बहुत कम ({total} में से {n})। थोड़ा जोर से, एक सेकंड के अंतर पर टैप करें और दोहराएं।',
    'refusal.uniform': 'टैप ऊपर तक एक जैसे, लंबी खोखली रिंग के साथ हैं। सिलेंडर लगभग खाली हो तो ऐसा हो सकता है। वजन से पुष्टि करें।',
    'refusal.dull': 'सभी टैप धीमे और जल्दी रुकने वाले हैं, ऊंचाई में बदलाव नहीं। लाइव माइक्रोफोन से पूरी ऊंचाई नीचे से ऊपर टैप करें।',
    'refusal.weak': 'साफ आवाज़ सीमा नहीं मिली। इससे पता नहीं चलता कि सिलेंडर भरा है या खाली। बराबर दूरी पर टैप कर दोबारा करें या तौल से तुलना करें।',
    'refusal.anchorsWeak': 'टैप भरे और लगभग खाली एंकर के बीच हैं, पर साफ सीमा नहीं। पूरी ऊंचाई नीचे से ऊपर, एक सेकंड के अंतर पर टैप करें।',
    'file.reading': 'फाइल से आवाज़ पढ़ रहा हूं...',
    'file.clipped': 'यह रिकॉर्डिंग क्लिप हुई लगती है। फोन थोड़ा दूर रखकर या इनपुट स्तर घटाकर फिर रिकॉर्ड करें।',
    'file.silent': 'यह रिकॉर्डिंग शांत या विश्लेषण के लिए बहुत धीमी है।',
    'file.few': 'फाइल में सिर्फ {n} टैप मिले। एक सेकंड के अंतर पर, कम से कम 6 बार, जोर से फोन के पास टैप करें।',
    'file.many': '{n} संभावित आवाज़ें मिलीं, जो भरोसे के लिए बहुत ज्यादा हैं। सिर्फ टैप वाली छोटी क्लिप रिकॉर्ड करें।',
    'file.error': 'इस फाइल से आवाज़ नहीं पढ़ सका। MP4 वीडियो या M4A, WAV, MP3 ऑडियो आजमाएं।'
  });
  Object.assign(HI, {
    'lab.badWeights': 'वजन जांचें। ग्रॉस टेयर से ज्यादा हो और गैस क्षमता से न बढ़े।',
    'lab.badManual': 'मैनुअल TakTak रीडिंग 0 से 100% के बीच होनी चाहिए।',
    'lab.saved': 'सेव हो गया। मापी गई सटीकता के लिए नीचे स्क्रॉल करें।',
    'lab.savedNoCyl': 'सिलेंडर ID के बिना सेव हुआ। इसे स्वतंत्र सबूत गिनने के लिए ID जोड़ें।',
    'lab.weightSaved': 'सिर्फ वजन वाला रिकॉर्ड सेव हुआ। इसमें कोई अनुमान नहीं, इसलिए सटीकता में नहीं गिना जाता।',
    'lab.manualSaved': 'मैनुअल रिकॉर्ड सेव हुआ और मैनुअल के रूप में चिह्नित है।',
    'lab.manualNoCyl': 'मैनुअल रिकॉर्ड सेव हुआ। सटीकता में गिनने के लिए सिलेंडर ID जोड़ें।',
    'cal.statusSaved': 'कैलिब्रेशन सेव: भरा एंकर {full} ms, लगभग खाली {empty} ms (खाली क्लिप {pct}%). इस फोन और इस कमरे पर लागू।',
    'cal.fullRead': 'भरी क्लिप: {n} टैप पढ़े गए।',
    'cal.emptyRead': 'लगभग खाली क्लिप: {n} टैप पढ़े गए।',
    'cal.saved': 'इस फोन के लिए कैलिब्रेशन सेव हुआ। नई रीडिंग इसे इस्तेमाल करेंगी।',
    'cal.cleared': 'कैलिब्रेशन हट गया। सामान्य थ्रेशोल्ड वापस हैं।',
    'cal.err.close': 'भरी और लगभग खाली क्लिप का डिके समय बहुत करीब है ({full} ms vs {empty} ms). लगभग खाली क्लिप फिर रिकॉर्ड करें, सबसे नीचे का टैप बेस के पास रखें और नीचे से ऊपर क्रम में टैप करें।',
    'scan.loading': 'ऑन-डिवाइस टेक्स्ट रीडर लोड हो रहा है; थोड़ा समय लग सकता है।',
    'scan.saved': 'फोटो इस फोन पर सेव हुई। दिखने वाली कंपनी और kg टेक्स्ट के लिए वैकल्पिक लेबल स्कैन चलाएं।',
    'scan.error': 'टेक्स्ट रीडर लोड/चल नहीं सका। इंटरनेट जांचें या कंपनी और क्षमता मैनुअल चुनें।',
    'scan.applied': 'सुझाव लागू हुआ। सिलेंडर लेबल पर कंपनी और शुद्ध LPG क्षमता की पुष्टि करें।',
    'forecast.headOne': '≈ {n} दिन की गैस बची',
    'forecast.headMany': '≈ {n} दिन की गैस बची',
    'forecast.empty': 'खपत बहुत कम, अभी अनुमान नहीं',
    'forecast.sub': '{empty} के आसपास खाली हो सकता है। {refill} तक बुक करें।',
    'forecast.book': '{date} तक बुक करें',
    'forecast.basisPrior': 'TakTak आपकी खपत सीखने तक सामान्य घर का अनुमान।',
    'forecast.basisMixed': 'आपकी पिछली {n} रीडिंग के साथ मिलाकर।',
    'forecast.basisObserved': 'आपकी {n} रीडिंग की खपत के आधार पर।',
    'forecast.using': 'रोज लगभग {kg} किलो ({pct}%/दिन). भरोसा: {conf}.',
    'forecast.lead': 'कितने दिन पहले याद दिलाएं',
    'forecast.enable': 'रीफिल अलर्ट चालू करें',
    'forecast.last': 'इस फोन पर {n} रीडिंग सेव। आखिरी: {pct}% {date}.',
    'forecast.reminder': 'रीफिल याददेहानी',
    'forecast.dismiss': 'अगली रीडिंग तक छिपाएं',
    'forecast.notifyTitle': 'TakTak रीफिल याददेहानी',
    'forecast.notifyBody': 'लगभग {n} दिन की गैस बची है। {date} तक बुक करें।',
    'forecast.tooLow': 'खपत बहुत कम, अभी अनुमान नहीं।'
  });
  Object.assign(HI, {
    'acc.notMeasured': 'सटीकता अभी मापी नहीं गई। सिलेंडर ID के साथ तौला परीक्षण दर्ज करें।',
    'acc.notEstablished': 'सटीकता स्थापित नहीं: {why}.',
    'acc.noCyl': '{n} तौले परीक्षणों में सिलेंडर ID नहीं',
    'acc.weightOnly': '{n} सिर्फ-वजन रिकॉर्ड में कोई अनुमान नहीं',
    'acc.cylOne': 'सिलेंडर',
    'acc.cylMany': 'सिलेंडर',
    'acc.manual': ' ({n} मैनुअल)',
    'acc.leadProvisional': 'अस्थायी: ',
    'acc.leadMeasured': 'मापा गया: ',
    'acc.lineMet': '{lead}MAE {mae} pp, {n} {cyl}{manual}; 90% परीक्षण ±{p90} pp में. {note}',
    'acc.lineMissed': '{lead}MAE {mae} pp, {n} {cyl}{manual}. ±{tol} pp लक्ष्य से बाहर, इसलिए दावा न करें।',
    'acc.lineIns': 'सटीकता स्थापित नहीं: {need} में से {n} सिलेंडर। रीडिंग को अनुमान मानें।',
    'acc.small': 'छोटा नमूना, गारंटी नहीं।',
    'acc.target': 'लक्ष्य पूरा, गारंटी नहीं।',
    'acc.headMet': 'लक्ष्य के अंदर',
    'acc.headMissed': 'लक्ष्य से बाहर',
    'acc.headIns': 'सटीकता स्थापित नहीं',
    'acc.grid.cyl': 'सिलेंडर',
    'acc.grid.labelled': 'लेबल वाले परीक्षण',
    'acc.grid.low': '25% से कम',
    'acc.grid.mid': '25-75%',
    'acc.grid.high': '75% से ज्यादा',
    'acc.grid.unlabelled': 'बिना लेबल परीक्षण',
    'acc.grid.median': 'माध्यिका त्रुटि',
    'acc.grid.bias': 'पूर्वाग्रह',
    'acc.grid.within': '±{tol} pp में',
    'acc.grid.ci': 'MAE का 95% CI',
    'acc.grid.provisional': 'अस्थायी',
    'acc.grid.more': 'और सिलेंडर चाहिए',
    'acc.big.mae': 'MAE {mae} pp',
    'acc.big.ins': '{need} में से {n} सिलेंडर',
    'acc.big.none': 'अभी कोई मापी सटीकता नहीं',
    'acc.notGuaranteed': 'मापा गया, गारंटी नहीं।',
    'acc.warn.manual': '{total} सटीकता परीक्षणों में से {n} मैनुअल दर्ज हैं; मूल फील्ड नोट्स से जांचें।',
    'acc.warn.range': 'बताई ± रेंज {n} में से सिर्फ {hits} परीक्षणों में तौल के सच को कवर करती है। इसे रिज़ॉल्यूशन संकेत मानें, भरोसा अंतराल नहीं।',
    'acc.warn.resolution': '{taps} टैप पर टैप रिज़ॉल्यूशन लगभग ±{resolution} pp; ±{tol} pp लक्ष्य के लिए बहुत कम जगह बचती है।'
  });
  Object.assign(EN, { 'app.title': 'TakTak gas gauge' });
  Object.assign(TE, { 'app.title': 'TakTak గ్యాస్ గేజ్' });
  Object.assign(HI, { 'app.title': 'TakTak गैस गेज' });

  Object.assign(EN, {
    'result.conf.high': 'Clear change in sound',
    'result.conf.fair': 'Fair confidence. Repeat once to confirm.',
    'lab.grid.src': 'Src', 'lab.grid.weight': 'Weight', 'lab.grid.error': 'Error'
  });
  Object.assign(TE, {
    'result.conf.high': 'స్పష్టమైన శబ్ద మార్పు',
    'result.conf.fair': 'సాధారణ విశ్వాసం. నిర్ధారించడానికి ఒకసారి మళ్లీ చేయండి.',
    'lab.grid.src': 'మూలం', 'lab.grid.weight': 'బరువు', 'lab.grid.error': 'లోపం'
  });
  Object.assign(HI, {
    'result.conf.high': 'आवाज़ में साफ बदलाव',
    'result.conf.fair': 'सामान्य भरोसा। पुष्टि के लिए एक बार दोहराएं।',
    'lab.grid.src': 'स्रोत', 'lab.grid.weight': 'वजन', 'lab.grid.error': 'त्रुटि'
  });
  Object.assign(EN, {
    'scan.confirm': 'OCR is only a label-reading suggestion; check the cylinder and confirm before using it.',
    'cal.clipHard': 'That clip is hard-clipped. Record again a little farther away.',
    'cal.clipSilent': 'That clip is silent or too quiet.',
    'cal.clipFew': 'Found only {n} taps. Tap at least 6 times, about one second apart.',
    'cal.err.same': 'The full and near-empty clips sound too similar. Record a clear full cylinder and a clearly empty one, on this phone.',
    'cal.err.few': 'Need at least 6 usable taps in each clip.',
    'conf.low': 'low', 'conf.medium': 'medium', 'conf.high': 'high'
  });
  Object.assign(TE, {
    'scan.confirm': 'OCR కేవలం లేబుల్ చదవడానికి సూచన మాత్రమే; ఉపయోగించే ముందు సిలిండర్‌ను తనిఖీ చేసి నిర్ధారించండి.',
    'cal.clipHard': 'ఆ క్లిప్ క్లిప్ అయింది. కొంచెం దూరంగా మళ్లీ రికార్డ్ చేయండి.',
    'cal.clipSilent': 'ఆ క్లిప్ నిశ్శబ్దంగా లేదా చాలా నిమ్నంగా ఉంది.',
    'cal.clipFew': '{n} ట్యాప్‌లు మాత్రమే కనిపించాయి. ఒక సెకన్ విరామంతో కనీసం 6 సార్లు ట్యాప్ చేయండి.',
    'cal.err.same': 'నిండిన మరియు దాదాపు ఖాళీ క్లిప్‌లు చాలా సమానంగా ఉన్నాయి. ఈ ఫోన్‌లో స్పష్టమైన నిండిన మరియు ఖాళీ సిలిండర్‌లను రికార్డ్ చేయండి.',
    'cal.err.few': 'ప్రతి క్లిప్‌లో కనీసం 6 ఉపయోగించదగిన ట్యాప్‌లు అవసరం.',
    'conf.low': 'తక్కువ', 'conf.medium': 'మధ్యస్థం', 'conf.high': 'అధికం'
  });
  Object.assign(HI, {
    'scan.confirm': 'OCR सिर्फ लेबल पढ़ने का सुझाव है; इस्तेमाल से पहले सिलेंडर जांचें और पुष्टि करें।',
    'cal.clipHard': 'यह क्लिप हार्ड-क्लिप हुई है। थोड़ा दूर से फिर रिकॉर्ड करें।',
    'cal.clipSilent': 'यह क्लिप शांत या बहुत धीमी है।',
    'cal.clipFew': 'सिर्फ {n} टैप मिले। एक सेकंड के अंतर पर कम से कम 6 बार टैप करें।',
    'cal.err.same': 'भरी और लगभग खाली क्लिप बहुत समान लगती हैं। इस फोन पर साफ भरा और साफ खाली सिलेंडर रिकॉर्ड करें।',
    'cal.err.few': 'हर क्लिप में कम से कम 6 उपयोगी टैप चाहिए।',
    'conf.low': 'कम', 'conf.medium': 'मध्यम', 'conf.high': 'ज्यादा'
  });
  Object.assign(EN, {
    'acc.detail': 'MAE {mae} pp over {n} tests. {within}/{n} within ±{tol} pp; 90th percentile error ±{p90} pp. Coverage: {low} low, {mid} mid, {high} high.',
    'acc.detailIns': 'Cylinders: {n}. Labelled tests: {labelled}. Need at least {need} cylinders, with {band} in each fill band.'
  });
  Object.assign(TE, {
    'acc.detail': 'MAE {mae} pp, {n} పరీక్షలలో. ±{tol} pp లో {within}/{n}; 90వ శాతం లోపం ±{p90} pp. కవరేజ్: {low} తక్కువ, {mid} మధ్య, {high} ఎక్కువ.',
    'acc.detailIns': 'సిలిండర్లు: {n}. లేబుల్ పరీక్షలు: {labelled}. కనీసం {need} సిలిండర్లు, ప్రతి భర్తీ బ్యాండ్‌లో {band} అవసరం.'
  });
  Object.assign(HI, {
    'acc.detail': 'MAE {mae} pp, {n} परीक्षणों में. ±{tol} pp में {within}/{n}; 90वां प्रतिशतक त्रुटि ±{p90} pp. कवरेज: {low} कम, {mid} मध्य, {high} ज्यादा.',
    'acc.detailIns': 'सिलेंडर: {n}. लेबल वाले परीक्षण: {labelled}. कम से कम {need} सिलेंडर चाहिए, हर भराव बैंड में {band}.'
  });
  Object.assign(EN, {
    'brand.other': 'Other / local supplier',
    'size.2': '2 kg (portable / FTL)', 'size.4': '4 kg (mini domestic)', 'size.5': '5 kg (small / FTL)',
    'size.10': '10 kg (composite, select products)', 'size.12': '12 kg (domestic, select suppliers)',
    'size.14.2': '14.2 kg (standard home)', 'size.17': '17 kg (commercial, select supplier)',
    'size.47.5': '47.5 kg (commercial / large)', 'size.425': '425 kg (jumbo / industrial)',
    'size.other': 'Other — enter kg'
  });
  Object.assign(TE, {
    'brand.other': 'ఇతర / స్థానిక సరఫరాదారు',
    'size.2': '2 కిలోలు (పోర్టబుల్ / FTL)', 'size.4': '4 కిలోలు (మినీ ఇంటి)', 'size.5': '5 కిలోలు (చిన్న / FTL)',
    'size.10': '10 కిలోలు (కాంపోజిట్, కొన్ని ఉత్పత్తులు)', 'size.12': '12 కిలోలు (ఇంటి, కొన్ని సరఫరాదారులు)',
    'size.14.2': '14.2 కిలోలు (సాధారణ ఇల్లు)', 'size.17': '17 కిలోలు (వాణిజ్య, కొన్ని సరఫరాదారు)',
    'size.47.5': '47.5 కిలోలు (వాణిజ్య / పెద్ద)', 'size.425': '425 కిలోలు (జంబో / పరిశ్రమ)',
    'size.other': 'ఇతర — కిలోలు నమోదు చేయండి'
  });
  Object.assign(HI, {
    'brand.other': 'अन्य / स्थानीय सप्लायर',
    'size.2': '2 किलो (पोर्टेबल / FTL)', 'size.4': '4 किलो (मिनी घरेलू)', 'size.5': '5 किलो (छोटा / FTL)',
    'size.10': '10 किलो (कंपोजिट, कुछ उत्पाद)', 'size.12': '12 किलो (घरेलू, कुछ सप्लायर)',
    'size.14.2': '14.2 किलो (सामान्य घर)', 'size.17': '17 किलो (कमर्शियल, कुछ सप्लायर)',
    'size.47.5': '47.5 किलो (कमर्शियल / बड़ा)', 'size.425': '425 किलो (जंबो / औद्योगिक)',
    'size.other': 'अन्य — किलो दर्ज करें'
  });
  Object.assign(EN, { 'voice.unavailable': 'Voice guidance is not available in this browser. The on-screen text still works.' });
  Object.assign(TE, { 'voice.unavailable': 'ఈ బ్రౌజర్‌లో వాయిస్ మార్గదర్శనం అందుబాటులో లేదు. స్క్రీన్ టెక్స్ట్ పనిచేస్తుంది.' });
  Object.assign(HI, { 'voice.unavailable': 'इस ब्राउज़र में आवाज़ मार्गदर्शन उपलब्ध नहीं। स्क्रीन टेक्स्ट काम करता है।' });
  Object.assign(EN, { 'size.portable': 'Portable and household', 'size.commercial': 'Commercial and industrial' });
  Object.assign(TE, { 'size.portable': 'పోర్టబుల్ మరియు ఇంటి', 'size.commercial': 'వాణిజ్య మరియు పరిశ్రమ' });
  Object.assign(HI, { 'size.portable': 'पोर्टेबल और घरेलू', 'size.commercial': 'कमर्शियल और औद्योगिक' });
  Object.assign(EN, {
    'cal.force': 'Use close anchors anyway (I confirmed the near-empty fill)',
    'cal.statusClose': 'Calibration saved with close anchors: full {full} ms, near-empty {empty} ms (empty {pct}%). Readings snap to full or near-empty; intermediate percentages are not validated.',
    'result.conf.anchorFullClose': 'Close anchors: matches full. Treat as a two-state match, not a measured percentage.',
    'result.conf.anchorEmptyClose': 'Close anchors: matches near-empty ({pct}%). Treat as a two-state match, not a measured percentage.',
    'result.msg.anchorFullClose': 'The median tap matches the full anchor. The full and near-empty anchors are close, so this is a two-state match, not a measured percentage.',
    'result.msg.anchorEmptyClose': 'The median tap matches the near-empty anchor. The full and near-empty anchors are close, so this is a two-state match, not a measured percentage.'
  });
  Object.assign(TE, {
    'cal.force': 'దగ్గరి యాంకర్‌లను అయినా ఉపయోగించండి (దాదాపు ఖాళీ నింపును నిర్ధారించాను)',
    'cal.statusClose': 'దగ్గరి యాంకర్‌లతో కాలిబ్రేషన్ సేవ్ అయింది: నిండిన {full} ms, దాదాపు ఖాళీ {empty} ms (ఖాళీ {pct}%). రీడింగ్‌లు నిండిన లేదా దాదాపు ఖాళీకి స్నాప్ అవుతాయి; మధ్యస్థ శాతాలు ధృవీకరించబడలేదు.',
    'result.conf.anchorFullClose': 'దగ్గరి యాంకర్‌లు: నిండిన దానితో సరిపోతుంది. దీన్ని రెండు-స్థితి మ్యాచ్‌గా పరిగణించండి, కొలిచిన శాతంగా కాదు.',
    'result.conf.anchorEmptyClose': 'దగ్గరి యాంకర్‌లు: దాదాపు ఖాళీ ({pct}%)తో సరిపోతుంది. దీన్ని రెండు-స్థితి మ్యాచ్‌గా పరిగణించండి, కొలిచిన శాతంగా కాదు.',
    'result.msg.anchorFullClose': 'మధ్యస్థ ట్యాప్ నిండిన యాంకర్‌తో సరిపోతుంది. యాంకర్‌లు దగ్గరగా ఉన్నాయి, కాబట్టి ఇది రెండు-స్థితి మ్యాచ్, కొలిచిన శాతం కాదు.',
    'result.msg.anchorEmptyClose': 'మధ్యస్థ ట్యాప్ దాదాపు ఖాళీ యాంకర్‌తో సరిపోతుంది. యాంకర్‌లు దగ్గరగా ఉన్నాయి, కాబట్టి ఇది రెండు-స్థితి మ్యాచ్, కొలిచిన శాతం కాదు.'
  });
  Object.assign(HI, {
    'cal.force': 'करीबी एंकर फिर भी इस्तेमाल करें (मैंने लगभग खाली भराव की पुष्टि की)',
    'cal.statusClose': 'करीबी एंकर के साथ कैलिब्रेशन सेव: भरा {full} ms, लगभग खाली {empty} ms (खाली {pct}%). रीडिंग भरे या लगभग खाली पर स्नैप होती है; बीच के प्रतिशत मान्य नहीं हैं।',
    'result.conf.anchorFullClose': 'करीबी एंकर: भरे से मेल। इसे दो-स्थिति मैच मानें, मापा प्रतिशत नहीं।',
    'result.conf.anchorEmptyClose': 'करीबी एंकर: लगभग खाली ({pct}%) से मेल। इसे दो-स्थिति मैच मानें, मापा प्रतिशत नहीं।',
    'result.msg.anchorFullClose': 'माध्यिका टैप भरे एंकर से मेल खाता है। एंकर करीब हैं, इसलिए यह दो-स्थिति मैच है, मापा प्रतिशत नहीं।',
    'result.msg.anchorEmptyClose': 'माध्यिका टैप लगभग खाली एंकर से मेल खाता है। एंकर करीब हैं, इसलिए यह दो-स्थिति मैच है, मापा प्रतिशत नहीं।'
  });
  Object.assign(EN, {
    'btn.stop': 'Stop listening',
    'btn.resume': 'Resume tapping',
    'lab.confirmClear': 'Delete all saved lab tests?',
    'scan.lowConfidence': 'The label was not clear enough to suggest a value.',
    'scan.companyPossible': 'Possible company: {brand}.',
    'scan.companyUnknown': 'Company not confidently recognized.',
    'scan.sizePossible': 'Possible nominal LPG capacity: {size} kg. Confirm this is not a tare/gross marking.',
    'scan.kgRaw': 'Read kg text ({list} kg), but could not safely tell whether it is net LPG capacity or tare/gross weight.',
    'scan.noSize': 'No clear nominal LPG capacity found.',
    'result.conf.referenceEmpty': 'Matches the supplied near-empty reference. Not a measured percentage.',
    'result.msg.referenceEmpty': 'These taps match the near-empty reference supplied with TakTak. The 10% label is owner-confirmed, not weighed. Treat this as a reference match, not a measured percentage.'
  });
  Object.assign(TE, {
    'btn.stop': 'వినడం ఆపండి',
    'btn.resume': 'తట్టడం కొనసాగించండి',
    'lab.confirmClear': 'సేవ్ చేసిన అన్ని ల్యాబ్ పరీక్షలను తొలగించాలా?',
    'scan.lowConfidence': 'విలువను సూచించడానికి లేబుల్ స్పష్టంగా లేదు.',
    'scan.companyPossible': 'సంభావ్య కంపెనీ: {brand}.',
    'scan.companyUnknown': 'కంపెనీ నిశ్చయంగా గుర్తించబడలేదు.',
    'scan.sizePossible': 'సంభావ్య నామమాత్ర LPG సామర్థ్యం: {size} కిలోలు. ఇది టేర్/గ్రాస్ మార్కింగ్ కాదని నిర్ధారించండి.',
    'scan.kgRaw': 'కిలోల టెక్స్ట్ చదవబడింది ({list} కిలోలు), కానీ ఇది నికర LPG సామర్థ్యమా లేదా టేర్/గ్రాస్ బరువా అని సురక్షితంగా చెప్పలేము.',
    'scan.noSize': 'స్పష్టమైన నామమాత్ర LPG సామర్థ్యం కనబడలేదు.',
    'result.conf.referenceEmpty': 'ఇచ్చిన దాదాపు-ఖాళీ సూచనకు సరిపోతుంది. ఇది కొలిచిన శాతం కాదు.',
    'result.msg.referenceEmpty': 'ఈ ట్యాప్లు TakTakతో ఇచ్చిన దాదాపు-ఖాళీ సూచనకు సరిపోతాయి. 10% లేబుల్ యజమాని నిర్ధారించినది, తూకం వేసినది కాదు. దీన్ని సూచన మ్యాచ్గా చూడండి, కొలిచిన శాతంగా కాదు.'
  });
  Object.assign(HI, {
    'btn.stop': 'सुनना बंद करें',
    'btn.resume': 'टैप जारी रखें',
    'lab.confirmClear': 'सभी सहेजे गए लैब टेस्ट हटाएं?',
    'scan.lowConfidence': 'मान सुझाने के लिए लेबल पर्याप्त स्पष्ट नहीं था।',
    'scan.companyPossible': 'संभावित कंपनी: {brand}.',
    'scan.companyUnknown': 'कंपनी भरोसे से पहचानी नहीं गई।',
    'scan.sizePossible': 'संभावित नाममात्र LPG क्षमता: {size} किग्रा. पुष्टि करें कि यह टेयर/ग्रॉस अंकन नहीं है।',
    'scan.kgRaw': 'किग्रा टेक्स्ट पढ़ा गया ({list} किग्रा), लेकिन यह शुद्ध LPG क्षमता है या टेयर/ग्रॉस वजन, सुरक्षित रूप से नहीं बता सके।',
    'scan.noSize': 'कोई स्पष्ट नाममात्र LPG क्षमता नहीं मिली।',
    'result.conf.referenceEmpty': 'दिए गए लगभग-खाली संदर्भ से मेल खाता है। यह मापा प्रतिशत नहीं है।',
    'result.msg.referenceEmpty': 'ये टैप TakTak के साथ दिए गए लगभग-खाली संदर्भ से मेल खाते हैं। 10% लेबल मालिक-पुष्ट है, तौला हुआ नहीं। इसे संदर्भ मैच मानें, मापा प्रतिशत नहीं।'
  });
  var STRINGS = { en: EN, te: TE, hi: HI };
  var STATIC = {}, BY_TEXT = { en: {}, te: {}, hi: {} };
  Object.keys(EN).forEach(function (k) {
    STATIC[EN[k]] = k;
    ['en', 'te', 'hi'].forEach(function (l) {
      var v = STRINGS[l][k];
      if (v != null && v !== '') BY_TEXT[l][v] = k;
    });
  });
  function keyFor(text) { return BY_TEXT.en[text] || BY_TEXT.te[text] || BY_TEXT.hi[text] || null; }

  var langOverride = null;

  function currentLang() {
    if (langOverride && STRINGS[langOverride]) return langOverride;
    var saved = null;
    try { saved = localStorage.getItem('tt_lang'); } catch (e) {}
    if (saved && STRINGS[saved]) return saved;
    var langs = (typeof navigator !== 'undefined' && navigator.languages) || [];
    for (var i = 0; i < langs.length; i++) {
      var l = String(langs[i]).slice(0, 2).toLowerCase();
      if (STRINGS[l]) return l;
    }
    return 'en';
  }

  function t(key, params) {
    var lang = currentLang();
    var table = STRINGS[lang] || EN;
    var s = table[key];
    if (s == null) s = EN[key];
    if (s == null) return key;
    if (params) s = s.replace(/\{(\w+)\}/g, function (m, k) {
      return params[k] == null ? m : String(params[k]);
    });
    return s;
  }

  function translateText(text, lang) {
    var key = keyFor(text);
    return key ? (STRINGS[lang] || EN)[key] || EN[key] : null;
  }

  function walk(node, lang) {
    if (node.nodeType === 3) {
      var raw = node.nodeValue;
      var trimmed = raw.trim();
      if (!trimmed) return;
      var done = translateText(trimmed, lang);
      if (done != null) {
        var lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
        node.nodeValue = lead + done + trail;
      }
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase();
    if (tag === 'script' || tag === 'style' || tag === 'textarea' || node.hasAttribute('data-i18n-skip')) return;
    for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i], lang);
    if (node.hasAttribute('placeholder')) {
      var ph = node.getAttribute('placeholder');
      var phKey = keyFor(ph);
      if (phKey) node.setAttribute('placeholder', (STRINGS[lang] || EN)[phKey] || EN[phKey]);
    }
    if (node.hasAttribute('aria-label')) {
      var al = node.getAttribute('aria-label');
      var alKey = keyFor(al);
      if (alKey) node.setAttribute('aria-label', (STRINGS[lang] || EN)[alKey] || EN[alKey]);
    }
    if (node.hasAttribute('alt')) {
      var alt = node.getAttribute('alt');
      var altKey = keyFor(alt);
      if (altKey) node.setAttribute('alt', (STRINGS[lang] || EN)[altKey] || EN[altKey]);
    }
    if (tag === 'optgroup' && node.hasAttribute('label')) {
      var lb = node.getAttribute('label');
      var lbKey = keyFor(lb);
      if (lbKey) node.setAttribute('label', (STRINGS[lang] || EN)[lbKey] || EN[lbKey]);
    }
  }

  function applyLang() {
    var lang = currentLang();
    if (typeof document === 'undefined') return lang;
    document.documentElement.lang = lang;
    var title = EN['app.title'];
    if (title) document.title = (STRINGS[lang] || EN)['app.title'] || title;
    walk(document.body, lang);
    var sel = document.getElementById('uilang');
    if (sel) sel.value = lang;
    var voice = document.getElementById('lang');
    if (voice && voice.value !== 'off') voice.value = lang;
    ['renderForecast', 'renderLab', 'updateAccuracyLine', 'drawDots', 'buttons', 'calStatus', 'thumbs'].forEach(function (fn) {
      try { if (typeof window[fn] === 'function') window[fn](); } catch (e) {}
    });
    try { if (typeof window.__ttScan === 'function') window.__ttScan(); } catch (e) {}
    try { if (typeof window.showResult === 'function' && window.S && window.S.last) window.showResult(window.S.last); } catch (e) {}
    try {
      if (window.S && window.S.taps && window.S.taps.length) {
        var f = window.S.taps[window.S.taps.length - 1], el = document.getElementById('last');
        if (el) el.textContent = t('last.tap', { hz: Math.round(f.peakHz), ms: Math.round(f.decayMs) });
      }
    } catch (e) {}
    return lang;
  }

  function setLang(lang) {
    if (!STRINGS[lang]) lang = 'en';
    langOverride = lang;
    try { localStorage.setItem('tt_lang', lang); } catch (e) {}
    return applyLang();
  }

  var api = { t: t, applyLang: applyLang, setLang: setLang, currentLang: currentLang, STRINGS: STRINGS, STATIC: STATIC };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TakTakI18n = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyLang);
    else applyLang();
  }
})(typeof self !== 'undefined' ? self : this);
