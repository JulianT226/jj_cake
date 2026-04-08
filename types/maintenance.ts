export type MaintenanceCategory =
  | 'hvac'
  | 'plumbing'
  | 'exterior'
  | 'safety'
  | 'appliance'
  | 'general';

export interface MaintenanceTask {
  id: string;
  title: string;
  category: MaintenanceCategory;
  /** Calendar date in local timezone, YYYY-MM-DD */
  dueDate: string;
  completed: boolean;
  recurrenceMonths?: number;
  notes?: string;
  createdAt: string;
}
