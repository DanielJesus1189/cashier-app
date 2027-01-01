import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { readSalesHistory, softDeleteSale } from '../../database/sales';
import type { SaleSummary } from '../../types/sale';
import { getLocalDay } from '../../utils/date';
import { colors } from '../cashier/theme';
import { CatalogButton } from '../catalog/CatalogControls';
import SaleDetails from './SaleDetails';

const dateFormat = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });

type HistoryRow =
  | { kind: 'section'; key: string; label: string }
  | { kind: 'day'; key: string; label: string }
  | { kind: 'sale'; key: string; sale: SaleSummary }
  | { kind: 'message'; key: string; label: string };

function appendDays(rows: HistoryRow[], sales: SaleSummary[], group: string, expanded: Set<string>) {
  const days = new Map<number, SaleSummary[]>();
  for (const sale of sales) {
    const { startMs } = getLocalDay(new Date(sale.timestampMs));
    const day = days.get(startMs);
    if (day) day.push(sale);
    else days.set(startMs, [sale]);
  }

  for (const [timestamp, day] of days) {
    const key = `${group}-${timestamp}`;
    rows.push({ kind: 'day', key, label: dateFormat.format(timestamp) });
    if (!expanded.has(key)) continue;
    for (const sale of day) rows.push({ kind: 'sale', key: `sale-${sale.id}`, sale });
  }
}

export default function HistoryScreen({ onClose }: { onClose: () => void }) {
  const [sales, setSales] = useState<SaleSummary[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [expanded, setExpanded] = useState(new Set<string>());
  const [deleting, setDeleting] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const deleteLock = useRef(false);

  useEffect(() => {
    let active = true;
    readSalesHistory().then(
      (data) => { if (active) setSales(data); },
      () => { if (active) setLoadFailed(true); },
    );
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!deleteLock.current) onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  function toggle(key: string) {
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  async function deleteSale(id: string) {
    if (deleteLock.current) return;
    deleteLock.current = true;
    setDeleting(true);
    setDeleteFailed(false);
    try {
      const deletedAt = await softDeleteSale(id);
      setSales((current) => current?.map((sale) => sale.id === id ? { ...sale, deletedAt } : sale) ?? null);
    } catch {
      setDeleteFailed(true);
    } finally {
      deleteLock.current = false;
      setDeleting(false);
    }
  }

  function confirmDeletion(id: string) {
    if (deleteLock.current) return;
    const title = `Eliminar pedido #${id}?`;
    const message = 'O pedido deixará de contar para as estatísticas.';
    if (Platform.OS === 'web') {
      if (globalThis.confirm(`${title}\n\n${message}`)) void deleteSale(id);
      return;
    }
    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => { void deleteSale(id); } },
    ]);
  }

  const rows: HistoryRow[] = [];
  if (sales) {
    const active = sales.filter((sale) => sale.deletedAt === null);
    const deleted = sales.filter((sale) => sale.deletedAt !== null);
    if (active.length === 0) rows.push({ kind: 'message', key: 'no-active', label: 'Sem pedidos ativos.' });
    appendDays(rows, active, 'active', expanded);
    rows.push({ kind: 'section', key: 'deleted', label: 'Deleted Orders' });
    if (expanded.has('deleted')) {
      if (deleted.length === 0) rows.push({ kind: 'message', key: 'no-deleted', label: 'Sem pedidos eliminados.' });
      appendDays(rows, deleted, 'deleted', expanded);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.heading}>History</Text>
        <CatalogButton label="Voltar à caixa" onPress={onClose} disabled={deleting} />
      </View>
      {loadFailed && (
        <View style={styles.status}>
          <Text style={styles.text}>Não foi possível carregar o histórico.</Text>
          <CatalogButton label="Tentar novamente" onPress={() => {
            setLoadFailed(false);
            setAttempt((value) => value + 1);
          }} />
        </View>
      )}
      {sales === null && !loadFailed && <Text style={styles.message}>A carregar o histórico…</Text>}
      {deleteFailed && (
        <Text accessibilityLiveRegion="polite" style={styles.message}>Não foi possível eliminar o pedido. Tente novamente.</Text>
      )}
      <FlatList
        data={rows}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          if (item.kind === 'sale') return (
            <SaleDetails
              sale={item.sale}
              expanded={expanded.has(item.key)}
              deleting={deleting}
              onToggle={() => toggle(item.key)}
              onDelete={() => confirmDeletion(item.sale.id)}
            />
          );
          if (item.kind === 'message') return <Text style={styles.message}>{item.label}</Text>;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: expanded.has(item.key) }}
              onPress={() => toggle(item.key)}
              style={({ pressed }) => [styles.group, item.kind === 'section' && styles.deleted, pressed && styles.pressed]}
            >
              <Text style={styles.label}>{item.label}</Text>
              <Text importantForAccessibility="no" aria-hidden style={styles.label}>{expanded.has(item.key) ? '−' : '+'}</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
    gap: 8, padding: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider,
  },
  heading: { color: colors.text, fontSize: 22, fontWeight: '700' },
  status: { alignItems: 'flex-start', padding: 12, gap: 8 },
  text: { color: colors.text, fontSize: 16 },
  message: { color: colors.text, fontSize: 16, padding: 12 },
  list: { padding: 12 },
  group: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, minHeight: 48,
    padding: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider,
  },
  deleted: { marginTop: 8, backgroundColor: colors.controlSurface },
  label: { color: colors.text, fontSize: 18, fontWeight: '700', flexShrink: 1 },
  pressed: { backgroundColor: colors.pressed },
});
