import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#f6f8fa' }}>
      <View style={{ backgroundColor: '#fff', width: '100%', maxWidth: 420, borderRadius: 20, paddingVertical: 32, paddingHorizontal: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 4, alignItems: 'center' }}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: '#e9f2ff', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <Ionicons name="wallet" size={44} color="#007bff" />
        </View>
        <Text style={{ fontSize: 26, fontWeight: '800', color: '#0d6efd', textAlign: 'center' }}>JugaadPay</Text>
        <Text style={{ fontSize: 14, color: '#6c757d', textAlign: 'center', marginTop: 8, marginBottom: 20 }}>
          Track people, transactions and balances with ease.
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          style={{ backgroundColor: '#0d6efd', borderRadius: 12, paddingVertical: 14, alignItems: 'center', width: '100%', marginBottom: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Login"
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Signup')}
          style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: '#0d6efd', borderRadius: 12, paddingVertical: 14, alignItems: 'center', width: '100%' }}
          accessibilityRole="button"
          accessibilityLabel="Sign Up"
        >
          <Text style={{ color: '#0d6efd', fontWeight: '700', fontSize: 16 }}>Sign Up</Text>
        </TouchableOpacity>
      </View>

      <Text style={{ marginTop: 18, color: '#8a8f98', fontSize: 12, textAlign: 'center' }}>
        Secure. Simple. Smart.
      </Text>
    </View>
  );
}
