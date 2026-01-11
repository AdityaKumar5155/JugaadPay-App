import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import client from '../api/client';
import * as SecureStore from 'expo-secure-store';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setIsAuthenticated } = useAuth();

  const onLogin = async () => {
    setError('');
    try {
      setLoading(true);
      const res = await client.post('/auth/login', { email, password });
      const token = res?.data?.data;
      if (token) {
        await SecureStore.setItemAsync('token', token);
        client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setIsAuthenticated(true);
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
      } else {
        setError('Invalid token');
      }
    } catch (e) {
      setError(e?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#f6f8fa' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 24, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 }}>
          <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 18, textAlign: 'center', color: '#007bff' }}>Login</Text>
          {error ? <Text style={{ color: 'red', marginBottom: 10, textAlign: 'center' }}>{error}</Text> : null}
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Email</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 12, padding: 10, backgroundColor: '#fff', color: '#000' }}
            placeholderTextColor="#888"
          />
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Password</Text>
          <TextInput
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 18, padding: 10, backgroundColor: '#fff', color: '#000' }}
            placeholderTextColor="#888"
          />
          <TouchableOpacity onPress={onLogin} style={{ backgroundColor: '#007bff', borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 8 }} disabled={loading || !email || !password}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Login</Text>}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('ResetPassword')} style={{ alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ color: '#007bff', fontWeight: '600' }}>Forgot Password?</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.replace('Welcome')} style={{ alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ color: '#222', fontWeight: '600' }}>Go to Welcome Page</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')} style={{ alignItems: 'center', marginBottom: 4 }}>
            <Text style={{ color: '#28a745', fontWeight: '600' }}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
