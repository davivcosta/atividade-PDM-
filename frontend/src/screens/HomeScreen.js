import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList, TouchableOpacity } from 'react-native';
import api from '../api/client';
import { AuthContext } from '../contexts/AuthContext';

function formatCurrency(value) {
  try {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  } catch (e) {
    return `R$ ${Number(value).toFixed(2)}`;
  }
}

const StatCard = ({ title, value, color }) => (
  <View style={[styles.card, { backgroundColor: color || '#fff' }]}>
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={styles.cardValue}>{formatCurrency(value)}</Text>
  </View>
);

export default function HomeScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const resp = await api.get('/transactions');
        if (!mounted) return;
        setTransactions(resp.data.transactions || []);
      } catch (e) {
        setError('Erro ao carregar transações');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const incomes = transactions.filter(t => t.category && t.category.isIncome).reduce((s, t) => s + Number(t.value), 0);
  const expenses = transactions.filter(t => t.category && !t.category.isIncome).reduce((s, t) => s + Number(t.value), 0);
  const balance = incomes - expenses;

  const shortcuts = [
    { key: 'transactions', label: 'Transações', onPress: () => navigation.navigate('Transactions') },
    { key: 'summary', label: 'Resumo', onPress: () => navigation.navigate('Summary') },
    { key: 'categories', label: 'Categorias', onPress: () => navigation.navigate('Categories') }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Bem-vindo{user && user.name ? `, ${user.name}` : ''}</Text>
      </View>

      {loading ? <ActivityIndicator size="large" style={{ marginTop: 20 }} /> : (
        <>
          <View style={styles.statsRow}>
            <StatCard title="Saldo Atual" value={balance} color="#f0f4ff" />
            <View style={{ flex: 1 }}>
              <StatCard title="Receitas" value={incomes} color="#e6ffef" />
              <StatCard title="Despesas" value={expenses} color="#fff1f0" />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Atalhos</Text>
          <View style={styles.shortcutsRow}>
            {shortcuts.map(s => (
              <TouchableOpacity key={s.key} style={styles.shortcut} onPress={s.onPress}>
                <Text style={styles.shortcutText}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Últimas transações</Text>
          {transactions.length === 0 ? (
            <Text style={styles.empty}>Nenhuma transação encontrada.</Text>
          ) : (
            <FlatList
              data={transactions}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.txCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txDesc}>{item.description}</Text>
                    <Text style={styles.txCategory}>{item.category ? item.category.displayName : 'Sem categoria'}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.txValue, { color: item.category && item.category.isIncome ? '#0a8' : '#e00' }]}>{formatCurrency(item.value)}</Text>
                    <Text style={styles.txDate}>{new Date(item.date).toLocaleDateString()}</Text>
                  </View>
                </View>
              )}
            />
          )}
        </>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f7f8fc' },
  header: { marginTop: 8, marginBottom: 12 },
  welcome: { fontSize: 20, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  card: { padding: 16, borderRadius: 12, marginBottom: 8, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, marginRight: 12 },
  cardTitle: { fontSize: 12, color: '#666' },
  cardValue: { fontSize: 20, fontWeight: '700', marginTop: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 8, marginBottom: 8 },
  shortcutsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  shortcut: { flex: 1, padding: 14, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center', marginHorizontal: 6, elevation: 2 },
  shortcutText: { fontWeight: '600' },
  txCard: { flexDirection: 'row', padding: 12, backgroundColor: '#fff', borderRadius: 10, marginBottom: 8, alignItems: 'center' },
  txDesc: { fontSize: 16, fontWeight: '600' },
  txCategory: { fontSize: 12, color: '#666' },
  txValue: { fontSize: 16, fontWeight: '700' },
  txDate: { fontSize: 12, color: '#999' },
  empty: { textAlign: 'center', color: '#666', marginTop: 8 },
  error: { color: 'red', textAlign: 'center', marginTop: 8 }
});
