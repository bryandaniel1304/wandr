import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ItineraryView } from '@/components/ItineraryView';
import { Button, EmptyState, ErrorNote, Skeleton } from '@/components/ui';
import { api } from '@/src/api';
import { useAuth } from '@/src/auth';
import { formatIDR, formatShortDate } from '@/src/format';
import { useSelection } from '@/src/selection';
import { colors, type } from '@/src/theme';
import type { Booking } from '@/src/types';

export default function RencanaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { token, user } = useAuth();
  const { bookingId, setBookingId, setChatId } = useSelection();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [active, setActive] = useState<Booking | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const list = await api<{ bookings: Booking[] }>('/api/bookings', { token });
      setBookings(list.bookings);
      const preferred = list.bookings.find((item) => item.id === bookingId)
        || list.bookings.find((item) => item.status === 'ready')
        || list.bookings[0];
      if (!preferred) {
        setActive(null);
      } else {
        const detail = await api<{ booking: Booking }>(`/api/bookings/${preferred.id}`, { token });
        setActive(detail.booking);
      }
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat rencana.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token, bookingId]);

  useFocusEffect(useCallback(() => {
    load();
    const timer = setInterval(() => load(), 8000);
    return () => clearInterval(timer);
  }, [load]));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={colors.coral} onRefresh={() => { setRefreshing(true); load(); }} />}>
      {error ? <ErrorNote message={error} onRetry={load} /> : null}
      {loading && !active ? <Skeleton height={280} /> : null}
      {!loading && !active ? (
        <EmptyState
          title="Belum ada rencana"
          body="Susun hari di Jakarta, biasanya kurang dari 3 menit. Atau ambil paket yang sudah dikurasi."
          action={user?.role === 'planner' ? undefined : 'Mulai Rencana'}
          onAction={user?.role === 'planner' ? undefined : () => router.push('/buat')}
        />
      ) : null}
      {bookings.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 14 }}>
          {bookings.map((item) => {
            const selected = item.id === active?.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setBookingId(item.id)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 16,
                  backgroundColor: selected ? colors.navy : '#fff',
                  borderWidth: 1,
                  borderColor: selected ? colors.navy : '#E7E2F0',
                }}>
                <Text style={{ fontFamily: type.semibold, color: selected ? '#fff' : colors.ink, fontSize: 13 }}>{item.title.replace(' di Jakarta', '')}</Text>
                <Text style={{ fontFamily: type.medium, color: selected ? '#D9D3EA' : colors.muted, fontSize: 11, marginTop: 2 }}>{formatShortDate(item.date)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
      {active?.status === 'awaiting_payment' ? (
        <View style={{ backgroundColor: '#fff', borderRadius: 22, padding: 18 }}>
          <Text style={{ fontFamily: type.extrabold, fontSize: 22, color: colors.ink }}>{active.title}</Text>
          <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 6 }}>Menunggu pembayaran {formatIDR(active.grandTotal)}.</Text>
          <Text style={{ fontFamily: type.regular, color: colors.ink, marginTop: 8, lineHeight: 20 }}>
            Sarah menyusun draf setelah pembayaran tercatat. Kamu bisa lanjut dari tombol di bawah.
          </Text>
          <View style={{ marginTop: 16 }}>
            <Button label={`Bayar ${formatIDR(active.grandTotal)}`} onPress={() => router.push({ pathname: '/buat', params: { resume: String(active.id) } })} />
          </View>
        </View>
      ) : null}
      {active && active.status !== 'awaiting_payment' ? <ItineraryView booking={active} /> : null}
      {active && user?.role === 'planner' && active.status !== 'awaiting_payment' ? (
        <View style={{ marginTop: 8 }}>
          <Button label="Kelola reservasi" onPress={() => router.push({ pathname: '/kelola/[id]', params: { id: String(active.id) } })} />
        </View>
      ) : null}
      {active && user?.role !== 'planner' && active.status === 'ready' ? (
        <Pressable
          onPress={() => { setChatId(active.id); router.push('/(tabs)/chat'); }}
          style={{ marginTop: 8, alignItems: 'center', paddingVertical: 8 }}>
          <Text style={{ fontFamily: type.bold, color: colors.coral }}>Chat dengan Sarah</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
