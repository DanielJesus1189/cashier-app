import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { OrderLine, QuantityUpdate } from '../../types/order';
import { formatEuros } from '../../utils/currency';
import { parseQuantity } from './order';
import { colors } from './theme';

type Props = {
  line: OrderLine;
  disabled: boolean;
  onDraftChange: (editing: boolean) => void;
  onQuantityChange: (update: QuantityUpdate) => void;
};

export default function OrderItem({ line, disabled, onDraftChange, onQuantityChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const pendingDraft = useRef<string | null>(null);

  function commitDraft() {
    const text = pendingDraft.current;
    if (text === null) return;

    pendingDraft.current = null;
    setDraft(null);
    onDraftChange(false);
    const value = parseQuantity(text);

    if (value === null) {
      setInvalid(true);
      return;
    }

    onQuantityChange(() => value);
  }

  function adjustQuantity(delta: number) {
    commitDraft();
    setInvalid(false);
    onQuantityChange((quantity) => quantity + delta);
  }

  return (
    <View style={styles.line}>
      <View style={styles.heading}>
        <View style={styles.description}>
          <Text style={styles.name}>{line.name}</Text>
          <Text style={styles.unitPrice}>{formatEuros(line.unitCents)} por unidade</Text>
        </View>
        <Text style={styles.amount}>{formatEuros(line.unitCents * line.quantity)}</Text>
      </View>
      <View style={styles.controls}>
        <Pressable
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Diminuir a quantidade de ${line.name}`}
          onPress={() => adjustQuantity(-1)}
          style={({ pressed }) => [styles.control, pressed && styles.pressed]}
        >
          <Text style={styles.adjustLabel}>−</Text>
        </Pressable>
        <TextInput
          accessibilityLabel={`Quantidade de ${line.name}`}
          inputMode="numeric"
          returnKeyType="done"
          selectTextOnFocus
          editable={!disabled}
          value={draft ?? String(line.quantity)}
          onFocus={() => setInvalid(false)}
          onChangeText={(text) => {
            pendingDraft.current = text;
            setDraft(text);
            onDraftChange(true);
          }}
          onBlur={commitDraft}
          onSubmitEditing={commitDraft}
          style={[styles.quantity, invalid && styles.invalidQuantity]}
        />
        <Pressable
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Aumentar a quantidade de ${line.name}`}
          onPress={() => adjustQuantity(1)}
          style={({ pressed }) => [styles.control, pressed && styles.pressed]}
        >
          <Text style={styles.adjustLabel}>+</Text>
        </Pressable>
        <Pressable
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Remover ${line.name}`}
          onPress={() => {
            onDraftChange(false);
            onQuantityChange(() => 0);
          }}
          style={({ pressed }) => [styles.control, styles.remove, pressed && styles.pressed]}
        >
          <Text style={styles.removeLabel}>Remover</Text>
        </Pressable>
      </View>
      {invalid && (
        <Text accessibilityLiveRegion="polite" style={styles.error}>Introduza um número inteiro positivo.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { paddingVertical: 12, gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.divider },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  description: { flex: 1 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  unitPrice: { color: colors.muted, fontSize: 14 },
  amount: { color: colors.text, fontSize: 16, fontWeight: '600', textAlign: 'right', flexShrink: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  control: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.controlBorder,
    borderRadius: 4,
    backgroundColor: colors.controlSurface,
  },
  pressed: { backgroundColor: colors.pressed },
  adjustLabel: { color: colors.accent, fontSize: 24, fontWeight: '700' },
  quantity: {
    minWidth: 60,
    width: 72,
    minHeight: 48,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.controlBorder,
    borderRadius: 4,
    backgroundColor: colors.controlSurface,
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  invalidQuantity: { borderColor: colors.muted },
  remove: { marginLeft: 'auto', borderColor: 'transparent', backgroundColor: 'transparent' },
  removeLabel: { color: colors.accent, fontSize: 16, fontWeight: '700' },
  error: { color: colors.text, fontSize: 16, fontWeight: '600' },
});
