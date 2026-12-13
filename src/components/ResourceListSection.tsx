/**
 * @module components/ResourceListSection
 * Displays matched emergency helplines with one-tap tel: dialing and role-specific field kits.
 */

import { PhoneCall } from 'lucide-react';
import { UI_COPY } from '../config/labels.js';
import type { MatchedResource, SupportedLanguage } from '../types/crisis.js';

interface ResourceListSectionProps {
  resources: readonly MatchedResource[];
  language: SupportedLanguage;
}

export function ResourceListSection({ resources, language }: ResourceListSectionProps) {
  const copy = UI_COPY[language];

  return (
    <div className="section-block">
      <h4 className="section-title">{copy.resourcesHeading}</h4>
      <ul className="resource-list">
        {resources.map((resource) => (
          <li key={resource.id} className="resource-card">
            <div>
              <strong>{resource.name}</strong>
              <div>{resource.rationale}</div>
              <small>
                {resource.category} · {resource.priority}
              </small>
            </div>
            {resource.actionType === 'call' ? (
              <a className="call-link" href={`tel:${resource.contact.replace(/\s+/g, '')}`}>
                <PhoneCall size={16} aria-hidden="true" />
                {copy.dialNow} {resource.contact}
              </a>
            ) : (
              <span className="provenance-pill">{resource.contact}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
