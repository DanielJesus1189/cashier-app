import { useEffect, useState } from 'react';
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
import { formatEuros } from '../../utils/currency';
import CategoryTabs from './CategoryTabs';
import OrderPanel from './OrderPanel';
import ProductGrid from './ProductGrid';

const categories = [
  { id: 'food', name: 'Food' },
  { id: 'beverages', name: 'Beverages' },
  { id: 'shots', name: 'Shots' },
];

const products = [
  { id: 'snack', categoryId: 'food', name: 'Mixed nuts', unitCents: 320 },
  { id: 'ham-toastie', categoryId: 'food', name: 'Ham and cheese toastie', unitCents: 450 },
  { id: 'crisps', categoryId: 'food', name: 'Sea salt crisps', unitCents: 180 },
  { id: 'olives', categoryId: 'food', name: 'Marinated olives', unitCents: 280 },
  { id: 'pastry', categoryId: 'food', name: 'Custard tart', unitCents: 160 },
  { id: 'almonds', categoryId: 'food', name: 'Roasted almonds', unitCents: 350 },
  { id: 'veg-sandwich', categoryId: 'food', name: 'Roasted vegetable and hummus sandwich', unitCents: 520 },
  { id: 'bread', categoryId: 'food', name: 'Garlic bread', unitCents: 300 },
  { id: 'cake', categoryId: 'food', name: 'Chocolate cake', unitCents: 380 },
  { id: 'lemonade', categoryId: 'beverages', name: 'Lemonade', unitCents: 250 },
  { id: 'water', categoryId: 'beverages', name: 'Sparkling water', unitCents: 180 },
  { id: 'espresso', categoryId: 'beverages', name: 'Espresso', unitCents: 120 },
  { id: 'orange-juice', categoryId: 'beverages', name: 'Orange juice', unitCents: 300 },
  { id: 'ginger-shot', categoryId: 'shots', name: 'Ginger shot', unitCents: 200 },
  { id: 'lemon-shot', categoryId: 'shots', name: 'Lemon shot', unitCents: 220 },
];

export default function CashierScreen() {
  const { width, height } = useWindowDimensions();
  const [categoryId, setCategoryId] = useState(categories[0].id);
  const [orderOpen, setOrderOpen] = useState(false);
  const isAndroid = Platform.OS === 'android';
  // Edge-to-edge Android windows can place navigation controls along either side in landscape.
  const sideClearance = isAndroid && width > height ? 48 : 0;
  const usableWidth = width - 2 * sideClearance;
  const wide = usableWidth >= 720;
  const showMenu = wide || !orderOpen;
  const showOrder = wide || orderOpen;
  const menuWidth = wide ? usableWidth - 320 : usableWidth;
  const columns = menuWidth >= 600 ? 3 : menuWidth >= 300 ? 2 : 1;
  const total = formatEuros(0);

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
          <CategoryTabs categories={categories} selectedId={categoryId} onSelect={setCategoryId} />
          <ProductGrid
            key={categoryId}
            columns={columns}
            products={products.filter((product) => product.categoryId === categoryId)}
          />
        </View>
      )}
      {showOrder && (
        <View style={wide ? styles.orderWide : styles.orderFull}>
          <OrderPanel total={total} onClose={wide ? undefined : () => setOrderOpen(false)} />
        </View>
      )}
      {!showOrder && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open order, 0 items, ${total}`}
          onPress={() => setOrderOpen(true)}
          style={({ pressed }) => [styles.orderBar, pressed && styles.orderBarPressed]}
        >
          <View style={styles.orderBarLabel}>
            <Text style={styles.openOrder}>Open order</Text>
            <Text style={styles.itemCount}>0 items</Text>
          </View>
          <Text style={styles.total}>{total}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  wide: { flexDirection: 'row' },
  menu: { flex: 1, minWidth: 0 },
  orderWide: { width: 320, borderLeftWidth: StyleSheet.hairlineWidth, borderColor: '#bac3cb' },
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
    borderColor: '#bac3cb',
  },
  orderBarPressed: { backgroundColor: '#eaf2ff' },
  orderBarLabel: { flexShrink: 1 },
  openOrder: { color: '#2059a5', fontSize: 16, fontWeight: '600' },
  itemCount: { color: '#47535f', fontSize: 14 },
  total: { color: '#18222c', fontSize: 28, fontWeight: '700', textAlign: 'right' },
});
