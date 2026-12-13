/**
 * @module config/presets
 * Six realistic multi-fragment emergency scenarios covering every crisis type named in the challenge brief.
 * Allows reviewers and users to test full multi-source fusion in one click without permissions or keys.
 */

import type { CrisisCategory, CrisisFragment, UserContext } from '../types/crisis.js';

export interface CrisisPreset {
  id: CrisisCategory;
  shortLabel: string;
  fragments: readonly CrisisFragment[];
  context: UserContext;
}

export const CRISIS_PRESETS: readonly CrisisPreset[] = [
  {
    id: 'road_accident',
    shortLabel: 'Road Accident',
    fragments: [
      {
        id: 'F1',
        kind: 'text_message',
        text: 'WhatsApp fwd: Huge bike + truck collision on NH-48 towards Jaipur just past Manesar Toll. Rider bleeding near helmet, traffic jammed.',
        capturedAt: '14:08 IST',
      },
      {
        id: 'F2',
        kind: 'voice_transcript',
        text: 'Voice note from caller: Wait, ambulance not here yet, two people injured, one is unconscious and there is fuel smell on road.',
        capturedAt: '14:11 IST',
      },
    ],
    context: {
      role: 'bystander',
      mobility: 'vehicle',
      language: 'en',
      locationHint: 'NH-48 near Manesar Toll, Gurugram',
      peopleAffected: 2,
      vulnerablePresent: true,
    },
  },
  {
    id: 'flood',
    shortLabel: 'Flood',
    fragments: [
      {
        id: 'F1',
        kind: 'text_message',
        text: 'Water rising fast in Ground Floor Block C, Velachery. 6 people including 2 elderly moved to first-floor balcony, power still on in meter box.',
        capturedAt: '13:45 IST',
      },
      {
        id: 'F2',
        kind: 'unstructured_report',
        text: 'Neighbor call: Street outside is waist deep current, ambulance cannot enter lane, elderly uncle needs daily dialysis tonight.',
        capturedAt: '13:52 IST',
      },
    ],
    context: {
      role: 'family',
      mobility: 'trapped',
      language: 'en',
      locationHint: 'Block C, Velachery 100ft Road, Chennai',
      peopleAffected: 6,
      vulnerablePresent: true,
    },
  },
  {
    id: 'medical_emergency',
    shortLabel: 'Medical',
    fragments: [
      {
        id: 'F1',
        kind: 'voice_transcript',
        text: 'Dadage sudden chest pain aur sweating ho raha hai, 64 years old, diabetic, breathing fast since 10 minutes ago.',
        capturedAt: '14:05 IST',
      },
      {
        id: 'F2',
        kind: 'unstructured_report',
        text: 'Note from kitchen table: Taking Metformin 500mg and Aspirin. Lift in apartment is under maintenance, 3rd floor.',
        capturedAt: '14:07 IST',
      },
    ],
    context: {
      role: 'family',
      mobility: 'standard',
      language: 'en',
      locationHint: 'B-304 Lotus Enclave, Indiranagar',
      peopleAffected: 1,
      vulnerablePresent: true,
    },
  },
  {
    id: 'missing_person',
    shortLabel: 'Missing Person',
    fragments: [
      {
        id: 'F1',
        kind: 'text_message',
        text: 'URGENT: Grandfather (74, mild dementia) separated from us near Secunderabad Railway Station Platform 1 exit at 13:30.',
        capturedAt: '13:40 IST',
      },
      {
        id: 'F2',
        kind: 'voice_transcript',
        text: 'He was wearing white kurta and grey shawl, speaks Telugu and Hindi, no phone with him.',
        capturedAt: '13:44 IST',
      },
    ],
    context: {
      role: 'family',
      mobility: 'on_foot',
      language: 'en',
      locationHint: 'Secunderabad Railway Station Gate 1',
      peopleAffected: 1,
      vulnerablePresent: true,
    },
  },
  {
    id: 'food_shortage',
    shortLabel: 'Food Shortage',
    fragments: [
      {
        id: 'F1',
        kind: 'unstructured_report',
        text: 'Ward 14 bridge cut off after landslide. 28 families (including 7 infants needing baby milk and clean drinking water) have no ration left since yesterday.',
        capturedAt: '12:20 IST',
      },
      {
        id: 'F2',
        kind: 'text_message',
        text: 'Volunteer message: Two-wheelers can reach up to Kali Mandir footbridge, 400m walk after that.',
        capturedAt: '12:35 IST',
      },
    ],
    context: {
      role: 'volunteer',
      mobility: 'low_bandwidth',
      language: 'en',
      locationHint: 'Ward 14 near Kali Mandir Footbridge',
      peopleAffected: 95,
      vulnerablePresent: true,
    },
  },
  {
    id: 'public_safety',
    shortLabel: 'Public Safety',
    fragments: [
      {
        id: 'F1',
        kind: 'text_message',
        text: 'Strong LPG gas leak smell from ground-floor tea stall cylinder near Laxmi Nagar Metro Gate 2. Sparks seen near electric pole.',
        capturedAt: '14:12 IST',
      },
      {
        id: 'F2',
        kind: 'voice_transcript',
        text: 'People are crowding around taking videos and shopkeepers have not turned off main switches yet.',
        capturedAt: '14:14 IST',
      },
    ],
    context: {
      role: 'bystander',
      mobility: 'on_foot',
      language: 'en',
      locationHint: 'Laxmi Nagar Metro Gate 2, Delhi',
      peopleAffected: 25,
      vulnerablePresent: false,
    },
  },
];
