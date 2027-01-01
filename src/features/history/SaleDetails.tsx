import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { readSaleLines } from '../../database/sales';
import type { OrderLine } from '../../types/order';
import { paymentLabels, type SaleSummary } from '../../types/sale';
import { formatEuros } from '../../utils/currency';
import { colors } from '../cashier/theme';
import { CatalogButton } from '../catalog/CatalogControls';

const timeFormat = new Intl.DateTimeFormat('pt-PT', { hour: '2-digit', minute: '2-digit' });

export default function SaleDetails({ sale, expanded, onToggle, onDelete, deleting }: {
  sale: SaleSummary;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
  deleting: boolean;
}) {
  const identifier = `Pedido #${sale.id}`;

  return (
    <View style={styles.order}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={onToggle}
          style={({ pressed }) => [styles.summary, pressed && styles.pressed]}
        >
          <View style={styles.description}>
            <Text style={styles.label}>{identifier}</Text>
            <Text style={styles.detail}>{timeFormat.format(sale.timestampMs)} · {paymentLabels[sale.method]}</Text>
          </View>
          <Text style={styles.amount}>{formatEuros(sale.totalCents)}</Text>
        </Pressable>
        {sale.deletedAt === null && (
          <CatalogButton label="Eliminar" accessibilityLabel={`Eliminar pedido #${sale.id}`} onPress={onDelete} disabled={deleting} />
        )}
      </View>
      {expanded && <PurchasedItems saleId={sale.id} />}
    </View>
  );
}

function PurchasedItems({ saleId }: { saleId: string }) {
  const [lines, setLines] = useState<OrderLine[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    readSaleLines(saleId).then(
      (items) => { if (active) setLines(items); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [saleId, attempt]);

  if (failed) {
    return (
      <View style={styles.items}>
        <Text style={styles.detail}>Não foi possível carregar os artigos.</Text>
        <CatalogButton label="Tentar novamente" onPress={() => {
          setFailed(false);
          setAttempt((value) => value + 1);
        }} />
      </View>
    );
  }

  return (
    <View style={styles.items}>
      {lines === null && <Text style={styles.detail}>A carregar os artigos…</Text>}
      {lines?.length === 0 && <Text style={styles.detail}>Sem artigos.</Text>}
      {lines?.map((line) => (
        <View key={line.productId} style={styles.item}>
          <Text style={styles.description}>{line.name}</Text>
          <Text style={styles.amount}>{line.quantity} × {formatEuros(line.unitCents)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  order: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 4 },
  summary: { flex: 1, minHeight: 48, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, padding: 8 },
  description: { flex: 1, minWidth: 75, color: colors.text, fontSize: 16 },
  label: { color: colors.text, fontSize: 16, fontWeight: '700' },
  detail: { color: colors.muted, fontSize: 15 },
  amount: { color: colors.text, fontSize: 16, fontWeight: '600', textAlign: 'right' },
  pressed: { backgroundColor: colors.pressed },
  items: { padding: 8, gap: 4, backgroundColor: colors.controlSurface },
  item: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
