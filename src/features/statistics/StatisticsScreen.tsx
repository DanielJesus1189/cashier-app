import { useEffect, useState } from 'react';
import { AppState, BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { readDailyStatistics } from '../../database/sales';
import { paymentLabels, paymentMethods } from '../../types/sale';
import { formatEuros } from '../../utils/currency';
import { getLocalDay, type LocalDay } from '../../utils/date';
import { colors } from '../cashier/theme';

type DailyStatistics = Awaited<ReturnType<typeof readDailyStatistics>>;
type LoadedReport = {
  day: LocalDay;
  attempt: number;
  data: DailyStatistics | null;
};

export default function StatisticsScreen({ onClose }: { onClose: () => void }) {
  const [day, setDay] = useState(getLocalDay);
  const [attempt, setAttempt] = useState(0);
  const [report, setReport] = useState<LoadedReport | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    function checkDate() {
      clearTimeout(timer);
      const now = new Date();
      const currentDay = getLocalDay(now);
      setDay((previous) => previous.startMs === currentDay.startMs && previous.endMs === currentDay.endMs
        ? previous : currentDay);
      timer = setTimeout(checkDate, Math.min(currentDay.endMs - now.getTime(), 60_000));
    }

    checkDate();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkDate();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  useEffect(() => {
    let active = true;
    readDailyStatistics(day).then(
      (data) => { if (active) setReport({ day, attempt, data }); },
      () => { if (active) setReport({ day, attempt, data: null }); },
    );
    return () => { active = false; };
  }, [day, attempt]);

  const current = report?.day === day && report.attempt === attempt ? report : null;
  const data = current?.data;
  const dateLabel = new Date(day.startMs).toLocaleDateString('pt-PT', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.heading}>Estatísticas diárias</Text>
        <Pressable
          accessibilityRole="button"
          onPress={onClose}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>Voltar à caixa</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.date}>{dateLabel}</Text>
        {!current && <Text accessibilityLiveRegion="polite" style={styles.label}>A carregar as vendas…</Text>}
        {current && !current.data && (
          <View style={styles.error}>
            <Text accessibilityLiveRegion="polite" style={styles.label}>Não foi possível carregar as vendas.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setAttempt((value) => value + 1)}
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            >
              <Text style={styles.buttonLabel}>Tentar novamente</Text>
            </Pressable>
          </View>
        )}
        {data && (
          <>
            <View style={styles.totalRow}>
              <Text style={styles.label}>Receita total</Text>
              <Text style={styles.total}>{formatEuros(data.totalCents)}</Text>
            </View>
            {paymentMethods.map((method) => (
              <View key={method} style={styles.row}>
                <Text style={styles.label}>{paymentLabels[method]}</Text>
                <Text style={styles.amount}>{formatEuros(data.payments[method])}</Text>
              </View>
            ))}
            <Text accessibilityRole="header" style={styles.productsHeading}>Produtos vendidos</Text>
            {data.products.length === 0 ? (
              <Text style={styles.label}>Ainda não há produtos vendidos hoje.</Text>
            ) : (
              data.products.map((product) => (
                <View key={product.productId} style={styles.row}>
                  <View style={styles.product}>
                    <Text style={styles.label}>{product.name}</Text>
                    <Text style={styles.units}>{product.units.toString()} {product.units === 1n ? 'unidade' : 'unidades'}</Text>
                  </View>
                  <Text style={styles.amount}>{formatEuros(product.revenueCents)}</Text>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
    gap: 8, padding: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider,
  },
  heading: { color: colors.text, fontSize: 22, fontWeight: '700', flexShrink: 1 },
  button: {
    minWidth: 48, minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: colors.controlBorder, borderRadius: 4, backgroundColor: colors.controlSurface,
  },
  pressed: { backgroundColor: colors.pressed },
  buttonLabel: { color: colors.accent, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 16 },
  date: { color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  error: { alignItems: 'flex-start', gap: 8 },
  totalRow: {
    minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 10, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider,
  },
  row: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 12, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider,
  },
  total: { color: colors.text, fontSize: 32, fontWeight: '700', textAlign: 'right', flexShrink: 1 },
  amount: { color: colors.text, fontSize: 18, fontWeight: '700', textAlign: 'right', flexShrink: 1 },
  label: { color: colors.text, fontSize: 18, fontWeight: '600', flexShrink: 1 },
  productsHeading: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: 24, marginBottom: 8 },
  product: { flex: 1, minWidth: 0 },
  units: { color: colors.muted, fontSize: 16 },
});
