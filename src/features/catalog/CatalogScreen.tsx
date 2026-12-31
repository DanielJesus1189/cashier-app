import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Category } from '../../types/category';
import type { Product } from '../../types/product';
import { formatEuros } from '../../utils/currency';
import { colors } from '../cashier/theme';
import CategoryForm from './CategoryForm';
import ProductForm from './ProductForm';
import { CatalogButton, formStyles } from './CatalogControls';

type Props = {
  categories: Category[];
  products: Product[];
  onSaveCategory: (name: string, id?: string) => Promise<void>;
  onSaveProduct: (product: Omit<Product, 'id'>, id?: string) => Promise<void>;
  onClose: () => void;
};

type Editor = { kind: 'category'; category?: Category } | { kind: 'product'; product?: Product };

export default function CatalogScreen({ categories, products, onSaveCategory, onSaveProduct, onClose }: Props) {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const saveLock = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!saveLock.current) {
        if (editor) {
          setEditor(null);
          setSaveError('');
        } else {
          onClose();
        }
      }
      return true;
    });
    return () => subscription.remove();
  }, [editor, onClose]);

  async function save(change: () => Promise<void>) {
    if (saveLock.current) return;
    saveLock.current = true;
    setSaving(true);
    setSaveError('');

    try {
      await change();
      setEditor(null);
    } catch {
      setSaveError('Could not save your changes. Try again.');
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  }

  const heading = editor?.kind === 'category'
    ? (editor.category ? 'Rename category' : 'Add category')
    : editor?.kind === 'product'
      ? (editor.product ? 'Edit product' : 'Add product')
      : 'Catalog';

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>{heading}</Text>
        <CatalogButton
          label={editor ? 'Back to catalog' : 'Back to cashier'}
          disabled={saving}
          onPress={() => {
            if (editor) {
              setSaveError('');
              setEditor(null);
            } else {
              onClose();
            }
          }}
        />
      </View>
      <ScrollView
        key={editor?.kind ?? 'list'}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {editor?.kind === 'category' && (
          <CategoryForm
            category={editor.category}
            saving={saving}
            onSave={(name) => { void save(() => onSaveCategory(name, editor.category?.id)); }}
          />
        )}
        {editor?.kind === 'product' && (
          <ProductForm
            product={editor.product}
            categories={categories}
            saving={saving}
            onSave={(product) => { void save(() => onSaveProduct(product, editor.product?.id)); }}
          />
        )}
        {saveError !== '' && <Text accessibilityLiveRegion="polite" style={formStyles.error}>{saveError}</Text>}
        {!editor && (
          <>
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Categories</Text>
              <CatalogButton label="Add category" onPress={() => setEditor({ kind: 'category' })} primary />
            </View>
            {categories.map((category) => (
              <Pressable
                key={category.id}
                accessibilityRole="button"
                accessibilityLabel={`Rename category ${category.name}`}
                onPress={() => setEditor({ kind: 'category', category })}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <Text style={styles.rowTitle}>{category.name}</Text>
                <Text style={styles.editLabel}>Rename</Text>
              </Pressable>
            ))}
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Products</Text>
              <CatalogButton
                label="Add product"
                disabled={categories.length === 0}
                onPress={() => setEditor({ kind: 'product' })}
                primary
              />
            </View>
            {categories.length === 0 && <Text style={styles.detail}>Add a category before adding products.</Text>}
            {products.map((product) => {
              const category = categories.find((item) => item.id === product.categoryId);
              return (
                <Pressable
                  key={product.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit product ${product.name}`}
                  onPress={() => setEditor({ kind: 'product', product })}
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <View style={styles.description}>
                    <Text style={styles.rowTitle}>{product.name}</Text>
                    <Text style={styles.detail}>{category?.name}</Text>
                  </View>
                  <Text style={styles.rowTitle}>{formatEuros(product.unitCents)}</Text>
                  <Text style={styles.editLabel}>Edit</Text>
                </Pressable>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
    gap: 8, padding: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: '700', flexShrink: 1 },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 16, gap: 12 },
  section: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
  row: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider,
  },
  description: { flex: 1 },
  rowTitle: { color: colors.text, fontSize: 16, fontWeight: '600', flexShrink: 1 },
  detail: { color: colors.text, fontSize: 16 },
  editLabel: { color: colors.accent, fontSize: 16, fontWeight: '700' },
  pressed: { backgroundColor: colors.pressed },
});
