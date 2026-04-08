import type { MaintenanceCategory, MaintenanceTask } from '@/types/maintenance';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseISODateLocal(iso: string): Date | null {
  if (!ISO_DATE.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

export function startOfToday(): Date {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function formatISODateLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addMonthsToISODate(iso: string, months: number): string {
  const dt = parseISODateLocal(iso);
  if (!dt) return iso;
  const currentDay = dt.getDate();
  dt.setMonth(dt.getMonth() + months);
  // If the new month doesn't have enough days (e.g., Jan 31 -> Feb 28/29),
  // JS Date will overflow into the next month. We can check and cap it to the last valid day.
  if (dt.getDate() !== currentDay) {
    dt.setDate(0); // Set to the last day of the intended month
  }
  return formatISODateLocal(dt);
}

export function isOverdue(task: MaintenanceTask): boolean {
  if (task.completed) return false;
  const due = parseISODateLocal(task.dueDate);
  if (!due) return false;
  return due < startOfToday();
}

export function isDueWithinDays(task: MaintenanceTask, days: number): boolean {
  if (task.completed) return false;
  const due = parseISODateLocal(task.dueDate);
  if (!due) return false;
  const today = startOfToday();
  const end = addDays(today, days);
  return due >= today && due <= end;
}

export function formatDueLabel(iso: string): string {
  const d = parseISODateLocal(iso);
  if (!d) return iso;
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const CATEGORY_LABELS: Record<MaintenanceCategory, string> = {
  hvac: 'HVAC',
  plumbing: 'Plumbing',
  exterior: 'Exterior',
  safety: 'Safety',
  appliance: 'Appliance',
  general: 'General',
};

export const CATEGORY_ORDER: MaintenanceCategory[] = [
  'hvac',
  'plumbing',
  'exterior',
  'safety',
  'appliance',
  'general',
];

export function sortByDueDate(a: MaintenanceTask, b: MaintenanceTask): number {
  return a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title);
}
