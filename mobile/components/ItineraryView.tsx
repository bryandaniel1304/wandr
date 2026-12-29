import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { MapRoute } from '@/components/MapRoute';
import { Badge } from '@/components/ui';
import { formatIDR, formatLongDate, jakartaToday, partyLabel, statusTone, tierName } from '@/src/format';
import { colors, shadow, type } from '@/src/theme';
import type { Booking, ItineraryStop } from '@/src/types';

export function ItineraryView({ booking }: { booking: Booking }) {
  const [open, setOpen] = useState<ItineraryStop | null>(null);
  const stops = booking.stops || [];
  const reminders = (booking.reminders || []).filter((item) => item.at);
  const today = booking.date === jakartaToday();
  const next = reminders[0];

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: type.extrabold, fontSize: 26, color: colors.ink, letterSpacing: -0.6 }}>{shortTitle(booking.title)}</Text>
          <Text style={{ fontFamily: type.medium, fontSize: 13.5, color: colors.muted, marginTop: 4 }}>
            {formatLongDate(booking.date)} · {partyLabel(booking.partyType, booking.partyCount)} · {tierName(booking.serviceTier)}
          </Text>
        </View>
        <Badge label={booking.badge} tone={booking.status === 'ready' ? 'green' : booking.status === 'awaiting_payment' ? 'amber' : 'muted'} />
      </View>

      <View style={{ marginTop: 16 }}>
        <MapRoute stops={stops} />
      </View>

      <View style={[{ marginTop: 14, backgroundColor: '#fff', borderRadius: 20, padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }, shadow]}>
        <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="notifications" size={20} color={colors.coral} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: type.bold, fontSize: 14.5, color: colors.ink }}>Pengingat otomatis</Text>
          <Text style={{ fontFamily: type.regular, fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 18 }}>
            {today && next
              ? `Berikutnya ${next.at} · ${next.title}, ${next.lead} menit sebelumnya.`
              : `Aktif pada hari-H. Setiap agenda diingatkan ${next?.lead || 30} menit sebelumnya${next?.at ? `, mulai ${next.at}` : ''}.`}
          </Text>
        </View>
      </View>

      <View style={{ marginTop: 18 }}>
        {stops.map((stop, index) => (
          <StopRow key={stop.id} stop={stop} last={index === stops.length - 1} onPress={() => setOpen(stop)} />
        ))}
      </View>

      <Modal visible={open != null} transparent animationType="slide" onRequestClose={() => setOpen(null)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(28,21,51,0.35)', justifyContent: 'flex-end' }} onPress={() => setOpen(null)}>
          <Pressable style={{ backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 22 }} onPress={() => undefined}>
            {open ? <StopSheet stop={open} onClose={() => setOpen(null)} /> : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function StopRow({ stop, last, onPress }: { stop: ItineraryStop; last: boolean; onPress: () => void }) {
  const tone = statusTone(stop.status);
  const skipped = stop.status === 'skipped';
  const color = tone === 'green' ? colors.green : tone === 'amber' ? colors.amber : colors.faint;
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', gap: 12, opacity: skipped ? 0.5 : 1 }}>
      <Text style={{ width: 48, fontFamily: type.bold, fontSize: 13, color: colors.ink, marginTop: 2 }}>{stop.time}</Text>
      <View style={{ width: 16, alignItems: 'center' }}>
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: skipped ? colors.faint : colors.coral, marginTop: 3 }} />
        {last ? null : <View style={{ width: 2, flex: 1, backgroundColor: '#F0D2CB', marginTop: 4 }} />}
      </View>
      <View style={{ flex: 1, paddingBottom: last ? 8 : 18 }}>
        <Text style={{ fontFamily: type.bold, fontSize: 15.5, color: colors.ink, textDecorationLine: skipped ? 'line-through' : 'none' }}>{stop.title}</Text>
        <Text style={{ fontFamily: type.medium, fontSize: 13.5, color: colors.muted, marginTop: 2 }}>{stop.venue}</Text>
        {stop.label ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 }}>
            <Ionicons name={tone === 'green' ? 'checkmark-circle' : tone === 'amber' ? 'time' : 'ellipse'} size={14} color={color} />
            <Text style={{ fontFamily: type.semibold, fontSize: 13, color }}>{stop.label}</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

function StopSheet({ stop, onClose }: { stop: ItineraryStop; onClose: () => void }) {
  return (
    <ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontFamily: type.bold, fontSize: 13, color: colors.coral }}>{stop.time}{stop.endTime ? `–${stop.endTime}` : ''}</Text>
        <Pressable onPress={onClose}><Text style={{ fontFamily: type.semibold, color: colors.muted }}>Tutup</Text></Pressable>
      </View>
      <Text style={{ fontFamily: type.extrabold, fontSize: 22, color: colors.ink, marginTop: 6 }}>{stop.title}</Text>
      <Text style={{ fontFamily: type.semibold, fontSize: 15, color: colors.ink, marginTop: 8 }}>{stop.placeName || stop.venue}</Text>
      {stop.address ? <Text style={{ fontFamily: type.regular, fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 }}>{stop.address}</Text> : null}
      {stop.label ? <Text style={{ fontFamily: type.bold, fontSize: 14, color: colors.green, marginTop: 12 }}>{stop.label}</Text> : null}
      {stop.reminderAt ? (
        <Text style={{ fontFamily: type.medium, fontSize: 13.5, color: colors.muted, marginTop: 8 }}>
          Pengingat {stop.reminderAt} · {stop.reminderMinutes} menit sebelumnya
        </Text>
      ) : null}
      {stop.costEstimate ? (
        <Text style={{ fontFamily: type.medium, fontSize: 13.5, color: colors.ink, marginTop: 8 }}>Perkiraan di tempat ini {formatIDR(stop.costEstimate)}</Text>
      ) : null}
      {stop.notes ? <Text style={{ fontFamily: type.regular, fontSize: 14, color: colors.ink, marginTop: 12, lineHeight: 20 }}>{stop.notes}</Text> : null}
    </ScrollView>
  );
}

function shortTitle(title: string) {
  return title.replace(' di Jakarta', '');
}
