import React, { useState } from 'react';
import { View } from 'react-native';
import TransactionModal from '../components/TransactionModal';

export default function AddEditTransactionScreen({ navigation, route }) {
  const transaction = route.params ? route.params.transaction : null;
  const [visible, setVisible] = useState(true);

  const handleClose = () => {
    setVisible(false);
    navigation.goBack();
  };

  const handleSaved = (saved) => {
    // optionally pass data back or refresh list
  };

  return (
    <View style={{ flex: 1 }}>
      <TransactionModal visible={visible} onClose={handleClose} onSaved={handleSaved} transaction={transaction} />
    </View>
  );
}
