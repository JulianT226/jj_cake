import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View as RNView } from 'react-native';

import { Text, View } from '@/components/Themed';
import HouseMaintenanceDiagram from '@/components/HouseMaintenanceDiagram';
import MaintenanceTaskRow from '@/components/MaintenanceTaskRow';
import Colors from '@/constants/Colors';
import { TAB_SCREEN_TOP_PADDING } from '@/constants/tabScreen';
import { useMaintenance } from '@/context/MaintenanceContext';
import { useColorScheme } from '@/components/useColorScheme';

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const { ready, overdue, dueNextWeek, openCount, tasks, toggleComplete, removeTask } =
    useMaintenance();

  const showEmpty = ready && tasks.length === 0;

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
      <Text style={styles.headline}>Overview</Text>

      {ready ? (
        <HouseMaintenanceDiagram tasks={tasks} preview={showEmpty} />
      ) : (
        <Text style={styles.muted}>Loading…</Text>
      )}

      {!ready ? null : showEmpty ? (
        <View style={styles.emptyCard} lightColor="#f0f4f1" darkColor="rgba(255,255,255,0.06)">
          <FontAwesome name="wrench" size={40} color={palette.tint} />
          <Text style={styles.emptyTitle}>No tasks yet</Text>
          <Text style={styles.emptyBody}>
            Add filters, gutter cleanings, detector tests, and anything else you want to
            remember.
          </Text>
          <Pressable
            onPress={() => router.push('/(tabs)/tasks')}
            style={[styles.cta, { backgroundColor: palette.tint }]}>
            <Text style={styles.ctaText} lightColor="#fff" darkColor="#111">
              Add your first task
            </Text>
          </Pressable>
        </View>
      ) : !showEmpty ? (
        <>
          <View style={styles.statRow}>
            <View style={styles.statCard} lightColor="#f0f4f1" darkColor="rgba(255,255,255,0.06)">
              <Text style={styles.statValue}>{openCount}</Text>
              <Text style={styles.statLabel}>open</Text>
            </View>
            <View style={styles.statCard} lightColor="#fff5f5" darkColor="rgba(255,80,80,0.12)">
              <Text style={[styles.statValue, styles.statValueAlert]}>{overdue.length}</Text>
              <Text style={styles.statLabel}>overdue</Text>
            </View>
            <View style={styles.statCard} lightColor="#f3f6ff" darkColor="rgba(120,160,255,0.12)">
              <Text style={styles.statValue}>{dueNextWeek.length}</Text>
              <Text style={styles.statLabel}>due ≤ 7d</Text>
            </View>
          </View>

          <RNView style={styles.sectionBlock}>
            <Text style={styles.sectionLabel}>Overdue</Text>
            {overdue.length === 0 ? (
              <Text style={styles.sectionEmpty}>None — nice work.</Text>
            ) : null}
            {overdue.map((t) => (
              <MaintenanceTaskRow
                key={t.id}
                task={t}
                onToggleComplete={() => toggleComplete(t.id)}
                onPress={() => router.push({ pathname: '/(tabs)/tasks', params: { editId: t.id } })}
                onDelete={() => removeTask(t.id)}
              />
            ))}
          </RNView>

          <RNView style={[styles.sectionBlock, styles.sectionBlockSpacer]}>
            <Text style={styles.sectionLabel}>Due in the next week</Text>
            {dueNextWeek.length === 0 ? (
              <Text style={styles.sectionEmpty}>Nothing scheduled soon.</Text>
            ) : null}
            {dueNextWeek.map((t) => (
              <MaintenanceTaskRow
                key={t.id}
                task={t}
                onToggleComplete={() => toggleComplete(t.id)}
                onPress={() => router.push({ pathname: '/(tabs)/tasks', params: { editId: t.id } })}
                onDelete={() => removeTask(t.id)}
              />
            ))}
          </RNView>
        </>
      ) : null}
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scroll: {
    paddingTop: TAB_SCREEN_TOP_PADDING,
    paddingBottom: 40,
  },
  headline: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 20,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  muted: {
    marginTop: 12,
    fontSize: 15,
    opacity: 0.6,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
    paddingHorizontal: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  statValueAlert: {
    color: '#c62828',
  },
  statLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.65,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  /** Flat sections on white (same idea as Upcoming): label + gray task rows only. */
  sectionBlock: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionBlockSpacer: {
    marginTop: 28,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    opacity: 0.55,
    marginBottom: 10,
  },
  sectionEmpty: {
    fontSize: 15,
    lineHeight: 21,
    opacity: 0.6,
    marginBottom: 12,
  },
  emptyCard: {
    marginTop: 32,
    marginHorizontal: 16,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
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
  cta: {
    marginTop: 20,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
