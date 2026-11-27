import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const loadConfig = () => JSON.parse(readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));

// Everything that still has to be real before search engines may index the site.
export function launchBlockers(config) {
  const blockers = [];
  if (!config.enquiryEndpoint) blockers.push('enquiryEndpoint is empty, so the enquiry form cannot send');
  for (const key of ['phone', 'email']) {
    if (!config.contact[key]) blockers.push(`contact.${key} is empty`);
  }
  for (const [key, value] of Object.entries(config.company)) {
    if (!value) blockers.push(`company.${key} is empty`);
  }
  if (!config.feesConfirmed) blockers.push('feesConfirmed is false: fees are still example figures');
  if (!config.privacyReviewed) blockers.push('privacyReviewed is false: the privacy notice is a draft');
  return blockers;
}
