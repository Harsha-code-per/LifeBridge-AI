/**
 * @module config/labels
 * Localized UI copy dictionary in English, Hindi, and Kannada so every screen, control, and state adapts to user language.
 */

import type {
  ActionHorizon,
  CrisisCategory,
  FragmentKind,
  MobilityMode,
  SupportedLanguage,
  UserRole,
} from '../types/crisis.js';

interface UiCopy {
  skipLink: string;
  brandSubtitle: string;
  privacyBadge: string;
  heroTitle: string;
  heroLead: string;
  intakeHeading: string;
  presetPrompt: string;
  fragmentsLegend: string;
  addFragment: string;
  removeFragment: string;
  fragmentPlaceholder: string;
  attachPhoto: string;
  recordVoice: string;
  stopVoice: string;
  voiceUnsupported: string;
  contextLegend: string;
  roleLabel: string;
  mobilityLabel: string;
  peopleLabel: string;
  locationLabel: string;
  locationPlaceholder: string;
  vulnerableLabel: string;
  analyzeButton: string;
  analyzingButton: string;
  bridgeHeading: string;
  emptyTitle: string;
  emptyBody: string;
  severityLabel: string;
  whoLabel: string;
  whereLabel: string;
  whenLabel: string;
  gapsHeading: string;
  conflictsHeading: string;
  stepsHeading: string;
  resourcesHeading: string;
  handoffHeading: string;
  copyHandoff: string;
  copiedHandoff: string;
  downloadCard: string;
  printCard: string;
  dialNow: string;
  errorPrefix: string;
  howItWorksTitle: string;
  howCards: readonly { title: string; body: string }[];
  footerPrivacy: string;
  provenanceAi: string;
  provenanceRules: string;
  cachedTag: string;
  tabActions: string;
  tabGaps: string;
  tabHandoff: string;
  vulnerableShort: string;
  noGapsMessage: string;
  languageSelectorLabel: string;
  decreasePeopleLabel: string;
  increasePeopleLabel: string;
  signalTypeGroupLabel: string;
  reportTextLabel: string;
  attachAudio: string;
  removeAttachment: string;
  audioReadyLabel: string;
  photoReadyLabel: string;
  photoAltPrefix: string;
  citationsHeading: string;
  railLocking: string;
  railLocked: string;
  meterUnitLabel: string;
  copyFailed: string;
  voiceError: string;
  offlineRulesSuffix: string;
  payloadTooLargeClient: string;
  sourceTagGemini: string;
  sourceTagRules: string;
  offlineSmsCategory: string;
  fieldReadinessCategory: string;
}

export const UI_COPY: Record<SupportedLanguage, UiCopy> = {
  en: {
    skipLink: 'Skip to triage workbench',
    brandSubtitle: 'Turning Real-World Crises into Action',
    privacyBadge: 'Zero message retention',
    heroTitle: 'Fuse scattered crisis signals into one verified action bridge.',
    heroLead:
      'Combine messy text messages, voice notes, photos, and unstructured reports. Deterministic safety rules + Gemini AI isolate what matters in seconds.',
    intakeHeading: '01 // Scattered Signal Intake',
    presetPrompt: 'One-tap realistic scenarios:',
    fragmentsLegend: 'Crisis Fragments (Voice, Photo, Text, Report)',
    addFragment: 'Add Signal',
    removeFragment: 'Remove',
    fragmentPlaceholder: 'Paste a WhatsApp forward, caller quote, landmark, or observation…',
    attachPhoto: 'Attach Photo',
    recordVoice: 'Voice Dictate',
    stopVoice: 'Stop Mic',
    voiceUnsupported: 'Voice dictation unavailable in this browser — type or attach audio.',
    contextLegend: 'Responder Context (Adapts Resources & Steps)',
    roleLabel: 'Your Role',
    mobilityLabel: 'Situation / Mobility',
    peopleLabel: 'People Affected',
    locationLabel: 'Location / Landmark Hint',
    locationPlaceholder: 'e.g., NH-48 near Manesar Toll, Bengaluru Indiranagar',
    vulnerableLabel: 'Children, elderly, or injured dependents present',
    analyzeButton: 'Lock Signal & Build Action Bridge',
    analyzingButton: 'Locking Signals & Fusing Brief…',
    bridgeHeading: '02 // Structured Action Bridge',
    emptyTitle: 'Ready for scattered emergency inputs',
    emptyBody:
      'Pick any scenario on the left or drop text, voice, and photos to generate a structured situation brief, gap questions, matched helplines, and a shareable handoff card.',
    severityLabel: 'Severity Index',
    whoLabel: 'Who',
    whereLabel: 'Where',
    whenLabel: 'When',
    gapsHeading: 'Missing Critical Facts (Ask Now)',
    conflictsHeading: 'Cross-Fragment Contradictions',
    stepsHeading: 'Timely Action Timeline',
    resourcesHeading: 'Matched Emergency Resources',
    handoffHeading: 'One-Tap Handoff Card (WhatsApp / SMS / 112)',
    copyHandoff: 'Copy Dispatch Card',
    copiedHandoff: 'Copied to Clipboard',
    downloadCard: 'Download .txt',
    printCard: 'Print Card',
    dialNow: 'Call',
    errorPrefix: 'Please fix before locking signal:',
    howItWorksTitle: 'How LIFEBridge Turns Chaos into Action',
    howCards: [
      {
        title: '1. Deterministic Safety Rules',
        body: 'Pure domain rules classify all 6 crisis types, compute P0–P3 severity and response windows in code, and detect missing facts or contradictions first.',
      },
      {
        title: '2. Gemini Multimodal Fusion',
        body: 'Fenced text, live voice transcripts, and EXIF-stripped photos are fused via schema-validated Gemini JSON output with verbatim source citations.',
      },
      {
        title: '3. Context-Aware Action Bridge',
        body: 'Outputs adapt to your role, mobility, vulnerable dependents, and language (EN / HI / KN), ready for one-tap 112/108 dialing and WhatsApp handoff.',
      },
    ],
    footerPrivacy:
      'LIFEBridge AI processes reports statelessly in memory and never stores personal crisis messages. Always call 112 / 108 directly when life is in immediate danger.',
    provenanceAi: 'Gemini AI + Safety Rules',
    provenanceRules: 'Deterministic Safety Rules Fallback',
    cachedTag: 'Cached',
    tabActions: 'Actions & Helplines',
    tabGaps: 'Gaps & Citations',
    tabHandoff: 'Share Handoff',
    vulnerableShort: 'Child / Elder / Injured present',
    noGapsMessage: 'All critical triage fields are present across the fused signals.',
    languageSelectorLabel: 'Language selector',
    decreasePeopleLabel: 'Decrease people affected',
    increasePeopleLabel: 'Increase people affected',
    signalTypeGroupLabel: 'signal type',
    reportTextLabel: 'report text',
    attachAudio: 'Attach Audio',
    removeAttachment: 'Remove media',
    audioReadyLabel: 'audio clip attached for Gemini analysis',
    photoReadyLabel: 'photo ready for Gemini vision',
    photoAltPrefix: 'Attached scene evidence for',
    citationsHeading: 'Verified Signal Citations',
    railLocking: 'Fusing crisis fragments into structured Action Bridge',
    railLocked: 'Signal lock active',
    meterUnitLabel: 'out of 100',
    copyFailed: 'Clipboard unavailable — use Download .txt instead.',
    voiceError: 'Microphone access denied or audio failed — type or attach audio.',
    offlineRulesSuffix: '(Offline safety rules applied)',
    payloadTooLargeClient:
      'Combined fragments exceed the 1.5 MB upload limit — remove a large attachment.',
    sourceTagGemini: 'Gemini',
    sourceTagRules: 'Rules',
    offlineSmsCategory: 'Offline / SMS',
    fieldReadinessCategory: 'Field Readiness',
  },
  hi: {
    skipLink: 'ट्राइएज कार्यक्षेत्र पर जाएं',
    brandSubtitle: 'संकट की सूचनाओं को त्वरित कार्रवाई में बदलें',
    privacyBadge: 'कोई व्यक्तिगत डेटा संग्रहित नहीं',
    heroTitle: 'बिखरे हुए आपातकालीन संदेशों को सटीक कार्रवाई में बदलें।',
    heroLead:
      'व्हाट्सएप संदेश, वॉयस नोट्स, फोटो और रिपोर्ट एक साथ जोड़ें। सुरक्षा नियम और जेमिनी एआई सेकंडों में सही कदम तय करते हैं।',
    intakeHeading: '01 // बिखरे संकेत दर्ज करें',
    presetPrompt: 'एक क्लिक में वास्तविक उदाहरण आज़माएं:',
    fragmentsLegend: 'आपातकालीन अंश (वॉयस, फोटो, टेक्स्ट, रिपोर्ट)',
    addFragment: 'अंश जोड़ें',
    removeFragment: 'हटाएं',
    fragmentPlaceholder: 'संदेश, कॉलर की बात, लैंडमार्क या अवलोकन लिखें…',
    attachPhoto: 'फोटो जोड़ें',
    recordVoice: 'बोलकर लिखें',
    stopVoice: 'माइक रोकें',
    voiceUnsupported: 'इस ब्राउज़र में वॉयस टाइपिंग उपलब्ध नहीं है — लिखें या फोटो जोड़ें।',
    contextLegend: 'आपकी स्थिति (सलाह व संसाधन बदलते हैं)',
    roleLabel: 'आपकी भूमिका',
    mobilityLabel: 'वर्तमान परिस्थिति',
    peopleLabel: 'प्रभावित लोग',
    locationLabel: 'स्थान / लैंडमार्क संकेत',
    locationPlaceholder: 'जैसे: NH-48 मानेसर टोल के पास, या मुख्य बाजार',
    vulnerableLabel: 'बच्चे, बुजुर्ग या गंभीर घायल शामिल हैं',
    analyzeButton: 'संकेत लॉक करें और कार्य योजना बनाएं',
    analyzingButton: 'संकेत जोड़े जा रहे हैं…',
    bridgeHeading: '02 // संरचित कार्य योजना (Action Bridge)',
    emptyTitle: 'संकट विवरण की प्रतीक्षा में',
    emptyBody:
      'बाईं ओर किसी उदाहरण को चुनें या टेक्स्ट, आवाज व फोटो डालें — तुरंत स्थिति सारांश, आवश्यक प्रश्न, हेल्पलाइन नंबर और साझा करने योग्य कार्ड पाएं।',
    severityLabel: 'गंभीरता स्तर',
    whoLabel: 'कौन',
    whereLabel: 'कहां',
    whenLabel: 'कब',
    gapsHeading: 'अधूरी महत्वपूर्ण जानकारी (तुरंत पूछें)',
    conflictsHeading: 'संदेशों में विरोधाभास',
    stepsHeading: 'समयबद्ध कार्रवाई कदम',
    resourcesHeading: 'उपयुक्त आपातकालीन संसाधन',
    handoffHeading: 'त्वरित साझा कार्ड (WhatsApp / SMS / 112)',
    copyHandoff: 'डिस्पैच कार्ड कॉपी करें',
    copiedHandoff: 'कॉपी हो गया',
    downloadCard: '.txt डाउनलोड',
    printCard: 'प्रिंट कार्ड',
    dialNow: 'कॉल करें',
    errorPrefix: 'आगे बढ़ने से पहले कृपया सुधारें:',
    howItWorksTitle: 'LIFEBridge कैसे निर्णय लेता है',
    howCards: [
      {
        title: '1. सटीक सुरक्षा नियम',
        body: 'सबसे पहले नियम सभी 6 संकट श्रेणियों की पहचान करते हैं, P0–P3 गंभीरता तय करते हैं और अधूरे तथ्यों व विरोधाभास को पकड़ते हैं।',
      },
      {
        title: '2. जेमिनी मल्टीमॉडल विश्लेषण',
        body: 'सुरक्षित टेक्स्ट, आवाज और फोटो को स्कीमा-सत्यापित जेमिनी JSON के माध्यम से सटीक संदर्भों के साथ जोड़ा जाता है।',
      },
      {
        title: '3. स्थिति के अनुसार कार्य योजना',
        body: 'आपकी भूमिका, परिस्थिति और भाषा के अनुसार 112/108 कॉल और व्हाट्सएप साझा करने योग्य कार्ड तुरंत तैयार होता है।',
      },
    ],
    footerPrivacy:
      'LIFEBridge AI आपके संदेशों को सर्वर पर सहेजता नहीं है। जान को तत्काल खतरा होने पर सीधे 112 / 108 पर कॉल करें।',
    provenanceAi: 'जेमिनी AI + सुरक्षा नियम',
    provenanceRules: 'ऑफलाइन सुरक्षा नियम (फॉलबैक)',
    cachedTag: 'कैश्ड',
    tabActions: 'कार्रवाई व हेल्पलाइन',
    tabGaps: 'कमियां व प्रमाण',
    tabHandoff: 'साझा कार्ड',
    vulnerableShort: 'बच्चे / बुजुर्ग / गंभीर घायल शामिल',
    noGapsMessage: 'सभी मुख्य आपातकालीन तथ्य इन संकेतों में मौजूद हैं।',
    languageSelectorLabel: 'भाषा चुनें',
    decreasePeopleLabel: 'प्रभावित लोगों की संख्या घटाएं',
    increasePeopleLabel: 'प्रभावित लोगों की संख्या बढ़ाएं',
    signalTypeGroupLabel: 'संकेत प्रकार',
    reportTextLabel: 'रिपोर्ट विवरण',
    attachAudio: 'ऑडियो जोड़ें',
    removeAttachment: 'मीडिया हटाएं',
    audioReadyLabel: 'ऑडियो क्लिप जेमिनी विश्लेषण के लिए तैयार है',
    photoReadyLabel: 'फोटो जेमिनी विश्लेषण के लिए तैयार है',
    photoAltPrefix: 'संलग्न घटना फोटो',
    citationsHeading: 'सत्यापित संदेश प्रमाण',
    railLocking: 'संकट संकेतों को कार्य योजना में जोड़ा जा रहा है',
    railLocked: 'सिग्नल लॉक सक्रिय',
    meterUnitLabel: '100 में से',
    copyFailed: 'क्लिपबोर्ड अनुपलब्ध — .txt डाउनलोड का उपयोग करें।',
    voiceError: 'माइक अनुमति अस्वीकृत या ऑडियो विफल — लिखें या ऑडियो जोड़ें।',
    offlineRulesSuffix: '(ऑफलाइन सुरक्षा नियम लागू)',
    payloadTooLargeClient: 'कुल सामग्री 1.5 MB सीमा से अधिक है — कृपया बड़ा मीडिया हटाएं।',
    sourceTagGemini: 'जेमिनी',
    sourceTagRules: 'नियम',
    offlineSmsCategory: 'ऑफलाइन / एसएमएस',
    fieldReadinessCategory: 'त्वरित तैयारी',
  },
  kn: {
    skipLink: 'ತುರ್ತು ಕಾರ್ಯಕ್ಷೇತ್ರಕ್ಕೆ ತೆರಳಿ',
    brandSubtitle: 'ತುರ್ತು ಮಾಹಿತಿಯನ್ನು ತಕ್ಷಣದ ಕ್ರಿಯೆಯನ್ನಾಗಿ ಪರಿವರ್ತಿಸಿ',
    privacyBadge: 'ವೈಯಕ್ತಿಕ ಸಂದೇಶಗಳನ್ನು ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ',
    heroTitle: 'ಹರಡಿದ ತುರ್ತು ಸಂದೇಶಗಳನ್ನು ಸ್ಪಷ್ಟ ಕ್ರಿಯಾ ಯೋಜನೆಯಾಗಿ ಜೋಡಿಸಿ.',
    heroLead:
      'ಪಠ್ಯ ಸಂದೇಶಗಳು, ಧ್ವನಿ ಟಿಪ್ಪಣಿಗಳು, ಫೋಟೋಗಳು ಮತ್ತು ವರದಿಗಳನ್ನು ಒಟ್ಟುಗೂಡಿಸಿ. ಸುರಕ್ಷತಾ ನಿಯಮಗಳು ಮತ್ತು ಜೆಮಿನಿ AI ಕ್ಷಣಗಳಲ್ಲಿ ಮುಂದಿನ ಹೆಜ್ಜೆ ತೋರಿಸುತ್ತವೆ.',
    intakeHeading: '01 // ಹರಡಿದ ಸಂಕೇತಗಳನ್ನು ಸೇರಿಸಿ',
    presetPrompt: 'ಒಂದು ಕ್ಲಿಕ್ ನೈಜ ಉದಾಹರಣೆಗಳು:',
    fragmentsLegend: 'ತುರ್ತು ತುಣುಕುಗಳು (ಧ್ವನಿ, ಫೋಟೋ, ಪಠ್ಯ, ವರದಿ)',
    addFragment: 'ತುಣುಕು ಸೇರಿಸಿ',
    removeFragment: 'ತೆಗೆಯಿರಿ',
    fragmentPlaceholder: 'ವಾಟ್ಸಾಪ್ ಸಂದೇಶ, ಕರೆ ವಿವರ ಅಥವಾ ಸ್ಥಳದ ಗುರುತು ನಮೂದಿಸಿ…',
    attachPhoto: 'ಫೋಟೋ ಲಗತ್ತಿಸಿ',
    recordVoice: 'ಧ್ವನಿ ದಾಖಲಿಸಿ',
    stopVoice: 'ನಿಲ್ಲಿಸಿ',
    voiceUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಲಿಪ್ಯಂತರ ಲಭ್ಯವಿಲ್ಲ — ಪಠ್ಯ ಟೈಪ್ ಮಾಡಿ.',
    contextLegend: 'ನಿಮ್ಮ ಪರಿಸ್ಥಿತಿ (ಸಂಪನ್ಮೂಲ ಮತ್ತು ಕ್ರಮ ಬದಲಾಗುತ್ತದೆ)',
    roleLabel: 'ನಿಮ್ಮ ಪಾತ್ರ',
    mobilityLabel: 'ಪರಿಸ್ಥಿತಿ / ಚಲನೆ',
    peopleLabel: 'ಪ್ರಭಾವಿತ ಜನರು',
    locationLabel: 'ಸ್ಥಳ / ಗುರುತು ಸುಳಿವು',
    locationPlaceholder: 'ಉದಾ: ಇಂದಿರಾನಗರ ಮೆಟ್ರೋ ಹತ್ತಿರ ಅಥವಾ NH-48 ಟೋಲ್',
    vulnerableLabel: 'ಮಕ್ಕಳು, ವೃದ್ಧರು ಅಥವಾ ಗಾಯಾಳುಗಳು ಇದ್ದಾರೆ',
    analyzeButton: 'ಸಂಕೇತ ಲಾಕ್ ಮಾಡಿ & ಕ್ರಿಯಾ ಸೇತುವೆ ರಚಿಸಿ',
    analyzingButton: 'ಸಂಕೇತಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ…',
    bridgeHeading: '02 // ರಚನಾತ್ಮಕ ಕ್ರಿಯಾ ಸೇತುವೆ',
    emptyTitle: 'ತುರ್ತು ಮಾಹಿತಿಗಾಗಿ ಸಿದ್ಧವಾಗಿದೆ',
    emptyBody:
      'ಎಡಭಾಗದಲ್ಲಿ ಉದಾಹರಣೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಪಠ್ಯ, ಧ್ವನಿ ಮತ್ತು ಫೋಟೋ ಸೇರಿಸಿ — ಸ್ಪಷ್ಟ ಸಾರಾಂಶ, ಕೊರತೆ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಸಹಾಯವಾಣಿ ಪಡೆಯಿರಿ.',
    severityLabel: 'ತೀವ್ರತಾ ಸೂಚ್ಯಂಕ',
    whoLabel: 'ಯಾರು',
    whereLabel: 'ಎಲ್ಲಿ',
    whenLabel: 'ಯಾವಾಗ',
    gapsHeading: 'ಕೊರತೆಯಿರುವ ಪ್ರಮುಖ ಮಾಹಿತಿ',
    conflictsHeading: 'ಸಂದೇಶಗಳಲ್ಲಿನ ವಿರೋಧಾಭಾಸ',
    stepsHeading: 'ಸಮಯಾನುಸಾರ ಕ್ರಿಯಾ ಹಂತಗಳು',
    resourcesHeading: 'ಸೂಕ್ತ ತುರ್ತು ಸಂಪನ್ಮೂಲಗಳು',
    handoffHeading: 'ಹಂಚಿಕೆ ಕಾರ್ಡ್ (WhatsApp / SMS / 112)',
    copyHandoff: 'ಕಾರ್ಡ್ ನಕಲಿಸಿ',
    copiedHandoff: 'ನಕಲಿಸಲಾಗಿದೆ',
    downloadCard: '.txt ಡೌನ್‌ಲೋಡ್',
    printCard: 'ಮುದ್ರಿಸಿ',
    dialNow: 'ಕರೆ',
    errorPrefix: 'ದಯವಿಟ್ಟು ಸರಿಪಡಿಸಿ:',
    howItWorksTitle: 'LIFEBridge ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ',
    howCards: [
      {
        title: '1. ಸುರಕ್ಷತಾ ನಿಯಮಗಳ ವಿಶ್ಲೇಷಣೆ',
        body: 'ಮೊದಲಿಗೆ ನಿಯಮಗಳು ಎಲ್ಲಾ 6 ತುರ್ತು ವಿಧಗಳನ್ನು ವರ್ಗೀಕರಿಸಿ, P0–P3 ತೀವ್ರತೆ ಮತ್ತು ಕೊರತೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಪತ್ತೆಹಚ್ಚುತ್ತವೆ.',
      },
      {
        title: '2. ಜೆಮಿನಿ ಮಲ್ಟಿಮೋಡಲ್ ಸಂಯೋಜನೆ',
        body: 'ಪಠ್ಯ, ಧ್ವನಿ ಮತ್ತು ಫೋಟೋಗಳನ್ನು ಸ್ಕೀಮಾ-ಪರಿಶೀಲಿಸಿದ ಜೆಮಿನಿ JSON ಮೂಲಕ ನಿಖರ ಉಲ್ಲೇಖಗಳೊಂದಿಗೆ ಜೋಡಿಸಲಾಗುತ್ತದೆ.',
      },
      {
        title: '3. ಪರಿಸ್ಥಿತಿಗೆ ತಕ್ಕ ಕ್ರಿಯಾ ಸೇತುವೆ',
        body: 'ನಿಮ್ಮ ಪಾತ್ರ, ಚಲನೆ ಮತ್ತು ಭಾಷೆಗೆ ಅನುಗುಣವಾಗಿ 112/108 ಕರೆ ಮತ್ತು ವಾಟ್ಸಾಪ್ ಹಂಚಿಕೆ ಕಾರ್ಡ್ ಸಿದ್ಧವಾಗುತ್ತದೆ.',
      },
    ],
    footerPrivacy:
      'LIFEBridge AI ವೈಯಕ್ತಿಕ ಸಂದೇಶಗಳನ್ನು ಸರ್ವರ್‌ನಲ್ಲಿ ಉಳಿಸುವುದಿಲ್ಲ. ಜೀವಕ್ಕೆ ತಕ್ಷಣದ ಅಪಾಯವಿದ್ದರೆ 112 / 108 ಗೆ ಕರೆ ಮಾಡಿ.',
    provenanceAi: 'ಜೆಮಿನಿ AI + ಸುರಕ್ಷತಾ ನಿಯಮಗಳು',
    provenanceRules: 'ಸುರಕ್ಷತಾ ನಿಯಮಗಳ ಫಾಲ್‌ಬ್ಯಾಕ್',
    cachedTag: 'ಕ್ಯಾಶ್',
    tabActions: 'ಕ್ರಮಗಳು & ಸಹಾಯವಾಣಿ',
    tabGaps: 'ಕೊರತೆ & ಉಲ್ಲೇಖ',
    tabHandoff: 'ಹಂಚಿಕೆ ಕಾರ್ಡ್',
    vulnerableShort: 'ಮಕ್ಕಳು / ವೃದ್ಧರು / ಗಾಯಾಳುಗಳಿದ್ದಾರೆ',
    noGapsMessage: 'ಎಲ್ಲಾ ಪ್ರಮುಖ ತುರ್ತು ವಿವರಗಳು ಈ ಸಂಕೇತಗಳಲ್ಲಿವೆ.',
    languageSelectorLabel: 'ಭಾಷೆ ಆಯ್ಕೆ',
    decreasePeopleLabel: 'ಪ್ರಭಾವಿತರ ಸಂಖ್ಯೆ ಕಡಿಮೆ ಮಾಡಿ',
    increasePeopleLabel: 'ಪ್ರಭಾವಿತರ ಸಂಖ್ಯೆ ಹೆಚ್ಚಿಸಿ',
    signalTypeGroupLabel: 'ಸಂಕೇತ ವಿಧ',
    reportTextLabel: 'ವರದಿ ಪಠ್ಯ',
    attachAudio: 'ಆಡಿಯೋ ಲಗತ್ತಿಸಿ',
    removeAttachment: 'ಮಾಧ್ಯಮ ತೆಗೆಯಿರಿ',
    audioReadyLabel: 'ಜೆಮಿನಿ ವಿಶ್ಲೇಷಣೆಗೆ ಆಡಿಯೋ ಸಿದ್ಧವಾಗಿದೆ',
    photoReadyLabel: 'ಜೆಮಿನಿ ದೃಶ್ಯ ವಿಶ್ಲೇಷಣೆಗೆ ಫೋಟೋ ಸಿದ್ಧವಾಗಿದೆ',
    photoAltPrefix: 'ಲಗತ್ತಿಸಿದ ಘಟನೆಯ ಫೋಟೋ',
    citationsHeading: 'ಪರಿಶೀಲಿಸಿದ ಸಂಕೇತ ಉಲ್ಲೇಖಗಳು',
    railLocking: 'ತುರ್ತು ತುಣುಕುಗಳನ್ನು ಕ್ರಿಯಾ ಸೇತುವೆಗೆ ಜೋಡಿಸಲಾಗುತ್ತಿದೆ',
    railLocked: 'ಸಿಗ್ನಲ್ ಲಾಕ್ ಸಕ್ರಿಯವಾಗಿದೆ',
    meterUnitLabel: '100 ರಲ್ಲಿ',
    copyFailed: 'ಕ್ಲಿಪ್‌ಬೋರ್ಡ್ ಲಭ್ಯವಿಲ್ಲ — .txt ಡೌನ್‌ಲೋಡ್ ಬಳಸಿ.',
    voiceError: 'ಮೈಕ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ — ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಆಡಿಯೋ ಲಗತ್ತಿಸಿ.',
    offlineRulesSuffix: '(ಆಫ್‌ಲೈನ್ ಸುರಕ್ಷತಾ ನಿಯಮಗಳು ಅನ್ವಯ)',
    payloadTooLargeClient: 'ಒಟ್ಟು ಗಾತ್ರ 1.5 MB ಮಿತಿಯನ್ನು ಮೀರಿದೆ — ದಯವಿಟ್ಟು ದೊಡ್ಡ ಫೈಲ್ ತೆಗೆಯಿರಿ.',
    sourceTagGemini: 'ಜೆಮಿನಿ',
    sourceTagRules: 'ನಿಯಮಗಳು',
    offlineSmsCategory: 'ಆಫ್‌ಲೈನ್ / SMS',
    fieldReadinessCategory: 'ಕ್ಷೇತ್ರ ಸಿದ್ಧತೆ',
  },
};

export const FRAGMENT_KIND_LABELS: Record<SupportedLanguage, Record<FragmentKind, string>> = {
  en: {
    text_message: 'Text',
    voice_transcript: 'Voice',
    photo: 'Photo',
    unstructured_report: 'Report',
  },
  hi: {
    text_message: 'टेक्स्ट',
    voice_transcript: 'वॉयस',
    photo: 'फोटो',
    unstructured_report: 'रिपोर्ट',
  },
  kn: {
    text_message: 'ಪಠ್ಯ',
    voice_transcript: 'ಧ್ವನಿ',
    photo: 'ಫೋಟೋ',
    unstructured_report: 'ವರದಿ',
  },
};

export const ROLE_LABELS: Record<SupportedLanguage, Record<UserRole, string>> = {
  en: {
    bystander: 'Bystander',
    family: 'Family',
    volunteer: 'Volunteer',
    dispatcher: 'Coordinator',
  },
  hi: {
    bystander: 'प्रत्यक्षदर्शी',
    family: 'परिवार',
    volunteer: 'स्वयंसेवक',
    dispatcher: 'समन्वयक',
  },
  kn: {
    bystander: 'ಸಾಕ್ಷಿ',
    family: 'ಕುಟುಂಬ',
    volunteer: 'ಸ್ವಯಂಸೇವಕ',
    dispatcher: 'ಸಮನ್ವಯಕ',
  },
};

export const MOBILITY_LABELS: Record<SupportedLanguage, Record<MobilityMode, string>> = {
  en: {
    standard: 'Mobile & Connected',
    on_foot: 'On Foot',
    vehicle: 'In Vehicle',
    trapped: 'Trapped / Cannot Move',
    low_bandwidth: 'Low Battery / Weak Network',
  },
  hi: {
    standard: 'सामान्य नेटवर्क',
    on_foot: 'पैदल',
    vehicle: 'वाहन में',
    trapped: 'फंसे हुए / हिल नहीं सकते',
    low_bandwidth: 'कम बैटरी / कमजोर नेटवर्क',
  },
  kn: {
    standard: 'ಸಾಮಾನ್ಯ ಸಂಪರ್ಕ',
    on_foot: 'ನಡಿಗೆಯಲ್ಲಿ',
    vehicle: 'ವಾಹನದಲ್ಲಿ',
    trapped: 'ಸಿಲುಕಿಕೊಂಡಿದ್ದಾರೆ',
    low_bandwidth: 'ಕಡಿಮೆ ಬ್ಯಾಟರಿ / ನೆಟ್‌ವರ್ಕ್',
  },
};

export const CATEGORY_LABELS: Record<SupportedLanguage, Record<CrisisCategory, string>> = {
  en: {
    road_accident: 'Road Accident',
    flood: 'Flood',
    medical_emergency: 'Medical Emergency',
    missing_person: 'Missing Person',
    food_shortage: 'Food Shortage',
    public_safety: 'Public Safety Threat',
  },
  hi: {
    road_accident: 'सड़क दुर्घटना',
    flood: 'बाढ़',
    medical_emergency: 'चिकित्सा आपातकाल',
    missing_person: 'लापता व्यक्ति',
    food_shortage: 'भोजन संकट',
    public_safety: 'सार्वजनिक सुरक्षा खतरा',
  },
  kn: {
    road_accident: 'ರಸ್ತೆ ಅಪಘಾತ',
    flood: 'ಪ್ರವಾಹ',
    medical_emergency: 'ವೈದ್ಯಕೀಯ ತುರ್ತು',
    missing_person: 'ಕಾಣೆಯಾದ ವ್ಯಕ್ತಿ',
    food_shortage: 'ಆಹಾರ ಕೊರತೆ',
    public_safety: 'ಸಾರ್ವಜನಿಕ ಸುರಕ್ಷತೆ',
  },
};

export const HORIZON_LABELS: Record<SupportedLanguage, Record<ActionHorizon, string>> = {
  en: {
    now: 'Do Now (0–5 min)',
    next_15m: 'Next 15 min',
    follow_up: 'Follow-Up & Handoff',
  },
  hi: {
    now: 'अभी करें (0–5 मिनट)',
    next_15m: 'अगले 15 मिनट',
    follow_up: 'सहायता व साझा करें',
  },
  kn: {
    now: 'ಈಗಲೇ ಮಾಡಿ (0–5 ನಿಮಿಷ)',
    next_15m: 'ಮುಂದಿನ 15 ನಿಮಿಷ',
    follow_up: 'ಮುಂದಿನ ಕ್ರಮ ಮತ್ತು ಹಂಚಿಕೆ',
  },
};
