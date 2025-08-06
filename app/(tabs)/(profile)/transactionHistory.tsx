import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await fetch('https://fra.cloud.appwrite.io/v1/transactions', {
          headers: {
            'X-Appwrite-Project': 'health-mate1',
            'Authorization': 'Bearer user-session-token'
          }
        });
        const data = await response.json();
        setTransactions(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  interface Transaction {
    id: string;
    status: string;
    amount: number;
    currency: string;
    date: string;
    method: string;
  }

  const renderItem = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionItem}>
      <Ionicons 
        name={item.status === 'success' ? 'checkmark-circle' : 'close-circle'} 
        size={24} 
        color={item.status === 'success' ? '#00bfa6' : '#ff3b30'} 
      />
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionAmount}>
          {item.amount} {item.currency.toUpperCase()}
        </Text>
        <Text style={styles.transactionDate}>
          {new Date(item.date).toLocaleDateString()}
        </Text>
      </View>
      <Text style={styles.transactionMethod}>
        {item.method}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00bfa6" />
      </View>
    );
  }

  return (
    <FlatList
      data={transactions}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.container}
      ListEmptyComponent={
        <Text style={styles.emptyText}>No transactions found</Text>
      }
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  transactionDetails: {
    flex: 1,
    marginLeft: 12,
  },
  transactionAmount: {
    fontWeight: '600',
    fontSize: 16,
    color: '#1f2937',
  },
  transactionDate: {
    color: '#6b7280',
    fontSize: 14,
  },
  transactionMethod: {
    color: '#4b5563',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#6b7280',
  },
});

export default TransactionHistory;