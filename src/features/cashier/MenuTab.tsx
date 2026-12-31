import { StyleSheet, Text, View } from 'react-native';
import { colors } from './theme';

export default function MenuTab() {
  return (
    <View role="tablist" style={styles.tabs}>
      <View accessibilityRole="tab" accessibilityState={{ selected: true }} style={styles.tab}>
        <Text style={styles.label}>All items</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexShrink: 0,
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
  },
  tab: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
    backgroundColor: colors.selected,
  },
  label: { color: colors.accent, fontSize: 18, fontWeight: '700' },
});
