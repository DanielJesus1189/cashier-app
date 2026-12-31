import { memo } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { Product } from '../../types/product';
import ProductButton from './ProductButton';

type Props = {
  columns: number;
  products: Product[];
  disabled: boolean;
  onProductPress: (product: Product) => void;
  onOpenQuantity: (product: Product) => void;
};

export default memo(function ProductGrid({ columns, products, disabled, onProductPress, onOpenQuantity }: Props) {
  const { fontScale } = useWindowDimensions();
  const minRowHeight = 136 * Math.max(1, fontScale);
  const rows: Product[][] = [];
  for (let start = 0; start < products.length; start += columns) {
    rows.push(products.slice(start, start + columns));
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.grid}>
      {rows.map((row) => (
        <View key={row[0].id} style={[styles.row, { minHeight: minRowHeight }]}>
          {row.map((product) => (
            <View key={product.id} style={[styles.cell, { width: `${100 / columns}%` }]}>
              <ProductButton
                name={product.name}
                unitCents={product.unitCents}
                categoryId={product.categoryId}
                disabled={disabled}
                onPress={() => onProductPress(product)}
                onOpenQuantity={() => onOpenQuantity(product)}
              />
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  grid: { flexGrow: 1, padding: 10 },
  row: { flexDirection: 'row', flexGrow: 1, flexBasis: 0 },
  cell: { padding: 6 },
});
