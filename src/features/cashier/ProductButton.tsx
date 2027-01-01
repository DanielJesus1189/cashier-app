import { Pressable, StyleSheet, Text } from 'react-native';
import { formatEuros } from '../../utils/currency';
import { colors, getCategoryColors } from './theme';

type Props = {
  name: string;
  unitCents: number;
  categoryId: string;
  labelSize: number;
  disabled: boolean;
  onPress: () => void;
  onOpenQuantity: () => void;
};

export default function ProductButton({ name, unitCents, categoryId, labelSize, disabled, onPress, onOpenQuantity }: Props) {
  const price = formatEuros(unitCents);
  const category = getCategoryColors(categoryId);
  const priceSize = Math.max(14, Math.round(labelSize * 0.8));

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      accessibilityLabel={`${name}, ${price}`}
      accessibilityActions={[{ name: 'chooseQuantity', label: 'Escolher quantidade' }]}
      onAccessibilityAction={({ nativeEvent }) => {
        if (nativeEvent.actionName === 'chooseQuantity') onOpenQuantity();
      }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        category && { backgroundColor: pressed ? category.pressed : category.fill, borderColor: category.border },
        disabled && styles.disabled,
      ]}
    >
      <Text
        numberOfLines={2}
        style={[styles.name, category && styles.categoryName, { fontSize: labelSize, lineHeight: labelSize + 1 }]}
      >
        {name}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={[styles.price, category && styles.categoryPrice, { fontSize: priceSize, lineHeight: priceSize + 1 }]}
      >
        {price}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.productBorder,
    borderRadius: 4,
    backgroundColor: colors.product,
  },
  pressed: { backgroundColor: colors.pressed, borderColor: colors.accent },
  disabled: { opacity: 0.65 },
  name: { color: colors.text, fontWeight: '700', textAlign: 'center', includeFontPadding: false },
  price: { color: colors.muted, fontWeight: '700', textAlign: 'center', includeFontPadding: false },
  categoryName: { color: '#181818' },
  categoryPrice: { color: '#343434' },
});
