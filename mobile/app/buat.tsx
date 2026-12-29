import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Pill } from '@/components/ui';
import { api } from '@/src/api';
import { useAuth } from '@/src/auth';
import {
  addDays,
  AREAS,
  FORM_VIBES,
  formatIDR,
  formatLongDate,
  formatRb,
  formatShortDate,
  jakartaToday,
  nextSaturday,
  tierName,
  weekdayIndex,
} from '@/src/format';
import { useSelection } from '@/src/selection';
import { colors, shadow, type } from '@/src/theme';
import type { Booking, Quote } from '@/src/types';

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const STARTS = [
  { vibe: 'Romantis', name: 'Date Night', icon: 'heart' as const, tint: '#FF5A45', copy: 'Brunch, seni, dan sunset untuk dua orang.' },
  { vibe: 'Kuliner', name: 'Kuliner', icon: 'restaurant' as const, tint: '#FF6B8A', copy: 'Warung legendaris sampai meja yang layak dirayakan.' },
  { vibe: 'Heritage', name: 'Heritage', icon: 'business' as const, tint: '#6C5CE7', copy: 'Kota Tua, museum, dan jalan yang masih bercerita.' },
  { vibe: 'Outdoor', name: 'Alam', icon: 'leaf' as const, tint: '#2EAE6A', copy: 'Taman, satwa, dan udara yang lebih longgar.' },
  { vibe: 'Seni', name: 'Seni', icon: 'color-palette' as const, tint: '#3D7EFF', copy: 'Galeri, pameran, dan rumah makan yang indah.' },
];

const METHODS = [
  { id: 'qris', label: 'QRIS', icon: 'qr-code-outline' as const },
  { id: 'ewallet', label: 'E-Wallet', icon: 'wallet-outline' as const },
  { id: 'va', label: 'Virtual Account', icon: 'business-outline' as const },
  { id: 'card', label: 'Kartu Kredit / Debit', icon: 'card-outline' as const },
];

type Party = 'sendiri' | 'berdua' | 'grup';
type Tier = 'plan' | 'full';
type Method = 'qris' | 'ewallet' | 'va' | 'card';

export default function BuatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ packageSlug?: string; vibe?: string; step?: string; date?: string; party?: string; resume?: string }>();
  const { token, user } = useAuth();
  const { setBookingId, setChatId } = useSelection();
  const [step, setStep] = useState(() => (params.resume ? 4 : Number(params.step || (params.packageSlug ? 3 : 1))));
  const [vibe, setVibe] = useState(params.vibe || 'Romantis');
  const [packageSlug, setPackageSlug] = useState(params.packageSlug || '');
  const [date, setDate] = useState(params.date || nextSaturday());
  const [party, setParty] = useState<Party>((params.party as Party) || 'berdua');
  const [groupCount, setGroupCount] = useState(4);
  const [budget, setBudget] = useState(500000);
  const [area, setArea] = useState(user?.areaHome || 'Jakarta Selatan');
  const [notes, setNotes] = useState(user?.plannerNote || '');
  const [tier, setTier] = useState<Tier>('full');
  const [method, setMethod] = useState<Method>('qris');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState('');
  const [dateOpen, setDateOpen] = useState(false);
  const [bookingId, setLocalBooking] = useState<number | null>(params.resume ? Number(params.resume) : null);
  const [resumeBooking, setResumeBooking] = useState<Booking | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const [done, setDone] = useState<Booking | null>(null);

  const partyCount = party === 'sendiri' ? 1 : party === 'berdua' ? 2 : groupCount;

  useEffect(() => {
    if (!params.resume || !token) return;
    api<{ booking: Booking }>(`/api/bookings/${params.resume}`, { token })
      .then((res) => {
        setResumeBooking(res.booking);
        setLocalBooking(res.booking.id);
        setTier(res.booking.serviceTier);
        setDate(res.booking.date);
        setVibe(res.booking.vibe);
      })
      .catch((err: Error) => setPayError(err.message));
  }, [params.resume, token]);

  const quoteBody = useMemo(() => ({
    packageSlug: packageSlug || undefined,
    vibe,
    area,
    partyType: party,
    partyCount,
    budgetPerPerson: budget,
    date,
  }), [packageSlug, vibe, area, party, partyCount, budget, date]);

  useEffect(() => {
    if (step < 3 || !token || params.resume) return;
    let alive = true;
    setQuoteError('');
    api<{ quote: Quote }>('/api/quotes', { method: 'POST', token, body: quoteBody })
      .then((res) => { if (alive) setQuote(res.quote); })
      .catch((err: Error) => { if (alive) setQuoteError(err.message); });
    return () => { alive = false; };
  }, [step, token, quoteBody, params.resume]);

  function back() {
    if (done) {
      router.back();
      return;
    }
    if (step <= 1 || params.resume) {
      router.back();
      return;
    }
    setStep((value) => value - 1);
  }

  async function pay() {
    if (!token) return;
    setPaying(true);
    setPayError('');
    try {
      let id = bookingId;
      if (!id) {
        const created = await api<{ booking: Booking }>('/api/bookings', {
          method: 'POST',
          token,
          body: {
            packageSlug: packageSlug || undefined,
            date,
            partyType: party,
            partyCount,
            budgetPerPerson: budget,
            vibe,
            area,
            notes,
            serviceTier: tier,
          },
        });
        id = created.booking.id;
        setLocalBooking(id);
      }
      const paid = await api<{ booking: Booking }>(`/api/bookings/${id}/pay`, {
        method: 'POST',
        token,
        body: { method },
      });
      setDone(paid.booking);
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Pembayaran belum tercatat.');
    } finally {
      setPaying(false);
    }
  }

  const money = resumeBooking
    ? {
        title: resumeBooking.title,
        serviceFee: resumeBooking.serviceFee,
        foodTotal: resumeBooking.foodTotal,
        ticketTotal: resumeBooking.ticketTotal,
        transportTotal: resumeBooking.transportTotal,
        payable: resumeBooking.grandTotal,
        people: resumeBooking.partyCount,
        when: resumeBooking.date,
        tier: resumeBooking.serviceTier as Tier,
      }
    : quote
      ? {
          title: quote.title,
          ...(tier === 'full' ? quote.full : quote.plan),
          people: quote.partyCount,
          when: date,
          tier,
        }
      : null;

  const titles = ['Suasana', 'Preferensi', 'Layanan', 'Konfirmasi'];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, gap: 8 }}>
        <Pressable onPress={back} hitSlop={10} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="chevron-back" size={24} color={colors.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: type.extrabold, fontSize: 22, color: colors.ink }}>
            {done ? 'Pembayaran' : step === 3 ? 'Pilih Layanan' : step === 4 ? 'Pembayaran' : step === 1 ? 'Mulai dari suasana' : 'Buat Rencana'}
          </Text>
          {!done ? (
            <Text style={{ fontFamily: type.medium, fontSize: 13, color: colors.muted, marginTop: 2 }}>
              Langkah {Math.min(step, 4)} dari 4 · {titles[Math.min(step, 4) - 1]}
            </Text>
          ) : null}
        </View>
      </View>
      {!done ? (
        <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 20, paddingTop: 12 }}>
          {[1, 2, 3, 4].map((item) => (
            <View key={item} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: item <= step ? colors.coral : '#E6E1EE' }} />
          ))}
        </View>
      ) : null}

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 12 }} keyboardShouldPersistTaps="handled">
        {done ? <Success booking={done} /> : null}
        {!done && step === 1 ? (
          <View style={{ gap: 12 }}>
            <Text style={{ fontFamily: type.regular, fontSize: 14.5, color: colors.muted, lineHeight: 21, marginBottom: 4 }}>
              Pilih arah harinya. Paket siap pakai ada di Jelajah kalau mau langsung jalan.
            </Text>
            {STARTS.map((item) => {
              const selected = vibe === item.vibe && !packageSlug;
              return (
                <Pressable
                  key={item.vibe}
                  onPress={() => { setVibe(item.vibe); setPackageSlug(''); }}
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: 20,
                    padding: 16,
                    borderWidth: 1.5,
                    borderColor: selected ? colors.coral : '#F1EDF6',
                    flexDirection: 'row',
                    gap: 12,
                    alignItems: 'center',
                  }}>
                  <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: `${item.tint}22`, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={item.icon} size={22} color={item.tint} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink }}>{item.name}</Text>
                    <Text style={{ fontFamily: type.regular, fontSize: 13, color: colors.muted, marginTop: 2 }}>{item.copy}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {!done && step === 2 ? (
          <View>
            <FieldLabel>Tanggal</FieldLabel>
            <Pressable onPress={() => setDateOpen(true)} style={cardRow}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="calendar" size={18} color={colors.coral} />
              </View>
              <Text style={{ flex: 1, fontFamily: type.semibold, fontSize: 15.5, color: colors.ink }}>{formatLongDate(date)}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.faint} />
            </Pressable>

            <FieldLabel>Berapa orang?</FieldLabel>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['sendiri', 'berdua', 'grup'] as Party[]).map((item) => (
                <View key={item} style={{ flex: 1 }}>
                  <Choice label={item === 'sendiri' ? 'Sendiri' : item === 'berdua' ? 'Berdua' : 'Grup'} selected={party === item} onPress={() => setParty(item)} />
                </View>
              ))}
            </View>
            {party === 'grup' ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                <Text style={{ fontFamily: type.medium, color: colors.muted }}>Jumlah dalam grup</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Round onPress={() => setGroupCount((value) => Math.max(3, value - 1))} label="−" />
                  <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink, minWidth: 16, textAlign: 'center' }}>{groupCount}</Text>
                  <Round onPress={() => setGroupCount((value) => Math.min(8, value + 1))} label="+" />
                </View>
              </View>
            ) : null}

            <FieldLabel>Budget per orang</FieldLabel>
            <View style={[cardRow, { flexDirection: 'column', alignItems: 'stretch' }]}>
              <Text style={{ fontFamily: type.extrabold, fontSize: 22, color: colors.ink }}>{formatRb(budget)}</Text>
              <BudgetSlider value={budget} onChange={setBudget} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: type.medium, fontSize: 12, color: colors.muted }}>Rp 300rb</Text>
                <Text style={{ fontFamily: type.medium, fontSize: 12, color: colors.muted }}>Rp 2jt+</Text>
              </View>
            </View>

            <FieldLabel>Suasana yang diinginkan</FieldLabel>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {FORM_VIBES.map((item) => (
                <Pill key={item.id} label={item.id} icon={item.icon as 'heart'} selected={vibe === item.id} onPress={() => { setVibe(item.id); setPackageSlug(''); }} />
              ))}
            </View>

            <FieldLabel>Area favorit</FieldLabel>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {AREAS.map((item) => (
                <Pill key={item} label={item === 'Bebas' ? 'Bebas' : item.replace('Jakarta ', '')} selected={area === item} onPress={() => setArea(item)} />
              ))}
            </View>

            <FieldLabel>Catatan untuk planner</FieldLabel>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Pasangan suka kopi & tempat yang tenang, hindari keramaian."
              placeholderTextColor={colors.faint}
              multiline
              style={{ backgroundColor: '#fff', borderRadius: 18, minHeight: 96, padding: 14, fontFamily: type.medium, fontSize: 15, color: colors.ink, textAlignVertical: 'top', borderWidth: 1, borderColor: '#F1EDF6' }}
            />
          </View>
        ) : null}

        {!done && step === 3 ? (
          <View>
            {quoteError ? <Text style={{ fontFamily: type.medium, color: colors.coral, marginBottom: 10 }}>{quoteError}</Text> : null}
            <ServiceCard
              name="Wandr Plan"
              subtitle="Itinerary personal"
              price="Rp 49.000"
              extra=""
              selected={tier === 'plan'}
              onPress={() => setTier('plan')}
              points={['Itinerary seharian yang disusun planner', 'Rekomendasi tempat, rute & estimasi biaya', '1× revisi rencana']}
            />
            <ServiceCard
              name="Wandr Full"
              subtitle="Semua kami urus"
              price="Rp 149.000"
              extra="+ biaya kegiatan"
              badge="Paling diminati"
              selected={tier === 'full'}
              onPress={() => setTier('full')}
              points={['Semua fitur Wandr Plan', 'Reservasi restoran & tiket masuk', 'Pemesanan transportasi antar lokasi', 'Planner siaga selama hari-H']}
            />
            <Text style={{ fontFamily: type.regular, fontSize: 13, color: colors.muted, lineHeight: 19, marginTop: 4 }}>
              Biaya kegiatan (makanan, tiket, transport) ditampilkan transparan sebelum pembayaran.
            </Text>
            {quote ? (
              <Text style={{ fontFamily: type.semibold, fontSize: 13.5, color: colors.ink, marginTop: 10 }}>
                Perkiraan kegiatan untuk {quote.partyCount} orang: {formatIDR(quote.full.activityTotal)}
              </Text>
            ) : null}
          </View>
        ) : null}

        {!done && step === 4 && money ? (
          <View>
            <View style={[{ backgroundColor: '#fff', borderRadius: 22, padding: 16 }, shadow]}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: colors.coralSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="sunny" size={22} color={colors.coral} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink }}>{money.title.replace(' di Jakarta', '')} · {tierName(money.tier)}</Text>
                  <Text style={{ fontFamily: type.medium, fontSize: 13, color: colors.muted, marginTop: 2 }}>{formatShortDate(money.when)} · {money.people} orang</Text>
                </View>
              </View>
              <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 14 }} />
              <PriceRow label={`Biaya layanan ${tierName(money.tier)}`} value={formatIDR(money.serviceFee)} />
              <PriceRow label="Estimasi makan & minum" value={formatIDR(money.foodTotal)} hint={money.tier === 'plan' ? 'Di tempat' : undefined} />
              <PriceRow label={`Tiket masuk (${money.people}×)`} value={formatIDR(money.ticketTotal)} hint={money.tier === 'plan' ? 'Di tempat' : undefined} />
              <PriceRow label="Transportasi" value={formatIDR(money.transportTotal)} hint={money.tier === 'plan' ? 'Di tempat' : undefined} />
              <View style={{ height: 1, backgroundColor: colors.line, marginVertical: 8 }} />
              <PriceRow label={money.tier === 'plan' ? 'Total dibayar ke Wandr' : 'Total'} value={formatIDR(money.payable)} bold />
            </View>

            <Text style={{ fontFamily: type.bold, fontSize: 16, color: colors.ink, marginTop: 20, marginBottom: 10 }}>Metode pembayaran</Text>
            {METHODS.map((item) => {
              const selected = method === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setMethod(item.id as Method)}
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: 16,
                    padding: 14,
                    marginBottom: 10,
                    borderWidth: 1.5,
                    borderColor: selected ? colors.coral : '#F1EDF6',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  }}>
                  <Ionicons name={item.icon} size={22} color={selected ? colors.coral : colors.ink} />
                  <Text style={{ flex: 1, fontFamily: type.semibold, fontSize: 15, color: colors.ink }}>{item.label}</Text>
                  <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: selected ? colors.coral : '#D9D3E4', alignItems: 'center', justifyContent: 'center' }}>
                    {selected ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.coral }} /> : null}
                  </View>
                </Pressable>
              );
            })}
            {method === 'qris' ? (
              <Text style={{ fontFamily: type.medium, fontSize: 12.5, color: colors.muted, marginBottom: 8 }}>
                QRIS di sini tidak perlu discan. Pembayaran hanya dicatat sebagai simulasi.
              </Text>
            ) : null}
            <Text style={{ fontFamily: type.medium, fontSize: 13, color: colors.muted, marginTop: 4 }}>Dana aman. Refund penuh jika dibatalkan H-2.</Text>
            <Text style={{ fontFamily: type.regular, fontSize: 12.5, color: colors.faint, marginTop: 4 }}>Simulasi. Tidak ada dana yang ditarik dan tidak ada kredensial yang diminta.</Text>
            {payError ? <Text style={{ fontFamily: type.medium, color: colors.coral, marginTop: 10 }}>{payError}</Text> : null}
          </View>
        ) : null}
        {!done && step === 4 && !money ? <Text style={{ fontFamily: type.medium, color: colors.muted }}>Menyusun rincian biaya…</Text> : null}
      </ScrollView>

      {!done ? (
        <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 12 }}>
          {step < 4 ? (
            <Button
              label={step === 3 ? 'Lanjut ke Pembayaran' : 'Lanjut'}
              disabled={step === 3 && !quote}
              onPress={() => setStep((value) => value + 1)}
            />
          ) : (
            <Button label={money ? `Bayar ${formatIDR(money.payable)}` : 'Bayar'} onPress={pay} loading={paying} disabled={!money} />
          )}
        </View>
      ) : (
        <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 12, gap: 4 }}>
          <Button
            label="Lihat itinerary"
            onPress={() => {
              if (!done) return;
              setBookingId(done.id);
              setChatId(done.id);
              router.replace('/(tabs)/rencana');
            }}
          />
          <Button
            label="Chat dengan Sarah"
            variant="ghost"
            onPress={() => {
              if (!done) return;
              setChatId(done.id);
              router.replace('/(tabs)/chat');
            }}
          />
        </View>
      )}

      <Modal visible={dateOpen} transparent animationType="slide" onRequestClose={() => setDateOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(28,21,51,0.35)', justifyContent: 'flex-end' }} onPress={() => setDateOpen(false)}>
          <Pressable style={{ backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, maxHeight: '70%' }} onPress={() => undefined}>
            <Text style={{ fontFamily: type.bold, fontSize: 18, color: colors.ink, marginBottom: 8 }}>Pilih tanggal</Text>
            <ScrollView>
              {upcomingDays().map((iso) => (
                <Pressable
                  key={iso}
                  onPress={() => { setDate(iso); setDateOpen(false); }}
                  style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.line, flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontFamily: type.semibold, color: colors.ink, fontSize: 15 }}>{formatLongDate(iso)}</Text>
                  <Text style={{ fontFamily: type.medium, color: colors.muted }}>{DAYS[weekdayIndex(iso)]}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function upcomingDays() {
  const today = jakartaToday();
  return Array.from({ length: 21 }, (_, index) => addDays(today, index));
}

function Success({ booking }: { booking: Booking }) {
  return (
    <View style={{ alignItems: 'center', paddingTop: 24 }}>
      <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: colors.greenSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name="checkmark" size={40} color={colors.green} />
      </View>
      <Text style={{ fontFamily: type.extrabold, fontSize: 26, color: colors.ink, marginTop: 16, textAlign: 'center' }}>Terbayar, simulasi</Text>
      <Text style={{ fontFamily: type.medium, fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 22 }}>
        {booking.title} terkunci. Sarah sudah memegang drafnya dan menyapa di chat.
      </Text>
      <Text style={{ fontFamily: type.semibold, fontSize: 13, color: colors.ink, marginTop: 16 }}>{booking.paymentRef}</Text>
      <Text style={{ fontFamily: type.regular, fontSize: 12.5, color: colors.faint, marginTop: 4 }}>Provider simulasi · tidak ada dana yang ditarik</Text>
    </View>
  );
}

function ServiceCard({
  name,
  subtitle,
  price,
  extra,
  points,
  selected,
  badge,
  onPress,
}: {
  name: string;
  subtitle: string;
  price: string;
  extra: string;
  points: string[];
  selected: boolean;
  badge?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: '#fff',
        borderRadius: 22,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1.5,
        borderColor: selected ? colors.coral : '#F1EDF6',
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View>
          <Text style={{ fontFamily: type.bold, fontSize: 17, color: colors.ink }}>{name}</Text>
          <Text style={{ fontFamily: type.medium, fontSize: 13, color: colors.muted, marginTop: 2 }}>{subtitle}</Text>
        </View>
        {badge ? (
          <View style={{ backgroundColor: colors.coralSoft, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 }}>
            <Text style={{ fontFamily: type.bold, fontSize: 11, color: colors.coral }}>{badge}</Text>
          </View>
        ) : null}
      </View>
      <View style={{ marginTop: 12, gap: 8 }}>
        {points.map((point) => (
          <View key={point} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
            <Ionicons name="checkmark-circle" size={16} color={colors.green} style={{ marginTop: 1 }} />
            <Text style={{ flex: 1, fontFamily: type.medium, fontSize: 13.5, color: colors.ink }}>{point}</Text>
          </View>
        ))}
      </View>
      <Text style={{ fontFamily: type.extrabold, fontSize: 20, color: colors.ink, marginTop: 14 }}>{price}</Text>
      {extra ? <Text style={{ fontFamily: type.medium, fontSize: 12.5, color: colors.muted, marginTop: 2 }}>{extra}</Text> : null}
    </Pressable>
  );
}

function PriceRow({ label, value, bold, hint }: { label: string; value: string; bold?: boolean; hint?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, gap: 12 }}>
      <Text style={{ flex: 1, fontFamily: bold ? type.bold : type.medium, fontSize: bold ? 15.5 : 14, color: bold ? colors.ink : colors.muted }}>
        {label}{hint ? ` · ${hint}` : ''}
      </Text>
      <Text style={{ fontFamily: bold ? type.extrabold : type.semibold, fontSize: bold ? 16 : 14, color: colors.ink }}>{value}</Text>
    </View>
  );
}

function FieldLabel({ children }: { children: string }) {
  return <Text style={{ fontFamily: type.semibold, fontSize: 13, color: colors.muted, marginBottom: 8, marginTop: 16 }}>{children}</Text>;
}

function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: selected ? colors.coralSoft : '#fff',
        borderWidth: 1.5,
        borderColor: selected ? colors.coral : '#E7E2F0',
      }}>
      <Text style={{ fontFamily: type.bold, color: selected ? colors.coral : colors.ink }}>{label}</Text>
    </Pressable>
  );
}

function Round({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.field, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: type.bold, fontSize: 18, color: colors.ink }}>{label}</Text>
    </Pressable>
  );
}

function BudgetSlider({ value, onChange }: { value: number; onChange: (next: number) => void }) {
  const width = useRef(1);
  const min = 300000;
  const max = 2000000;
  const ratio = (value - min) / (max - min);
  function fromX(x: number) {
    const nextRatio = Math.min(1, Math.max(0, x / width.current));
    const raw = min + nextRatio * (max - min);
    const stepped = Math.round(raw / 50000) * 50000;
    onChange(Math.min(max, Math.max(min, stepped)));
  }
  return (
    <View
      onLayout={(event) => { width.current = event.nativeEvent.layout.width; }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(event) => fromX(event.nativeEvent.locationX)}
      onResponderMove={(event) => fromX(event.nativeEvent.locationX)}
      style={{ height: 42, justifyContent: 'center', marginVertical: 8 }}>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: '#E7E2F0' }} />
      <View style={{ position: 'absolute', left: 0, height: 6, borderRadius: 3, backgroundColor: colors.coral, width: `${ratio * 100}%` }} />
      <View style={{ position: 'absolute', left: `${ratio * 100}%`, marginLeft: -13, width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', borderWidth: 3, borderColor: colors.coral }} />
    </View>
  );
}

const cardRow = {
  backgroundColor: '#fff',
  borderRadius: 18,
  padding: 12,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 12,
  borderWidth: 1,
  borderColor: '#F1EDF6',
  ...shadow,
};
