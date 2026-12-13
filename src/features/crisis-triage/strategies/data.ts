/**
 * @module features/crisis-triage/strategies/data
 * Domain rule definitions for all six real-world emergency categories in English, Hindi, and Kannada.
 */

import type { CrisisStrategy } from './types.js';

export const CRISIS_STRATEGIES: readonly CrisisStrategy[] = [
  {
    category: 'road_accident',
    baseSeverity: 68,
    keywords: [
      'accident',
      'crash',
      'collision',
      'highway',
      'nh-',
      'bike',
      'car',
      'truck',
      'bus',
      'hit',
      'overturned',
      'road',
      'durghatna',
      'takkar',
    ],
    escalationKeywords: [
      'unconscious',
      'bleeding',
      'trapped',
      'fire',
      'fuel',
      'head injury',
      'pinned',
    ],
    label: {
      en: 'Road Accident',
      hi: 'सड़क दुर्घटना',
      kn: 'ರಸ್ತೆ ಅಪಘಾತ',
    },
    defaultHeadline: {
      en: 'Road collision reported — immediate trauma & traffic triage required',
      hi: 'सड़क दुर्घटना की सूचना — तुरंत ट्रॉमा व यातायात सहायता आवश्यक',
      kn: 'ರಸ್ತೆ ಅಪಘಾತ ವರದಿ — ತಕ್ಷಣದ ವೈದ್ಯಕೀಯ ಮತ್ತು ಸಂಚಾರ ನೆರವು ಅಗತ್ಯ',
    },
    missingProbes: [
      {
        id: 'highway-marker',
        signalRegex: /\b(km|highway|nh-?\d+|flyover|junction|toll|circle|road|near|opposite)\b/i,
        question: {
          en: 'What is the nearest highway km marker, toll plaza, or flyover landmark?',
          hi: 'निकटतम किलोमीटर पत्थर, टोल प्लाजा या फ्लाईओवर कौन सा है?',
          kn: 'ಹತ್ತಿರದ ಹೆದ್ದಾರಿ ಕಿ.ಮೀ ಗುರುತು, ಟೋಲ್ ಅಥವಾ ಫ್ಲೈಓವರ್ ಯಾವುದು?',
        },
        whyItMatters: {
          en: 'Divided highways require exact carriage-way direction so ambulances do not overshoot.',
          hi: 'एम्बुलेंस को गलत दिशा में जाने से रोकने के लिए सटीक लेन जरूरी है।',
          kn: 'ಆಂಬ್ಯುಲೆನ್ಸ್ ತಪ್ಪು ದಾರಿಯಲ್ಲಿ ಹೋಗದಂತೆ ನಿಖರ ದಿಕ್ಕು ಅಗತ್ಯ.',
        },
      },
      {
        id: 'victim-consciousness',
        signalRegex: /\b(conscious|breathing|talking|responsive|unconscious|bleeding)\b/i,
        question: {
          en: 'Are the injured persons conscious, breathing, or actively bleeding?',
          hi: 'क्या घायल व्यक्ति होश में हैं, सांस ले रहे हैं, या रक्तस्राव हो रहा है?',
          kn: 'ಗಾಯಗೊಂಡವರು ಪ್ರಜ್ಞೆಯಲ್ಲಿದ್ದಾರೆಯೇ, ಉಸಿರಾಡುತ್ತಿದ್ದಾರೆಯೇ ಅಥವಾ ರಕ್ತಸ್ರಾವವಾಗುತ್ತಿದೆಯೇ?',
        },
        whyItMatters: {
          en: 'Determines whether an Advanced Life Support (ALS) trauma unit is dispatched immediately.',
          hi: 'तय करता है कि एडवांस्ड लाइफ सपोर्ट (ALS) एम्बुलेंस भेजनी है या नहीं।',
          kn: 'ತೀವ್ರ ನಿಗಾ (ALS) ಆಂಬ್ಯುಲೆನ್ಸ್ ತಕ್ಷಣ ಕಳುಹಿಸಬೇಕೇ ಎಂದು ನಿರ್ಧರಿಸುತ್ತದೆ.',
        },
      },
    ],
    steps: [
      {
        id: 'ra-secure',
        horizon: 'now',
        title: {
          en: 'Secure perimeter & call 108 / 112',
          hi: 'सुरक्षा घेरा बनाएं और 108 / 112 पर कॉल करें',
          kn: 'ಸ್ಥಳವನ್ನು ಸುರಕ್ಷಿತಗೊಳಿಸಿ ಮತ್ತು 108 / 112 ಗೆ ಕರೆ ಮಾಡಿ',
        },
        instruction: {
          en: 'Turn on hazard lights 30m behind the crash, check for fuel leaks, and dial 108 or 112 without moving suspected spine-injured victims.',
          hi: 'दुर्घटना से 30 मीटर पहले हज़ार्ड लाइट जलाएं, ईंधन रिसाव जांचें, और रीढ़ की चोट वाले घायल को बिना हिलाए 108/112 पर कॉल करें।',
          kn: 'ಅಪಘಾತದಿಂದ 30 ಮೀ ಹಿಂದೆ ಹಜಾರ್ಡ್ ಲೈಟ್ ಹಾಕಿ, ಇಂಧನ ಸೋರಿಕೆ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಗಾಯಾಳುವನ್ನು ಕದಲಿಸದೆ 108/112 ಗೆ ಕರೆ ಮಾಡಿ.',
        },
        reason: {
          en: 'Secondary collisions and improper movement cause preventable paralysis during the first 15 minutes.',
          hi: 'पहले 15 मिनट में दूसरी टक्कर और गलत तरीके से उठाने से गंभीर नुकसान हो सकता है।',
          kn: 'ಮೊದಲ 15 ನಿಮಿಷಗಳಲ್ಲಿ ದ್ವಿತೀಯ ಡಿಕ್ಕಿ ಮತ್ತು ತಪ್ಪು ಚಲನೆ ಗಂಭೀರ ಅಪಾಯ ತರುತ್ತದೆ.',
        },
      },
      {
        id: 'ra-bleed',
        horizon: 'next_15m',
        title: {
          en: 'Control visible bleeding & keep airway clear',
          hi: 'रक्तस्राव रोकें और श्वसन मार्ग खुला रखें',
          kn: 'ರಕ್ತಸ್ರಾವ ತಡೆಯಿರಿ ಮತ್ತು ಉಸಿರಾಟ ಸುಗಮಗೊಳಿಸಿ',
        },
        instruction: {
          en: 'Apply firm direct pressure with clean cloth on active bleeding; keep helmet on unless airway is blocked.',
          hi: 'साफ कपड़े से घाव पर सीधा दबाव डालें; जब तक सांस न रुके, हेलमेट न उतारें।',
          kn: 'ಶುದ್ಧ ಬಟ್ಟೆಯಿಂದ ರಕ್ತಸ್ರಾವದ ಮೇಲೆ ನೇರ ಒತ್ತಡ ಹಾಕಿ; ಉಸಿರಾಟ ತೊಂದರೆಯಿಲ್ಲದಿದ್ದರೆ ಹೆಲ್ಮೆಟ್ ತೆಗೆಯಬೇಡಿ.',
        },
        reason: {
          en: 'Direct pressure stabilizes hemorrhagic shock before ambulance arrival.',
          hi: 'सीधा दबाव एम्बुलेंस आने तक अधिक खून बहने से बचाता है।',
          kn: 'ನೇರ ಒತ್ತಡವು ಆಂಬ್ಯುಲೆನ್ಸ್ ಬರುವವರೆಗೆ ಅತಿಯಾದ ರಕ್ತಸ್ರಾವವನ್ನು ತಡೆಯುತ್ತದೆ.',
        },
      },
      {
        id: 'ra-handoff',
        horizon: 'follow_up',
        title: {
          en: 'Share landmark & vehicle details to family/patrol',
          hi: 'सटीक स्थान व वाहन विवरण परिवार और गश्ती दल को भेजें',
          kn: 'ನಿಖರ ಸ್ಥಳ ಮತ್ತು ವಾಹನ ವಿವರವನ್ನು ಕುಟುಂಬ/ಗಸ್ತು ದಳಕ್ಕೆ ಕಳುಹಿಸಿ',
        },
        instruction: {
          en: 'Send the structured Action Bridge handoff card with GPS/landmark and hospital destination.',
          hi: 'जीपीएस/लैंडमार्क और अस्पताल के नाम के साथ तैयार सारांश कार्ड साझा करें।',
          kn: 'ಜಿಪಿಎಸ್/ಗುರುತು ಮತ್ತು ಆಸ್ಪತ್ರೆ ವಿವರಗಳೊಂದಿಗೆ ಸಾರಾಂಶ ಕಾರ್ಡ್ ಹಂಚಿಕೊಳ್ಳಿ.',
        },
        reason: {
          en: 'Prevents duplicate emergency calls and accelerates Golden Hour hospital admission.',
          hi: 'दोहराव वाले कॉल रोकता है और अस्पताल में त्वरित भर्ती सुनिश्चित करता है।',
          kn: 'ಪುನರಾವರ್ತಿತ ಕರೆಗಳನ್ನು ತಪ್ಪಿಸಿ ಗೋಲ್ಡನ್ ಅವರ್ ದಾಖಲಾತಿಯನ್ನು ವೇಗಗೊಳಿಸುತ್ತದೆ.',
        },
      },
    ],
  },
  {
    category: 'flood',
    baseSeverity: 70,
    keywords: [
      'flood',
      'water',
      'submerged',
      'rain',
      'inundated',
      'boat',
      'terrace',
      'roof',
      'ndrf',
      'rising',
      'baadh',
      'paani',
    ],
    escalationKeywords: [
      'rising',
      'terrace',
      'electric',
      'current',
      'elderly',
      'infant',
      'trapped',
      'neck deep',
    ],
    label: {
      en: 'Flood & Waterlogging',
      hi: 'बाढ़ एवं जलभराव',
      kn: 'ಪ್ರವಾಹ ಮತ್ತು ಜಲಾವೃತ',
    },
    defaultHeadline: {
      en: 'Flood entrapment reported — vertical evacuation & rescue coordination',
      hi: 'बाढ़ में फंसने की सूचना — ऊंचे स्थान और बचाव दल का समन्वय आवश्यक',
      kn: 'ಪ್ರವಾಹದಲ್ಲಿ ಸಿಲುಕಿರುವ ವರದಿ — ಎತ್ತರದ ಸ್ಥಳ ಮತ್ತು ರಕ್ಷಣಾ ಸಮನ್ವಯ ಅಗತ್ಯ',
    },
    missingProbes: [
      {
        id: 'water-depth',
        signalRegex: /\b(feet|ft|meter|waist|chest|neck|ground floor|first floor|terrace|roof)\b/i,
        question: {
          en: 'What is the current water level and which floor are people sheltering on?',
          hi: 'पानी का स्तर कितना है और लोग किस मंजिल पर हैं?',
          kn: 'ಪ್ರಸ್ತುತ ನೀರಿನ ಮಟ್ಟ ಎಷ್ಟು ಮತ್ತು ಜನರು ಯಾವ ಮಹಡಿಯಲ್ಲಿದ್ದಾರೆ?',
        },
        whyItMatters: {
          en: 'Determines whether wading rescue, inflatable boat, or air/rope extraction is needed.',
          hi: 'तय करता है कि नाव, रस्सी या ऊंचे बचाव उपकरण की आवश्यकता है या नहीं।',
          kn: 'ದೋಣಿ ಅಥವಾ ಹಗ್ಗದ ರಕ್ಷಣೆ ಅಗತ್ಯವಿದೆಯೇ ಎಂದು ನಿರ್ಧರಿಸುತ್ತದೆ.',
        },
      },
      {
        id: 'power-cutoff',
        signalRegex: /\b(power|electricity|short circuit|transformer|mains|switched off)\b/i,
        question: {
          en: 'Has the building main electrical breaker been switched off safely?',
          hi: 'क्या भवन का मुख्य बिजली स्विच सुरक्षित रूप से बंद कर दिया गया है?',
          kn: 'ಕಟ್ಟಡದ ಮುಖ್ಯ ವಿದ್ಯುತ್ ಸ್ವಿಚ್ ಅನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಆಫ್ ಮಾಡಲಾಗಿದೆಯೇ?',
        },
        whyItMatters: {
          en: 'Live submerged lines cause lethal electrocution around floodwater.',
          hi: 'बाढ़ के पानी में करंट फैलने से जानलेवा खतरा हो सकता है।',
          kn: 'ಪ್ರವಾಹದ ನೀರಿನಲ್ಲಿ ವಿದ್ಯುತ್ ಸೋರಿಕೆ ಮಾರಣಾಂತಿಕವಾಗಬಹುದು.',
        },
      },
    ],
    steps: [
      {
        id: 'fl-highground',
        horizon: 'now',
        title: {
          en: 'Move upward & isolate electricity',
          hi: 'ऊपरी मंजिल पर जाएं और बिजली बंद करें',
          kn: 'ಮೇಲಿನ ಮಹಡಿಗೆ ತೆರಳಿ ಮತ್ತು ವಿದ್ಯುತ್ ನಿಲ್ಲಿಸಿ',
        },
        instruction: {
          en: 'Move everyone to the highest dry floor or terrace, shut off main power if safe, and avoid walking through moving water.',
          hi: 'सभी को सबसे ऊंची सूखी मंजिल या छत पर ले जाएं, सुरक्षित हो तो मेन स्विच बंद करें और बहते पानी में न उतरें।',
          kn: 'ಎಲ್ಲರನ್ನೂ ಎತ್ತರದ ಒಣ ಮಹಡಿಗೆ ಕರೆದೊಯ್ಯಿರಿ, ಸುರಕ್ಷಿತವಾಗಿದ್ದರೆ ಮುಖ್ಯ ವಿದ್ಯುತ್ ನಿಲ್ಲಿಸಿ ಮತ್ತು ಹರಿಯುವ ನೀರಿಗೆ ಇಳಿಯಬೇಡಿ.',
        },
        reason: {
          en: 'Just 15 cm of fast-moving water can knock an adult down; submerged wires carry lethal voltage.',
          hi: 'केवल 6 इंच बहता पानी व्यक्ति को गिरा सकता है और डूबे तारों में करंट हो सकता है।',
          kn: 'ಕೇವಲ 15 ಸೆಂ.ಮೀ ವೇಗದ ನೀರು ವ್ಯಕ್ತಿಯನ್ನು ಉರುಳಿಸಬಹುದು; ನೀರಿನೊಳಗಿನ ತಂತಿಗಳು ಅಪಾಯಕಾರಿ.',
        },
      },
      {
        id: 'fl-ndrf',
        horizon: 'next_15m',
        title: {
          en: 'Log headcount & dial 1078 / 112',
          hi: 'लोगों की संख्या दर्ज कर 1078 / 112 पर कॉल करें',
          kn: 'ಜನರ ಸಂಖ್ಯೆಯನ್ನು ದಾಖಲಿಸಿ 1078 / 112 ಗೆ ಕರೆ ಮಾಡಿ',
        },
        instruction: {
          en: 'Report exact house/building pin, headcount, and medical dependents (infants, dialysis, oxygen) to SDRF/NDRF control.',
          hi: 'नियंत्रण कक्ष को सटीक पता, कुल संख्या और बुजुर्ग/बच्चों/मरीजों की जानकारी दें।',
          kn: 'ನಿಯಂತ್ರಣ ಕೊಠಡಿಗೆ ನಿಖರ ವಿಳಾಸ, ಜನರ ಸಂಖ್ಯೆ ಮತ್ತು ಮಕ್ಕಳು/ವೃದ್ಧರ ವಿವರ ನೀಡಿ.',
        },
        reason: {
          en: 'Boat teams prioritize structures with trapped vulnerable dependents and accurate headcounts.',
          hi: 'बचाव नौकाएं संवेदनशील व्यक्तियों वाले घरों को प्राथमिकता देती हैं।',
          kn: 'ರಕ್ಷಣಾ ದೋಣಿಗಳು ಅಪಾಯದಲ್ಲಿರುವ ಮಕ್ಕಳು ಮತ್ತು ವೃದ್ಧರಿರುವ ಮನೆಗಳಿಗೆ ಆದ್ಯತೆ ನೀಡುತ್ತವೆ.',
        },
      },
      {
        id: 'fl-battery',
        horizon: 'follow_up',
        title: {
          en: 'Conserve battery & store clean water',
          hi: 'फोन बैटरी बचाएं और स्वच्छ पानी सुरक्षित रखें',
          kn: 'ಫೋನ್ ಬ್ಯಾಟರಿ ಉಳಿಸಿ ಮತ್ತು ಶುದ್ಧ ನೀರು ಸಂಗ್ರಹಿಸಿ',
        },
        instruction: {
          en: 'Switch phones to low-power mode, fill clean containers before supply contamination, and keep bright cloth ready to signal boats.',
          hi: 'फोन को लो-पावर मोड में रखें, साफ पानी भर लें, और बचाव दल को संकेत देने के लिए चमकीला कपड़ा तैयार रखें।',
          kn: 'ಫೋನ್ ಅನ್ನು ಲೋ-ಪವರ್ ಮೋಡ್‌ನಲ್ಲಿಡಿ, ಶುದ್ಧ ನೀರು ಸಂಗ್ರಹಿಸಿ ಮತ್ತು ದೋಣಿಗೆ ಸಂಕೇತ ನೀಡಲು ಪ್ರಕಾಶಮಾನವಾದ ಬಟ್ಟೆ ಇಟ್ಟುಕೊಳ್ಳಿ.',
        },
        reason: {
          en: 'Preserves communication and prevents waterborne illness during extended rescue waits.',
          hi: 'लंबे इंतजार के दौरान संपर्क और स्वास्थ्य सुरक्षा बनाए रखता है।',
          kn: 'ದೀರ್ಘಕಾಲದ ಕಾಯುವಿಕೆಯಲ್ಲಿ ಸಂಪರ್ಕ ಮತ್ತು ಆರೋಗ್ಯವನ್ನು ಕಾಪಾಡುತ್ತದೆ.',
        },
      },
    ],
  },
  {
    category: 'medical_emergency',
    baseSeverity: 75,
    keywords: [
      'chest pain',
      'breathing',
      'breathless',
      'asthma',
      'seizure',
      'stroke',
      'unconscious',
      'fever',
      'insulin',
      'allergy',
      'anaphylaxis',
      'heart',
      'oxygen',
      'hospital',
      'ambulance',
      'patient',
      'bleeding',
      'medical',
      'choking',
    ],
    escalationKeywords: [
      'unconscious',
      'not breathing',
      'chest pain',
      'seizure',
      'blue lips',
      'stroke',
      'infant',
    ],
    label: {
      en: 'Medical Emergency',
      hi: 'चिकित्सा आपातकाल',
      kn: 'ವೈದ್ಯಕೀಯ ತುರ್ತು ಪರಿಸ್ಥಿತಿ',
    },
    defaultHeadline: {
      en: 'Acute medical emergency — rapid clinical dispatch & stabilization',
      hi: 'गंभीर चिकित्सा आपातकाल — त्वरित एम्बुलेंस और प्राथमिक सहायता',
      kn: 'ತೀವ್ರ ವೈದ್ಯಕೀಯ ತುರ್ತು — ತಕ್ಷಣದ ಆಂಬ್ಯುಲೆನ್ಸ್ ಮತ್ತು ಪ್ರಾಥಮಿಕ ನೆರವು',
    },
    missingProbes: [
      {
        id: 'vitals-status',
        signalRegex: /\b(breathing|pulse|conscious|awake|talking|spo2|bp|sugar|temperature)\b/i,
        question: {
          en: 'Is the patient responsive and breathing normally right now?',
          hi: 'क्या मरीज अभी होश में है और सामान्य रूप से सांस ले रहा है?',
          kn: 'ರೋಗಿಯು ಈಗ ಪ್ರಜ್ಞೆಯಲ್ಲಿದ್ದಾರೆಯೇ ಮತ್ತು ಸಹಜವಾಗಿ ಉಸಿರಾಡುತ್ತಿದ್ದಾರೆಯೇ?',
        },
        whyItMatters: {
          en: 'Unresponsiveness with absent breathing triggers immediate CPR guidance.',
          hi: 'सांस न चलने की स्थिति में तुरंत सीपीआर (CPR) की आवश्यकता होती है।',
          kn: 'ಉಸಿರಾಟವಿಲ್ಲದಿದ್ದರೆ ತಕ್ಷಣದ ಸಿಪಿಆರ್ ಮಾರ್ಗದರ್ಶನ ಅಗತ್ಯವಾಗುತ್ತದೆ.',
        },
      },
      {
        id: 'med-history',
        signalRegex: /\b(allergy|asthma|diabetic|heart|medication|tablet|inhaler|age|years|old)\b/i,
        question: {
          en: 'What is the patient age, known conditions (heart/asthma/diabetes), and current medications?',
          hi: 'मरीज की उम्र, पुरानी बीमारी (दिल/अस्थमा/शुगर) और चल रही दवाइयां क्या हैं?',
          kn: 'ರೋಗಿಯ ವಯಸ್ಸು, ಹಳೆಯ ಕಾಯಿಲೆಗಳು ಮತ್ತು ಪ್ರಸ್ತುತ ಔಷಧಿಗಳು ಯಾವುವು?',
        },
        whyItMatters: {
          en: 'Prevents dangerous drug interactions and speeds ER triage on arrival.',
          hi: 'दवाओं के गलत असर से बचाता है और अस्पताल में इलाज तेज करता है।',
          kn: 'ಅಪಾಯಕಾರಿ ಔಷಧಿ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ತಡೆಯುತ್ತದೆ ಮತ್ತು ಚಿಕಿತ್ಸೆಯನ್ನು ವೇಗಗೊಳಿಸುತ್ತದೆ.',
        },
      },
    ],
    steps: [
      {
        id: 'med-108',
        horizon: 'now',
        title: {
          en: 'Dial 108 / 112 & check airway/breathing',
          hi: '108 / 112 पर कॉल करें और सांस की जांच करें',
          kn: '108 / 112 ಗೆ ಕರೆ ಮಾಡಿ ಮತ್ತು ಉಸಿರಾಟ ಪರಿಶೀಲಿಸಿ',
        },
        instruction: {
          en: 'Call 108 on speakerphone, loosen tight collar clothing, and place unconscious breathing patients in recovery position.',
          hi: 'स्पीकरफोन पर 108 पर कॉल करें, तंग कपड़े ढीले करें, और सांस लेने वाले बेहोश मरीज को करवट लिटाएं।',
          kn: 'ಸ್ಪೀಕರ್‌ಫೋನ್‌ನಲ್ಲಿ 108 ಗೆ ಕರೆ ಮಾಡಿ, ಬಿಗಿಯಾದ ಬಟ್ಟೆ ಸಡಿಲಗೊಳಿಸಿ ಮತ್ತು ಪ್ರಜ್ಞಾಹೀನ ರೋಗಿಯನ್ನು ಪಕ್ಕಕ್ಕೆ ಮಲಗಿಸಿ.',
        },
        reason: {
          en: 'Recovery position keeps the airway open while keeping ambulance dispatchers live on audio.',
          hi: 'करवट स्थिति श्वसन मार्ग को खुला रखती है और एम्बुलेंस टीम से जुड़ाव बना रहता है।',
          kn: 'ಪಕ್ಕಕ್ಕೆ ಮಲಗಿಸುವುದರಿಂದ ಉಸಿರಾಟದ ದಾರಿ ತೆರೆದಿರುತ್ತದೆ.',
        },
      },
      {
        id: 'med-104',
        horizon: 'next_15m',
        title: {
          en: 'Consult 104 tele-doctor & gather prescriptions',
          hi: '104 डॉक्टर से सलाह लें और दवा के पर्चे तैयार रखें',
          kn: '104 ವೈದ್ಯರ ಸಲಹೆ ಪಡೆಯಿರಿ ಮತ್ತು ಔಷಧಿ ಚೀಟಿ ಸಿದ್ಧಪಡಿಸಿ',
        },
        instruction: {
          en: 'Photograph current medicine strips or prescriptions and verify with 104 clinician before giving any emergency dose.',
          hi: 'दवा के पत्तों/पर्चों की फोटो लें और कोई भी खुराक देने से पहले 104 डॉक्टर से पुष्टि करें।',
          kn: 'ಪ್ರಸ್ತುತ ಔಷಧಿ ಚೀಟಿಗಳ ಫೋಟೋ ತೆಗೆದುಕೊಂಡು 104 ವೈದ್ಯರಿಂದ ದೃಢಪಡಿಸಿ.',
        },
        reason: {
          en: 'Avoids contraindicated medication while giving ER doctors complete context.',
          hi: 'गलत दवा देने के खतरे से बचाता है और डॉक्टरों को पूरी जानकारी देता है।',
          kn: 'ತಪ್ಪು ಔಷಧಿ ನೀಡುವುದನ್ನು ತಪ್ಪಿಸಿ ವೈದ್ಯರಿಗೆ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ ನೀಡುತ್ತದೆ.',
        },
      },
      {
        id: 'med-escort',
        horizon: 'follow_up',
        title: {
          en: 'Station a guide at main road & prepare ID',
          hi: 'मुख्य सड़क पर मार्गदर्शक भेजें और पहचान पत्र रखें',
          kn: 'ಮುಖ್ಯ ರಸ್ತೆಯಲ್ಲಿ ಮಾರ್ಗದರ್ಶಕರನ್ನು ನಿಲ್ಲಿಸಿ ಮತ್ತು ಗುರುತಿನ ಚೀಟಿ ಇಡಿ',
        },
        instruction: {
          en: 'Send one person to the nearest lane turn to wave down the ambulance and keep patient ID/insurance ready.',
          hi: 'एक व्यक्ति को गली के मोड़ पर एम्बुलेंस को रास्ता दिखाने भेजें और पहचान पत्र साथ रखें।',
          kn: 'ಆಂಬ್ಯುಲೆನ್ಸ್‌ಗೆ ದಾರಿ ತೋರಿಸಲು ಒಬ್ಬರನ್ನು ಮುಖ್ಯ ರಸ್ತೆಗೆ ಕಳುಹಿಸಿ.',
        },
        reason: {
          en: 'Narrow residential lanes often delay ambulances by 5–10 critical minutes.',
          hi: 'संकरी गलियों में एम्बुलेंस को सही घर खोजने में कीमती समय नष्ट हो सकता है।',
          kn: 'ಕಿರಿದಾದ ರಸ್ತೆಗಳಲ್ಲಿ ಆಂಬ್ಯುಲೆನ್ಸ್ ವಿಳಂಬವಾಗುವುದನ್ನು ತಡೆಯುತ್ತದೆ.',
        },
      },
    ],
  },
  {
    category: 'missing_person',
    baseSeverity: 66,
    keywords: [
      'missing',
      'lost',
      'disappeared',
      'last seen',
      'dementia',
      'alzheimer',
      'elderly',
      'child',
      'kid',
      'station',
      'crowd',
      'wandering',
      'lapata',
      'kho gaya',
    ],
    escalationKeywords: [
      'child',
      'toddler',
      'dementia',
      'night',
      'highway',
      'railway',
      'river',
      'hours ago',
    ],
    label: {
      en: 'Missing Person',
      hi: 'लापता व्यक्ति',
      kn: 'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿ',
    },
    defaultHeadline: {
      en: 'Missing person alert — rapid transit CCTV lock & local search activation',
      hi: 'लापता व्यक्ति अलर्ट — सीसीटीवी जांच व तत्काल खोज अभियान',
      kn: 'ಕಾಣೆಯಾದವರ ಎಚ್ಚರಿಕೆ — ಸಿಸಿಟಿವಿ ಪರಿಶೀಲನೆ ಮತ್ತು ತಕ್ಷಣದ ಶೋಧ',
    },
    missingProbes: [
      {
        id: 'clothing-desc',
        signalRegex:
          /\b(wearing|shirt|saree|kurta|jacket|jeans|dress|shoes|color|red|blue|white|green)\b/i,
        question: {
          en: 'What exact clothing colors, footwear, and distinctive marks were they last seen wearing?',
          hi: 'लापता व्यक्ति ने किस रंग के कपड़े पहने थे और कोई विशेष पहचान चिह्न क्या है?',
          kn: 'ಅವರು ಕೊನೆಯದಾಗಿ ಯಾವ ಬಣ್ಣದ ಬಟ್ಟೆ ಧರಿಸಿದ್ದರು ಮತ್ತು ಗುರುತು ಚಿಹ್ನೆಗಳೇನು?',
        },
        whyItMatters: {
          en: 'CCTV operators and crowd volunteers search by outer clothing color first.',
          hi: 'सीसीटीवी जांच और स्वयंसेवक सबसे पहले कपड़ों के रंग से पहचान करते हैं।',
          kn: 'ಸಿಸಿಟಿವಿ ತಂಡ ಮತ್ತು ಸ್ವಯಂಸೇವಕರು ಮೊದಲು ಬಟ್ಟೆಯ ಬಣ್ಣದಿಂದ ಹುಡುಕುತ್ತಾರೆ.',
        },
      },
      {
        id: 'last-seen-time',
        signalRegex: /\b(\d{1,2}:\d{2}|am|pm|minutes|hour|ago|platform|gate|market)\b/i,
        question: {
          en: 'What was the exact time and gate/platform/landmark where they were last seen?',
          hi: 'उन्हें आखिरी बार किस समय और किस गेट/प्लेटफॉर्म/स्थान पर देखा गया था?',
          kn: 'ಅವರನ್ನು ಕೊನೆಯದಾಗಿ ಎಷ್ಟು ಗಂಟೆಗೆ ಮತ್ತು ಯಾವ ಗೇಟ್/ಪ್ಲಾಟ್‌ಫಾರ್ಮ್‌ನಲ್ಲಿ ನೋಡಲಾಗಿದೆ?',
        },
        whyItMatters: {
          en: 'Defines the maximum walking radius and which CCTV footage window to preserve.',
          hi: 'तलाशी के दायरे और सीसीटीवी फुटेज की समय सीमा तय करता है।',
          kn: 'ಹುಡುಕಾಟದ ವ್ಯಾಪ್ತಿ ಮತ್ತು ಸಿಸಿಟಿವಿ ಸಮಯದ ಮಿತಿಯನ್ನು ನಿರ್ಧರಿಸುತ್ತದೆ.',
        },
      },
    ],
    steps: [
      {
        id: 'mp-alert',
        horizon: 'now',
        title: {
          en: 'Notify 112 / 139 / 1098 & freeze CCTV',
          hi: '112 / 139 / 1098 को सूचित करें और सीसीटीवी फुटेज सुरक्षित कराएं',
          kn: '112 / 139 / 1098 ಗೆ ತಿಳಿಸಿ ಮತ್ತು ಸಿಸಿಟಿವಿ ದೃಶ್ಯ ಕಾಯ್ದಿರಿಸಿ',
        },
        instruction: {
          en: 'Report immediately to 112 (plus 139 at stations or 1098 for minors) and ask nearby shops/stations to preserve last-seen CCTV.',
          hi: 'तुरंत 112 (स्टेशन पर 139, बच्चों के लिए 1098) पर रिपोर्ट करें और नजदीकी सीसीटीवी फुटेज सुरक्षित रखने को कहें।',
          kn: 'ತಕ್ಷಣ 112 (ನಿಲ್ದಾಣದಲ್ಲಿ 139, ಮಕ್ಕಳಿಗೆ 1098) ಗೆ ವರದಿ ಮಾಡಿ ಮತ್ತು ಹತ್ತಿರದ ಸಿಸಿಟಿವಿ ದೃಶ್ಯಗಳನ್ನು ಉಳಿಸಲು ಕೇಳಿ.',
        },
        reason: {
          en: 'First 30 minutes keep the individual within a 1–2 km walking perimeter before transit departures.',
          hi: 'पहले 30 मिनट में व्यक्ति 1-2 किमी के दायरे में ही रहता है।',
          kn: 'ಮೊದಲ 30 ನಿಮಿಷಗಳಲ್ಲಿ ವ್ಯಕ್ತಿಯು 1-2 ಕಿ.ಮೀ ವ್ಯಾಪ್ತಿಯಲ್ಲೇ ಇರುವ ಸಾಧ್ಯತೆ ಹೆಚ್ಚು.',
        },
      },
      {
        id: 'mp-card',
        horizon: 'next_15m',
        title: {
          en: 'Broadcast photo & clothing handoff card',
          hi: 'फोटो व कपड़ों के विवरण वाला कार्ड साझा करें',
          kn: 'ಫೋಟೋ ಮತ್ತು ಬಟ್ಟೆಯ ವಿವರದ ಕಾರ್ಡ್ ಹಂಚಿಕೊಳ್ಳಿ',
        },
        instruction: {
          en: 'Share one verified photo, clothing color, language spoken, and emergency callback number to local security & community groups.',
          hi: 'सत्यापित फोटो, कपड़ों का रंग, बोली जाने वाली भाषा और संपर्क नंबर सुरक्षा कर्मियों व स्थानीय समूहों में भेजें।',
          kn: 'ದೃಢೀಕೃತ ಫೋಟೋ, ಬಟ್ಟೆ ಬಣ್ಣ, ಭಾಷೆ ಮತ್ತು ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ಭದ್ರತಾ ತಂಡಕ್ಕೆ ಕಳುಹಿಸಿ.',
        },
        reason: {
          en: 'Consistent structured details prevent rumors and help station staff spot the person quickly.',
          hi: 'सटीक विवरण से अफवाहें नहीं फैलतीं और पहचान आसान होती है।',
          kn: 'ನಿಖರ ವಿವರಗಳು ವದಂತಿಗಳನ್ನು ತಡೆದು ಪತ್ತೆಹಚ್ಚುವಿಕೆಯನ್ನು ವೇಗಗೊಳಿಸುತ್ತವೆ.',
        },
      },
      {
        id: 'mp-anchor',
        horizon: 'follow_up',
        title: {
          en: 'Keep one family member at last-seen spot',
          hi: 'एक परिजन को अंतिम स्थान पर मौजूद रखें',
          kn: 'ಒಬ್ಬ ಕುಟುಂಬಸ್ಥರನ್ನು ಕೊನೆಯ ಸ್ಥಳದಲ್ಲೇ ಇರಿಸಿ',
        },
        instruction: {
          en: 'Assign one person to remain stationary at the last-seen anchor point while others fan out in pairs toward exits.',
          hi: 'एक व्यक्ति को अंतिम स्थान पर रोके रखें ताकि यदि व्यक्ति वापस लौटे तो मिल सके, बाकी लोग निकास द्वारों की जांच करें।',
          kn: 'ವ್ಯಕ್ತಿ ಮರಳಿ ಬಂದರೆ ಭೇಟಿಯಾಗಲು ಒಬ್ಬರು ಕೊನೆಯ ಸ್ಥಳದಲ್ಲಿರಿ, ಇತರರು ನಿರ್ಗಮನ ದ್ವಾರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
        },
        reason: {
          en: 'Disoriented elders and children frequently circle back to their point of separation.',
          hi: 'भटके हुए बुजुर्ग और बच्चे अक्सर उसी स्थान पर लौट आते हैं जहां से वे बिछड़े थे।',
          kn: 'ದಾರಿ ತಪ್ಪಿದ ವೃದ್ಧರು ಮತ್ತು ಮಕ್ಕಳು ಹಲವೊಮ್ಮೆ ಬೇರ್ಪಟ್ಟ ಸ್ಥಳಕ್ಕೇ ಮರಳುತ್ತಾರೆ.',
        },
      },
    ],
  },
  {
    category: 'food_shortage',
    baseSeverity: 58,
    keywords: [
      'food',
      'hungry',
      'starving',
      'ration',
      'milk',
      'water',
      'drinking',
      'baby formula',
      'meal',
      'shortage',
      'relief camp',
      'khana',
      'rashan',
    ],
    escalationKeywords: [
      'infant',
      'baby',
      'elderly',
      'days',
      'no water',
      'dehydrated',
      'cut off',
      'isolated',
    ],
    label: {
      en: 'Food & Drinking Water Shortage',
      hi: 'भोजन एवं पेयजल संकट',
      kn: 'ಆಹಾರ ಮತ್ತು ಕುಡಿಯುವ ನೀರಿನ ಕೊರತೆ',
    },
    defaultHeadline: {
      en: 'Essential food & safe water shortage — relief supply coordination',
      hi: 'भोजन व पेयजल संकट — राहत सामग्री वितरण समन्वय',
      kn: 'ಆಹಾರ ಮತ್ತು ನೀರಿನ ಕೊರತೆ — ಪರಿಹಾರ ಪೂರೈಕೆ ಸಮನ್ವಯ',
    },
    missingProbes: [
      {
        id: 'supply-headcount',
        signalRegex: /\b(people|families|children|infants|elderly|beds|persons|\d+)\b/i,
        question: {
          en: 'How many adults, children, and infants/elderly need food or baby milk?',
          hi: 'कितने वयस्क, बच्चे और शिशु/बुजुर्ग भोजन या दूध की प्रतीक्षा में हैं?',
          kn: 'ಎಷ್ಟು ವಯಸ್ಕರು, ಮಕ್ಕಳು ಮತ್ತು ಶಿಶುಗಳಿಗೆ ಆಹಾರ ಅಥವಾ ಹಾಲು ಬೇಕು?',
        },
        whyItMatters: {
          en: 'Ensures relief dispatches bring infant formula, ORS, and correct meal packet counts.',
          hi: 'सही मात्रा में राशन पैकेट, शिशु आहार और ओआरएस भेजने के लिए आवश्यक है।',
          kn: 'ಸರಿಯಾದ ಪ್ರಮಾಣದ ಆಹಾರ ಪ್ಯಾಕೆಟ್ ಮತ್ತು ಶಿಶು ಆಹಾರ ಕಳುಹಿಸಲು ಅಗತ್ಯ.',
        },
      },
      {
        id: 'access-route',
        signalRegex: /\b(road open|blocked|boat|bridge|accessible|cutoff|ward|village)\b/i,
        question: {
          en: 'Is the approach road passable for two-wheelers/vans, or is water/foot access required?',
          hi: 'क्या वहां तक वाहन जा सकते हैं या पैदल/नाव से रास्ता है?',
          kn: 'ರಸ್ತೆ ವಾಹನ ಸಂಚಾರಕ್ಕೆ ಮುಕ್ತವಾಗಿದೆಯೇ ಅಥವಾ ದೋಣಿ/ನಡಿಗೆ ಅಗತ್ಯವಿದೆಯೇ?',
        },
        whyItMatters: {
          en: 'Prevents relief vehicles from getting stranded outside blocked lanes.',
          hi: 'राहत वाहनों को बंद रास्तों में फंसने से बचाता है।',
          kn: 'ಪರಿಹಾರ ವಾಹನಗಳು ಬಂದ್ ರಸ್ತೆಗಳಲ್ಲಿ ಸಿಲುಕುವುದನ್ನು ತಪ್ಪಿಸುತ್ತದೆ.',
        },
      },
    ],
    steps: [
      {
        id: 'fs-ration',
        horizon: 'now',
        title: {
          en: 'Contact 1967 / local relief control & log headcount',
          hi: '1967 / स्थानीय राहत केंद्र को कुल संख्या बताएं',
          kn: '1967 / ಸ್ಥಳೀಯ ಪರಿಹಾರ ಕೇಂದ್ರಕ್ಕೆ ಜನರ ಸಂಖ್ಯೆ ತಿಳಿಸಿ',
        },
        instruction: {
          en: 'Call 1967 (or 1078 in flood zones) with exact ward/landmark, family count, infant milk needs, and road access status.',
          hi: '1967 (बाढ़ क्षेत्रों में 1078) पर वार्ड/स्थान, परिवारों की संख्या, बच्चों के दूध और रास्ते की स्थिति दर्ज कराएं।',
          kn: '1967 (ಪ್ರವಾಹ ವಲಯದಲ್ಲಿ 1078) ಗೆ ಕರೆ ಮಾಡಿ ವಾರ್ಡ್, ಕುಟುಂಬಗಳ ಸಂಖ್ಯೆ ಮತ್ತು ಮಾರ್ಗದ ಸ್ಥಿತಿ ತಿಳಿಸಿ.',
        },
        reason: {
          en: 'Consolidated cluster requests get prioritized over fragmented single calls.',
          hi: 'एक साथ दर्ज की गई सामूहिक मांग को राहत दल प्राथमिकता देते हैं।',
          kn: 'ಒಗ್ಗೂಡಿಸಿದ ಸಾಮೂಹಿಕ ಬೇಡಿಕೆಗೆ ಪರಿಹಾರ ತಂಡಗಳು ಆದ್ಯತೆ ನೀಡುತ್ತವೆ.',
        },
      },
      {
        id: 'fs-water',
        horizon: 'next_15m',
        title: {
          en: 'Prioritize hydration & infant/elderly nutrition',
          hi: 'स्वच्छ पानी, ओआरएस और बच्चों/बुजुर्गों के भोजन को प्राथमिकता दें',
          kn: 'ಶುದ್ಧ ನೀರು ಮತ್ತು ಮಕ್ಕಳು/ವೃದ್ಧರ ಪೋಷಣೆಗೆ ಆದ್ಯತೆ ನೀಡಿ',
        },
        instruction: {
          en: 'Boil or chlorinate questionable water for 1+ minute before drinking and reserve safe hydration for infants, elders, and ill residents.',
          hi: 'संदिग्ध पानी को कम से कम 1 मिनट उबालें या क्लोरीन करें और बच्चों, बुजुर्गों व बीमारों के लिए सुरक्षित पानी बचाएं।',
          kn: 'ಅನುಮಾನಾಸ್ಪದ ನೀರನ್ನು 1 ನಿಮಿಷ ಕುದಿಸಿ ಮತ್ತು ಮಕ್ಕಳು, ವೃದ್ಧರಿಗಾಗಿ ಸುರಕ್ಷಿತ ನೀರನ್ನು ಕಾಯ್ದಿರಿಸಿ.',
        },
        reason: {
          en: 'Dehydration and waterborne diarrhea escalate faster than calorie shortage.',
          hi: 'पानी की कमी और दूषित पानी से होने वाले रोग भोजन की कमी से ज्यादा तेजी से नुकसान पहुंचाते हैं।',
          kn: 'ನಿರ್ಜಲೀಕರಣ ಮತ್ತು ಕಲುಷಿತ ನೀರಿನ ರೋಗಗಳು ಆಹಾರ ಕೊರತೆಗಿಂತ ವೇಗವಾಗಿ ಅಪಾಯ ತರುತ್ತವೆ.',
        },
      },
      {
        id: 'fs-community',
        horizon: 'follow_up',
        title: {
          en: 'Broadcast volunteer pickup point & drop list',
          hi: 'स्वयंसेवकों को वितरण बिंदु व आवश्यक सूची भेजें',
          kn: 'ಸ್ವಯಂಸೇವಕರಿಗೆ ವಿತರಣಾ ಸ್ಥಳ ಮತ್ತು ಪಟ್ಟಿ ಕಳುಹಿಸಿ',
        },
        instruction: {
          en: 'Share the Handoff Card listing dry rations, drinking water cans, ORS, and baby formula with nearby NGOs/RWAs.',
          hi: 'सूखा राशन, पीने का पानी, ओआरएस और शिशु आहार की सूची वाला कार्ड नजदीकी स्वयंसेवी समूहों को भेजें।',
          kn: 'ಒಣ ಪಡಿತರ, ಕುಡಿಯುವ ನೀರು, ಓಆರ್‌ಎಸ್ ಮತ್ತು ಶಿಶು ಆಹಾರದ ಪಟ್ಟಿಯನ್ನು ಹತ್ತಿರದ ಸಂಘಗಳಿಗೆ ಹಂಚಿ.',
        },
        reason: {
          en: 'Itemized demand prevents mismatched donations and speeds last-mile delivery.',
          hi: 'सटीक सूची से अनावश्यक सामान नहीं आता और जरूरी मदद तेजी से पहुंचती है।',
          kn: 'ನಿಖರ ಪಟ್ಟಿಯು ಅನಗತ್ಯ ಸಾಮಗ್ರಿಗಳನ್ನು ತಪ್ಪಿಸಿ ಅಗತ್ಯ ನೆರವು ಬೇಗ ತಲುಪುವಂತೆ ಮಾಡುತ್ತದೆ.',
        },
      },
    ],
  },
  {
    category: 'public_safety',
    baseSeverity: 74,
    keywords: [
      'gas leak',
      'lpg',
      'cylinder',
      'fire',
      'smoke',
      'spark',
      'wire',
      'live wire',
      'crowd',
      'stampede',
      'threat',
      'harassment',
      'assault',
      'collapse',
      'chemical',
      'smell',
    ],
    escalationKeywords: [
      'gas',
      'explosion',
      'fire',
      'live wire',
      'collapse',
      'weapon',
      'stampede',
      'trapped',
    ],
    label: {
      en: 'Public Safety Threat',
      hi: 'सार्वजनिक सुरक्षा खतरा',
      kn: 'ಸಾರ್ವಜನಿಕ ಸುರಕ್ಷತಾ ಬೆದರಿಕೆ',
    },
    defaultHeadline: {
      en: 'Active public safety hazard — immediate evacuation & perimeter lockdown',
      hi: 'सार्वजनिक सुरक्षा खतरा — तत्काल निकासी व क्षेत्र घेराबंदी',
      kn: 'ಸಾರ್ವಜನಿಕ ಸುರಕ್ಷತಾ ಅಪಾಯ — ತಕ್ಷಣದ ಸ್ಥಳಾಂತರ ಮತ್ತು ಪ್ರದೇಶ ನಿರ್ಬಂಧ',
    },
    missingProbes: [
      {
        id: 'hazard-radius',
        signalRegex: /\b(evacuated|clear|meters|floor|building|street|shut off|valve)\b/i,
        question: {
          en: 'Have people cleared the immediate hazard perimeter and is the source isolated?',
          hi: 'क्या लोग खतरे के क्षेत्र से बाहर निकल आए हैं और स्रोत बंद कर दिया गया है?',
          kn: 'ಜನರು ಅಪಾಯದ ವಲಯದಿಂದ ಹೊರಬಂದಿದ್ದಾರೆಯೇ ಮತ್ತು ಮೂಲವನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆಯೇ?',
        },
        whyItMatters: {
          en: 'Responders need to know whether bystanders remain inside the blast/smoke/collapse zone.',
          hi: 'बचाव दल को यह जानना जरूरी है कि क्या कोई अब भी खतरे के दायरे में फंसा है।',
          kn: 'ಅಪಾಯದ ವಲಯದಲ್ಲಿ ಯಾರಾದರೂ ಉಳಿದಿದ್ದಾರೆಯೇ ಎಂದು ರಕ್ಷಣಾ ತಂಡ ತಿಳಿಯಬೇಕು.',
        },
      },
      {
        id: 'ignition-risk',
        signalRegex: /\b(switch|spark|flame|ventilation|windows|doors|police)\b/i,
        question: {
          en: 'Are flames, electrical switches, or vehicles still near the hazard?',
          hi: 'क्या खतरे के पास आग, बिजली के स्विच या वाहन चालू हैं?',
          kn: 'ಅಪಾಯದ ಬಳಿ ಬೆಂಕಿ, ವಿದ್ಯುತ್ ಸ್ವಿಚ್ ಅಥವಾ ವಾಹನಗಳು ಇವೆಯೇ?',
        },
        whyItMatters: {
          en: 'Toggling electrical switches can ignite pooled LPG or chemical vapors.',
          hi: 'बिजली का स्विच दबाने से गैस या रसायन में विस्फोट हो सकता है।',
          kn: 'ವಿದ್ಯುತ್ ಸ್ವಿಚ್ ಆನ್/ಆಫ್ ಮಾಡುವುದರಿಂದ ಅನಿಲ ಸ್ಫೋಟವಾಗಬಹುದು.',
        },
      },
    ],
    steps: [
      {
        id: 'ps-evacuate',
        horizon: 'now',
        title: {
          en: 'Evacuate upwind & dial 112 / 101',
          hi: 'हवा के विपरीत दिशा में हटें और 112 / 101 पर कॉल करें',
          kn: 'ಗಾಳಿಯ ವಿರುದ್ಧ ದಿಕ್ಕಿಗೆ ತೆರಳಿ ಮತ್ತು 112 / 101 ಗೆ ಕರೆ ಮಾಡಿ',
        },
        instruction: {
          en: 'Move people at least 50m upwind, do NOT touch light switches or lighters near gas leaks, and call 112 / 101 immediately.',
          hi: 'लोगों को कम से कम 50 मीटर दूर सुरक्षित स्थान पर ले जाएं, गैस रिसाव में बिजली का स्विच न छुएं, और तुरंत 112/101 पर कॉल करें।',
          kn: 'ಜನರನ್ನು ಕನಿಷ್ಠ 50 ಮೀ ದೂರ ಕರೆದೊಯ್ಯಿರಿ, ಅನಿಲ ಸೋರಿಕೆಯಲ್ಲಿ ವಿದ್ಯುತ್ ಸ್ವಿಚ್ ಮುಟ್ಟಬೇಡಿ ಮತ್ತು 112/101 ಗೆ ಕರೆ ಮಾಡಿ.',
        },
        reason: {
          en: 'Micro-sparks from switches or doorbells can ignite accumulated gas or fumes.',
          hi: 'स्विच या घंटी की छोटी चिंगारी भी जमा गैस में विस्फोट कर सकती है।',
          kn: 'ಸ್ವಿಚ್‌ನ ಸಣ್ಣ ಕಿಡಿಯೂ ಸಂಗ್ರಹವಾದ ಅನಿಲವನ್ನು ಹೊತ್ತಿಸಬಹುದು.',
        },
      },
      {
        id: 'ps-cordon',
        horizon: 'next_15m',
        title: {
          en: 'Keep onlookers back & clear responder lane',
          hi: 'भीड़ को दूर रखें और बचाव वाहन का रास्ता साफ रखें',
          kn: 'ಜನಸಂದಣಿ ತಡೆದು ರಕ್ಷಣಾ ವಾಹನಗಳಿಗೆ ದಾರಿ ಬಿಡಿ',
        },
        instruction: {
          en: 'Block pedestrian and vehicle entry from both ends of the hazard lane so fire/police units reach the spot unobstructed.',
          hi: 'गली के दोनों ओर से आवाजाही रोकें ताकि फायर ब्रिगेड और पुलिस बिना रुकावट पहुंच सकें।',
          kn: 'ರಸ್ತೆಯ ಎರಡೂ ಬದಿಗಳಲ್ಲಿ ಸಂಚಾರ ತಡೆದು ಅಗ್ನಿಶಾಮಕ ಮತ್ತು ಪೊಲೀಸ್ ವಾಹನಗಳಿಗೆ ದಾರಿ ಮಾಡಿಕೊಡಿ.',
        },
        reason: {
          en: 'Crowding blocks heavy fire/rescue trucks and exposes bystanders to secondary collapse or smoke.',
          hi: 'भीड़ से बचाव वाहन फंसते हैं और तमाशबीनों की जान को खतरा बढ़ता है।',
          kn: 'ಜನಸಂದಣಿಯಿಂದ ರಕ್ಷಣಾ ವಾಹನಗಳು ಸಿಲುಕುತ್ತವೆ ಮತ್ತು ಹೆಚ್ಚುವರಿ ಅಪಾಯ ಉಂಟಾಗುತ್ತದೆ.',
        },
      },
      {
        id: 'ps-alert',
        horizon: 'follow_up',
        title: {
          en: 'Broadcast hazard boundary to neighbors',
          hi: 'आसपास के निवासियों को खतरे की सीमा की चेतावनी भेजें',
          kn: 'ನೆರೆಹೊರೆಯವರಿಗೆ ಅಪಾಯದ ವ್ಯಾಪ್ತಿಯ ಎಚ್ಚರಿಕೆ ನೀಡಿ',
        },
        instruction: {
          en: 'Send the Handoff Card with hazard type, wind/smoke direction, and closed street name to nearby community groups.',
          hi: 'खतरे के प्रकार, धुएं की दिशा और बंद सड़क के नाम के साथ चेतावनी कार्ड साझा करें।',
          kn: 'ಅಪಾಯದ ವಿಧ, ಹೊಗೆಯ ದಿಕ್ಕು ಮತ್ತು ಮುಚ್ಚಿದ ರಸ್ತೆಯ ವಿವರವನ್ನು ನೆರೆಹೊರೆಯ ಗುಂಪುಗಳಿಗೆ ಕಳುಹಿಸಿ.',
        },
        reason: {
          en: 'Stops incoming commuters and neighbors from walking unknowingly into the hazard zone.',
          hi: 'बाहर से आने वाले लोगों को अनजाने में खतरे के क्षेत्र में जाने से रोकता है।',
          kn: 'ಹೊರಗಿನಿಂದ ಬರುವವರು ಅರಿಯದೆ ಅಪಾಯದ ವಲಯಕ್ಕೆ ಪ್ರವೇಶಿಸುವುದನ್ನು ತಡೆಯುತ್ತದೆ.',
        },
      },
    ],
  },
];
