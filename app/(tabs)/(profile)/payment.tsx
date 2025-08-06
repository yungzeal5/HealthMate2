import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

// Define payment method types
type PaymentMethod = {
  id: string;
  name: string;
  icon: string;
  handler: () => Promise<void> | void;
};

const PaymentScreen = () => {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Payment method handlers
  const handleCardPayment = async () => {
    setIsProcessing(true);
    // Simulate API call or payment gateway integration
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsProcessing(false);
    Alert.alert(
      'Card Payment',
      'Please enter your card details in the next screen',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Continue',
          onPress: () => {
            // In a real app, navigate to card payment screen
            Alert.alert('Card Payment', 'Redirecting to payment gateway...');
          },
        },
      ]
    );
  };

  const handleMobileMoney = async () => {
    setIsProcessing(true);
    // Simulate mobile money API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsProcessing(false);
    Alert.prompt(
      'Mobile Money',
      'Enter your mobile money number:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Pay',
          onPress: (number) => {
            if (number && number.length > 5) {
              Alert.alert(
                'Payment Request Sent',
                `A payment request has been sent to ${number}. Please complete the payment on your mobile money app.`
              );
            } else {
              Alert.alert('Error', 'Please enter a valid mobile money number');
            }
          },
        },
      ],
      'plain-text',
      '',
      'phone-pad'
    );
  };

  const handlePayPal = async () => {
    try {
      setIsProcessing(true);
      // In a real app, this would open PayPal SDK or deep link
      const paypalUrl = 'https://www.paypal.com/checkoutnow';
      const supported = await Linking.canOpenURL(paypalUrl);
      
      if (supported) {
        await Linking.openURL(paypalUrl);
      } else {
        Alert.alert('Error', 'Unable to open PayPal. Please install the app.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to PayPal');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBankTransfer = async () => {
    setIsProcessing(true);
    // Simulate bank transfer details
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsProcessing(false);
    Alert.alert(
      'Bank Transfer',
      `Please transfer the amount to:\n\nBank: Example Bank\nAccount: 123456789\nSort Code: 12-34-56\n\nReference: PAY-${Math.floor(Math.random() * 10000)}`,
      [
        {
          text: 'Copy Details',
          onPress: () => {
            // In a real app, this would copy to clipboard
            Alert.alert('Copied', 'Bank details copied to clipboard');
          },
        },
        { text: 'OK' },
      ]
    );
  };

  // Payment methods with handlers
  const paymentMethods: PaymentMethod[] = [
    { 
      id: 'card', 
      name: 'Credit/Debit Card', 
      icon: 'card-outline',
      handler: handleCardPayment
    },
    { 
      id: 'mobile_money', 
      name: 'Mobile Money', 
      icon: 'phone-portrait-outline',
      handler: handleMobileMoney
    },
    { 
      id: 'paypal', 
      name: 'PayPal', 
      icon: 'logo-paypal',
      handler: handlePayPal
    },
    { 
      id: 'bank', 
      name: 'Bank Transfer', 
      icon: 'cash-outline',
      handler: handleBankTransfer
    },
   
  ];

  const handlePayment = async () => {
    if (!selectedMethod) {
      Alert.alert('Select a payment method', 'Please choose how you want to pay.');
      return;
    }

    const method = paymentMethods.find(m => m.id === selectedMethod);
    if (method) {
      try {
        await method.handler();
      } catch (error) {
        Alert.alert('Payment Error', 'Something went wrong with the payment');
        console.error('Payment error:', error);
      }
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.wrapper}>
        <Text style={styles.title}>Select Payment Method</Text>
        <View style={styles.methodList}>
          {paymentMethods.map((method, index) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.methodItem,
                index !== paymentMethods.length - 1 && styles.borderBottom,
                selectedMethod === method.id && styles.methodItemSelected,
              ]}
              onPress={() => setSelectedMethod(method.id)}
              disabled={isProcessing}
            >
              <View style={styles.methodContent}>
                <View style={styles.methodLeft}>
                  <Ionicons
                    name={method.icon as any}
                    size={24}
                    color={selectedMethod === method.id ? '#fff' : '#00bfa6'}
                  />
                  <Text
                    style={[
                      styles.methodText,
                      selectedMethod === method.id && { color: '#fff' },
                    ]}
                  >
                    {method.name}
                  </Text>
                </View>
                {selectedMethod === method.id && (
                  <Ionicons name="checkmark" size={20} color="#fff" />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={[
            styles.button,
            isProcessing && styles.buttonDisabled
          ]} 
          onPress={handlePayment}
          disabled={isProcessing}
        >
          <Text style={styles.buttonText}>
            {isProcessing ? 'Processing...' : 'Continue'}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.trans}>
        <TouchableOpacity
          onPress={() => router.push('/transactionHistory')}
        >
          <Text style={styles.buttonText}>
            Transaction History
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f7f9fc',
    flex: 1,
  },
  wrapper: {
    marginTop: 60,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 24,
    marginTop: 8,
  },
  methodList: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  methodItem: {
    padding: 16,
  },
  methodItemSelected: {
    backgroundColor: '#00bfa6',
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  methodContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  methodText: {
    fontSize: 16,
    color: '#4b5563',
  },
  button: {
    backgroundColor: '#00bfa6',
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 30,
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '600',
  },
  trans: {
    backgroundColor: '#cccccc',
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 30,
  }
});

export default PaymentScreen;