import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TextInput, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import api from '../api/client';

const screenWidth = Dimensions.get('window').width - 32;

function formatCurrency(value) {
  try {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  } catch (e) {
    return `R$ ${Number(value).toFixed(2)}`;
  }
}

export default function SummaryScreen() {
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState(null);

  const fetch = async (m, y) => {
    setLoading(true);
    setError(null);
    try {
      const qs = [];
      if (m) qs.push(`month=${m}`);
      if (y) qs.push(`year=${y}`);
      const url = qs.length ? `/transactions?${qs.join('&')}` : '/transactions';
      const resp = await api.get(url);
      setTransactions(resp.data.transactions || []);
    } catch (e) {
      setError('Erro ao carregar transações');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const applyFilter = () => fetch(month, year);

  const incomes = transactions.filter(t => t.category && t.category.isIncome).reduce((s, t) => s + Number(t.value), 0);
  const expenses = transactions.filter(t => t.category && !t.category.isIncome).reduce((s, t) => s + Number(t.value), 0);
  const balance = incomes - expenses;

  // Group expenses by category displayName
  const group = {};
  transactions.forEach(t => {
    if (t.category && !t.category.isIncome) {
      const key = t.category.displayName || t.category.name || 'Outros';
      group[key] = (group[key] || 0) + Number(t.value);
    }
  });

  const colors = ['#ff6384', '#36a2eb', '#ffcd56', '#4bc0c0', '#9966ff', '#ff9f40'];
  const pieData = Object.keys(group).map((k, idx) => ({ name: k, population: group[k], color: colors[idx % colors.length], legendFontColor: '#333', legendFontSize: 12 }));

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.title}>Resumo Financeiro</Text>

      <View style={styles.filtersRow}>
        <TextInput style={styles.filterInput} placeholder="Mês (1-12)" keyboardType="numeric" value={month} onChangeText={setMonth} />
        <TextInput style={styles.filterInput} placeholder="Ano (e.g. 2026)" keyboardType="numeric" value={year} onChangeText={setYear} />
        <TouchableOpacity style={styles.filterBtn} onPress={applyFilter}>
          <Text style={styles.filterBtnText}>Aplicar</Text>
        </TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator style={{ marginTop: 20 }} /> : (
        <>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Receitas</Text>
              <Text style={styles.statValue}>{formatCurrency(incomes)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Despesas</Text>
              <Text style={styles.statValue}>{formatCurrency(expenses)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Saldo</Text>
              <Text style={styles.statValue}>{formatCurrency(balance)}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Despesas por categoria</Text>
          {pieData.length === 0 ? (
            <Text style={styles.empty}>Nenhuma despesa para o período.</Text>
          ) : (
            <PieChart
              data={pieData.map(d => ({ name: d.name, population: d.population, color: d.color, legendFontColor: d.legendFontColor, legendFontSize: d.legendFontSize }))}
              width={screenWidth}
              height={220}
              chartConfig={{
                backgroundColor: '#fff',
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          )}
        </>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f7f8fc' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  filtersRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'center' },
  filterInput: { flex: 1, borderWidth: 1, borderColor: '#ddd', padding: 8, borderRadius: 8, marginRight: 8 },
  filterBtn: { backgroundColor: '#2f95dc', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8 },
  filterBtnText: { color: '#fff' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: '#fff', padding: 12, borderRadius: 10, marginRight: 8, alignItems: 'center' },
  statLabel: { color: '#666', fontSize: 12 },
  statValue: { fontSize: 18, fontWeight: '700', marginTop: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  empty: { textAlign: 'center', color: '#666', marginTop: 8 },
  error: { color: 'red', textAlign: 'center', marginTop: 8 }
});
