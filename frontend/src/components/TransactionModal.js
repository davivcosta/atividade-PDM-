import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import api from '../api/client';

export default function TransactionModal({ visible, onClose, onSaved, transaction }) {
  const isEdit = Boolean(transaction && transaction.id);
  const [description, setDescription] = useState(transaction ? transaction.description : '');
  const [value, setValue] = useState(transaction ? String(transaction.value) : '');
  const [date, setDate] = useState(transaction ? transaction.date.split('T')[0] : new Date().toISOString().slice(0,10));
  const [categoryId, setCategoryId] = useState(transaction ? transaction.categoryId : null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingCategories(true);
      try {
        const resp = await api.get('/categories');
        if (!mounted) return;
        const list = resp.data.categories || [];
        setCategories(list);
        if (!categoryId && list.length) setCategoryId(list[0].id);
      } catch (e) {
        Alert.alert('Erro', 'Não foi possível carregar categorias');
      } finally {
        if (mounted) setLoadingCategories(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (transaction) {
      setDescription(transaction.description || '');
      setValue(String(transaction.value || ''));
      setDate(transaction.date ? transaction.date.split('T')[0] : new Date().toISOString().slice(0,10));
      setCategoryId(transaction.categoryId || null);
    } else {
      setDescription('');
      setValue('');
      setDate(new Date().toISOString().slice(0,10));
    }
  }, [transaction, visible]);

  const validate = () => {
    if (!description || description.trim().length === 0) return 'Descrição é obrigatória';
    const num = Number(value);
    if (!value || isNaN(num) || num <= 0) return 'Valor deve ser numérico e positivo';
    if (!Date.parse(date)) return 'Data inválida';
    if (!categoryId) return 'Categoria é obrigatória';
    return null;
  };

  const handleSave = async () => {
    const err = validate();
    if (err) return Alert.alert('Dados inválidos', err);
    setLoading(true);
    try {
      const payload = { description: description.trim(), value: Number(value), date, categoryId };
      let resp;
      if (isEdit) {
        resp = await api.put(`/transactions/${transaction.id}`, payload);
      } else {
        resp = await api.post('/transactions', payload);
      }
      onSaved && onSaved(resp.data.transaction || resp.data);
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
          <Text style={styles.title}>{isEdit ? 'Editar Transação' : 'Nova Transação'}</Text>

          <TextInput style={styles.input} placeholder="Descrição" value={description} onChangeText={setDescription} />
          <TextInput style={styles.input} placeholder="Valor" keyboardType="numeric" value={value} onChangeText={setValue} />
          <TextInput style={styles.input} placeholder="Data (YYYY-MM-DD)" value={date} onChangeText={setDate} />

          <View style={styles.pickerWrap}>
            {loadingCategories ? <ActivityIndicator /> : (
              <Picker selectedValue={categoryId} onValueChange={(v) => setCategoryId(v)}>
                {categories.map(c => (
                  <Picker.Item key={c.id} label={c.displayName} value={c.id} />
                ))}
              </Picker>
            )}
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
  pickerWrap: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginBottom: 12, overflow: 'hidden' },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
  btn: { padding: 12, borderRadius: 8, alignItems: 'center', flex: 1, marginHorizontal: 6 }
});
