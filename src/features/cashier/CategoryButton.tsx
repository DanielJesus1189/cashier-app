import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, getCategoryColors } from './theme';

type Props = {
  id: string | null;
  label: string;
  labelSize: number;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
};

const mainColors = { fill: '#465365', pressed: '#344152' };

export default function CategoryButton({ id, label, labelSize, selected, disabled, onPress }: Props) {
  const palette = (id === null ? undefined : getCategoryColors(id)?.button) ?? mainColors;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      aria-pressed={selected}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? palette.pressed : palette.fill, borderColor: palette.pressed },
        selected && styles.selected,
        disabled && styles.disabled,
      ]}
    >
      <Text numberOfLines={3} style={[styles.label, { fontSize: labelSize, lineHeight: labelSize + 1 }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1, justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 3, borderWidth: 1, borderRadius: 4,
  },
  selected: { borderColor: colors.surface, borderWidth: 3 },
  disabled: { backgroundColor: colors.controlBorder },
  label: { color: colors.onPrimary, fontWeight: '700', textAlign: 'center', includeFontPadding: false },
});
