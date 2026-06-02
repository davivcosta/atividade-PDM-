import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function TransactionCard({ item, onPress, onLongPress }) {
  const amountColor = item.category && item.category.isIncome ? '#0a8' : '#e00';

  return (
    <TouchableOpacity onPress={() => onPress && onPress(item)} onLongPress={() => onLongPress && onLongPress(item)}>
      <View style={styles.card}>
        <View style={{ flex: 1 }}>
          <Text style={styles.desc}>{item.description}</Text>
          <Text style={styles.category}>{item.category ? item.category.displayName : 'Sem categoria'}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[styles.value, { color: amountColor }]}>{Number(item.value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</Text>
          <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 8,
    alignItems: 'center',
    elevation: 2
  },
  desc: { fontSize: 16, fontWeight: '600' },
  category: { fontSize: 12, color: '#666' },
  value: { fontSize: 16, fontWeight: '700' },
  date: { fontSize: 12, color: '#999' }
});
