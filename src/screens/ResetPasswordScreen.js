import React, { useState } from 'react';
import { View, Text, TextInput, Alert, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import client from '../api/client';
import { Ionicons } from '@expo/vector-icons';

export default function ResetPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [sending, setSending] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [errors, setErrors] = useState({});

  const validateEmail = () => {
    const e = {};
    const emailRegex = /[^@\s]+@[^@\s]+\.[^@\s]+/;
    if (!email || !emailRegex.test(email)) {
      e.email = 'Please enter a valid email address';
    }
    setErrors(prev => ({ ...prev, ...e }));
    return Object.keys(e).length === 0;
  };

  const sendOtp = async () => {
    if (!validateEmail()) return;
    setSending(true);
    try {
      await client.post('/auth/reset-password/send-otp', { email });
      Alert.alert('OTP sent', 'Check your email for the OTP code.');
    } catch (e) {
      Alert.alert('Error', e?.response?.data?.message || 'Failed to send OTP');
    } finally {
      setSending(false);
    }
  };

  const onReset = async () => {
    const e = {};
    if (!otp || otp.trim().length < 4) e.otp = 'Enter the OTP you received';
    if (!newPassword || newPassword.length < 6) e.newPassword = 'Password must be at least 6 characters';
    setErrors(prev => ({ ...prev, ...e }));
    if (Object.keys(e).length > 0) return;

    setResetting(true);
    try {
      await client.post('/auth/reset-password', { email, otp, newPassword });
      Alert.alert('Success', 'Password reset successfully', [
        { text: 'OK', onPress: () => navigation?.replace?.('Login') }
      ]);
    } catch (e) {
      Alert.alert('Reset failed', e?.response?.data?.message || 'Error');
    } finally {
      setResetting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#f6f8fa' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 420, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 }}>
          <View style={{ alignItems: 'center', marginBottom: 12 }}>
            <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#e9f2ff', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
              <Ionicons name="key-outline" size={36} color="#0d6efd" />
            </View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#0d6efd' }}>Reset Password</Text>
            <Text style={{ fontSize: 13, color: '#6c757d', marginTop: 4, textAlign: 'center' }}>We will send an OTP to your email to verify this request.</Text>
          </View>

          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Email</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={(t) => { setEmail(t); setErrors(prev => ({ ...prev, email: undefined })); }}
            style={{ borderWidth: 1, borderColor: errors.email ? 'red' : '#ccc', borderRadius: 8, marginBottom: 8, padding: 12, backgroundColor: '#fff', color: '#000' }}
            placeholderTextColor="#888"
          />
          {errors.email ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.email}</Text> : null}

          <TouchableOpacity onPress={sendOtp} disabled={sending || !email}
            style={{ backgroundColor: sending || !email ? '#9ec5fe' : '#0d6efd', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginBottom: 16 }}>
            {sending ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700' }}>Send OTP</Text>}
          </TouchableOpacity>

          <Text style={{ fontWeight: '600', marginBottom: 4 }}>OTP</Text>
          <TextInput
            value={otp}
            onChangeText={(t) => { setOtp(t); setErrors(prev => ({ ...prev, otp: undefined })); }}
            keyboardType="number-pad"
            style={{ borderWidth: 1, borderColor: errors.otp ? 'red' : '#ccc', borderRadius: 8, marginBottom: 8, padding: 12, backgroundColor: '#fff', color: '#000' }}
            placeholderTextColor="#888"
          />
          {errors.otp ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.otp}</Text> : null}

          <Text style={{ fontWeight: '600', marginBottom: 4 }}>New Password</Text>
          <TextInput
            secureTextEntry
            value={newPassword}
            onChangeText={(t) => { setNewPassword(t); setErrors(prev => ({ ...prev, newPassword: undefined })); }}
            style={{ borderWidth: 1, borderColor: errors.newPassword ? 'red' : '#ccc', borderRadius: 8, marginBottom: 12, padding: 12, backgroundColor: '#fff', color: '#000' }}
            placeholderTextColor="#888"
          />
          {errors.newPassword ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.newPassword}</Text> : null}

          <TouchableOpacity onPress={onReset} disabled={resetting || !email || !otp || !newPassword}
            style={{ backgroundColor: resetting || !email || !otp || !newPassword ? '#aaa' : '#198754', borderRadius: 10, paddingVertical: 14, alignItems: 'center' }}>
            {resetting ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700' }}>Reset Password</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
