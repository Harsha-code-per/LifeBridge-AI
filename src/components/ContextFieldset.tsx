/**
 * @module components/ContextFieldset
 * Compact interactive responder context strip with 1-tap role pills, people stepper, and vulnerable toggle.
 */

import { MapPin, Minus, Plus, ShieldCheck } from 'lucide-react';
import { useRef } from 'react';
import { MOBILITY_LABELS, ROLE_LABELS, UI_COPY } from '../config/labels.js';
import { handleRovingKeyDown } from '../lib/roving-focus.js';
import type { MobilityMode, UserContext, UserRole } from '../types/crisis.js';

interface ContextFieldsetProps {
  context: UserContext;
  onUpdateContext: (updater: (prev: UserContext) => UserContext) => void;
}

const ROLES: readonly UserRole[] = ['bystander', 'family', 'volunteer', 'dispatcher'];
const MOBILITIES: readonly MobilityMode[] = [
  'standard',
  'on_foot',
  'vehicle',
  'trapped',
  'low_bandwidth',
];

function RolePillBar({ context, onUpdateContext }: ContextFieldsetProps) {
  const copy = UI_COPY[context.language];
  const roleRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  return (
    <div className="context-row-block">
      <span id="role-group-label" className="field-label">
        {copy.roleLabel}
      </span>
      <div className="pill-group" role="radiogroup" aria-labelledby="role-group-label">
        {ROLES.map((role, idx) => (
          <button
            key={role}
            ref={(el) => {
              roleRefs.current[role] = el;
            }}
            type="button"
            role="radio"
            aria-checked={context.role === role}
            tabIndex={context.role === role ? 0 : -1}
            className="pill-radio"
            onKeyDown={(event) => {
              handleRovingKeyDown({
                event,
                index: idx,
                items: ROLES,
                getKey: (item) => item,
                refs: roleRefs.current,
                onSelect: (nextRole) => {
                  onUpdateContext((prev) => ({ ...prev, role: nextRole }));
                },
              });
            }}
            onClick={() => {
              onUpdateContext((prev) => ({ ...prev, role }));
            }}
          >
            {ROLE_LABELS[context.language][role]}
          </button>
        ))}
      </div>
    </div>
  );
}

function PeopleStepper({
  label,
  decreaseLabel,
  increaseLabel,
  value,
  onChange,
}: {
  label: string;
  decreaseLabel: string;
  increaseLabel: string;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div>
      <label htmlFor="ctx-people" className="field-label">
        {label}
      </label>
      <div className="stepper-control">
        <button
          type="button"
          className="stepper-btn"
          aria-label={decreaseLabel}
          onClick={() => {
            onChange(Math.max(1, Math.min(500, value - 1)));
          }}
        >
          <Minus size={16} aria-hidden="true" />
        </button>
        <input
          id="ctx-people"
          type="number"
          min={1}
          max={500}
          className="stepper-input"
          value={value}
          onChange={(event) => {
            onChange(Math.max(1, Math.min(500, Number(event.target.value) || 1)));
          }}
        />
        <button
          type="button"
          className="stepper-btn"
          aria-label={increaseLabel}
          onClick={() => {
            onChange(Math.max(1, Math.min(500, value + 1)));
          }}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function MobilityAndPeopleRow({ context, onUpdateContext }: ContextFieldsetProps) {
  const copy = UI_COPY[context.language];
  return (
    <div className="context-grid">
      <div>
        <label htmlFor="ctx-mobility" className="field-label">
          {copy.mobilityLabel}
        </label>
        <select
          id="ctx-mobility"
          className="select-input"
          value={context.mobility}
          onChange={(event) => {
            const matched = MOBILITIES.find((m) => m === event.target.value);
            if (matched) {
              onUpdateContext((prev) => ({ ...prev, mobility: matched }));
            }
          }}
        >
          {MOBILITIES.map((mode) => (
            <option key={mode} value={mode}>
              {MOBILITY_LABELS[context.language][mode]}
            </option>
          ))}
        </select>
      </div>
      <PeopleStepper
        label={copy.peopleLabel}
        decreaseLabel={copy.decreasePeopleLabel}
        increaseLabel={copy.increasePeopleLabel}
        value={context.peopleAffected}
        onChange={(peopleAffected) => {
          onUpdateContext((prev) => ({ ...prev, peopleAffected }));
        }}
      />
    </div>
  );
}

export function ContextFieldset({ context, onUpdateContext }: ContextFieldsetProps) {
  const copy = UI_COPY[context.language];

  return (
    <fieldset className="fieldset-box compact-fieldset">
      <legend className="fieldset-legend">{copy.contextLegend}</legend>
      <RolePillBar context={context} onUpdateContext={onUpdateContext} />
      <MobilityAndPeopleRow context={context} onUpdateContext={onUpdateContext} />

      <div className="context-location-row">
        <div className="location-input-wrap">
          <label htmlFor="ctx-location" className="sr-only">
            {copy.locationLabel}
          </label>
          <MapPin size={16} className="input-icon" aria-hidden="true" />
          <input
            id="ctx-location"
            type="text"
            className="text-input has-icon"
            value={context.locationHint}
            placeholder={copy.locationPlaceholder}
            onChange={(event) => {
              onUpdateContext((prev) => ({ ...prev, locationHint: event.target.value }));
            }}
          />
        </div>

        <button
          type="button"
          className="toggle-pill"
          aria-pressed={context.vulnerablePresent}
          onClick={() => {
            onUpdateContext((prev) => ({ ...prev, vulnerablePresent: !prev.vulnerablePresent }));
          }}
        >
          <ShieldCheck size={16} aria-hidden="true" />
          <span>{copy.vulnerableShort}</span>
        </button>
      </div>
    </fieldset>
  );
}
