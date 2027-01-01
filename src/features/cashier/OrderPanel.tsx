import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { OrderLine, QuantityUpdate } from '../../types/order';
import type { PaymentMethod } from '../../types/sale';
import Checkout, { type CheckoutStatus } from './Checkout';
import OrderItem from './OrderItem';
import { colors } from './theme';

type Props = {
  lines: OrderLine[];
  total: string;
  itemCountLabel: string;
  onQuantityChange: (productId: string, update: QuantityUpdate) => void;
  onClear: () => void;
  checkoutStatus: CheckoutStatus;
  onRecord: (method: PaymentMethod) => void;
  onClose?: () => void;
};

export default function OrderPanel({
  lines, total, itemCountLabel, onQuantityChange, onClear, checkoutStatus, onRecord, onClose,
}: Props) {
  const [draftProductId, setDraftProductId] = useState<string | null>(null);
  const empty = lines.length === 0;
  const saving = checkoutStatus === 'saving';
  const editingQuantity = lines.some((line) => line.productId === draftProductId);
  const clearDisabled = empty || saving;

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.heading}>Pedido</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Limpar pedido"
          accessibilityState={{ disabled: clearDisabled }}
          disabled={clearDisabled}
          onPress={() => {
            setDraftProductId(null);
            onClear();
          }}
          style={({ pressed }) => [styles.clear, pressed && styles.clearPressed, clearDisabled && styles.clearDisabled]}
        >
          <Text style={[styles.clearLabel, clearDisabled && styles.disabledLabel]}>C</Text>
        </Pressable>
        {onClose && (
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            accessibilityState={{ disabled: saving }}
            onPress={onClose}
            style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
          >
            <Text style={[styles.headerButtonLabel, saving && styles.disabledLabel]}>Voltar ao menu</Text>
          </Pressable>
        )}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.items}>
        {empty && <Text style={styles.empty}>Sem artigos</Text>}
        {lines.map((line) => (
          <OrderItem
            key={line.productId}
            line={line}
            disabled={saving}
            onDraftChange={(editing) => {
              setDraftProductId((current) => editing ? line.productId : current === line.productId ? null : current);
            }}
            onQuantityChange={(update) => onQuantityChange(line.productId, update)}
          />
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <View style={styles.summary}>
          <View style={styles.summaryLabel}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.itemCount}>{itemCountLabel}</Text>
          </View>
          <Text style={styles.total}>{total}</Text>
        </View>
        <Checkout empty={empty} editingQuantity={editingQuantity} status={checkoutStatus} onRecord={onRecord} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  header: {
    minHeight: 53,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 4,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
  },
  heading: { color: colors.text, fontSize: 22, fontWeight: '700', flexGrow: 1, flexShrink: 1 },
  headerButton: { minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: 8, flexShrink: 1 },
  pressed: { backgroundColor: colors.pressed },
  headerButtonLabel: { color: colors.accent, fontSize: 18, fontWeight: '700', textAlign: 'right' },
  clear: {
    minWidth: 56,
    minHeight: 56,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#761b24',
    backgroundColor: '#761b24',
  },
  clearPressed: { backgroundColor: '#58131b' },
  clearDisabled: { backgroundColor: colors.disabledSurface, borderColor: colors.controlBorder },
  clearLabel: { color: colors.surface, fontSize: 28, fontWeight: '700' },
  disabledLabel: { color: colors.disabledText },
  items: { padding: 16 },
  empty: { color: colors.text, fontSize: 18, fontWeight: '600' },
  footer: { paddingHorizontal: 16, paddingBottom: 8, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.divider },
  summary: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 8,
  },
  summaryLabel: { flexShrink: 1 },
  totalLabel: { color: colors.text, fontSize: 18, fontWeight: '700' },
  itemCount: { color: colors.text, fontSize: 16, fontWeight: '600' },
  total: { color: colors.text, fontSize: 32, fontWeight: '700', textAlign: 'right', flexShrink: 1 },
});
