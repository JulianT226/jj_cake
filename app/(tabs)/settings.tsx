import FontAwesome from '@expo/vector-icons/FontAwesome';
import React from 'react';
import { Pressable, View as RNView, ScrollView, StyleSheet, Switch } from 'react-native';

import { Text, View } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { TAB_SCREEN_TOP_PADDING } from '@/constants/tabScreen';

/**
 * Design mock only — controls are non-functional (no auth, theme, or persistence).
 */
export default function SettingsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const palette = Colors[colorScheme];
  const groupBg =
    colorScheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(128,128,128,0.1)';
  const rowRule =
    colorScheme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(128,128,128,0.2)';

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        <Text style={styles.sectionLabel}>Account</Text>
        <RNView style={[styles.group, { backgroundColor: groupBg }]}>
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => undefined}>
            <RNView style={styles.rowLeft}>
              <RNView style={[styles.iconBubble, { backgroundColor: `${palette.tint}22` }]}>
                <FontAwesome name="user" size={18} color={palette.tint} />
              </RNView>
              <RNView style={styles.rowText}>
                <Text style={styles.rowTitle}>Sign in</Text>
                <Text style={styles.rowSubtitle} numberOfLines={2}>
                  Sync tasks and reminders across your devices
                </Text>
              </RNView>
            </RNView>
            <FontAwesome name="chevron-right" size={14} color={palette.tabIconDefault} />
          </Pressable>
          <Text style={styles.groupFooter}>Not signed in</Text>
        </RNView>

        <Text style={styles.sectionLabel}>Appearance</Text>
        <RNView style={[styles.group, { backgroundColor: groupBg }]}>
          <RNView style={styles.row}>
            <RNView style={styles.rowLeft}>
              <RNView style={[styles.iconBubble, { backgroundColor: 'rgba(128,128,128,0.15)' }]}>
                <FontAwesome name="moon-o" size={18} color={palette.text} />
              </RNView>
              <Text style={styles.rowTitle}>Dark mode</Text>
            </RNView>
            <Switch
              disabled
              value={false}
              trackColor={{ false: '#d1d5db', true: `${palette.tint}88` }}
              thumbColor="#f9fafb"
            />
          </RNView>
          <RNView style={[styles.row, styles.rowBorder, { borderTopColor: rowRule }]}>
            <RNView style={styles.rowLeft}>
              <RNView style={[styles.iconBubble, { backgroundColor: 'rgba(128,128,128,0.15)' }]}>
                <FontAwesome name="text-height" size={16} color={palette.text} />
              </RNView>
              <Text style={styles.rowTitle}>Text size</Text>
            </RNView>
            <Text style={styles.rowMeta}>Default</Text>
            <FontAwesome name="chevron-right" size={14} color={palette.tabIconDefault} />
          </RNView>
        </RNView>

        <Text style={styles.sectionLabel}>Notifications</Text>
        <RNView style={[styles.group, { backgroundColor: groupBg }]}>
          <RNView style={styles.row}>
            <RNView style={styles.rowLeft}>
              <RNView style={[styles.iconBubble, { backgroundColor: 'rgba(128,128,128,0.15)' }]}>
                <FontAwesome name="bell-o" size={18} color={palette.text} />
              </RNView>
              <RNView style={styles.rowText}>
                <Text style={styles.rowTitle}>Due date reminders</Text>
                <Text style={styles.rowSubtitle}>Morning summary & nudges before tasks</Text>
              </RNView>
            </RNView>
            <Switch
              disabled
              value={true}
              trackColor={{ false: '#d1d5db', true: `${palette.tint}88` }}
              thumbColor="#fff"
            />
          </RNView>
          <Pressable
            style={({ pressed }) => [
              styles.row,
              styles.rowBorder,
              { borderTopColor: rowRule },
              pressed && styles.rowPressed,
            ]}
            onPress={() => undefined}>
            <RNView style={styles.rowLeft}>
              <RNView style={[styles.iconBubble, { backgroundColor: 'rgba(128,128,128,0.15)' }]}>
                <FontAwesome name="clock-o" size={18} color={palette.text} />
              </RNView>
              <Text style={styles.rowTitle}>Quiet hours</Text>
            </RNView>
            <Text style={styles.rowMeta}>Off</Text>
            <FontAwesome name="chevron-right" size={14} color={palette.tabIconDefault} />
          </Pressable>
        </RNView>

        <Text style={styles.sectionLabel}>Data & support</Text>
        <RNView style={[styles.group, { backgroundColor: groupBg }]}>
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => undefined}>
            <RNView style={styles.rowLeft}>
              <RNView style={[styles.iconBubble, { backgroundColor: 'rgba(128,128,128,0.15)' }]}>
                <FontAwesome name="shield" size={16} color={palette.text} />
              </RNView>
              <Text style={styles.rowTitle}>Privacy</Text>
            </RNView>
            <FontAwesome name="chevron-right" size={14} color={palette.tabIconDefault} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.row,
              styles.rowBorder,
              { borderTopColor: rowRule },
              pressed && styles.rowPressed,
            ]}
            onPress={() => undefined}>
            <RNView style={styles.rowLeft}>
              <RNView style={[styles.iconBubble, { backgroundColor: 'rgba(128,128,128,0.15)' }]}>
                <FontAwesome name="question-circle" size={18} color={palette.text} />
              </RNView>
              <Text style={styles.rowTitle}>Help & feedback</Text>
            </RNView>
            <FontAwesome name="chevron-right" size={14} color={palette.tabIconDefault} />
          </Pressable>
        </RNView>

        <RNView style={styles.metaBlock}>
          <Text style={styles.version}>jj cake · v0.1.0 (design)</Text>
          <Text style={styles.legal}>Terms · Privacy policy</Text>
        </RNView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: TAB_SCREEN_TOP_PADDING,
    paddingBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 20,
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    opacity: 0.45,
    marginBottom: 8,
    marginTop: 4,
  },
  group: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
  },
  rowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowPressed: {
    opacity: 0.72,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  rowSubtitle: {
    marginTop: 3,
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.55,
  },
  rowMeta: {
    fontSize: 15,
    opacity: 0.45,
    marginRight: 4,
  },
  groupFooter: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 0,
    fontSize: 12,
    opacity: 0.45,
  },
  metaBlock: {
    alignItems: 'center',
    marginTop: 12,
    gap: 6,
  },
  version: {
    fontSize: 13,
    opacity: 0.4,
  },
  legal: {
    fontSize: 12,
    opacity: 0.35,
  },
});
