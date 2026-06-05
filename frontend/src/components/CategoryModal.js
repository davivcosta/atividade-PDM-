import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, Alert, Switch } from 'react-native';
import api from '../api/client';

export default function CategoryModal({ visible, onClose, onSaved, category }) {
  const isEdit = Boolean(category && category.id);
  const [displayName, setDisplayName] = useState(category ? category.displayName : '');
  const [icon, setIcon] = useState(category ? category.icon || '' : '');
  const [background, setBackground] = useState(category ? category.background || '' : '#ffffff');
  const [isIncome, setIsIncome] = useState(category ? Boolean(category.isIncome) : false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (category) {
      setDisplayName(category.displayName || '');
      setIcon(category.icon || '');
      setBackground(category.background || '#ffffff');
      setIsIncome(Boolean(category.isIncome));
    } else {
      setDisplayName('');
      setIcon('');
      setBackground('#ffffff');
      setIsIncome(false);
    }
  }, [category, visible]);

  const validate = () => {
    if (!displayName || displayName.trim().length === 0) return 'displayName é obrigatório';
    return null;
  };

  const handleSave = async () => {
    const err = validate();
    if (err) return Alert.alert('Dados inválidos', err);
    setLoading(true);
    try {
      const payload = { name: displayName.toLowerCase().replace(/\s+/g,'_'), displayName: displayName.trim(), icon: icon || null, background: background || null, isIncome };
      let resp;
      if (isEdit) {
        resp = await api.put(`/categories/${category.id}`, payload);
        onSaved && onSaved(resp.data.category);
      } else {
        resp = await api.post('/categories', payload);
        onSaved && onSaved(resp.data.category);
      }
      onClose();
    } catch (e) {
      Alert.alert('Erro', e.response && e.response.data && e.response.data.error ? e.response.data.error : 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>{isEdit ? 'Editar Categoria' : 'Nova Categoria'}</Text>

          <TextInput style={styles.input} placeholder="Display Name" value={displayName} onChangeText={setDisplayName} />
          <TextInput style={styles.input} placeholder="Icon (nome)" value={icon} onChangeText={setIcon} />
          <TextInput style={styles.input} placeholder="Background (hex)" value={background} onChangeText={setBackground} />

          <View style={styles.switchRow}>
            <Text>É receita?</Text>
            <Switch value={isIncome} onValueChange={setIsIncome} />
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={[styles.btn, { backgroundColor: '#ccc' }]} onPress={onClose} disabled={loading}>
              <Text>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, { backgroundColor: '#2f95dc' }]} onPress={handleSave} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff' }}>Salvar</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 16 },
  container: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 8, marginBottom: 10 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: { padding: 12, borderRadius: 8, alignItems: 'center', flex: 1, marginHorizontal: 6 }
});
