import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Alert, TextInput, RefreshControl } from 'react-native';
import api from '../api/client';
import TransactionCard from '../components/TransactionCard';

export default function TransactionsScreen({ navigation }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');

  const fetchTransactions = async (opts = {}) => {
    setError(null);
    try {
      const qs = [];
      if (opts.month || month) qs.push(`month=${opts.month || month}`);
      if (opts.year || year) qs.push(`year=${opts.year || year}`);
      const url = qs.length ? `/transactions?${qs.join('&')}` : '/transactions';
      const resp = await api.get(url);
      setTransactions(resp.data.transactions || []);
    } catch (e) {
      setError('Erro ao carregar transações');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchTransactions(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchTransactions({ month, year }); };

  const handleLongPress = (item) => {
    Alert.alert('Ações', item.description, [
      { text: 'Editar', onPress: () => navigation.navigate('EditTransaction', { transaction: item }) },
      { text: 'Excluir', style: 'destructive', onPress: () => confirmDelete(item.id) },
      { text: 'Cancelar', style: 'cancel' }
    ]);
  };

  const confirmDelete = (id) => {
    Alert.alert('Confirmar', 'Deseja excluir esta transação?', [
      { text: 'Sim', onPress: () => handleDelete(id) },
      { text: 'Não', style: 'cancel' }
    ]);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions(prev => prev.filter(t => t.id !== id));
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível excluir a transação');
    }
  };

  const renderItem = ({ item }) => (
    <TransactionCard item={item} onPress={() => {}} onLongPress={handleLongPress} />
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Transações</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddTransaction')}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filtersRow}>
        <TextInput style={styles.filterInput} placeholder="Mês (1-12)" keyboardType="numeric" value={month} onChangeText={setMonth} />
        <TextInput style={styles.filterInput} placeholder="Ano (e.g. 2026)" keyboardType="numeric" value={year} onChangeText={setYear} />
        <TouchableOpacity style={styles.filterBtn} onPress={() => { setLoading(true); fetchTransactions({ month, year }); }}>
          <Text style={styles.filterBtnText}>Aplicar</Text>
        </TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator style={{ marginTop: 20 }} /> : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={() => <Text style={styles.empty}>Nenhuma transação encontrada.</Text>}
        />
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f7f8fc' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#2f95dc', alignItems: 'center', justifyContent: 'center' },
  addBtnText: { color: '#fff', fontSize: 24, lineHeight: 24 },
  filtersRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'center' },
  filterInput: { flex: 1, borderWidth: 1, borderColor: '#ddd', padding: 8, borderRadius: 8, marginRight: 8 },
  filterBtn: { backgroundColor: '#2f95dc', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8 },
  filterBtnText: { color: '#fff' },
  empty: { textAlign: 'center', color: '#666', marginTop: 20 },
  error: { color: 'red', textAlign: 'center', marginTop: 8 }
});
