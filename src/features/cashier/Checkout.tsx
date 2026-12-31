import { Pressable, StyleSheet, Text, View } from 'react-native';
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
            accessibilityHint="Record payment already received."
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
});
