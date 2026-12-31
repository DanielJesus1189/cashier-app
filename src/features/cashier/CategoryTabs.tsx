import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

type Props = {
  categories: { id: string; name: string }[];
  selectedId: string;
  onSelect: (id: string) => void;
};

export default function CategoryTabs({ categories, selectedId, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      role="tablist"
      style={styles.tabs}
      contentContainerStyle={styles.tabRow}
      showsHorizontalScrollIndicator={false}
    >
      {categories.map((category) => {
        const selected = category.id === selectedId;

        return (
          <Pressable
            key={category.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onSelect(category.id)}
            style={({ pressed }) => [styles.tab, selected && styles.selected, pressed && styles.pressed]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>{category.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexGrow: 0,
    flexShrink: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#bac3cb',
  },
  tabRow: { flexGrow: 1 },
  tab: {
    flexGrow: 1,
    minWidth: 48,
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  selected: { borderBottomColor: '#2059a5', backgroundColor: '#f1f6ff' },
  pressed: { backgroundColor: '#eaf2ff' },
  label: { color: '#18222c', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  selectedLabel: { color: '#2059a5' },
});
