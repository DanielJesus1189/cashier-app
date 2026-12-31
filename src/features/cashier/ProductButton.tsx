import { Pressable, StyleSheet, Text } from 'react-native';
import { formatEuros } from '../../utils/currency';

type Props = {
  name: string;
  unitCents: number;
};

export default function ProductButton({ name, unitCents }: Props) {
  const price = formatEuros(unitCents);

  return (
    <Pressable
      disabled
      accessible
      accessibilityRole="button"
      accessibilityState={{ disabled: true }}
      accessibilityLabel={`${name}, ${price}`}
      style={styles.button}
    >
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.price}>{price}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 112,
    justifyContent: 'space-between',
    gap: 8,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#bac3cb',
    borderRadius: 4,
    backgroundColor: '#f7f8fa',
  },
  name: { color: '#283541', fontSize: 16, fontWeight: '600' },
  price: { color: '#47535f', fontSize: 16, textAlign: 'right' },
});
