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
      setError('Introduza o nome da categoria.');
      return;
    }
    onSave(name.trim());
  }

  return (
    <View style={formStyles.form}>
      <Text style={formStyles.label}>Nome da categoria</Text>
      <TextInput
        accessibilityLabel="Nome da categoria"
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
        <CatalogButton label="Guardar categoria" onPress={submit} disabled={saving} primary />
      </View>
    </View>
  );
}
