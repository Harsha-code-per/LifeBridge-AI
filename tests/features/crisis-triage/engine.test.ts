import { describe, expect, it } from 'vitest';
import { CRISIS_PRESETS } from '../../../src/config/presets.js';
import {
  assessCrisisDeterministically,
  priorityToUrgencyMinutes,
  scoreToPriority,
} from '../../../src/features/crisis-triage/engine.js';
import type { TriageRequest } from '../../../src/types/crisis.js';

describe('assessCrisisDeterministically', () => {
  it.each(CRISIS_PRESETS)('classifies preset $id accurately', (preset) => {
    const assessment = assessCrisisDeterministically({
      fragments: [...preset.fragments],
      context: { ...preset.context },
    });
    expect(assessment.category).toBe(preset.id);
    expect(assessment.baseSeverityScore).toBeGreaterThanOrEqual(50);
    expect(assessment.baseSteps.length).toBeGreaterThanOrEqual(3);
  });

  it('maps severity boundaries to P0-P3 and urgency windows', () => {
    expect(scoreToPriority(85)).toBe('P0');
    expect(scoreToPriority(65)).toBe('P1');
    expect(scoreToPriority(40)).toBe('P2');
    expect(scoreToPriority(20)).toBe('P3');
    expect(priorityToUrgencyMinutes('P0')).toBe(20);
    expect(priorityToUrgencyMinutes('P3')).toBe(360);
  });

  it('detects missing location and domain probes in English, Hindi, and Kannada', () => {
    for (const language of ['en', 'hi', 'kn'] as const) {
      const request: TriageRequest = {
        fragments: [{ id: 'F1', kind: 'text_message', text: 'Two bike collision reported' }],
        context: {
          role: 'bystander',
          mobility: 'standard',
          language,
          locationHint: '',
          peopleAffected: 1,
          vulnerablePresent: false,
        },
      };
      const result = assessCrisisDeterministically(request);
      expect(result.missingFacts.some((gap) => gap.id === 'missing-location')).toBe(true);
      expect(result.missingFacts.some((gap) => gap.id === 'victim-consciousness')).toBe(true);
    }
  });

  it('detects cross-fragment casualty and headcount contradictions', () => {
    const request: TriageRequest = {
      fragments: [
        { id: 'F1', kind: 'text_message', text: '3 people injured and bleeding near highway toll' },
        { id: 'F2', kind: 'voice_transcript', text: 'Everyone safe, actually 5 people hurt' },
      ],
      context: {
        role: 'dispatcher',
        mobility: 'trapped',
        language: 'en',
        locationHint: 'NH-48 Toll',
        peopleAffected: 5,
        vulnerablePresent: true,
      },
    };
    const result = assessCrisisDeterministically(request);
    expect(result.contradictions.length).toBe(2);
    expect(result.priority).toBe('P0');
  });

  it('handles benign low-context text safely without throwing', () => {
    const request: TriageRequest = {
      fragments: [{ id: 'F1', kind: 'unstructured_report', text: 'Need status check for family' }],
      context: {
        role: 'family',
        mobility: 'standard',
        language: 'en',
        locationHint: 'MG Road',
        peopleAffected: 1,
        vulnerablePresent: false,
      },
    };
    const result = assessCrisisDeterministically(request);
    expect(result.extractedWhere).toBe('MG Road');
    expect(result.baseSeverityScore).toBeGreaterThanOrEqual(10);
  });
});
