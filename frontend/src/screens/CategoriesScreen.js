import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import api from '../api/client';
import CategoryModal from '../components/CategoryModal';

export default function CategoriesScreen() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const resp = await api.get('/categories');
      setCategories(resp.data.categories || []);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível carregar categorias');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const openNew = () => { setEditing(null); setModalVisible(true); };
  const openEdit = (category) => { setEditing(category); setModalVisible(true); };

  const handleSaved = (saved) => {
    // replace or add
    setCategories(prev => {
      const exists = prev.find(p => p.id === saved.id);
      if (exists) return prev.map(p => p.id === saved.id ? saved : p);
      return [saved, ...prev];
    });
  };

  const confirmDelete = (cat) => {
    if (cat.isDefault) return Alert.alert('Atenção', 'Categorias padrão não podem ser excluídas');
    Alert.alert('Confirmar', `Excluir categoria ${cat.displayName}?`, [
      { text: 'Sim', style: 'destructive', onPress: () => handleDelete(cat.id) },
      { text: 'Não', style: 'cancel' }
    ]);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch (e) {
      Alert.alert('Erro', e.response && e.response.data && e.response.data.error ? e.response.data.error : 'Erro ao excluir');
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity onLongPress={() => openEdit(item)} onPress={() => {}}>
      <View style={styles.card}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{item.displayName}</Text>
          <Text style={styles.sub}>{item.icon || ''} {item.isDefault ? ' - padrão' : ''}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <TouchableOpacity onPress={() => confirmDelete(item)} style={styles.deleteBtn}>
            <Text style={{ color: '#fff' }}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.titlePage}>Categorias</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openNew}><Text style={{color:'#fff'}}>+</Text></TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator style={{ marginTop: 20 }} /> : (
        <FlatList data={categories} keyExtractor={i => i.id} renderItem={renderItem} ListEmptyComponent={() => <Text style={styles.empty}>Nenhuma categoria</Text>} />
      )}

      <CategoryModal visible={modalVisible} onClose={() => setModalVisible(false)} onSaved={handleSaved} category={editing} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f7f8fc' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  titlePage: { fontSize: 20, fontWeight: '700' },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#2f95dc', alignItems: 'center', justifyContent: 'center' },
  card: { flexDirection: 'row', padding: 12, backgroundColor: '#fff', borderRadius: 10, marginBottom: 8, alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '600' },
  sub: { fontSize: 12, color: '#666' },
  deleteBtn: { backgroundColor: '#e53935', padding: 8, borderRadius: 8 },
  empty: { textAlign: 'center', color: '#666', marginTop: 20 }
});
