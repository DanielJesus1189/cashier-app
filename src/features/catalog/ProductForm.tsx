import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Category } from '../../types/category';
import type { Product } from '../../types/product';
import { formatEuroInput, parseEuroCents } from '../../utils/currency';
import { colors } from '../cashier/theme';
import { CatalogButton, formStyles } from './CatalogControls';

type Props = {
  product?: Product;
  categories: Category[];
  saving: boolean;
  onSave: (product: Omit<Product, 'id'>) => void;
};

export default function ProductForm({ product, categories, saving, onSave }: Props) {
  const [name, setName] = useState(product?.name ?? '');
  const [price, setPrice] = useState(product ? formatEuroInput(product.unitCents) : '');
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? '');
  const [error, setError] = useState('');

  function submit() {
    const unitCents = parseEuroCents(price);
    if (!name.trim()) {
      setError('Introduza o nome do produto.');
    } else if (unitCents === null) {
      setError('Introduza um preço com até duas casas decimais.');
    } else if (!categories.some((category) => category.id === categoryId)) {
      setError('Selecione uma categoria.');
    } else {
      setError('');
      onSave({ name: name.trim(), unitCents, categoryId });
    }
  }

  return (
    <View style={formStyles.form}>
      <Text style={formStyles.label}>Nome do produto</Text>
      <TextInput
        accessibilityLabel="Nome do produto"
        value={name}
        onChangeText={setName}
        editable={!saving}
        style={formStyles.input}
      />
      <Text style={formStyles.label}>Preço (€)</Text>
      <TextInput
        accessibilityLabel="Preço em euros"
        inputMode="decimal"
        value={price}
        onChangeText={setPrice}
        editable={!saving}
        style={formStyles.input}
      />
      <Text style={formStyles.label}>Categoria</Text>
      <View role="radiogroup" style={formStyles.actions}>
        {categories.map((category) => {
          const checked = categoryId === category.id;
          return (
            <Pressable
              key={category.id}
              accessibilityRole="radio"
              accessibilityState={{ checked, disabled: saving }}
              disabled={saving}
              onPress={() => setCategoryId(category.id)}
              style={({ pressed }) => [styles.category, checked && styles.checked, pressed && styles.pressed]}
            >
              <Text style={styles.categoryLabel}>{category.name}</Text>
            </Pressable>
          );
        })}
      </View>
      {error !== '' && <Text accessibilityLiveRegion="polite" style={formStyles.error}>{error}</Text>}
      <View style={formStyles.actions}>
        <CatalogButton label="Guardar produto" onPress={submit} disabled={saving} primary />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  category: {
    minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 4, borderWidth: 2, borderColor: colors.controlBorder, backgroundColor: colors.controlSurface,
  },
  checked: { borderColor: colors.primary, backgroundColor: '#dceaff' },
  pressed: { backgroundColor: colors.pressed },
  categoryLabel: { color: colors.text, fontSize: 16, fontWeight: '600' },
});
