/**
 * @module features/resource-directory/matcher
 * Context-aware resource matcher that filters, localizes, and prioritizes emergency contacts and field kits.
 */

import { UI_COPY } from '../../config/labels.js';
import type {
  CrisisCategory,
  MatchedResource,
  PriorityLevel,
  UserContext,
} from '../../types/crisis.js';
import { HELPLINE_DIRECTORY } from './data/helplines.js';

const PRIORITY_RANK: Record<PriorityLevel, number> = {
  P0: 0,
  P1: 1,
  P2: 2,
  P3: 3,
};

const ROLE_PREPARATION_RESOURCE: Record<
  UserContext['role'],
  Record<UserContext['language'], { name: string; contact: string; rationale: string }>
> = {
  bystander: {
    en: {
      name: 'Bystander Safety & Scene Perimeter Kit',
      contact: 'Reflective triangle / hazard lights / phone torch',
      rationale: 'Keep yourself out of oncoming danger while guiding responders to the exact spot.',
    },
    hi: {
      name: 'प्रत्यक्षदर्शी सुरक्षा व स्थान चिह्नन',
      contact: 'हज़ार्ड लाइट / टॉर्च / सुरक्षित दूरी',
      rationale: 'बचाव दल को सही स्थान दिखाते समय स्वयं को सुरक्षित दूरी पर रखें।',
    },
    kn: {
      name: 'ಸಾಕ್ಷಿ ಸುರಕ್ಷತೆ ಮತ್ತು ಸ್ಥಳ ಗುರುತು',
      contact: 'ಹಜಾರ್ಡ್ ಲೈಟ್ / ಟಾರ್ಚ್ / ಸುರಕ್ಷಿತ ಅಂತರ',
      rationale: 'ರಕ್ಷಣಾ ತಂಡಕ್ಕೆ ದಾರಿ ತೋರಿಸುವಾಗ ನೀವು ಸುರಕ್ಷಿತ ಅಂತರದಲ್ಲಿ ಇರಿ.',
    },
  },
  family: {
    en: {
      name: 'Family Medical & ID Packet',
      contact: 'Blood group, allergies, recent photo, Aadhaar/ID',
      rationale:
        'Speeds up hospital intake, missing-person verification, and shelter registration.',
    },
    hi: {
      name: 'परिवार पहचान व चिकित्सा विवरण',
      contact: 'ब्लड ग्रुप, एलर्जी, हाल की फोटो, पहचान पत्र',
      rationale: 'अस्पताल में भर्ती और लापता व्यक्ति की पहचान प्रक्रिया को तेज करता है।',
    },
    kn: {
      name: 'ಕುಟುಂಬ ಗುರುತು ಮತ್ತು ವೈದ್ಯಕೀಯ ವಿವರ',
      contact: 'ರಕ್ತದ ಗುಂಪು, ಅಲರ್ಜಿ, ಇತ್ತೀಚಿನ ಫೋಟೋ, ಗುರುತಿನ ಚೀಟಿ',
      rationale: 'ಆಸ್ಪತ್ರೆ ದಾಖಲಾತಿ ಮತ್ತು ಕಾಣೆಯಾದವರ ಪತ್ತೆ ಪ್ರಕ್ರಿಯೆಯನ್ನು ವೇಗಗೊಳಿಸುತ್ತದೆ.',
    },
  },
  volunteer: {
    en: {
      name: 'Volunteer Group & Relief Staging Point',
      contact: 'Share structured Handoff Card to local RWA / NGO group',
      rationale: 'Prevents duplicate calls and mobilizes nearest first-aid, water, or transport.',
    },
    hi: {
      name: 'स्वयंसेवक समन्वय और राहत केंद्र',
      contact: 'स्थानीय आरडब्ल्यूए / एनजीओ समूह को सारांश भेजें',
      rationale: 'दोहराव रोकता है और नजदीकी प्राथमिक उपचार व पानी पहुंचाता है।',
    },
    kn: {
      name: 'ಸ್ವಯಂಸೇವಕ ಸಮನ್ವಯ ಮತ್ತು ಪರಿಹಾರ ಕೇಂದ್ರ',
      contact: 'ಸ್ಥಳೀಯ ಆರ್‌ಡಬ್ಲ್ಯೂಎ / ಎನ್‌ಜಿಒ ಗುಂಪಿಗೆ ಸಾರಾಂಶ ಕಳುಹಿಸಿ',
      rationale: 'ಪುನರಾವರ್ತನೆ ತಪ್ಪಿಸಿ ಹತ್ತಿರದ ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ ಮತ್ತು ನೀರು ಒದಗಿಸುತ್ತದೆ.',
    },
  },
  dispatcher: {
    en: {
      name: 'Multi-Agency Dispatch Log & Landmark Pin',
      contact: 'Confirm GPS / highway km post + casualty count',
      rationale: 'Ensures ambulance, police, and fire units route to the exact access lane.',
    },
    hi: {
      name: 'बहु-एजेंसी डिस्पैच लॉग और सटीक स्थान',
      contact: 'जीपीएस / किलोमीटर पिन और घायलों की संख्या पुष्टि',
      rationale: 'एम्बुलेंस और पुलिस को बिना देरी सही रास्ते पर भेजने के लिए आवश्यक।',
    },
    kn: {
      name: 'ಬಹು-ಏಜೆನ್ಸಿ ರವಾನೆ ಲಾಗ್ ಮತ್ತು ನಿಖರ ಸ್ಥಳ',
      contact: 'ಜಿಪಿಎಸ್ / ಕಿ.ಮೀ ಗುರುತು ಮತ್ತು ಗಾಯಾಳುಗಳ ಸಂಖ್ಯೆ ದೃಢೀಕರಣ',
      rationale: 'ಆಂಬ್ಯುಲೆನ್ಸ್ ಮತ್ತು ಪೊಲೀಸರು ಸರಿಯಾದ ಮಾರ್ಗದಲ್ಲಿ ತಲುಪಲು ಅಗತ್ಯ.',
    },
  },
};

function buildPrepResource(context: UserContext): MatchedResource {
  const ui = UI_COPY[context.language];
  const roleKit = ROLE_PREPARATION_RESOURCE[context.role][context.language];
  return {
    id: `prep-${context.role}`,
    name: roleKit.name,
    category:
      context.mobility === 'low_bandwidth' ? ui.offlineSmsCategory : ui.fieldReadinessCategory,
    contact: roleKit.contact,
    actionType: context.role === 'volunteer' ? 'coordinate' : 'prepare',
    rationale: roleKit.rationale,
    priority: 'P1',
  };
}

/** Selects and prioritizes verified helplines and role-specific resources for the crisis context. */
export function matchResourcesForCrisis(
  category: CrisisCategory,
  context: UserContext,
): MatchedResource[] {
  const language = context.language;
  const matchedHelplines = HELPLINE_DIRECTORY.filter((record) =>
    record.categories.includes(category),
  )
    .map((record): MatchedResource => {
      const priorityBoosted =
        context.vulnerablePresent && record.id === 'childline-1098' ? 'P0' : record.priority;
      return {
        id: record.id,
        name: record.name[language],
        category: record.categoryLabel[language],
        contact: record.contact,
        actionType: record.actionType,
        rationale: record.rationale[language],
        priority: priorityBoosted,
      };
    })
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  return [...matchedHelplines.slice(0, 4), buildPrepResource(context)];
}
