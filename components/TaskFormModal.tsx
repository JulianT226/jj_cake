import FontAwesome from '@expo/vector-icons/FontAwesome';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Text, View } from '@/components/Themed';
import { CATEGORY_LABELS, CATEGORY_ORDER, parseISODateLocal } from '@/lib/maintenanceUtils';
import type { MaintenanceCategory, MaintenanceTask } from '@/types/maintenance';

type Props = {
  visible: boolean;
  onClose: () => void;
  initial: MaintenanceTask | null;
  onSave: (payload: Omit<MaintenanceTask, 'id' | 'createdAt'>) => void;
  onDelete?: (id: string) => void;
};

const RECURRENCE_OPTIONS = [
  { label: 'None', val: undefined },
  { label: '1 Month', val: 1 },
  { label: '3 Months', val: 3 },
  { label: '6 Months', val: 6 },
  { label: '1 Year', val: 12 },
  { label: 'Custom', val: 'custom' },
];

const defaultDue = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export default function TaskFormModal({
  visible,
  onClose,
  initial,
  onSave,
  onDelete,
}: Props) {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const [title, setTitle] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [category, setCategory] = useState<MaintenanceCategory>('general');
  const [dueDate, setDueDate] = useState(defaultDue);
  const [recurrenceSelection, setRecurrenceSelection] = useState<number | 'custom' | undefined>(undefined);
  const [customMonths, setCustomMonths] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleDateChange = (text: string) => {
    let cleaned = text.replace(/[^\d]/g, '');
    if (cleaned.length > 4) cleaned = cleaned.slice(0, 4) + '-' + cleaned.slice(4);
    if (cleaned.length > 7) cleaned = cleaned.slice(0, 7) + '-' + cleaned.slice(7);
    setDueDate(cleaned.slice(0, 10));
  };

  useEffect(() => {
    if (!visible) return;
    if (initial) {
      setTitle(initial.title);
      setIsCompleted(initial.completed ?? false);
      setCategory(initial.category);
      setDueDate(initial.dueDate);
      
      const rec = initial.recurrenceMonths;
      if (rec === undefined || [1, 3, 6, 12].includes(rec)) {
        setRecurrenceSelection(rec);
        setCustomMonths('');
      } else {
        setRecurrenceSelection('custom');
        setCustomMonths(String(rec));
      }
      
      setNotes(initial.notes ?? '');
    } else {
      setTitle('');
      setIsCompleted(false);
      setCategory('general');
      setDueDate(defaultDue());
      setRecurrenceSelection(undefined);
      setCustomMonths('');
      setNotes('');
    }
    setError(null);
  }, [visible, initial]);

  const handleSave = () => {
    const t = title.trim();
    if (!t) {
      setError('Add a short title for this task.');
      return;
    }
    if (!parseISODateLocal(dueDate)) {
      setError('Use a valid due date like 2026-04-15.');
      return;
    }

    let finalRecurrence: number | undefined = undefined;
    if (recurrenceSelection === 'custom') {
      const parsed = parseInt(customMonths, 10);
      if (isNaN(parsed) || parsed <= 0) {
        setError('Please enter a valid number of months for custom recurrence.');
        return;
      }
      finalRecurrence = parsed;
    } else {
      finalRecurrence = recurrenceSelection;
    }

    onSave({
      title: t,
      category,
      dueDate,
      completed: isCompleted,
      recurrenceMonths: finalRecurrence,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  const inputStyle = [
    styles.input,
    {
      borderColor: colorScheme === 'dark' ? 'rgba(255,255,255,0.2)' : '#ddd',
      color: palette.text,
    },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}>
        <Pressable style={styles.scrim} onPress={onClose} />
        <View style={styles.sheet} lightColor="#fff" darkColor="#1c1c1e">
          <View style={styles.pillContainer} lightColor="transparent" darkColor="transparent">
            <View style={styles.pill} lightColor="rgba(0,0,0,0.12)" darkColor="rgba(255,255,255,0.2)" />
          </View>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>
              {initial ? 'Edit task' : 'New task'}
            </Text>
            <Pressable onPress={onClose} hitSlop={12}>
              <FontAwesome name="times" size={22} color={palette.text} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.form}
            showsVerticalScrollIndicator={false}>
            {error ? (
              <Text style={styles.errorText} lightColor="#b00020" darkColor="#ff6b6b">
                {error}
              </Text>
            ) : null}

            <Text style={styles.label}>Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Replace HVAC filter"
              placeholderTextColor={colorScheme === 'dark' ? '#888' : '#999'}
              style={inputStyle}
            />

            <Text style={styles.label}>Status</Text>
            <View style={styles.chips}>
              <Pressable
                onPress={() => setIsCompleted(false)}
                style={[styles.chip, !isCompleted && { backgroundColor: palette.tint }]}>
                <Text style={styles.chipLabel} lightColor={!isCompleted ? '#fff' : '#333'} darkColor={!isCompleted ? '#111' : '#ddd'}>To do</Text>
              </Pressable>
              <Pressable
                onPress={() => setIsCompleted(true)}
                style={[styles.chip, isCompleted && { backgroundColor: palette.tint }]}>
                <Text style={styles.chipLabel} lightColor={isCompleted ? '#fff' : '#333'} darkColor={isCompleted ? '#111' : '#ddd'}>Already done</Text>
              </Pressable>
            </View>

            <Text style={styles.label}>Category</Text>
            <View style={styles.chips}>
              {CATEGORY_ORDER.map((c) => {
                const selected = category === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCategory(c)}
                    style={[
                      styles.chip,
                      selected && { backgroundColor: palette.tint },
                    ]}>
                    <Text
                      style={styles.chipLabel}
                      lightColor={selected ? '#fff' : '#333'}
                      darkColor={selected ? '#111' : '#ddd'}>
                      {CATEGORY_LABELS[c]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>{isCompleted ? 'Date completed (YYYY-MM-DD)' : 'Due date (YYYY-MM-DD)'}</Text>
            <TextInput
              value={dueDate}
              onChangeText={handleDateChange}
              placeholder="2026-04-15"
              keyboardType="number-pad"
              placeholderTextColor={colorScheme === 'dark' ? '#888' : '#999'}
              style={inputStyle}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Repeat</Text>
            <View style={styles.chips}>
              {RECURRENCE_OPTIONS.map((opt) => {
                const selected = recurrenceSelection === opt.val;
                return (
                  <Pressable
                    key={opt.label}
                    onPress={() => setRecurrenceSelection(opt.val as any)}
                    style={[
                      styles.chip,
                      selected && { backgroundColor: palette.tint },
                    ]}>
                    <Text
                      style={styles.chipLabel}
                      lightColor={selected ? '#fff' : '#333'}
                      darkColor={selected ? '#111' : '#ddd'}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {recurrenceSelection === 'custom' && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, marginBottom: 4, backgroundColor: 'transparent' }}>
                <TextInput
                  value={customMonths}
                  onChangeText={setCustomMonths}
                  keyboardType="numeric"
                  placeholder="2"
                  placeholderTextColor={colorScheme === 'dark' ? '#888' : '#999'}
                  style={[inputStyle, { width: 80, paddingVertical: 8 }]}
                />
                <Text style={[styles.label, { marginTop: 0 }]}>Months</Text>
              </View>
            )}

            <Text style={styles.label}>Notes (optional)</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Parts, vendor, checklist…"
              placeholderTextColor={colorScheme === 'dark' ? '#888' : '#999'}
              style={[inputStyle, styles.notes]}
              multiline
            />

            <Pressable
              onPress={handleSave}
              style={[styles.primaryBtn, { backgroundColor: palette.tint }]}>
              <Text style={styles.primaryBtnText} lightColor="#fff" darkColor="#111">
                Save
              </Text>
            </Pressable>

            {initial && onDelete ? (
              <Pressable
                onPress={() => {
                  onDelete(initial.id);
                  onClose();
                }}
                style={styles.deleteBtn}>
                <Text style={styles.deleteBtnText} lightColor="#b00020" darkColor="#ff6b6b">
                  Delete task
                </Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '88%',
    paddingBottom: 24,
  },
  pillContainer: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  pill: {
    width: 40,
    height: 5,
    borderRadius: 3,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  form: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 8,
  },
  label: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.85,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  notes: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(128,128,128,0.15)',
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  primaryBtn: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '700',
  },
  deleteBtn: {
    marginTop: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  deleteBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 14,
    marginBottom: 4,
  },
});
