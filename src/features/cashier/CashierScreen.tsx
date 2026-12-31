import { useCallback, useEffect, useReducer, useState } from 'react';
import {
  BackHandler,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { Product } from '../../types/product';
import { formatEuros } from '../../utils/currency';
import MenuTab from './MenuTab';
import OrderPanel from './OrderPanel';
import ProductGrid from './ProductGrid';
import ProductQuantityDialog from './ProductQuantityDialog';
import { getOrderTotals, initialOrder, orderReducer } from './order';
import { colors } from './theme';

const products: Product[] = [
  { id: 'snack', categoryId: 'food', name: 'Mixed nuts', unitCents: 320 },
  { id: 'veg-sandwich', categoryId: 'food', name: 'Roasted vegetable and hummus sandwich', unitCents: 520 },
  { id: 'ham-toastie', categoryId: 'food', name: 'Ham and cheese toastie', unitCents: 450 },
  { id: 'lemonade', categoryId: 'beverages', name: 'Lemonade', unitCents: 250 },
  { id: 'water', categoryId: 'beverages', name: 'Sparkling water', unitCents: 180 },
  { id: 'espresso', categoryId: 'beverages', name: 'Espresso', unitCents: 120 },
  { id: 'ginger-shot', categoryId: 'shots', name: 'Ginger shot', unitCents: 200 },
  { id: 'lemon-shot', categoryId: 'shots', name: 'Lemon shot', unitCents: 220 },
  { id: 'turmeric-shot', categoryId: 'shots', name: 'Turmeric shot', unitCents: 240 },
];

export default function CashierScreen() {
  const { width, height } = useWindowDimensions();
  const [orderOpen, setOrderOpen] = useState(false);
  const [{ lines, quantityProduct }, dispatchOrder] = useReducer(orderReducer, initialOrder);
  const isAndroid = Platform.OS === 'android';
  // Edge-to-edge Android windows can place navigation controls along either side in landscape.
  const sideClearance = isAndroid && width > height ? 48 : 0;
  const usableWidth = width - 2 * sideClearance;
  const wide = usableWidth >= 720;
  const showMenu = wide || !orderOpen;
  const showOrder = wide || orderOpen;
  const menuWidth = wide ? usableWidth - 320 : usableWidth;
  const columns = menuWidth >= 360 ? 3 : menuWidth >= 300 ? 2 : 1;
  const { itemCount, totalCents } = getOrderTotals(lines);
  const total = formatEuros(totalCents);
  const itemCountLabel = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
  const quantityUnitCents = lines.find((line) => line.productId === quantityProduct?.id)?.unitCents
    ?? quantityProduct?.unitCents ?? 0;
  const remainingUnits = Number.MAX_SAFE_INTEGER - itemCount;
  const maxQuantity = quantityUnitCents > 0
    ? Math.min(remainingUnits, Math.floor((Number.MAX_SAFE_INTEGER - totalCents) / quantityUnitCents))
    : remainingUnits;

  const tapProduct = useCallback((product: Product) => {
    dispatchOrder({ type: 'tap', product, time: performance.now() });
  }, []);

  const openProductQuantity = useCallback((product: Product) => {
    dispatchOrder({ type: 'openQuantity', product });
  }, []);

  useEffect(() => {
    if (wide || !orderOpen) return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setOrderOpen(false);
      return true;
    });

    return () => subscription.remove();
  }, [wide, orderOpen]);

  return (
    <View
      style={[
        styles.screen,
        wide && styles.wide,
        isAndroid && {
          paddingTop: StatusBar.currentHeight ?? 0,
          paddingBottom: 48,
          paddingHorizontal: sideClearance,
        },
      ]}
    >
      {showMenu && (
        <View style={styles.menu}>
          <MenuTab />
          <ProductGrid
            columns={columns}
            products={products}
            onProductPress={tapProduct}
            onOpenQuantity={openProductQuantity}
          />
        </View>
      )}
      {showOrder && (
        <View style={wide ? styles.orderWide : styles.orderFull}>
          <OrderPanel
            lines={lines}
            total={total}
            itemCountLabel={itemCountLabel}
            onQuantityChange={(productId, update) => dispatchOrder({ type: 'changeQuantity', productId, update })}
            onClear={() => dispatchOrder({ type: 'clear' })}
            onClose={wide ? undefined : () => setOrderOpen(false)}
          />
        </View>
      )}
      {!showOrder && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open order, ${itemCountLabel}, ${total}`}
          onPress={() => {
            dispatchOrder({ type: 'endTap' });
            setOrderOpen(true);
          }}
          style={({ pressed }) => [styles.orderBar, pressed && styles.orderBarPressed]}
        >
          <View style={styles.orderBarLabel}>
            <Text style={styles.openOrder}>Open order</Text>
            <Text style={styles.itemCount}>{itemCountLabel}</Text>
          </View>
          <Text style={styles.total}>{total}</Text>
        </Pressable>
      )}
      {quantityProduct && (
        <ProductQuantityDialog
          product={quantityProduct}
          maxQuantity={maxQuantity}
          onCancel={() => dispatchOrder({ type: 'cancelQuantity' })}
          onAdd={(quantity) => dispatchOrder({ type: 'addQuantity', quantity })}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  wide: { flexDirection: 'row' },
  menu: { flex: 1, minWidth: 0 },
  orderWide: { width: 320, borderLeftWidth: StyleSheet.hairlineWidth, borderColor: colors.divider },
  orderFull: { flex: 1 },
  orderBar: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
  },
  orderBarPressed: { backgroundColor: colors.pressed },
  orderBarLabel: { flexShrink: 1 },
  openOrder: { color: colors.accent, fontSize: 18, fontWeight: '700' },
  itemCount: { color: colors.text, fontSize: 16, fontWeight: '600' },
  total: { color: colors.text, fontSize: 32, fontWeight: '700', textAlign: 'right', flexShrink: 1 },
});
