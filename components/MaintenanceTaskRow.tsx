import FontAwesome from '@expo/vector-icons/FontAwesome';
import React from 'react';
import { Pressable, StyleSheet, View as RNView } from 'react-native';
import Animated, { FadeIn, ZoomOut, LinearTransition } from 'react-native-reanimated';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Text, View } from '@/components/Themed';
import {
  CATEGORY_LABELS,
  formatDueLabel,
  isOverdue,
} from '@/lib/maintenanceUtils';
import type { MaintenanceTask } from '@/types/maintenance';

type Props = {
  task: MaintenanceTask;
  onToggleComplete: () => void;
  onPress: () => void;
  onDelete?: () => void;
};

export default function MaintenanceTaskRow({
  task,
  onToggleComplete,
  onPress,
  onDelete,
}: Props) {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const overdue = isOverdue(task);

  const renderRightActions = () => {
    return (
      <Pressable onPress={onDelete} style={styles.deleteAction}>
        <FontAwesome name="trash" size={24} color="#fff" />
      </Pressable>
    );
  };

  const content = (
      <View
        style={styles.card}
        lightColor="#f7f7f8"
        darkColor="rgba(255,255,255,0.06)">
      <Pressable onPress={onToggleComplete} hitSlop={10} style={styles.checkHit}>
        <FontAwesome
          name={task.completed ? 'check-circle' : 'circle-o'}
          size={26}
          color={task.completed ? palette.tint : palette.tabIconDefault}
        />
      </Pressable>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.rowBody, { opacity: pressed ? 0.85 : 1 }]}>
        <RNView style={styles.body}>
          <Text
            style={[styles.title, task.completed && styles.titleDone]}
            numberOfLines={2}>
            {task.title}
          </Text>
          {task.notes ? (
            <Text 
              style={[styles.notes, task.completed && styles.notesDone]} 
              numberOfLines={1}
              lightColor="#666" 
              darkColor="#aaa">
              {task.notes}
            </Text>
          ) : null}
          <RNView style={styles.metaRow}>
            <View style={styles.badge} lightColor="#e8eef0" darkColor="rgba(255,255,255,0.12)">
              <Text style={styles.badgeText}>{CATEGORY_LABELS[task.category]}</Text>
            </View>
            <Text
              style={[styles.due, overdue && !task.completed && styles.dueOverdue]}
              lightColor={overdue && !task.completed ? '#b00020' : '#555'}
              darkColor={overdue && !task.completed ? '#ff8a8a' : '#ccc'}>
              {formatDueLabel(task.dueDate)}
            </Text>
            {task.recurrenceMonths ? (
              <FontAwesome 
                name="repeat" 
                size={12} 
                color={overdue && !task.completed ? (colorScheme === 'dark' ? '#ff8a8a' : '#b00020') : (colorScheme === 'dark' ? '#aaa' : '#777')} 
                style={{ marginLeft: -2 }} 
              />
            ) : null}
          </RNView>
        </RNView>
      </Pressable>
      </View>
  );

  return (
    <Animated.View
      layout={LinearTransition.springify()}
      entering={FadeIn}
      exiting={ZoomOut}>
      {onDelete ? (
        <Swipeable
          renderRightActions={renderRightActions}
          onSwipeableOpen={onDelete}
          friction={2}
          rightThreshold={60}
          overshootRight={false}>
          {content}
        </Swipeable>
      ) : content}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  checkHit: {
    marginRight: 12,
    paddingTop: 2,
  },
  rowBody: {
    flex: 1,
  },
  body: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  titleDone: {
    textDecorationLine: 'line-through',
    opacity: 0.55,
  },
  notes: {
    fontSize: 14,
    marginTop: 4,
  },
  notesDone: {
    opacity: 0.5,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.9,
  },
  due: {
    fontSize: 13,
    fontWeight: '500',
  },
  dueOverdue: {
    fontWeight: '700',
  },
  deleteAction: {
    backgroundColor: '#ff3b30',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    marginBottom: 10,
    marginLeft: 1, // Add space to disconnect
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
});
