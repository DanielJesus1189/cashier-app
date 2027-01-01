import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { formatEuros } from '../../utils/currency';
import { colors } from './theme';

type Props = {
  name: string;
  unitCents: number;
  categoryId: string;
  disabled: boolean;
  onPress: () => void;
  onOpenQuantity: () => void;
};

const categoryColors = [
  { fill: '#ffc86a', border: '#7d4a09', pressed: '#f4af40' },
  { fill: '#67dfce', border: '#205f59', pressed: '#45c6b3' },
  { fill: '#c9a7ff', border: '#604184', pressed: '#b38af0' },
  { fill: '#a7d6ff', border: '#2c527a', pressed: '#84c1f3' },
  { fill: '#f6acca', border: '#853c65', pressed: '#ee90b8' },
  { fill: '#c9e68c', border: '#526b28', pressed: '#b4d86c' },
];

export default function ProductButton({ name, unitCents, categoryId, disabled, onPress, onOpenQuantity }: Props) {
  const [tileSize, setTileSize] = useState(0);
  const price = formatEuros(unitCents);
  const category = categoryColors[(Number(categoryId) - 1) % categoryColors.length];
  const nameSize = tileSize === 0 ? 16 : Math.max(14, Math.min(34, Math.round(tileSize * 0.13)));
  const priceSize = Math.max(12, Math.round(nameSize * 0.8));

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
      onLayout={({ nativeEvent: { layout } }) => {
        setTileSize(Math.round(Math.min(layout.width, layout.height)));
      }}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        category && { backgroundColor: pressed ? category.pressed : category.fill, borderColor: category.border },
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.name, category && styles.categoryName, { fontSize: nameSize }]}>{name}</Text>
      <Text style={[styles.price, category && styles.categoryPrice, { fontSize: priceSize }]}>{price}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 112,
    justifyContent: 'center',
    gap: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.productBorder,
    borderRadius: 4,
    backgroundColor: colors.product,
  },
  pressed: { backgroundColor: colors.pressed, borderColor: colors.accent },
  disabled: { opacity: 0.65 },
  name: { color: colors.text, fontWeight: '600', textAlign: 'center' },
  price: { color: colors.muted, textAlign: 'center' },
  categoryName: { color: '#181818' },
  categoryPrice: { color: '#343434' },
});
