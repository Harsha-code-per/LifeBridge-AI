/**
 * @module components/ContextFieldset
 * Accessible responder context controls that adapt resource matching and action ordering.
 */

import { MOBILITY_LABELS, ROLE_LABELS, UI_COPY } from '../config/labels.js';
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

function RoleAndMobilityInputs({ context, onUpdateContext }: ContextFieldsetProps) {
  const copy = UI_COPY[context.language];
  return (
    <>
      <div>
        <label htmlFor="ctx-role" className="field-label">
          {copy.roleLabel}
        </label>
        <select
          id="ctx-role"
          className="select-input"
          value={context.role}
          onChange={(event) => {
            const role = event.target.value as UserRole;
            onUpdateContext((prev) => ({ ...prev, role }));
          }}
        >
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[context.language][role]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="ctx-mobility" className="field-label">
          {copy.mobilityLabel}
        </label>
        <select
          id="ctx-mobility"
          className="select-input"
          value={context.mobility}
          onChange={(event) => {
            const mobility = event.target.value as MobilityMode;
            onUpdateContext((prev) => ({ ...prev, mobility }));
          }}
        >
          {MOBILITIES.map((mode) => (
            <option key={mode} value={mode}>
              {MOBILITY_LABELS[context.language][mode]}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}

function PeopleAndLocationInputs({ context, onUpdateContext }: ContextFieldsetProps) {
  const copy = UI_COPY[context.language];
  return (
    <>
      <div>
        <label htmlFor="ctx-people" className="field-label">
          {copy.peopleLabel}
        </label>
        <input
          id="ctx-people"
          type="number"
          min={1}
          max={500}
          className="text-input"
          value={context.peopleAffected}
          onChange={(event) => {
            const count = Math.max(1, Math.min(500, Number(event.target.value) || 1));
            onUpdateContext((prev) => ({ ...prev, peopleAffected: count }));
          }}
        />
      </div>
      <div>
        <label htmlFor="ctx-location" className="field-label">
          {copy.locationLabel}
        </label>
        <input
          id="ctx-location"
          type="text"
          className="text-input"
          value={context.locationHint}
          placeholder={copy.locationPlaceholder}
          onChange={(event) => {
            onUpdateContext((prev) => ({ ...prev, locationHint: event.target.value }));
          }}
        />
      </div>
    </>
  );
}

export function ContextFieldset({ context, onUpdateContext }: ContextFieldsetProps) {
  const copy = UI_COPY[context.language];

  return (
    <fieldset className="fieldset-box">
      <legend className="fieldset-legend">{copy.contextLegend}</legend>
      <div className="context-grid">
        <RoleAndMobilityInputs context={context} onUpdateContext={onUpdateContext} />
        <PeopleAndLocationInputs context={context} onUpdateContext={onUpdateContext} />
      </div>
      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={context.vulnerablePresent}
          onChange={(event) => {
            const checked = event.target.checked;
            onUpdateContext((prev) => ({ ...prev, vulnerablePresent: checked }));
          }}
        />
        <span>{copy.vulnerableLabel}</span>
      </label>
    </fieldset>
  );
}
