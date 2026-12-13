import { describe, expect, it } from 'vitest';
import { formatHandoffSummary } from '../../../src/features/action-bridge/handoff.js';
import { buildActionBridge } from '../../../src/features/action-bridge/planner.js';
import { assessCrisisDeterministically } from '../../../src/features/crisis-triage/engine.js';
import { matchResourcesForCrisis } from '../../../src/features/resource-directory/matcher.js';
import type { TriageRequest } from '../../../src/types/crisis.js';

const BASE_REQUEST: TriageRequest = {
  fragments: [
    {
      id: 'F1',
      kind: 'text_message',
      text: 'Bike crash near NH-48 Manesar Toll, rider unconscious and bleeding.',
      capturedAt: '14:10 IST',
    },
  ],
  context: {
    role: 'bystander',
    mobility: 'vehicle',
    language: 'en',
    locationHint: 'NH-48 Manesar Toll',
    peopleAffected: 1,
    vulnerablePresent: true,
  },
};

describe('buildActionBridge & resource matcher', () => {
  it('never allows negative AI severityBoost to downgrade deterministic severity and filters hallucinated quotes', () => {
    const baseline = assessCrisisDeterministically(BASE_REQUEST);
    const bridge = buildActionBridge(BASE_REQUEST, baseline, {
      modelUsed: 'gemini-2.5-flash-lite',
      cached: false,
      insight: {
        detectedCategory: 'road_accident',
        severityBoost: -50,
        headline: 'Highway trauma collision',
        who: '1 rider',
        where: 'NH-48 Manesar Toll',
        when: '14:10 IST',
        summary: 'Rider needs trauma care immediately.',
        extractedTranscriptOrVisualFacts: ['Unconscious rider'],
        verbatimQuotes: [
          { fragmentId: 'F1', quote: 'rider unconscious and bleeding' },
          { fragmentId: 'F1', quote: 'completely invented quote not in text' },
        ],
        missingQuestions: [
          { question: 'Is traffic lane blocked?', whyItMatters: 'Ambulance entry' },
        ],
        contradictions: [],
        enrichedSteps: [
          {
            horizon: 'now',
            title: 'Turn on hazard lights',
            instruction: 'Alert oncoming trucks.',
            reason: 'Avoid secondary collision.',
          },
        ],
      },
    });

    expect(bridge.severityScore).toBe(baseline.baseSeverityScore);
    expect(bridge.situationBrief.verbatimQuotes).toHaveLength(1);
    expect(bridge.situationBrief.verbatimQuotes[0]?.quote).toBe('rider unconscious and bleeding');
    expect(bridge.provenance.mode).toBe('gemini_plus_rules');
    expect(bridge.handoffSummary).toContain('NH-48 Manesar Toll');
  });

  it('adapts matched resources and human metrics by role and language', () => {
    const enVolunteer = matchResourcesForCrisis('flood', {
      role: 'volunteer',
      mobility: 'low_bandwidth',
      language: 'en',
      locationHint: '',
      peopleAffected: 10,
      vulnerablePresent: true,
    });
    const knFamily = matchResourcesForCrisis('flood', {
      role: 'family',
      mobility: 'trapped',
      language: 'kn',
      locationHint: '',
      peopleAffected: 3,
      vulnerablePresent: true,
    });

    expect(enVolunteer.some((r) => r.contact === '1078')).toBe(true);
    expect(enVolunteer.some((r) => r.actionType === 'coordinate')).toBe(true);
    expect(knFamily.some((r) => r.actionType === 'prepare')).toBe(true);

    const compactSummary = formatHandoffSummary(
      {
        category: 'flood',
        priority: 'P1',
        severityScore: 70,
        urgencyWindowMinutes: 45,
        situationBrief: {
          headline: 'Flood zone alert',
          who: '2 affected',
          where: 'Gate 1',
          when: 'Now',
          summary: 'Rising water',
          extractedFacts: [],
          verbatimQuotes: [],
        },
        resources: [],
        actionSteps: [],
      },
      'hi',
    );
    expect(compactSummary).toContain('P1');

    const baseline = assessCrisisDeterministically(BASE_REQUEST);
    const conflictBridge = buildActionBridge(BASE_REQUEST, baseline, {
      modelUsed: 'gemini-2.5-flash',
      cached: false,
      insight: {
        detectedCategory: 'road_accident',
        severityBoost: 4,
        headline: 'Crash alert',
        who: '1 rider',
        where: 'NH-48',
        when: 'Now',
        summary: 'Crash summary',
        extractedTranscriptOrVisualFacts: [],
        verbatimQuotes: [],
        missingQuestions: [],
        contradictions: ['Witness reports differ'],
        enrichedSteps: [],
      },
    });
    expect(conflictBridge.contradictions).toEqual(['Witness reports differ']);
    expect(conflictBridge.actionSteps.length).toBeGreaterThan(0);
  });
});
