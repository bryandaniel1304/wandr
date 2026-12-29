import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, ErrorNote, IconTile, ionName } from '@/components/ui';
import { api } from '@/src/api';
import { useAuth } from '@/src/auth';
import { addDays, formatLongDate, formatRb, jakartaToday, nextSaturday, vibeFromSlug, weekdayIndex } from '@/src/format';
import { colors, type } from '@/src/theme';
import type { PackageDetail } from '@/src/types';

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function PaketScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [error, setError] = useState('');
  const [date, setDate] = useState(nextSaturday());
  const [party, setParty] = useState<'sendiri' | 'berdua' | 'grup'>('berdua');

  useEffect(() => {
    if (!token || !slug) return;
    api<{ package: PackageDetail }>(`/api/packages/${slug}`, { token })
      .then((res) => setPkg(res.package))
      .catch((err: Error) => setError(err.message));
  }, [token, slug]);

  const dates = Array.from({ length: 10 }, (_, index) => addDays(jakartaToday(), index));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16 }}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={{ width: 36, height: 36, justifyContent: 'center' }}>
            <Ionicons name="chevron-back" size={24} color={colors.ink} />
          </Pressable>
        </View>
        {error ? <View style={{ paddingHorizontal: 20 }}><ErrorNote message={error} /></View> : null}
        {pkg ? (
          <View style={{ paddingHorizontal: 20 }}>
            <IconTile name={ionName(pkg.icon)} tint={pkg.tint} size={64} />
            <Text style={{ fontFamily: type.extrabold, fontSize: 28, color: colors.ink, marginTop: 14, letterSpacing: -0.6 }}>{pkg.title}</Text>
            <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 6 }}>
              {pkg.destinationCount} destinasi · {pkg.startTime}–{pkg.endTime} · ★ {pkg.rating.toFixed(1)} ({pkg.reviewCount})
            </Text>
            <Text style={{ fontFamily: type.regular, fontSize: 15, color: colors.ink, lineHeight: 22, marginTop: 12 }}>{pkg.summary}</Text>
            <Text style={{ fontFamily: type.semibold, color: colors.muted, marginTop: 6 }}>{pkg.areaLabel}</Text>

            <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink, marginTop: 22, marginBottom: 8 }}>Yang akan dijalani</Text>
            {pkg.stops.map((stop) => (
              <View key={stop.id} style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
                <Text style={{ width: 48, fontFamily: type.bold, color: colors.ink }}>{stop.time}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: type.bold, color: colors.ink }}>{stop.title}</Text>
                  <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 2 }}>{stop.placeName || stop.venue}</Text>
                </View>
              </View>
            ))}
            <Text style={{ fontFamily: type.regular, fontSize: 13, color: colors.muted, lineHeight: 19 }}>
              Status reservasi muncul setelah Wandr Full dibayar. Wandr Plan tetap berupa rekomendasi.
            </Text>

            <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink, marginTop: 20, marginBottom: 8 }}>Tanggal</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {dates.map((iso) => {
                const selected = iso === date;
                return (
                  <Pressable
                    key={iso}
                    onPress={() => setDate(iso)}
                    style={{
                      width: 74,
                      borderRadius: 16,
                      paddingVertical: 10,
                      backgroundColor: selected ? colors.coral : '#fff',
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: selected ? colors.coral : '#E7E2F0',
                    }}>
                    <Text style={{ fontFamily: type.medium, fontSize: 12, color: selected ? '#fff' : colors.muted }}>{DAYS[weekdayIndex(iso)]}</Text>
                    <Text style={{ fontFamily: type.bold, fontSize: 16, color: selected ? '#fff' : colors.ink, marginTop: 2 }}>{Number(iso.slice(8))}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 8 }}>{formatLongDate(date)}</Text>

            <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink, marginTop: 18, marginBottom: 8 }}>Berapa orang?</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['sendiri', 'berdua', 'grup'] as const).map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setParty(item)}
                  style={{
                    flex: 1,
                    height: 42,
                    borderRadius: 21,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: party === item ? colors.coralSoft : '#fff',
                    borderWidth: 1.5,
                    borderColor: party === item ? colors.coral : '#E7E2F0',
                  }}>
                  <Text style={{ fontFamily: type.bold, color: party === item ? colors.coral : colors.ink }}>
                    {item === 'sendiri' ? 'Sendiri' : item === 'berdua' ? 'Berdua' : 'Grup'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
      {pkg ? (
        <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 12, paddingTop: 8, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: colors.line }}>
          <Text style={{ fontFamily: type.bold, color: colors.coral, marginBottom: 8 }}>{formatRb(pkg.priceFrom)} layanan · kegiatan dihitung di langkah berikutnya</Text>
          <Button
            label="Pilih layanan"
            onPress={() => router.push({
              pathname: '/buat',
              params: {
                packageSlug: pkg.slug,
                vibe: vibeFromSlug(pkg.vibeSlug),
                step: '3',
                date,
                party,
              },
            })}
          />
        </View>
      ) : null}
    </View>
  );
}
