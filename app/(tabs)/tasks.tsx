import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View as RNView,
} from 'react-native';
import Animated from 'react-native-reanimated';

import { Text, View } from '@/components/Themed';
import MaintenanceTaskRow from '@/components/MaintenanceTaskRow';
import TaskFormModal from '@/components/TaskFormModal';
import Colors from '@/constants/Colors';
import { TAB_SCREEN_TOP_PADDING } from '@/constants/tabScreen';
import { useMaintenance } from '@/context/MaintenanceContext';
import { useColorScheme } from '@/components/useColorScheme';
import {
  CATEGORIES_BY_ZONE,
  ZONE_CATEGORY_LABELS,
  ZONE_ORDER,
  type HouseZoneId,
} from '@/lib/houseZones';
import { sortByDueDate } from '@/lib/maintenanceUtils';
import type { MaintenanceTask } from '@/types/maintenance';

function isHouseZoneId(s: string): s is HouseZoneId {
  return ZONE_ORDER.includes(s as HouseZoneId);
}

type Filter = 'all' | 'open' | 'done';

export default function TasksScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const router = useRouter();
  const params = useLocalSearchParams<{ editId?: string; focusZone?: string }>();
  const { ready, tasks, addTask, updateTask, removeTask, toggleComplete } =
    useMaintenance();

  const [filter, setFilter] = useState<Filter>('open');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MaintenanceTask | null>(null);

  const openNew = useCallback(() => {
    setEditing(null);
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((task: MaintenanceTask) => {
    setEditing(task);
    setModalOpen(true);
  }, []);

  useEffect(() => {
    const id = typeof params.editId === 'string' ? params.editId : undefined;
    if (!id || !ready) return;
    const t = tasks.find((x) => x.id === id);
    if (t) {
      openEdit(t);
      router.setParams({ editId: undefined });
    }
  }, [params.editId, ready, tasks, openEdit, router]);

  const zoneFilter = useMemo((): HouseZoneId | null => {
    const z = params.focusZone;
    if (typeof z === 'string' && isHouseZoneId(z)) return z;
    return null;
  }, [params.focusZone]);

  const filtered = useMemo(() => {
    let list = tasks;
    if (filter === 'open') list = list.filter((t) => !t.completed);
    if (filter === 'done') list = list.filter((t) => t.completed);
    if (zoneFilter) {
      const allow = new Set(CATEGORIES_BY_ZONE[zoneFilter]);
      list = list.filter((t) => allow.has(t.category));
    }
    return [...list].sort(sortByDueDate);
  }, [tasks, filter, zoneFilter]);

  const onSave = (payload: Omit<MaintenanceTask, 'id' | 'createdAt'>) => {
    if (editing) {
      updateTask(editing.id, payload);
    } else {
      addTask(payload);
    }
  };

  if (!ready) {
    return (
      <View style={styles.screen}>
        <RNView style={styles.pageTop}>
          <Text style={styles.headline}>Tasks</Text>
        </RNView>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={palette.tint} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <RNView style={styles.pageTop}>
        <Text style={styles.headline}>Tasks</Text>
        <RNView style={styles.filters}>
          {(['open', 'all', 'done'] as const).map((f) => {
            const active = filter === f;
            return (
              <Pressable
                key={f}
                onPress={() => setFilter(f)}
                style={[
                  styles.filterChip,
                  active && { backgroundColor: palette.tint },
                ]}>
                <Text
                  style={styles.filterLabel}
                  lightColor={active ? '#fff' : '#333'}
                  darkColor={active ? '#111' : '#ccc'}>
                  {f === 'open' ? 'Open' : f === 'done' ? 'Done' : 'All'}
                </Text>
              </Pressable>
            );
          })}
        </RNView>

        {zoneFilter ? (
          <RNView style={styles.zoneBanner}>
            <Text style={styles.zoneBannerText} numberOfLines={2}>
              Area · {ZONE_CATEGORY_LABELS[zoneFilter]}
            </Text>
            <Pressable
              onPress={() => router.setParams({ focusZone: undefined })}
              style={({ pressed }) => [styles.zoneClear, { opacity: pressed ? 0.7 : 1 }]}>
              <Text style={[styles.zoneClearText, { color: palette.tint }]}>Show all</Text>
            </Pressable>
          </RNView>
        ) : null}
      </RNView>

      <Animated.FlatList
        style={styles.listFlex}
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          filtered.length === 0 ? styles.emptyList : styles.list
        }
        ListEmptyComponent={
          <View style={styles.emptyCard} lightColor="#f0f4f1" darkColor="rgba(255,255,255,0.06)">
            <FontAwesome name={filter === 'done' ? 'check-circle' : 'wrench'} size={40} color={palette.tint} />
            <Text style={styles.emptyTitle}>
               {filter === 'done' ? 'No completed tasks' : 'Nothing to do'}
            </Text>
            <Text style={styles.emptyBody}>
              {zoneFilter
                ? 'No tasks in this zone for the current filter.'
                : filter === 'done'
                  ? 'Tasks you check off will live here.'
                  : filter === 'open'
                    ? 'You are all caught up on your maintenance backlog. Take a break!'
                    : 'Your maintenance list is completely empty.'}
            </Text>
            {filter !== 'done' && (
              <Pressable
                onPress={openNew}
                style={[styles.emptyCta, { backgroundColor: palette.tint }]}>
                <Text style={styles.emptyCtaText} lightColor="#fff" darkColor="#111">
                  Add a task
                </Text>
              </Pressable>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <MaintenanceTaskRow
            task={item}
            onToggleComplete={() => toggleComplete(item.id)}
            onPress={() => openEdit(item)}
            onDelete={() => removeTask(item.id)}
          />
        )}
      />

      <Pressable
        onPress={openNew}
        style={[styles.fab, { backgroundColor: palette.tint }]}
        accessibilityRole="button"
        accessibilityLabel="Add task">
        <FontAwesome name="plus" size={22} color={colorScheme === 'dark' ? '#111' : '#fff'} />
      </Pressable>

      <TaskFormModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        initial={editing}
        onSave={onSave}
        onDelete={editing ? removeTask : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listFlex: {
    flex: 1,
  },
  pageTop: {
    paddingHorizontal: 16,
    paddingTop: TAB_SCREEN_TOP_PADDING,
  },
  headline: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 20,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    paddingBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(128,128,128,0.15)',
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  zoneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 4,
    marginBottom: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(128,128,128,0.12)',
  },
  zoneBannerText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  zoneClear: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  zoneClearText: {
    fontSize: 14,
    fontWeight: '700',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 96,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyCard: {
    marginTop: 32,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 20,
    fontWeight: '700',
  },
  emptyBody: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 21,
    opacity: 0.75,
  },
  emptyCta: {
    marginTop: 20,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  emptyCtaText: {
    fontSize: 16,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
