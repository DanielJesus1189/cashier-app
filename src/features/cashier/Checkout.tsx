import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from './theme';

export default function Checkout() {
  return (
    <View style={styles.actions}>
      {['Cash', 'ATM'].map((method) => (
        <Pressable
          key={method}
          disabled
          accessibilityRole="button"
          accessibilityState={{ disabled: true }}
          style={styles.action}
        >
          <Text style={styles.label}>{method}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 8 },
  action: {
    flex: 1,
    minHeight: 48,
    minWidth: 48,
    padding: 8,
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
    borderRadius: 4,
    backgroundColor: colors.disabledSurface,
  },
  label: { color: colors.disabledText, fontSize: 18, fontWeight: '700', textAlign: 'center' },
});
