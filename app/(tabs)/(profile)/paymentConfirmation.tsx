import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PaymentConfirmationProps {
  route: {
    params: {
      paymentId: string;
      amount: number | string;
      currency: string;
    };
  };
  navigation: {
    navigate: (screen: string) => void;
  };
}
const generateReceipt = async () => {
    try {
      // Use variables from the function's arguments or context
      // If generateReceipt needs paymentId, amount, currency, pass them as arguments
      // For now, assume they are passed as arguments to generateReceipt
      const receiptData = {
        paymentId,
        amount,
        currency,
        date: new Date().toISOString(),
        items: [
          { description: 'Service Fee', amount: amount }
        ],
        customer: 'User Name'
      };
  
      // Send to your backend to generate PDF
      const response = await fetch('https://your-appwrite-endpoint/generate-receipt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Appwrite-Project': 'your-project-id',
        },
        body: JSON.stringify(receiptData)
      });
  
      const { receiptUrl } = await response.json();
      Linking.openURL(receiptUrl);
    } catch (error) {
      Alert.alert('Error', 'Failed to generate receipt');
    }
  };

const PaymentConfirmation: React.FC<PaymentConfirmationProps> = ({ route, navigation }) => {
  const { paymentId, amount, currency } = route.params;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="checkmark-circle" size={80} color="#00bfa6" />
        </View>
        
        <Text style={styles.title}>Payment Successful</Text>
        
        <View style={styles.detailsContainer}>
          <DetailRow icon="receipt" label="Payment ID" value={paymentId} />
          <DetailRow icon="cash" label="Amount" value={`${amount} ${currency.toUpperCase()}`} />
          <DetailRow icon="calendar" label="Date" value={new Date().toLocaleDateString()} />
          <DetailRow icon="time" label="Time" value={new Date().toLocaleTimeString()} />
        </View>
        
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.navigate('/index')}
        >
          <Text style={styles.buttonText}>Back to Home</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={() => {generateReceipt}}
        >
          <Text style={styles.secondaryButtonText}>Download Receipt</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

interface DetailRowProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: React.ReactNode;
}

const DetailRow: React.FC<DetailRowProps> = ({ icon, label, value }) => (
  <View style={styles.detailRow}>
    <Ionicons name={icon} size={20} color="#666" style={styles.detailIcon} />
    <Text style={styles.detailLabel}>{label}:</Text>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);
 

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f9fc',
    padding: 20,
  },
  content: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 30,
    color: '#1f2937',
  },
  detailsContainer: {
    marginBottom: 30,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  detailIcon: {
    marginRight: 10,
    width: 24,
  },
  detailLabel: {
    fontWeight: '600',
    color: '#4b5563',
    width: 100,
  },
  detailValue: {
    flex: 1,
    color: '#1f2937',
  },
  button: {
    backgroundColor: '#00bfa6',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#00bfa6',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#00bfa6',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default PaymentConfirmation;