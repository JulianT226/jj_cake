import { CATEGORY_LABELS, isDueWithinDays, isOverdue } from '@/lib/maintenanceUtils';
import type { MaintenanceCategory, MaintenanceTask } from '@/types/maintenance';

/** Regions on the schematic — each maps to one or more task categories */
export type HouseZoneId =
  | 'exterior'
  | 'mechanical'
  | 'plumbing'
  | 'interior'
  | 'kitchen'
  | 'safety';

export const ZONE_ORDER: HouseZoneId[] = [
  'exterior',
  'mechanical',
  'plumbing',
  'kitchen',
  'interior',
  'safety',
];

export const ZONE_LABELS: Record<HouseZoneId, string> = {
  exterior: 'Roof & exterior',
  mechanical: 'HVAC & mechanical',
  plumbing: 'Plumbing & water',
  interior: 'Interior & general',
  kitchen: 'Appliances',
  safety: 'Safety',
};

/** Same strings as the task form category chips */
export const ZONE_CATEGORY_LABELS: Record<HouseZoneId, string> = {
  exterior: CATEGORY_LABELS.exterior,
  mechanical: CATEGORY_LABELS.hvac,
  plumbing: CATEGORY_LABELS.plumbing,
  interior: CATEGORY_LABELS.general,
  kitchen: CATEGORY_LABELS.appliance,
  safety: CATEGORY_LABELS.safety,
};

/**
 * One-line copy for the home diagram: what kinds of tasks belong in each category.
 * (Not a floor plan — plain language.)
 */
export const ZONE_WHAT_GOES_HERE: Record<HouseZoneId, string> = {
  exterior: 'Roof, gutters, siding, yard, driveway, exterior paint & trim',
  mechanical: 'Furnace, AC, heat pump, filters, ducts, thermostat',
  plumbing: 'Pipes, drains, water heater, sinks, toilets, outdoor spigots',
  kitchen: 'Fridge, dishwasher, range, microwave, washer & dryer',
  interior: 'Floors, interior doors, inside paint, closets, other indoor upkeep',
  safety: 'Smoke & CO alarms, fire extinguisher, emergency supplies',
};

export function countOpenTasksByZone(tasks: MaintenanceTask[]): Record<HouseZoneId, number> {
  const counts: Record<HouseZoneId, number> = {
    exterior: 0,
    mechanical: 0,
    plumbing: 0,
    interior: 0,
    kitchen: 0,
    safety: 0,
  };
  for (const t of tasks) {
    if (t.completed) continue;
    for (const z of ZONE_ORDER) {
      if (CATEGORIES_BY_ZONE[z].includes(t.category)) {
        counts[z] += 1;
        break;
      }
    }
  }
  return counts;
}

export const CATEGORIES_BY_ZONE: Record<HouseZoneId, MaintenanceCategory[]> = {
  exterior: ['exterior'],
  mechanical: ['hvac'],
  plumbing: ['plumbing'],
  interior: ['general'],
  kitchen: ['appliance'],
  safety: ['safety'],
};

/** Visual urgency for open tasks in that zone */
export type ZoneHealth = 'clear' | 'scheduled' | 'soon' | 'overdue';

export function computeZoneHealth(tasks: MaintenanceTask[]): Record<HouseZoneId, ZoneHealth> {
  const open = tasks.filter((t) => !t.completed);
  const result = {} as Record<HouseZoneId, ZoneHealth>;

  for (const zone of ZONE_ORDER) {
    const cats = new Set(CATEGORIES_BY_ZONE[zone]);
    const relevant = open.filter((t) => cats.has(t.category));
    if (relevant.length === 0) {
      result[zone] = 'clear';
      continue;
    }
    if (relevant.some((t) => isOverdue(t))) {
      result[zone] = 'overdue';
    } else if (relevant.some((t) => isDueWithinDays(t, 7))) {
      result[zone] = 'soon';
    } else {
      result[zone] = 'scheduled';
    }
  }

  return result;
}
