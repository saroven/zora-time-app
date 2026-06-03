/**
 * Formats a duration in milliseconds to HH:MM:SS format.
 */
export function formatDuration(ms) {
  if (!ms || ms < 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

/**
 * Converts a duration in milliseconds to a human-readable string like "1h 30m".
 */
export function formatDurationLong(ms) {
  if (!ms || ms < 0) return '0m';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  return parts.length > 0 ? parts.join(' ') : '<1m';
}

/**
 * Calculates the duration of a time entry in milliseconds.
 */
export function getEntryDuration(entry) {
  if (!entry) return 0;
  const end = entry.endTime || Date.now();
  return end - entry.startTime;
}

/**
 * Generates a simple unique ID for time entries.
 */
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

/**
 * Computes total duration across a set of entries in milliseconds.
 */
export function getTotalDuration(entries) {
  if (!Array.isArray(entries)) return 0;
  return entries.reduce((sum, e) => sum + getEntryDuration(e), 0);
}

/**
 * Predefined categories for time entries.
 */
export const CATEGORIES = [
  { label: 'Development', value: 'development' },
  { label: 'Meeting', value: 'meeting' },
  { label: 'Code Review', value: 'code-review' },
  { label: 'Design', value: 'design' },
  { label: 'Research', value: 'research' },
  { label: 'Documentation', value: 'documentation' },
  { label: 'Testing', value: 'testing' },
  { label: 'Other', value: 'other' },
];

/**
 * Formats time entries as a plain-text summary for export.
 */
export function formatEntriesForExport(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return 'No time entries.';
  const lines = entries
    .slice()
    .reverse()
    .map((e) => {
      const desc = e.description || '(no description)';
      const cat = e.category ? ` [${e.category}]` : '';
      const dur = formatDuration(getEntryDuration(e));
      return `${desc}${cat} - ${dur}`;
    })
  const total = formatDuration(getTotalDuration(entries));
  return [
    'Zora Time Summary',
    '='.repeat(40),
    '',
    ...lines,
    '',
    `Total: ${total}`,
  ].join('\n');
}

/**
 * Returns a display label for a category value.
 */
export function getCategoryLabel(value) {
  const cat = CATEGORIES.find((c) => c.value === value);
  return cat ? cat.label : value || '';
}
