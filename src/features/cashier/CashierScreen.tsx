import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import {
  BackHandler,
  Platform,
  Pressable,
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
import CashierNavigation from './CashierNavigation';
import CashierViewport from './CashierViewport';
import OrderPanel from './OrderPanel';
import ProductGrid from './ProductGrid';
import ProductQuantityDialog from './ProductQuantityDialog';
import { initialOrder, orderReducer } from './order';
import { PaymentConfirmation, type CheckoutStatus } from './Checkout';
import { colors } from './theme';

export default function CashierScreen() {
  const { width, height } = useWindowDimensions();
  const [viewport, setViewport] = useState<{ width: number; height: number }>();

  return (
    <CashierViewport style={styles.screen}>
      <View style={styles.screen} onLayout={({ nativeEvent: { layout } }) => {
        setViewport({ width: layout.width, height: layout.height });
      }}>
        <Cashier width={viewport?.width ?? width} height={viewport?.height ?? height} />
      </View>
    </CashierViewport>
  );
}

function Cashier({ width, height }: { width: number; height: number }) {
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
  const compactLandscape = width > height && height < 480;
  const wide = width >= 720 && !compactLandscape;
  const showMenu = wide || !orderOpen;
  const showOrder = wide || orderOpen;
  const menuWidth = wide ? width - 320 : width;
  const { itemCount, totalCents } = getOrderTotals(lines);
  const total = formatEuros(totalCents);
  const itemCountLabel = `${itemCount} ${itemCount === 1 ? 'artigo' : 'artigos'}`;
  const quantityUnitCents = lines.find((line) => line.productId === quantityProduct?.id)?.unitCents
    ?? quantityProduct?.unitCents ?? 0;
  const remainingUnits = Number.MAX_SAFE_INTEGER - itemCount;
  const maxQuantity = quantityUnitCents > 0
    ? Math.min(remainingUnits, Math.floor((Number.MAX_SAFE_INTEGER - totalCents) / quantityUnitCents))
    : remainingUnits;

  const tapProduct = useCallback((product: Product) => {
    if (checkoutLock.current) return;
    setCheckoutStatus('idle');
    dispatchOrder({ type: 'tap', product, time: performance.now() });
  }, []);

  const openProductQuantity = useCallback((product: Product) => {
    if (checkoutLock.current) return;
    dispatchOrder({ type: 'openQuantity', product });
  }, []);

  const selectCategory = useCallback((id: string | null) => {
    if (checkoutLock.current || id === selectedCategoryId) return;
    dispatchOrder({ type: 'endTap' });
    setSelectedCategoryId(id);
  }, [selectedCategoryId]);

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
      <View style={styles.screen}>
        <StatisticsScreen onClose={() => setScreen('cashier')} />
      </View>
    );
  }

  if (screen === 'history') {
    return (
      <View style={styles.screen}>
        <HistoryScreen onClose={() => setScreen('cashier')} />
      </View>
    );
  }

  if (screen === 'catalog' && catalog) {
    return (
      <View style={styles.screen}>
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
    <View style={[styles.screen, wide && styles.wide]}>
      {showMenu && (
        <View style={styles.menu}>
          <CashierNavigation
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
          <ProductGrid
            width={menuWidth}
            compactLandscape={compactLandscape}
            catalogProductCount={products?.length ?? 0}
            products={visibleProducts}
            categories={catalog?.categories}
            selectedId={selectedCategoryId}
            disabled={checkoutStatus === 'saving'}
            onSelectCategory={selectCategory}
            onProductPress={tapProduct}
            onOpenQuantity={openProductQuantity}
            emptyContent={visibleProducts?.length ? undefined : (
              <View style={styles.menuStatus}>
                <Text accessibilityLiveRegion="polite" style={styles.statusLabel}>
                  {catalog
                    ? (selectedCategoryId === null ? 'Adicione produtos no Catálogo.' : 'Não há produtos nesta categoria.')
                    : (loadFailed ? 'Não foi possível abrir o catálogo.' : 'A carregar o catálogo…')}
                </Text>
                {loadFailed && <CatalogButton label="Tentar novamente" onPress={retry} />}
              </View>
            )}
          />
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
          style={({ pressed }) => [styles.orderBar, compactLandscape && styles.orderBarCompact, pressed && styles.orderBarPressed]}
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
  menuStatus: { alignItems: 'flex-start', padding: 8, gap: 8 },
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
  orderBarCompact: { minHeight: 52, paddingVertical: 4 },
  orderBarLabel: { flexShrink: 1 },
  openOrder: { color: colors.accent, fontSize: 18, fontWeight: '700' },
  itemCount: { color: colors.text, fontSize: 16, fontWeight: '600' },
  total: { color: colors.text, fontSize: 32, fontWeight: '700', textAlign: 'right', flexShrink: 1 },
});
