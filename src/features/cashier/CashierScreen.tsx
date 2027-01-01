import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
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
import type { PaymentMethod } from '../../types/sale';
import { recordSale } from '../../database/sales';
import { formatEuros } from '../../utils/currency';
import { getOrderTotals } from '../../utils/orderTotals';
import CatalogScreen from '../catalog/CatalogScreen';
import { CatalogButton } from '../catalog/CatalogControls';
import useCatalog from '../catalog/useCatalog';
import HistoryScreen from '../history/HistoryScreen';
import StatisticsScreen from '../statistics/StatisticsScreen';
import MenuTab from './MenuTab';
import OrderPanel from './OrderPanel';
import ProductGrid from './ProductGrid';
import ProductQuantityDialog from './ProductQuantityDialog';
import { initialOrder, orderReducer } from './order';
import { PaymentConfirmation, type CheckoutStatus } from './Checkout';
import { colors } from './theme';

export default function CashierScreen() {
  const { width, height } = useWindowDimensions();
  const [orderOpen, setOrderOpen] = useState(false);
  const [screen, setScreen] = useState<'cashier' | 'catalog' | 'statistics' | 'history'>('cashier');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const { catalog, loadFailed, retry, updateCategory, updateProduct } = useCatalog();
  const products = catalog?.products;
  const visibleProducts = useMemo(() => selectedCategoryId === null
    ? products
    : products?.filter((product) => product.categoryId === selectedCategoryId),
  [products, selectedCategoryId]);
  const [{ lines, quantityProduct }, dispatchOrder] = useReducer(orderReducer, initialOrder);
  const [checkoutStatus, setCheckoutStatus] = useState<CheckoutStatus>('idle');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const checkoutLock = useRef(false);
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
  const itemCountLabel = `${itemCount} ${itemCount === 1 ? 'artigo' : 'artigos'}`;
  const quantityUnitCents = lines.find((line) => line.productId === quantityProduct?.id)?.unitCents
    ?? quantityProduct?.unitCents ?? 0;
  const remainingUnits = Number.MAX_SAFE_INTEGER - itemCount;
  const maxQuantity = quantityUnitCents > 0
    ? Math.min(remainingUnits, Math.floor((Number.MAX_SAFE_INTEGER - totalCents) / quantityUnitCents))
    : remainingUnits;
  const androidInsets = isAndroid && {
    // Some landscape windows report zero before the visible status bar is measured.
    paddingTop: Math.max(StatusBar.currentHeight ?? 0, 32),
    paddingBottom: 48,
    paddingHorizontal: sideClearance,
  };

  const tapProduct = useCallback((product: Product) => {
    if (checkoutLock.current) return;
    setCheckoutStatus('idle');
    dispatchOrder({ type: 'tap', product, time: performance.now() });
  }, []);

  const openProductQuantity = useCallback((product: Product) => {
    if (checkoutLock.current) return;
    dispatchOrder({ type: 'openQuantity', product });
  }, []);

  useEffect(() => {
    if (lines.length === 0) checkoutLock.current = false;
  }, [lines.length]);

  async function confirmPayment() {
    if (checkoutLock.current || paymentMethod === null || lines.length === 0) return;
    checkoutLock.current = true;
    setPaymentMethod(null);
    setCheckoutStatus('saving');

    try {
      await recordSale(paymentMethod, Date.now(), lines);
      dispatchOrder({ type: 'clear' });
      setCheckoutStatus('idle');
    } catch {
      setCheckoutStatus('failed');
      checkoutLock.current = false;
    }
  }

  useEffect(() => {
    if (!isAndroid || wide || !orderOpen || screen !== 'cashier') return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!checkoutLock.current) setOrderOpen(false);
      return true;
    });

    return () => subscription.remove();
  }, [isAndroid, wide, orderOpen, screen]);

  if (screen === 'statistics') {
    return (
      <View style={[styles.screen, androidInsets]}>
        <StatisticsScreen onClose={() => setScreen('cashier')} />
      </View>
    );
  }

  if (screen === 'history') {
    return (
      <View style={[styles.screen, androidInsets]}>
        <HistoryScreen onClose={() => setScreen('cashier')} />
      </View>
    );
  }

  if (screen === 'catalog' && catalog) {
    return (
      <View style={[styles.screen, androidInsets]}>
        <CatalogScreen
          categories={catalog.categories}
          products={catalog.products}
          onSaveCategory={updateCategory}
          onSaveProduct={updateProduct}
          onClose={() => setScreen('cashier')}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, wide && styles.wide, androidInsets]}>
      {showMenu && (
        <View style={styles.menu}>
          <MenuTab
            compact={menuWidth < 430}
            categories={catalog?.categories ?? []}
            selectedId={selectedCategoryId}
            onSelect={(id) => {
              if (id === selectedCategoryId) return;
              dispatchOrder({ type: 'endTap' });
              setSelectedCategoryId(id);
            }}
            onOpenCatalog={catalog ? () => {
              if (checkoutLock.current) return;
              dispatchOrder({ type: 'endTap' });
              setScreen('catalog');
            } : undefined}
            onOpenStatistics={() => {
              if (checkoutLock.current) return;
              dispatchOrder({ type: 'endTap' });
              setScreen('statistics');
            }}
            onOpenHistory={() => {
              if (checkoutLock.current) return;
              dispatchOrder({ type: 'endTap' });
              setScreen('history');
            }}
            navigationDisabled={checkoutStatus === 'saving'}
          />
          {visibleProducts && visibleProducts.length > 0 ? (
            <ProductGrid
              key={selectedCategoryId ?? 'all'}
              columns={columns}
              products={visibleProducts}
              disabled={checkoutStatus === 'saving'}
              onProductPress={tapProduct}
              onOpenQuantity={openProductQuantity}
            />
          ) : (
            <View style={styles.menuStatus}>
              <Text accessibilityLiveRegion="polite" style={styles.statusLabel}>
                {catalog
                  ? (selectedCategoryId === null ? 'Adicione produtos no Catálogo.' : 'Não há produtos nesta categoria.')
                  : (loadFailed ? 'Não foi possível abrir o catálogo.' : 'A carregar o catálogo…')}
              </Text>
              {loadFailed && <CatalogButton label="Tentar novamente" onPress={retry} />}
            </View>
          )}
        </View>
      )}
      {showOrder && (
        <View style={wide ? styles.orderWide : styles.orderFull}>
          <OrderPanel
            lines={lines}
            total={total}
            itemCountLabel={itemCountLabel}
            onQuantityChange={(productId, update) => {
              if (checkoutLock.current) return;
              setCheckoutStatus('idle');
              dispatchOrder({ type: 'changeQuantity', productId, update });
            }}
            onClear={() => {
              if (checkoutLock.current) return;
              setCheckoutStatus('idle');
              dispatchOrder({ type: 'clear' });
            }}
            onClose={wide ? undefined : () => {
              if (!checkoutLock.current) setOrderOpen(false);
            }}
            checkoutStatus={checkoutStatus}
            onRecord={(method) => {
              if (!checkoutLock.current && lines.length > 0) {
                setPaymentMethod((selected) => selected ?? method);
              }
            }}
          />
        </View>
      )}
      {!showOrder && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Abrir pedido, ${itemCountLabel}, ${total}`}
          onPress={() => {
            dispatchOrder({ type: 'endTap' });
            setOrderOpen(true);
          }}
          style={({ pressed }) => [styles.orderBar, pressed && styles.orderBarPressed]}
        >
          <View style={styles.orderBarLabel}>
            <Text style={styles.openOrder}>Abrir pedido</Text>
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
          onAdd={(quantity) => {
            setCheckoutStatus('idle');
            dispatchOrder({ type: 'addQuantity', quantity });
          }}
        />
      )}
      {paymentMethod !== null && (
        <PaymentConfirmation
          method={paymentMethod}
          total={total}
          onCancel={() => setPaymentMethod(null)}
          onConfirm={() => { void confirmPayment(); }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  wide: { flexDirection: 'row' },
  menu: { flex: 1, minWidth: 0 },
  menuStatus: { alignItems: 'flex-start', padding: 16, gap: 8 },
  statusLabel: { color: colors.text, fontSize: 18, fontWeight: '600' },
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
