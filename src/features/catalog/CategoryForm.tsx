import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import type { Category } from '../../types/category';
import { CatalogButton, formStyles } from './CatalogControls';

type Props = {
  category?: Category;
  saving: boolean;
  onSave: (name: string) => void;
};

export default function CategoryForm({ category, saving, onSave }: Props) {
  const [name, setName] = useState(category?.name ?? '');
  const [error, setError] = useState('');

  function submit() {
    if (!name.trim()) {
      setError('Enter a category name.');
      return;
    }
    onSave(name.trim());
  }

  return (
    <View style={formStyles.form}>
      <Text style={formStyles.label}>Category name</Text>
      <TextInput
        accessibilityLabel="Category name"
        value={name}
        editable={!saving}
        onChangeText={(text) => {
          setName(text);
          setError('');
        }}
        onSubmitEditing={submit}
        returnKeyType="done"
        style={formStyles.input}
      />
      {error !== '' && <Text accessibilityLiveRegion="polite" style={formStyles.error}>{error}</Text>}
      <View style={formStyles.actions}>
        <CatalogButton label="Save category" onPress={submit} disabled={saving} primary />
      </View>
    </View>
  );
}
