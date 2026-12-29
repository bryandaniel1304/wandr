import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';
import { tap, IconTile, ionName } from '@/components/ui';
import type { PackageSummary } from '@/src/types';
import { colors, shadow, type } from '@/src/theme';

export function PackageCard({
  item,
  onPress,
  expanded,
}: {
  item: PackageSummary;
  onPress: () => void;
  expanded?: boolean;
}) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        {
          backgroundColor: '#fff',
          borderRadius: 20,
          padding: 14,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: '#F3F0F7',
          opacity: pressed ? 0.96 : 1,
        },
        shadow,
      ]}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <IconTile name={ionName(item.icon)} tint={item.tint} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink }}>{item.title}</Text>
          <Text style={{ fontFamily: type.medium, fontSize: 13, color: colors.muted, marginTop: 3 }}>
            {item.destinationCount} destinasi · {item.startTime}–{item.endTime}
          </Text>
          {expanded ? (
            <Text style={{ fontFamily: type.regular, fontSize: 13.5, color: colors.ink, marginTop: 8, lineHeight: 19 }} numberOfLines={3}>
              {item.summary}
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: expanded ? 10 : 8 }}>
            <Text style={{ fontFamily: type.bold, fontSize: 13.5, color: colors.coral }}>{item.priceLabel}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="star" size={14} color="#F5B942" />
              <Text style={{ fontFamily: type.bold, fontSize: 13.5, color: colors.ink }}>{item.rating.toFixed(1)}</Text>
            </View>
          </View>
          {expanded ? (
            <Text style={{ fontFamily: type.medium, fontSize: 12.5, color: colors.muted, marginTop: 6 }}>{item.areaLabel}</Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}
