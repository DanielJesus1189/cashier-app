import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../cashier/theme';

type Props = {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
};

export function CatalogButton({ label, accessibilityLabel, onPress, disabled, primary }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.primary,
        pressed && (primary ? styles.primaryPressed : styles.pressed),
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, primary && styles.primaryLabel, disabled && styles.disabledLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 48, minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: colors.controlBorder, borderRadius: 4, backgroundColor: colors.controlSurface,
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  pressed: { backgroundColor: colors.pressed },
  disabled: { backgroundColor: colors.disabledSurface, borderColor: colors.controlBorder },
  label: { color: colors.accent, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  primaryLabel: { color: colors.onPrimary },
  disabledLabel: { color: colors.disabledText },
});

export const formStyles = StyleSheet.create({
  form: { gap: 12 },
  label: { color: colors.text, fontSize: 18, fontWeight: '700' },
  input: {
    minHeight: 48, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderRadius: 4,
    borderColor: colors.controlBorder, backgroundColor: colors.surface, color: colors.text, fontSize: 18,
  },
  error: { color: '#651520', fontSize: 16, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
