import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Product } from '../../types/product';
import { parseQuantity } from './order';
import { colors } from './theme';

type Props = {
  product: Product;
  maxQuantity: number;
  onCancel: () => void;
  onAdd: (quantity: number) => void;
};

export default function ProductQuantityDialog({ product, maxQuantity, onCancel, onAdd }: Props) {
  const [text, setText] = useState('2');
  const [error, setError] = useState('');
  const submitted = useRef(false);

  function submit() {
    if (submitted.current) return;

    const quantity = parseQuantity(text);
    if (quantity === null) {
      setError('Introduza um número inteiro positivo.');
      return;
    }
    if (quantity > maxQuantity) {
      setError('Essa quantidade é demasiado elevada para este pedido.');
      return;
    }

    submitted.current = true;
    onAdd(quantity);
  }

  return (
    <Modal transparent visible onRequestClose={onCancel} supportedOrientations={['portrait', 'landscape']}>
      <KeyboardAvoidingView style={styles.overlay}>
        <ScrollView contentContainerStyle={styles.center} keyboardShouldPersistTaps="handled">
          <View accessibilityViewIsModal role="dialog" accessibilityLabel="Adicionar unidades" style={styles.dialog}>
            <Text accessibilityRole="header" style={styles.heading}>Adicionar unidades</Text>
            <Text style={styles.product}>{product.name}</Text>
            <TextInput
              accessibilityLabel="Unidades a adicionar"
              inputMode="numeric"
              returnKeyType="done"
              selectTextOnFocus
              value={text}
              onChangeText={(value) => {
                setText(value);
                setError('');
              }}
              onSubmitEditing={submit}
              style={styles.input}
            />
            {error !== '' && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={onCancel}
                style={({ pressed }) => [styles.action, pressed && styles.pressed]}
              >
                <Text style={styles.actionLabel}>Cancelar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={submit}
                style={({ pressed }) => [styles.action, styles.add, pressed && styles.addPressed]}
              >
                <Text style={[styles.actionLabel, styles.addLabel]}>Adicionar</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.backdrop },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  dialog: { width: '100%', maxWidth: 360, padding: 16, gap: 12, borderRadius: 4, backgroundColor: colors.surface },
  heading: { color: colors.text, fontSize: 22, fontWeight: '700' },
  product: { color: colors.text, fontSize: 18, fontWeight: '600' },
  input: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.controlBorder,
    borderRadius: 4,
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  error: { color: colors.text, fontSize: 16, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1, minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 4 },
  pressed: { backgroundColor: colors.pressed },
  actionLabel: { color: colors.accent, fontSize: 18, fontWeight: '700' },
  add: { backgroundColor: colors.primary },
  addPressed: { backgroundColor: colors.primaryPressed },
  addLabel: { color: colors.onPrimary },
});
