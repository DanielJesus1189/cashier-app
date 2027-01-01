import { useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Category } from '../../types/category';
import { colors } from './theme';

type Props = {
  categories: Category[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenCatalog?: () => void;
  onOpenStatistics: () => void;
  navigationDisabled: boolean;
};

export default function MenuTab({
  categories, selectedId, onSelect, onOpenCatalog, onOpenStatistics, navigationDisabled,
}: Props) {
  const strip = useRef<ComponentRef<typeof ScrollView>>(null);
  const tabs = [{ id: null, name: 'Todos os artigos' }, ...categories];

  return (
    <View style={styles.header}>
      <ScrollView
        ref={strip}
        horizontal
        role="tablist"
        accessibilityLabel="Categorias de produtos"
        style={styles.strip}
        keyboardShouldPersistTaps="handled"
      >
        {tabs.map(({ id, name }) => {
          const selected = id === selectedId;
          return (
            <Pressable
              key={id ?? 'all'}
              accessibilityRole="tab"
              accessibilityLabel={name}
              accessibilityState={{ selected }}
              onPress={() => onSelect(id)}
              onLayout={selected ? (event) => {
                strip.current?.scrollTo({ x: event.nativeEvent.layout.x, animated: false });
              } : undefined}
              style={({ pressed }) => [styles.tab, selected && styles.selected, pressed && styles.pressed]}
            >
              <Text numberOfLines={1} style={styles.label}>{name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.navigation}>
        {onOpenCatalog && (
          <Pressable
            accessibilityRole="button"
            disabled={navigationDisabled}
            accessibilityState={{ disabled: navigationDisabled }}
            onPress={onOpenCatalog}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          >
            <Text style={[styles.label, navigationDisabled && styles.disabledLabel]}>Catálogo</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          disabled={navigationDisabled}
          accessibilityState={{ disabled: navigationDisabled }}
          onPress={onOpenStatistics}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text style={[styles.label, navigationDisabled && styles.disabledLabel]}>Vendas</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexShrink: 0,
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.divider,
  },
  strip: { flex: 1, minWidth: 0 },
  navigation: { flexDirection: 'row', flexShrink: 0 },
  action: { minHeight: 52, minWidth: 48, justifyContent: 'center', paddingHorizontal: 12 },
  pressed: { backgroundColor: colors.pressed },
  tab: {
    minHeight: 52,
    minWidth: 48,
    maxWidth: 220,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  selected: { borderBottomColor: colors.accent, backgroundColor: colors.selected },
  label: { color: colors.accent, fontSize: 18, fontWeight: '700' },
  disabledLabel: { color: colors.disabledText },
});
