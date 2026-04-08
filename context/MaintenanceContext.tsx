import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  addMonthsToISODate,
  formatISODateLocal,
  isDueWithinDays,
  isOverdue,
  sortByDueDate,
} from '@/lib/maintenanceUtils';
import type { MaintenanceTask } from '@/types/maintenance';

const STORAGE_KEY = '@jj_cake_maintenance_tasks_v1';

type MaintenanceContextValue = {
  ready: boolean;
  tasks: MaintenanceTask[];
  overdue: MaintenanceTask[];
  dueNextWeek: MaintenanceTask[];
  openCount: number;
  addTask: (task: Omit<MaintenanceTask, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, patch: Partial<MaintenanceTask>) => void;
  removeTask: (id: string) => void;
  toggleComplete: (id: string) => void;
};

const MaintenanceContext = createContext<MaintenanceContextValue | null>(null);

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function MaintenanceProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && !cancelled) {
          const parsed = JSON.parse(raw) as MaintenanceTask[];
          if (Array.isArray(parsed)) setTasks(parsed);
        }
      } catch {
        /* keep empty */
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)).catch(() => {});
  }, [tasks, ready]);

  const addTask = useCallback((task: Omit<MaintenanceTask, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    setTasks((prev) => {
      const newTask = { ...task, id: newId(), createdAt: now };
      const nextTasks = [...prev, newTask];

      if (task.completed && task.recurrenceMonths) {
        const nextDate = addMonthsToISODate(task.dueDate, task.recurrenceMonths);
        nextTasks.push({
          ...task,
          id: newId(),
          dueDate: nextDate,
          completed: false,
          createdAt: now,
        });
      }
      return nextTasks;
    });
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<MaintenanceTask>) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;

      const newlyCompleted = patch.completed === true && target.completed === false;
      const nextTasks = prev.map((t) => (t.id === id ? { ...t, ...patch } : t));

      if (newlyCompleted) {
        const rec = patch.recurrenceMonths ?? target.recurrenceMonths;
        if (rec) {
          const todayIso = formatISODateLocal(new Date());
          const nextDate = addMonthsToISODate(todayIso, rec);
          
          nextTasks.push({
            ...target,
            ...patch,
            id: newId(),
            dueDate: nextDate,
            completed: false,
            createdAt: todayIso,
          });
        }
      }
      return nextTasks;
    });
  }, []);

  const removeTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;

      if (target.completed) {
        return prev.map((t) => (t.id === id ? { ...t, completed: false } : t));
      }

      // Completing the task
      const nextTasks = prev.map((t) => (t.id === id ? { ...t, completed: true } : t));
      
      if (target.recurrenceMonths) {
        const todayIso = formatISODateLocal(new Date());
        const nextDate = addMonthsToISODate(todayIso, target.recurrenceMonths);
        
        nextTasks.push({
          ...target,
          id: newId(),
          dueDate: nextDate,
          completed: false,
          createdAt: new Date().toISOString()
        });
      }

      return nextTasks;
    });
  }, []);

  const overdue = useMemo(
    () => tasks.filter((t) => isOverdue(t)).sort(sortByDueDate),
    [tasks],
  );

  const dueNextWeek = useMemo(
    () => tasks.filter((t) => isDueWithinDays(t, 7)).sort(sortByDueDate),
    [tasks],
  );

  const openCount = useMemo(() => tasks.filter((t) => !t.completed).length, [tasks]);

  const value = useMemo(
    () => ({
      ready,
      tasks,
      overdue,
      dueNextWeek,
      openCount,
      addTask,
      updateTask,
      removeTask,
      toggleComplete,
    }),
    [
      ready,
      tasks,
      overdue,
      dueNextWeek,
      openCount,
      addTask,
      updateTask,
      removeTask,
      toggleComplete,
    ],
  );

  return (
    <MaintenanceContext.Provider value={value}>
      {children}
    </MaintenanceContext.Provider>
  );
}

export function useMaintenance(): MaintenanceContextValue {
  const ctx = useContext(MaintenanceContext);
  if (!ctx) {
    throw new Error('useMaintenance must be used within MaintenanceProvider');
  }
  return ctx;
}
