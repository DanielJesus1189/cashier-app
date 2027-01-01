import { memo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { Category } from '../../types/category';
import type { Product } from '../../types/product';
import CategoryButton from './CategoryButton';
import ProductButton from './ProductButton';

type Props = {
  width: number;
  compactLandscape: boolean;
  catalogProductCount: number;
  products?: Product[];
  categories?: Category[];
  selectedId: string | null;
  disabled: boolean;
  emptyContent?: ReactNode;
  onSelectCategory: (id: string | null) => void;
  onProductPress: (product: Product) => void;
  onOpenQuantity: (product: Product) => void;
};

const gridPadding = 8;

function getGridLayout(
  width: number, height: number, scale: number, products: number, categories: number, compactLandscape: boolean,
) {
  const minHeight = Math.ceil((compactLandscape ? 64 : 88) * scale);
  const minWidth = (compactLandscape ? 76 : 96) * scale;
  const visibleRows = Math.max(1, Math.floor(height / minHeight));
  const totalTiles = products + categories;

  if (compactLandscape) {
    const maxColumns = Math.max(1, Math.floor(width / minWidth));
    const balancedRows = Math.round(Math.sqrt(totalTiles * height / width));
    const targetRows = Math.min(visibleRows, Math.max(1, balancedRows, Math.ceil(totalTiles / maxColumns)));
    const columns = Math.min(maxColumns, Math.ceil(totalTiles / targetRows));
    const mainRows = Math.ceil(totalTiles / columns);
    // Keep categories on the left and let them share rows so the short viewport can hold more products.
    const categoryRows = Math.min(categories, Math.max(Math.ceil(categories / columns), Math.min(mainRows, visibleRows)));
    return { columns, mainRows, minHeight, categoryRows };
  }

  const visibleCategoryRows = Math.min(categories, visibleRows);
  const fitColumns = Math.ceil((products + visibleCategoryRows) / visibleRows);
  const balancedColumns = Math.round(Math.sqrt(totalTiles * width / height));
  const maxColumns = Math.max(2, Math.floor(width / minWidth));
  const usefulColumns = Math.max(2, 1 + Math.ceil(products / visibleCategoryRows));
  const columns = Math.min(maxColumns, usefulColumns, Math.max(2, fitColumns, balancedColumns));
  const mainRows = Math.max(categories, Math.ceil(totalTiles / columns));
  return { columns, mainRows, minHeight, categoryRows: categories };
}

export default memo(function ProductGrid({
  width, compactLandscape, catalogProductCount, products, categories, selectedId, disabled, emptyContent,
  onSelectCategory, onProductPress, onOpenQuantity,
}: Props) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { fontScale, height } = useWindowDimensions();
  const [viewportHeight, setViewportHeight] = useState<number>();
  const scale = Math.max(1, fontScale);
  const categoryTiles = [{ id: null, name: 'Main' }, ...(categories ?? [])];
  const gridWidth = Math.max(1, width - gridPadding * 2);
  const gridHeight = Math.max(1, (viewportHeight ?? height) - gridPadding * 2);
  // Use the entire catalog as the sizing reference, even while a category is open.
  const { columns, mainRows, minHeight, categoryRows } = getGridLayout(
    gridWidth, gridHeight, scale, catalogProductCount, categoryTiles.length, compactLandscape,
  );
  const cellHeight = Math.max(minHeight, Math.floor(gridHeight / mainRows));
  const rowStyle = { height: cellHeight };
  const cellStyle = { width: `${100 / columns}%` as const };
  const minLabelSize = compactLandscape && cellHeight < 80 * scale ? 14 : 16;
  const labelSize = Math.max(minLabelSize, Math.min(28, Math.round(Math.min(gridWidth / columns, cellHeight) / (6 * scale))));
  const fullCategoryColumns = Math.floor(categoryTiles.length / categoryRows);
  const partialCategoryRows = categoryTiles.length % categoryRows;
  const rowCount = Math.max(categoryRows, Math.ceil(((products?.length ?? 0) + categoryTiles.length) / columns));

  return (
    <ScrollView
      ref={scroll}
      onLayout={({ nativeEvent }) => setViewportHeight(Math.round(nativeEvent.layout.height))}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.grid}
    >
      {emptyContent}
      {Array.from({ length: rowCount }, (_, index) => {
        const categoryColumns = index < categoryRows ? fullCategoryColumns + Number(index < partialCategoryRows) : 0;
        const priorCategories = Math.min(index, categoryRows) * fullCategoryColumns + Math.min(index, partialCategoryRows);
        const productStart = index * columns - priorCategories;

        return (
          <View key={index} style={[styles.row, rowStyle]}>
            {Array.from({ length: categoryColumns }, (_, column) => {
              const category = categoryTiles[index + column * categoryRows];
              return (
                <View key={`category-${category.id ?? 'main'}`} style={[styles.cell, cellStyle]}>
                  <CategoryButton
                    id={category.id}
                    label={category.name}
                    labelSize={labelSize}
                    selected={category.id === selectedId}
                    disabled={disabled}
                    onPress={() => {
                      onSelectCategory(category.id);
                      scroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                  />
                </View>
              );
            })}
            {products?.slice(productStart, productStart + columns - categoryColumns).map((product) => (
              <View key={product.id} style={[styles.cell, cellStyle]}>
                <ProductButton
                  name={product.name}
                  unitCents={product.unitCents}
                  categoryId={product.categoryId}
                  labelSize={labelSize}
                  disabled={disabled}
                  onPress={() => onProductPress(product)}
                  onOpenQuantity={() => onOpenQuantity(product)}
                />
              </View>
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  grid: { padding: gridPadding },
  row: { flexDirection: 'row' },
  cell: { padding: 3 },
});
