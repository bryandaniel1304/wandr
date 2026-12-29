import { Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors, type } from '@/src/theme';

export function Logo({ size = 56 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="wandrMark" x1="8" y1="4" x2="58" y2="62">
          <Stop offset="0" stopColor="#FF8A7A" />
          <Stop offset="0.45" stopColor="#FF5D4A" />
          <Stop offset="1" stopColor="#FF8C3A" />
        </LinearGradient>
      </Defs>
      <Rect width="64" height="64" rx="18" fill="url(#wandrMark)" />
      <Circle cx="14" cy="46" r="2.1" fill="#fff" opacity={0.95} />
      <Circle cx="20" cy="40" r="1.8" fill="#fff" opacity={0.8} />
      <Circle cx="25" cy="35" r="1.5" fill="#fff" opacity={0.65} />
      <Path
        d="M40 14.5c-6.6 0-11.6 5-11.6 11.4 0 8.6 11.6 19.6 11.6 19.6s11.6-11 11.6-19.6c0-6.4-5-11.4-11.6-11.4z"
        fill="#fff"
      />
      <Path
        d="M40 28.6c-.5 0-3.5-2.1-3.5-4 0-1.2.9-2.1 2-2.1.7 0 1.2.3 1.5.9.3-.6.8-.9 1.5-.9 1.1 0 2 .9 2 2.1 0 1.9-3 4-3.5 4z"
        fill="#FF5A45"
      />
    </Svg>
  );
}

export function Wordmark({ size = 40, color = '#fff' }: { size?: number; color?: string }) {
  return (
    <Text style={{ fontFamily: type.extrabold, fontSize: size, color, letterSpacing: -1.2 }}>
      wandr<Text style={{ color: colors.coral }}>.</Text>
    </Text>
  );
}

export function Avatar({
  initials,
  size = 46,
  tint = colors.coral,
}: {
  initials: string;
  size?: number;
  tint?: string;
}) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: tint,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{ color: '#fff', fontFamily: type.bold, fontSize: size * 0.34 }}>{initials}</Text>
    </View>
  );
}
