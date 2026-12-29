import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PackageCard } from '@/components/PackageCard';
import { ErrorNote, ionName, Skeleton, tap } from '@/components/ui';
import { api } from '@/src/api';
import { useAuth } from '@/src/auth';
import { colors, type } from '@/src/theme';
import type { PackageSummary, Vibe } from '@/src/types';

export default function JelajahScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const [vibes, setVibes] = useState<Vibe[]>([]);
  const [packages, setPackages] = useState<PackageSummary[]>([]);
  const [vibe, setVibe] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const [vibeRes, packageRes] = await Promise.all([
        api<{ vibes: Vibe[] }>('/api/vibes', { token }),
        api<{ packages: PackageSummary[] }>('/api/packages', { token }),
      ]);
      setVibes(vibeRes.vibes);
      setPackages(packageRes.packages);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat paket.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = packages.filter((item) => {
    const vibeOk = !vibe || item.vibeSlug === vibe;
    const hay = `${item.title} ${item.summary} ${item.areaLabel}`.toLowerCase();
    return vibeOk && (!query.trim() || hay.includes(query.trim().toLowerCase()));
  });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 28 }} keyboardShouldPersistTaps="handled">
      <Text style={{ fontFamily: type.extrabold, fontSize: 28, color: colors.ink, letterSpacing: -0.6 }}>Jelajah</Text>
      <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 4, marginBottom: 14 }}>Paket siap jalan, tanpa isi formulir panjang.</Text>
      <View style={{ height: 48, borderRadius: 24, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 8, borderWidth: 1, borderColor: '#F0ECF6' }}>
        <Ionicons name="search" size={18} color={colors.faint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Cari suasana, kawasan, atau paket"
          placeholderTextColor={colors.faint}
          style={{ flex: 1, fontFamily: type.medium, fontSize: 15, color: colors.ink }}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 14 }}>
        <FilterChip label="Semua" selected={!vibe} onPress={() => setVibe(null)} />
        {vibes.map((item) => (
          <FilterChip
            key={item.slug}
            label={item.name}
            icon={ionName(item.icon)}
            tint={item.tint}
            selected={vibe === item.slug}
            onPress={() => setVibe(item.slug)}
          />
        ))}
      </ScrollView>
      {error ? <ErrorNote message={error} onRetry={load} /> : null}
      {loading ? <Skeleton height={120} /> : null}
      {!loading && filtered.length === 0 ? (
        <View style={{ paddingVertical: 28 }}>
          <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink }}>Tidak ada paket untuk pencarian ini.</Text>
          <Pressable onPress={() => { setQuery(''); setVibe(null); }} style={{ marginTop: 8 }}>
            <Text style={{ fontFamily: type.bold, color: colors.coral }}>Lihat semua paket</Text>
          </Pressable>
        </View>
      ) : null}
      {filtered.map((item) => (
        <PackageCard key={item.slug} item={item} expanded onPress={() => router.push({ pathname: '/paket/[slug]', params: { slug: item.slug } })} />
      ))}
    </ScrollView>
  );
}

function FilterChip({
  label,
  selected,
  onPress,
  icon,
  tint = colors.coral,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  tint?: string;
}) {
  return (
    <Pressable
      onPress={() => { tap(); onPress(); }}
      style={{
        height: 38,
        borderRadius: 19,
        paddingHorizontal: 14,
        backgroundColor: selected ? colors.coral : '#fff',
        borderWidth: 1,
        borderColor: selected ? colors.coral : '#E7E2F0',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      }}>
      {icon ? <Ionicons name={icon} size={14} color={selected ? '#fff' : tint} /> : null}
      <Text style={{ fontFamily: type.semibold, fontSize: 13, color: selected ? '#fff' : colors.ink }}>{label}</Text>
    </Pressable>
  );
}
