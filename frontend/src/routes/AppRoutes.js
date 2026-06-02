import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthContext } from '../contexts/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import { View, Text, Button } from 'react-native';
import TransactionsScreen from '../screens/TransactionsScreen';


const Stack = createNativeStackNavigator();

export default function AppRoutes() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Transactions" component={TransactionsScreen} />
            <Stack.Screen name="Categories" component={require('../screens/CategoriesScreen').default} />
            <Stack.Screen name="Summary" component={require('../screens/SummaryScreen').default} />
            <Stack.Screen name="AddTransaction" component={require('../screens/AddEditTransactionScreen').default} options={{ presentation: 'modal', title: 'Nova transação' }} />
            <Stack.Screen name="EditTransaction" component={require('../screens/AddEditTransactionScreen').default} options={{ presentation: 'modal', title: 'Editar transação' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
