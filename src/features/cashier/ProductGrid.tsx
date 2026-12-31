import { ScrollView, StyleSheet, View } from 'react-native';
import ProductButton from './ProductButton';

type Props = {
  columns: number;
  products: { id: string; name: string; unitCents: number }[];
};

export default function ProductGrid({ columns, products }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.grid}>
      {products.map((product) => (
        <View key={product.id} style={[styles.cell, { width: `${100 / columns}%` }]}>
          <ProductButton name={product.name} unitCents={product.unitCents} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 10 },
  cell: { padding: 6 },
});
