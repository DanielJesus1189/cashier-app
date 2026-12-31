import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { paymentMethods, type PaymentMethod } from '../../types/sale';
import { colors } from './theme';

export type CheckoutStatus = 'idle' | 'saving' | 'failed';

type Props = {
  empty: boolean;
  editingQuantity: boolean;
  status: CheckoutStatus;
  onRecord: (method: PaymentMethod) => void;
};

export default function Checkout({ empty, editingQuantity, status, onRecord }: Props) {
  const disabled = empty || editingQuantity || status === 'saving';
  const message = status === 'saving' ? 'Saving sale…'
    : editingQuantity ? 'Finish editing the quantity to save.'
    : status === 'failed' ? 'Could not save the sale. Tap Cash or ATM to retry.' : '';

  return (
    <View style={styles.checkout}>
      {message !== '' && (
        <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>
      )}
      <View style={styles.actions}>
        {paymentMethods.map((method) => (
          <Pressable
            key={method}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityHint="Review the payment before recording it."
            accessibilityState={{ disabled }}
            onPress={() => onRecord(method)}
            style={({ pressed }) => [styles.action, pressed && styles.pressed, disabled && styles.disabled]}
          >
            <Text style={[styles.label, disabled && styles.disabledLabel]}>{method}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

type ConfirmationProps = {
  method: PaymentMethod;
  total: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function PaymentConfirmation({ method, total, onCancel, onConfirm }: ConfirmationProps) {
  return (
    <Modal transparent visible onRequestClose={onCancel} supportedOrientations={['portrait', 'landscape']}>
      <ScrollView style={styles.overlay} contentContainerStyle={styles.center}>
        <View accessibilityViewIsModal role="dialog" accessibilityLabel="Confirm payment" style={styles.dialog}>
          <Text accessibilityRole="header" style={styles.heading}>Confirm payment</Text>
          <View style={styles.review}>
            <Text style={styles.method}>{method}</Text>
            <Text style={styles.total}>{total}</Text>
          </View>
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={({ pressed }) => [styles.action, styles.cancel, pressed && styles.cancelPressed]}
            >
              <Text style={[styles.label, styles.cancelLabel]}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              style={({ pressed }) => [styles.action, pressed && styles.pressed]}
            >
              <Text style={styles.label}>Confirm</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  checkout: { gap: 6 },
  actions: { flexDirection: 'row', gap: 8 },
  action: {
    flex: 1,
    minHeight: 48,
    minWidth: 48,
    padding: 8,
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primary,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  pressed: { backgroundColor: colors.primaryPressed },
  disabled: { backgroundColor: colors.disabledSurface, borderColor: colors.divider },
  label: { color: colors.onPrimary, fontSize: 18, fontWeight: '700', textAlign: 'center' },
  disabledLabel: { color: colors.disabledText },
  message: { color: colors.text, fontSize: 16, fontWeight: '600' },
  overlay: { flex: 1, backgroundColor: colors.backdrop },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  dialog: { width: '100%', maxWidth: 360, padding: 16, gap: 12, borderRadius: 4, backgroundColor: colors.surface },
  heading: { color: colors.text, fontSize: 22, fontWeight: '700' },
  review: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  method: { color: colors.text, fontSize: 18, fontWeight: '600', flexShrink: 1 },
  total: { color: colors.text, fontSize: 28, fontWeight: '700', textAlign: 'right', flexShrink: 1 },
  cancel: { backgroundColor: colors.controlSurface, borderColor: colors.controlBorder },
  cancelPressed: { backgroundColor: colors.pressed },
  cancelLabel: { color: colors.accent },
});
