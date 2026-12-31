import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type Props = {
  total: string;
  onClose?: () => void;
};

export default function OrderPanel({ total, onClose }: Props) {
  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.heading}>Order</Text>
        {onClose && (
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}
          >
            <Text style={styles.closeLabel}>Back to menu</Text>
          </Pressable>
        )}
      </View>
      <ScrollView contentContainerStyle={styles.items}>
        <Text style={styles.empty}>No items</Text>
      </ScrollView>
      <View style={styles.summary}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.total}>{total}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  header: {
    minHeight: 53,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#bac3cb',
  },
  heading: { color: '#18222c', fontSize: 18, fontWeight: '600', flexShrink: 1 },
  close: { minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: 8, flexShrink: 1 },
  pressed: { backgroundColor: '#eaf2ff' },
  closeLabel: { color: '#2059a5', fontSize: 16, fontWeight: '600', textAlign: 'right' },
  items: { padding: 16 },
  empty: { color: '#47535f', fontSize: 16 },
  summary: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#bac3cb',
  },
  totalLabel: { color: '#18222c', fontSize: 16, fontWeight: '600', flexShrink: 1 },
  total: { color: '#18222c', fontSize: 28, fontWeight: '700', textAlign: 'right' },
});
