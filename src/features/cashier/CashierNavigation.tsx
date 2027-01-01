import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from './theme';

type Props = {
  onOpenCatalog?: () => void;
  onOpenStatistics: () => void;
  onOpenHistory: () => void;
  navigationDisabled: boolean;
};

export default function CashierNavigation({
  onOpenCatalog, onOpenStatistics, onOpenHistory, navigationDisabled,
}: Props) {
  return (
    <View style={styles.navigation}>
      {onOpenCatalog && (
        <Pressable
          accessibilityRole="button"
          disabled={navigationDisabled}
          accessibilityState={{ disabled: navigationDisabled }}
          onPress={onOpenCatalog}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text style={[styles.label, navigationDisabled && styles.disabledLabel]}>Catálogo</Text>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        disabled={navigationDisabled}
        accessibilityState={{ disabled: navigationDisabled }}
        onPress={onOpenStatistics}
        style={({ pressed }) => [styles.action, pressed && styles.pressed]}
      >
        <Text style={[styles.label, navigationDisabled && styles.disabledLabel]}>Vendas</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        disabled={navigationDisabled}
        accessibilityState={{ disabled: navigationDisabled }}
        onPress={onOpenHistory}
        style={({ pressed }) => [styles.action, pressed && styles.pressed]}
      >
        <Text style={[styles.label, navigationDisabled && styles.disabledLabel]}>History</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  navigation: {
    flexShrink: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
  },
  action: { minHeight: 52, minWidth: 48, justifyContent: 'center', paddingHorizontal: 12 },
  pressed: { backgroundColor: colors.pressed },
  label: { color: colors.accent, fontSize: 18, fontWeight: '700' },
  disabledLabel: { color: colors.disabledText },
});
