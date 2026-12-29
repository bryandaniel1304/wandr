import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, shadow, type } from '@/src/theme';

export async function tap() {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    /* web and desktop have no haptics */
  }
}

export function Button({
  label,
  onPress,
  disabled,
  loading,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'ghost';
}) {
  const inactive = disabled || loading;
  if (variant === 'ghost') {
    return (
      <Pressable onPress={inactive ? undefined : () => { tap(); onPress(); }} style={{ paddingVertical: 12, alignItems: 'center' }}>
        <Text style={{ fontFamily: type.semibold, color: colors.coral, fontSize: 15 }}>{label}</Text>
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={inactive ? undefined : () => { tap(); onPress(); }}
      style={({ pressed }) => [{ opacity: inactive ? 0.55 : pressed ? 0.94 : 1, borderRadius: 28 }, shadow]}>
      <LinearGradient
        colors={['#FF6A45', '#FF8F3F']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{
          height: 54,
          borderRadius: 27,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 18,
        }}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: '#fff', fontFamily: type.bold, fontSize: 16 }}>{label}</Text>
        )}
      </LinearGradient>
    </Pressable>
  );
}

export function Pill({
  label,
  icon,
  selected,
  onPress,
  tint = colors.coral,
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  selected?: boolean;
  onPress?: () => void;
  tint?: string;
}) {
  return (
    <Pressable
      onPress={onPress ? () => { tap(); onPress(); } : undefined}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        height: 40,
        borderRadius: 20,
        backgroundColor: selected ? colors.coralSoft : '#fff',
        borderWidth: 1.5,
        borderColor: selected ? colors.coral : '#E7E2F0',
      }}>
      {icon ? <Ionicons name={icon} size={15} color={selected ? colors.coral : tint} /> : null}
      <Text style={{ fontFamily: type.semibold, fontSize: 13.5, color: selected ? colors.coral : colors.ink }}>{label}</Text>
    </Pressable>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, marginTop: 22 }}>
      <Text style={{ fontFamily: type.bold, fontSize: 18, color: colors.ink }}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction}>
          <Text style={{ fontFamily: type.semibold, color: colors.coral, fontSize: 13.5 }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Badge({ label, tone = 'green' }: { label: string; tone?: 'green' | 'amber' | 'coral' | 'muted' }) {
  const palette = {
    green: { bg: colors.greenSoft, fg: colors.green },
    amber: { bg: colors.amberSoft, fg: colors.amber },
    coral: { bg: colors.coralSoft, fg: colors.coral },
    muted: { bg: '#F1EEF6', fg: colors.muted },
  }[tone];
  return (
    <View style={{ backgroundColor: palette.bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
      <Text style={{ color: palette.fg, fontFamily: type.bold, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

export function IconTile({
  name,
  tint,
  size = 48,
}: {
  name: keyof typeof Ionicons.glyphMap;
  tint: string;
  size?: number;
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 16,
        backgroundColor: `${tint}22`,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Ionicons name={name} size={size * 0.46} color={tint} />
    </View>
  );
}

export function EmptyState({
  title,
  body,
  action,
  onAction,
}: {
  title: string;
  body: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 36, paddingHorizontal: 12 }}>
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: colors.coralSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 14,
        }}>
        <Ionicons name="location" size={30} color={colors.coral} />
      </View>
      <Text style={{ fontFamily: type.bold, fontSize: 18, color: colors.ink, textAlign: 'center' }}>{title}</Text>
      <Text style={{ fontFamily: type.regular, fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: 6, lineHeight: 20 }}>
        {body}
      </Text>
      {action && onAction ? (
        <View style={{ alignSelf: 'stretch', marginTop: 18 }}>
          <Button label={action} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={{ backgroundColor: '#FFF4F2', borderRadius: 16, padding: 14, marginBottom: 12 }}>
      <Text style={{ fontFamily: type.medium, color: colors.ink, lineHeight: 20 }}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} style={{ marginTop: 8 }}>
          <Text style={{ fontFamily: type.bold, color: colors.coral }}>Coba lagi</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Skeleton({ height, width = '100%', style }: { height: number; width?: number | `${number}%`; style?: StyleProp<ViewStyle> }) {
  const opacity = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return <Animated.View style={[{ height, width, borderRadius: 18, backgroundColor: '#E8E3F1', opacity, marginBottom: 12 }, style]} />;
}

export function ionName(name: string): keyof typeof Ionicons.glyphMap {
  const known: Record<string, keyof typeof Ionicons.glyphMap> = {
    heart: 'heart',
    restaurant: 'restaurant',
    business: 'business',
    leaf: 'leaf',
    'color-palette': 'color-palette',
    sunny: 'sunny',
    cafe: 'cafe',
    map: 'map',
    compass: 'compass',
  };
  return known[name] || 'map';
}
