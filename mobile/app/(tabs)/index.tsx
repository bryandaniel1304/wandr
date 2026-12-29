import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { Avatar } from '@/components/Logo';
import { PackageCard } from '@/components/PackageCard';
import { ErrorNote, ionName, SectionTitle, Skeleton, tap } from '@/components/ui';
import { api } from '@/src/api';
import { useAuth } from '@/src/auth';
import { formatShortDate, greeting, jakartaToday, tierName } from '@/src/format';
import { colors, shadow, type } from '@/src/theme';
import type { Booking, PackageSummary, Vibe } from '@/src/types';

const VIBE_TARGET: Record<string, string> = {
  'Date Night': 'Romantis',
  Kuliner: 'Kuliner',
  Heritage: 'Heritage',
  Alam: 'Outdoor',
  Seni: 'Seni',
};

export default function HomeScreen() {
  const { user } = useAuth();
  if (user?.role === 'planner') return <PlannerHome />;
  return <GuestHome />;
}

function GuestHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, token } = useAuth();
  const [vibes, setVibes] = useState<Vibe[]>([]);
  const [packages, setPackages] = useState<PackageSummary[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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
      setError(err instanceof Error ? err.message : 'Gagal memuat beranda.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const hero = user?.companionName ? 'Rencanakan hari\nspesial berdua' : 'Rencanakan harimu\ndi Jakarta';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 28 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={colors.coral} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontFamily: type.medium, fontSize: 14, color: colors.muted }}>{greeting()}</Text>
          <Text style={{ fontFamily: type.extrabold, fontSize: 26, color: colors.ink, letterSpacing: -0.5, marginTop: 2 }}>{user?.displayName}</Text>
        </View>
        <Avatar initials={user?.initials || 'W'} />
      </View>

      <Pressable
        onPress={() => router.push('/(tabs)/jelajah')}
        style={[{ marginTop: 16, height: 50, borderRadius: 25, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 10 }, shadow]}>
        <Ionicons name="search" size={18} color={colors.faint} />
        <Text style={{ fontFamily: type.medium, fontSize: 15, color: colors.faint }}>Mau ke mana hari ini?</Text>
      </Pressable>

      <LinearGradient
        colors={[colors.heroStart, colors.heroEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ marginTop: 16, borderRadius: 28, padding: 20, minHeight: 188, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.05)', right: -30, top: -40 }} />
        <View style={{ position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,90,69,0.25)', right: 24, bottom: -20 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={{ fontFamily: type.extrabold, fontSize: 24, color: '#fff', letterSpacing: -0.5, lineHeight: 30 }}>{hero}</Text>
            <Text style={{ fontFamily: type.regular, fontSize: 14, color: '#DDD7EE', marginTop: 8, lineHeight: 20 }}>
              Ceritakan maumu, planner kami susun sisanya.
            </Text>
            <Pressable
              onPress={() => { tap(); router.push('/buat'); }}
              style={{ alignSelf: 'flex-start', marginTop: 16, backgroundColor: colors.coral, borderRadius: 22, paddingHorizontal: 16, height: 40, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontFamily: type.bold, fontSize: 14 }}>Mulai Rencana →</Text>
            </Pressable>
          </View>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="location" size={30} color="#fff" />
          </View>
        </View>
      </LinearGradient>

      {error ? <View style={{ marginTop: 16 }}><ErrorNote message={error} onRetry={load} /></View> : null}
      {loading ? (
        <View style={{ marginTop: 18 }}>
          <Skeleton height={42} />
          <Skeleton height={92} />
          <Skeleton height={92} />
        </View>
      ) : (
        <>
          <SectionTitle title="Pilih suasana" action="Lihat semua" onAction={() => router.push('/(tabs)/jelajah')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 8 }}>
            {vibes.map((vibe) => (
              <Pressable
                key={vibe.slug}
                onPress={() => {
                  tap();
                  router.push({ pathname: '/buat', params: { vibe: VIBE_TARGET[vibe.name] || vibe.name, step: '2' } });
                }}
                style={[{ height: 42, borderRadius: 21, backgroundColor: '#fff', paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#F0ECF6' }, shadow]}>
                <Ionicons name={ionName(vibe.icon)} size={16} color={vibe.tint} />
                <Text style={{ fontFamily: type.semibold, fontSize: 13.5, color: colors.ink }}>{vibe.name}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <SectionTitle title="Paket populer" action="Lihat semua" onAction={() => router.push('/(tabs)/jelajah')} />
          {packages.slice(0, 2).map((item) => (
            <PackageCard key={item.slug} item={item} onPress={() => router.push({ pathname: '/paket/[slug]', params: { slug: item.slug } })} />
          ))}
        </>
      )}
    </ScrollView>
  );
}

function PlannerHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, token } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api<{ bookings: Booking[] }>('/api/bookings', { token });
      setBookings(res.bookings);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat antrean.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 28 }}>
      <Text style={{ fontFamily: type.medium, color: colors.muted }}>{greeting()}</Text>
      <Text style={{ fontFamily: type.extrabold, fontSize: 26, color: colors.ink }}>{user?.displayName}</Text>
      <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 4 }}>{user?.title} · {bookings.length} rencana di antrean</Text>
      {error ? <View style={{ marginTop: 16 }}><ErrorNote message={error} onRetry={load} /></View> : null}
      <SectionTitle title="Antrean rencana" />
      {loading ? <Skeleton height={110} /> : null}
      {bookings.map((booking) => (
        <Pressable
          key={booking.id}
          onPress={() => router.push({ pathname: '/kelola/[id]', params: { id: String(booking.id) } })}
          style={[{ backgroundColor: '#fff', borderRadius: 20, padding: 16, marginBottom: 12 }, shadow]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink, flex: 1 }}>{booking.title}</Text>
            <Text style={{ fontFamily: type.bold, fontSize: 12, color: booking.status === 'ready' ? colors.green : colors.amber }}>{booking.badge}</Text>
          </View>
          <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 6 }}>
            {booking.user.displayName} · {formatShortDate(booking.date)} · {tierName(booking.serviceTier)}
          </Text>
          {booking.notes ? <Text style={{ fontFamily: type.regular, color: colors.ink, marginTop: 8, lineHeight: 20 }} numberOfLines={2}>{booking.notes}</Text> : null}
          <Text style={{ fontFamily: type.semibold, color: colors.coral, marginTop: 10 }}>Kelola reservasi →</Text>
        </Pressable>
      ))}
      {!loading && bookings.length === 0 ? (
        <Text style={{ fontFamily: type.medium, color: colors.muted }}>Belum ada permintaan. Begitu ada yang bayar, drafnya muncul di sini.</Text>
      ) : null}
      <Text style={{ fontFamily: type.regular, color: colors.faint, marginTop: 8 }}>Hari ini {jakartaToday()}</Text>
    </ScrollView>
  );
}
