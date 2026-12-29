import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/src/api';
import { useAuth } from '@/src/auth';
import { formatLongDate, tierName } from '@/src/format';
import { useSelection } from '@/src/selection';
import { colors, type } from '@/src/theme';
import type { Booking, ItineraryStop } from '@/src/types';

const STATUSES = [
  { id: 'confirmed', label: 'Terkonfirmasi' },
  { id: 'ticket_bought', label: 'Tiket dibeli' },
  { id: 'waiting', label: 'Menunggu' },
  { id: 'processing', label: 'Sedang diurus' },
  { id: 'recommended', label: 'Rekomendasi' },
  { id: 'skipped', label: 'Dilewati' },
];

export default function KelolaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { token, user } = useAuth();
  const { setChatId } = useSelection();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (user && user.role !== 'planner') router.replace('/(tabs)');
  }, [user, router]);

  useEffect(() => {
    if (!token || !id) return;
    api<{ booking: Booking }>(`/api/bookings/${id}`, { token })
      .then((res) => setBooking(res.booking))
      .catch((err: Error) => setError(err.message));
  }, [token, id]);

  async function patch(stop: ItineraryStop, body: Record<string, string>) {
    if (!token) return;
    setNotice('');
    try {
      const res = await api<{ booking: Booking }>(`/api/itinerary/${stop.id}`, {
        method: 'PATCH',
        token,
        body,
      });
      setBooking(res.booking);
      setNotice('Tersimpan. Pemesan melihatnya di itinerary.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Belum tersimpan.');
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 40 }}>
      <Pressable onPress={() => router.back()} hitSlop={8}>
        <Ionicons name="chevron-back" size={24} color={colors.ink} />
      </Pressable>
      {booking ? (
        <>
          <Text style={{ fontFamily: type.extrabold, fontSize: 26, color: colors.ink, marginTop: 8 }}>{booking.title}</Text>
          <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 4 }}>
            {booking.user.displayName} · {formatLongDate(booking.date)} · {tierName(booking.serviceTier)}
          </Text>
          {booking.notes ? (
            <Text style={{ fontFamily: type.regular, color: colors.ink, marginTop: 12, lineHeight: 20 }}>Catatan pemesan: {booking.notes}</Text>
          ) : null}
          {error ? <Text style={{ color: colors.coral, marginTop: 10, fontFamily: type.medium }}>{error}</Text> : null}
          {notice ? <Text style={{ color: colors.green, marginTop: 10, fontFamily: type.medium }}>{notice}</Text> : null}
          {(booking.stops || []).map((stop) => (
            <StopEditor key={stop.id} stop={stop} onSave={(body) => patch(stop, body)} />
          ))}
          {booking.revisionLog ? (
            <View style={{ marginTop: 8 }}>
              <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink, marginBottom: 6 }}>Jejak revisi</Text>
              <Text style={{ fontFamily: type.regular, color: colors.ink, lineHeight: 20 }}>{booking.revisionLog}</Text>
            </View>
          ) : null}
          <Pressable
            onPress={() => { setChatId(booking.id); router.push('/(tabs)/chat'); }}
            style={{ marginTop: 18 }}>
            <Text style={{ fontFamily: type.bold, color: colors.coral, fontSize: 16 }}>Buka chat</Text>
          </Pressable>
        </>
      ) : (
        <Text style={{ fontFamily: type.medium, color: colors.muted, marginTop: 20 }}>{error || 'Memuat rencana…'}</Text>
      )}
    </ScrollView>
  );
}

function StopEditor({ stop, onSave }: { stop: ItineraryStop; onSave: (body: Record<string, string>) => void }) {
  const [time, setTime] = useState(stop.time);
  const [title, setTitle] = useState(stop.title);
  const [venue, setVenue] = useState(stop.venue);
  const [placeName, setPlaceName] = useState(stop.placeName);

  useEffect(() => {
    setTime(stop.time);
    setTitle(stop.title);
    setVenue(stop.venue);
    setPlaceName(stop.placeName);
  }, [stop]);

  return (
    <View style={{ backgroundColor: '#fff', borderRadius: 18, padding: 14, marginTop: 14, borderWidth: 1, borderColor: '#F1EDF6' }}>
      <Text style={{ fontFamily: type.bold, color: colors.ink, marginBottom: 8 }}>{stop.title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {STATUSES.map((item) => {
          const selected = stop.status === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => onSave({ status: item.id, time, title, venue, placeName })}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 7,
                borderRadius: 999,
                backgroundColor: selected ? colors.coralSoft : colors.field,
                borderWidth: 1,
                borderColor: selected ? colors.coral : 'transparent',
              }}>
              <Text style={{ fontFamily: type.semibold, fontSize: 12.5, color: selected ? colors.coral : colors.ink }}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Mini label="Jam" value={time} onChangeText={setTime} />
      <Mini label="Agenda" value={title} onChangeText={setTitle} />
      <Mini label="Baris tempat" value={venue} onChangeText={setVenue} />
      <Mini label="Nama venue" value={placeName} onChangeText={setPlaceName} />
      <Pressable onPress={() => onSave({ time, title, venue, placeName, status: stop.status })} style={{ marginTop: 10 }}>
        <Text style={{ fontFamily: type.bold, color: colors.coral }}>Simpan teks</Text>
      </Pressable>
    </View>
  );
}

function Mini({ label, value, onChangeText }: { label: string; value: string; onChangeText: (value: string) => void }) {
  return (
    <View style={{ marginTop: 8 }}>
      <Text style={{ fontFamily: type.medium, fontSize: 12, color: colors.muted, marginBottom: 4 }}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} style={{ backgroundColor: colors.field, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontFamily: type.medium, color: colors.ink }} />
    </View>
  );
}
