import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View as RNView } from 'react-native';
import Svg, { Line, Path, Polygon, Rect } from 'react-native-svg';

import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import {
  computeZoneHealth,
  ZONE_CATEGORY_LABELS,
  type HouseZoneId,
  type ZoneHealth,
} from '@/lib/houseZones';
import type { MaintenanceTask } from '@/types/maintenance';

type Props = {
  tasks: MaintenanceTask[];
  preview?: boolean;
};

const VB_W = 270;
const VB_H = 380;

/** Shell line color */
const NAVY = '#0d1b3d';

/** Room Dimensions & Layout */
const ROOM_PAD = 43;
const ROOM_W = 88;
const GAP = 8;
const ROW1_Y = 148;
const ROW2_Y = 148 + ROOM_W + GAP; // 244

const HOUSE_SILHOUETTE = `
  M 35 140
  L 135 32
  L 235 140
  L 235 340
  L 35 340
  Z
`;

const ROOF_D = `
  M 66.5 138
  L 203.5 138
  Q 217 138 207.5 128.5
  L 139 60
  Q 135 56 131 60
  L 62.5 128.5
  Q 53 138 66.5 138
  Z
`;

const OUTER_HIT = `M 5 370 L 265 370 L 265 130 L 135 10 L 5 130 Z`;
const EXTERIOR_HIT_RING_D = `${OUTER_HIT} ${HOUSE_SILHOUETTE}`;

function zoneFill(health: ZoneHealth, preview: boolean, dark: boolean): string {
  if (preview && health === 'clear') {
    return dark ? 'rgba(100,181,246,0.05)' : 'rgba(25,118,210,0.05)';
  }
  switch (health) {
    case 'overdue':
      return dark ? 'rgba(229,115,115,0.55)' : 'rgba(198,40,40,0.38)';
    case 'soon':
      return dark ? 'rgba(255,183,77,0.48)' : 'rgba(230,81,0,0.34)';
    case 'scheduled':
      return dark ? 'rgba(190, 226, 255, 0.5)' : 'rgba(21,101,192,0.3)';
    default:
      /* clear / OK — default is blue */
      return dark ? 'rgba(170, 216, 254, 0.1)' : 'rgba(25,118,210,0.08)';
  }
}

type HitBox = { x: number; y: number; w: number; h: number };

const ZONE_HITS: { id: HouseZoneId; box: HitBox }[] = [
  { id: 'mechanical', box: { x: 35, y: 65, w: 200, h: 73 } },
  { id: 'plumbing', box: { x: ROOM_PAD, y: ROW1_Y, w: ROOM_W, h: ROOM_W } },
  { id: 'kitchen', box: { x: ROOM_PAD + ROOM_W + GAP, y: ROW1_Y, w: ROOM_W, h: ROOM_W } },
  { id: 'interior', box: { x: ROOM_PAD, y: ROW2_Y, w: ROOM_W, h: ROOM_W } },
  { id: 'safety', box: { x: ROOM_PAD + ROOM_W + GAP, y: ROW2_Y, w: ROOM_W, h: ROOM_W } },
];

export default function HouseMaintenanceDiagram({ tasks, preview = false }: Props) {
  const colorScheme = useColorScheme() ?? 'light';
  const dark = colorScheme === 'dark';
  const palette = Colors[colorScheme];
  const zoneHealth = useMemo(() => computeZoneHealth(tasks), [tasks]);
  const [layout, setLayout] = useState({ w: VB_W, h: VB_H });

  const L = ZONE_CATEGORY_LABELS;
  const z = (id: HouseZoneId) => zoneFill(zoneHealth[id], preview, dark);

  const go = (id: HouseZoneId) => {
    router.push({ pathname: '/(tabs)/tasks', params: { focusZone: id } });
  };

  const sx = layout.w / VB_W;
  const sy = layout.h / VB_H;

  const hitStyle = (box: HitBox) => ({
    position: 'absolute' as const,
    left: box.x * sx,
    top: box.y * sy,
    width: box.w * sx,
    height: box.h * sy,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: 4,
  });

  return (
    <View style={styles.wrap} lightColor="transparent" darkColor="transparent">
      <Text style={styles.title}>House map</Text>
      <Text style={styles.subtitle}>Tap a zone to filter tasks.</Text>

      <RNView
        style={styles.diagram}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          const h = e.nativeEvent.layout.height;
          if (w > 0 && h > 0) setLayout({ w, h });
        }}>
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="xMidYMid meet"
          pointerEvents="box-none"
          accessibilityRole="image"
          accessibilityLabel="House diagram. Tap the border for exterior tasks, roof for HVAC, or a room.">
          
          {/* 1. Outer Dark Shell */}
          <Path d={HOUSE_SILHOUETTE} stroke={NAVY} strokeWidth={32} strokeLinejoin="round" fill="none" pointerEvents="none" />
          
          {/* 2. Opaque Tint Background (Prevents dark navy from bleeding into the translucent tint) */}
          <Path d={HOUSE_SILHOUETTE} stroke={palette.background} strokeWidth={24} strokeLinejoin="round" fill="none" pointerEvents="none" />
          
          {/* 3. Exterior Fill Band (Now vibrant and cleanly colored) */}
          <Path d={HOUSE_SILHOUETTE} stroke={z('exterior')} strokeWidth={24} strokeLinejoin="round" fill="none" pointerEvents="none" />
          
          {/* 4. House Base Solid Fill (Covers the inside and hides all inward over-stroke) */}
          <Path d={HOUSE_SILHOUETTE} fill={palette.background} stroke="none" pointerEvents="none" />

          {/* 5. Inner Dark Shell */}
          <Path d={HOUSE_SILHOUETTE} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" fill="none" pointerEvents="none" />

          <Path
            d={ROOF_D}
            fill={z('mechanical')}
            stroke="none"
            pointerEvents="none"
          />

          {/* 6. Rounded Rooms */}
          <Rect
            x={ROOM_PAD}
            y={ROW1_Y}
            width={ROOM_W}
            height={ROOM_W}
            rx={10}
            ry={10}
            fill={z('plumbing')}
            stroke="none"
          />
          <Rect
            x={ROOM_PAD + ROOM_W + GAP}
            y={ROW1_Y}
            width={ROOM_W}
            height={ROOM_W}
            rx={10}
            ry={10}
            fill={z('kitchen')}
            stroke="none"
          />
          <Rect
            x={ROOM_PAD}
            y={ROW2_Y}
            width={ROOM_W}
            height={ROOM_W}
            rx={10}
            ry={10}
            fill={z('interior')}
            stroke="none"
          />
          <Rect
            x={ROOM_PAD + ROOM_W + GAP}
            y={ROW2_Y}
            width={ROOM_W}
            height={ROOM_W}
            rx={10}
            ry={10}
            fill={z('safety')}
            stroke="none"
          />

          {/* Large exterior tap target (invisible; full ring) */}
          <Path
            d={EXTERIOR_HIT_RING_D}
            fill="transparent"
            fillRule="evenodd"
            stroke="none"
            onPress={() => go('exterior')}
          />
        </Svg>

        <RNView style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {ZONE_HITS.map(({ id, box }) => (
            <Pressable
              key={id}
              style={hitStyle(box)}
              onPress={() => go(id)}
              accessibilityLabel={`${L[id]} tasks`}>
              {id === 'mechanical' ? (
                <>
                  <MaterialCommunityIcons name="snowflake" size={30} color={palette.tint} />
                  <Text style={styles.zoneLabel}>{L.mechanical}</Text>
                </>
              ) : id === 'plumbing' ? (
                <>
                  <MaterialCommunityIcons name="toilet" size={30} color={palette.tint} />
                  <Text style={styles.zoneLabel}>{L.plumbing}</Text>
                </>
              ) : id === 'kitchen' ? (
                <>
                  <MaterialCommunityIcons name="washing-machine" size={30} color={palette.tint} />
                  <Text style={styles.zoneLabel}>{L.kitchen}</Text>
                </>
              ) : id === 'interior' ? (
                <>
                  <MaterialCommunityIcons name="home-variant-outline" size={30} color={palette.tint} />
                  <Text style={styles.zoneLabel}>{L.interior}</Text>
                </>
              ) : (
                <>
                  <MaterialCommunityIcons name="bell-ring" size={28} color={palette.tint} />
                  <Text style={styles.zoneLabel}>{L.safety}</Text>
                </>
              )}
            </Pressable>
          ))}
        </RNView>
      </RNView>

    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.35,
    paddingHorizontal: 16,
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 14,
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.5,
    paddingHorizontal: 16,
  },
  diagram: {
    width: '100%',
    aspectRatio: VB_W / VB_H,
    alignSelf: 'center',
    maxWidth: 420,
  },
  zoneLabel: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
});
