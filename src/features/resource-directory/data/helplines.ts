/**
 * @module features/resource-directory/data/helplines
 * Verified Indian national emergency helplines and localized resource definitions.
 */

import type { CrisisCategory, PriorityLevel, SupportedLanguage } from '../../../types/crisis.js';

interface HelplineRecord {
  id: string;
  contact: string;
  actionType: 'call' | 'prepare' | 'coordinate';
  priority: PriorityLevel;
  categories: readonly CrisisCategory[];
  name: Record<SupportedLanguage, string>;
  categoryLabel: Record<SupportedLanguage, string>;
  rationale: Record<SupportedLanguage, string>;
}

export const HELPLINE_DIRECTORY: readonly HelplineRecord[] = [
  {
    id: 'erss-112',
    contact: '112',
    actionType: 'call',
    priority: 'P0',
    categories: ['road_accident', 'flood', 'medical_emergency', 'missing_person', 'public_safety'],
    name: {
      en: 'National Emergency Response (ERSS 112)',
      hi: 'राष्ट्रीय आपातकालीन सेवा (112)',
      kn: 'ರಾಷ್ಟ್ರೀಯ ತುರ್ತು ಸೇವೆ (112)',
    },
    categoryLabel: {
      en: 'Unified Dispatch',
      hi: 'एकीकृत सहायता',
      kn: 'ಏಕೀಕೃತ ತುರ್ತು ಕೇಂದ್ರ',
    },
    rationale: {
      en: 'Single national dispatch for police, fire, and ambulance coordination.',
      hi: 'पुलिस, फायर और एम्बुलेंस के समन्वय के लिए एकीकृत राष्ट्रीय नंबर।',
      kn: 'ಪೊಲೀಸ್, ಅಗ್ನಿಶಾಮಕ ಮತ್ತು ಆಂಬ್ಯುಲೆನ್ಸ್ ಸಮನ್ವಯಕ್ಕಾಗಿ ಏಕೀಕೃತ ಸಂಖ್ಯೆ.',
    },
  },
  {
    id: 'ambulance-108',
    contact: '108',
    actionType: 'call',
    priority: 'P0',
    categories: ['road_accident', 'medical_emergency', 'flood'],
    name: {
      en: 'Emergency Ambulance & Trauma (108)',
      hi: 'आपातकालीन एम्बुलेंस सेवा (108)',
      kn: 'ತುರ್ತು ಆಂಬ್ಯುಲೆನ್ಸ್ ಸೇವೆ (108)',
    },
    categoryLabel: {
      en: 'Medical Transport',
      hi: 'चिकित्सा परिवहन',
      kn: 'ವೈದ್ಯಕೀಯ ಸಾರಿಗೆ',
    },
    rationale: {
      en: 'Dispatches ALS/BLS trauma ambulance to the nearest accessible landmark.',
      hi: 'निकटतम स्थान पर जीवन रक्षक एम्बुलेंस भेजने के लिए तुरंत कॉल करें।',
      kn: 'ಹತ್ತಿರದ ಗುರುತಿಗೆ ತುರ್ತು ಆಂಬ್ಯುಲೆನ್ಸ್ ಕಳುಹಿಸಲು ತಕ್ಷಣ ಕರೆ ಮಾಡಿ.',
    },
  },
  {
    id: 'highway-1073',
    contact: '1033',
    actionType: 'call',
    priority: 'P1',
    categories: ['road_accident'],
    name: {
      en: 'NHAI Highway Patrol & Crane (1033)',
      hi: 'राजमार्ग सहायता व क्रेन सेवा (1033)',
      kn: 'ಹೆದ್ದಾರಿ ಗಸ್ತು ಮತ್ತು ಕ್ರೇನ್ ಸೇವೆ (1033)',
    },
    categoryLabel: {
      en: 'Highway Rescue',
      hi: 'राजमार्ग बचाव',
      kn: 'ಹೆದ್ದಾರಿ ರಕ್ಷಣೆ',
    },
    rationale: {
      en: 'Extrication, traffic diversion, and toll-corridor patrol on national highways.',
      hi: 'राष्ट्रीय राजमार्गों पर फंसे वाहनों को निकालने और यातायात नियंत्रण के लिए।',
      kn: 'ರಾಷ್ಟ್ರೀಯ ಹೆದ್ದಾರಿಗಳಲ್ಲಿ ವಾಹನ ತೆರವು ಮತ್ತು ಸಂಚಾರ ನಿಯಂತ್ರಣಕ್ಕಾಗಿ.',
    },
  },
  {
    id: 'ndrf-1078',
    contact: '1078',
    actionType: 'call',
    priority: 'P0',
    categories: ['flood'],
    name: {
      en: 'Disaster & Flood Control Room (1078 / 1070)',
      hi: 'बाढ़ एवं आपदा नियंत्रण कक्ष (1078)',
      kn: 'ಪ್ರವಾಹ ಮತ್ತು ವಿಪತ್ತು ನಿಯಂತ್ರಣ ಕೊಠಡಿ (1078)',
    },
    categoryLabel: {
      en: 'Water Rescue',
      hi: 'जल बचाव दल',
      kn: 'ಜಲ ರಕ್ಷಣಾ ಪಡೆ',
    },
    rationale: {
      en: 'Connects to state SDRF/NDRF boat rescue and shelter deployment teams.',
      hi: 'राज्य आपदा राहत (SDRF/NDRF) नाव बचाव और आश्रय शिविर के लिए।',
      kn: 'ರಾಜ್ಯ ವಿಪತ್ತು ನಿರ್ವಹಣಾ ದೋಣಿ ರಕ್ಷಣೆ ಮತ್ತು ಆಶ್ರಯ ಕೇಂದ್ರಗಳಿಗಾಗಿ.',
    },
  },
  {
    id: 'fire-101',
    contact: '101',
    actionType: 'call',
    priority: 'P0',
    categories: ['public_safety', 'road_accident'],
    name: {
      en: 'Fire & Hazmat Rescue (101)',
      hi: 'अग्निशमन एवं खतरनाक गैस बचाव (101)',
      kn: 'ಅಗ್ನಿಶಾಮಕ ಮತ್ತು ಅನಿಲ ರಕ್ಷಣಾ ಸೇವೆ (101)',
    },
    categoryLabel: {
      en: 'Fire & Hazmat',
      hi: 'अग्नि व गैस सुरक्षा',
      kn: 'ಅಗ್ನಿ ಮತ್ತು ಅಪಾಯ ತಡೆ',
    },
    rationale: {
      en: 'Required for gas leaks, electrical fires, structural collapse, or vehicle fires.',
      hi: 'गैस रिसाव, बिजली की आग, या वाहन दुर्घटना में आग के खतरे के लिए।',
      kn: 'ಅನಿಲ ಸೋರಿಕೆ, ವಿದ್ಯುತ್ ಬೆಂಕಿ ಅಥವಾ ವಾಹನ ಬೆಂಕಿ ಅಪಾಯಗಳಿಗೆ ಅಗತ್ಯ.',
    },
  },
  {
    id: 'childline-1098',
    contact: '1098',
    actionType: 'call',
    priority: 'P1',
    categories: ['missing_person', 'food_shortage', 'flood'],
    name: {
      en: 'Childline & Vulnerable Protection (1098)',
      hi: 'चाइल्डलाइन एवं संवेदनशील सहायता (1098)',
      kn: 'ಮಕ್ಕಳ ಸಹಾಯವಾಣಿ (1098)',
    },
    categoryLabel: {
      en: 'Child & Elder Care',
      hi: 'बाल व बुजुर्ग सुरक्षा',
      kn: 'ಮಕ್ಕಳು ಮತ್ತು ವೃದ್ಧರ ರಕ್ಷಣೆ',
    },
    rationale: {
      en: 'Immediate coordination when minors or unaccompanied dependents are involved.',
      hi: 'जब बच्चे या आश्रित व्यक्ति लापता हों या संकट में हों तो तुरंत संपर्क करें।',
      kn: 'ಮಕ್ಕಳು ಅಥವಾ ಆಶ್ರಿತರು ಕಾಣೆಯಾದಾಗ ಅಥವಾ ಸಂಕಷ್ಟದಲ್ಲಿದ್ದಾಗ ತಕ್ಷಣ ಸಂಪರ್ಕಿಸಿ.',
    },
  },
  {
    id: 'railway-139',
    contact: '139',
    actionType: 'call',
    priority: 'P1',
    categories: ['missing_person', 'medical_emergency'],
    name: {
      en: 'Railway Protection & Transit Desk (139)',
      hi: 'रेलवे सुरक्षा एवं यात्री सहायता (139)',
      kn: 'ರೈಲ್ವೆ ಭದ್ರತೆ ಮತ್ತು ಸಹಾಯವಾಣಿ (139)',
    },
    categoryLabel: {
      en: 'Transit CCTV & RPF',
      hi: 'स्टेशन सुरक्षा',
      kn: 'ರೈಲ್ವೆ ನಿಲ್ದಾಣ ಭದ್ರತೆ',
    },
    rationale: {
      en: 'Alerts Railway Protection Force for station CCTV checks and platform announcements.',
      hi: 'स्टेशन सीसीटीवी जांच और प्लेटफॉर्म घोषणाओं के लिए रेलवे सुरक्षा बल को सूचित करें।',
      kn: 'ನಿಲ್ದಾಣದ ಸಿಸಿಟಿವಿ ಪರಿಶೀಲನೆ ಮತ್ತು ಘೋಷಣೆಗಳಿಗಾಗಿ ಆರ್‌ಪಿಎಫ್‌ಗೆ ತಿಳಿಸಿ.',
    },
  },
  {
    id: 'ration-1967',
    contact: '1967',
    actionType: 'call',
    priority: 'P1',
    categories: ['food_shortage', 'flood'],
    name: {
      en: 'Public Food & Relief Supply Helpline (1967)',
      hi: 'खाद्य एवं राहत सामग्री हेल्पलाइन (1967)',
      kn: 'ಆಹಾರ ಮತ್ತು ಪರಿಹಾರ ಪೂರೈಕೆ ಸಹಾಯವಾಣಿ (1967)',
    },
    categoryLabel: {
      en: 'Food & Water Relief',
      hi: 'राशन व पेयजल',
      kn: 'ಆಹಾರ ಮತ್ತು ಕುಡಿಯುವ ನೀರು',
    },
    rationale: {
      en: 'Coordinates state civil supplies, community kitchens, and dry ration drops.',
      hi: 'सरकारी राशन, सामुदायिक रसोई और सूखा राशन वितरण के समन्वय के लिए।',
      kn: 'ಸಾರ್ವಜನಿಕ ಪಡಿತರ, ಸಮುದಾಯ ಅಡುಗೆಮನೆ ಮತ್ತು ಪರಿಹಾರ ಸಾಮಗ್ರಿ ಪೂರೈಕೆಗಾಗಿ.',
    },
  },
  {
    id: 'women-1091',
    contact: '1091',
    actionType: 'call',
    priority: 'P1',
    categories: ['public_safety', 'missing_person'],
    name: {
      en: 'Women & Community Safety Desk (1091)',
      hi: 'महिला एवं सामुदायिक सुरक्षा हेल्पलाइन (1091)',
      kn: 'ಮಹಿಳಾ ಮತ್ತು ಸಮುದಾಯ ಸುರಕ್ಷತಾ ಸಹಾಯವಾಣಿ (1091)',
    },
    categoryLabel: {
      en: 'Safety Escort',
      hi: 'सुरक्षा सहायता',
      kn: 'ಸುರಕ್ಷತಾ ನೆರವು',
    },
    rationale: {
      en: 'Rapid police patrol dispatch for harassment, stalking, or unsafe public areas.',
      hi: 'सार्वजनिक स्थानों पर असुरक्षा या खतरे की स्थिति में त्वरित पुलिस सहायता।',
      kn: 'ಸಾರ್ವಜನಿಕ ಸ್ಥಳಗಳಲ್ಲಿ ಅಸುರಕ್ಷತೆ ಅಥವಾ ಬೆದರಿಕೆ ಎದುರಾದಾಗ ತಕ್ಷಣದ ಪೊಲೀಸ್ ನೆರವು.',
    },
  },
  {
    id: 'health-104',
    contact: '104',
    actionType: 'call',
    priority: 'P2',
    categories: ['medical_emergency', 'food_shortage'],
    name: {
      en: 'State Medical Advice & Tele-Triage (104)',
      hi: 'राज्य स्वास्थ्य सलाह हेल्पलाइन (104)',
      kn: 'ರಾಜ್ಯ ಆರೋಗ್ಯ ಸಲಹಾ ಕೇಂದ್ರ (104)',
    },
    categoryLabel: {
      en: 'Tele-Triage',
      hi: 'चिकित्सा परामर्श',
      kn: 'ವೈದ್ಯಕೀಯ ಸಲಹೆ',
    },
    rationale: {
      en: '24/7 clinician guidance while ambulance is en route or for non-transport stabilization.',
      hi: 'एम्बुलेंस आने तक प्राथमिक देखभाल और डॉक्टर की सलाह के लिए 24x7 सेवा।',
      kn: 'ಆಂಬ್ಯುಲೆನ್ಸ್ ಬರುವವರೆಗೆ ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ ಮತ್ತು ವೈದ್ಯರ ಸಲಹೆಗಾಗಿ 24x7 ಸೇವೆ.',
    },
  },
];
