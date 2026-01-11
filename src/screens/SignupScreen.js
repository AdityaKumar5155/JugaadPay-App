import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import client from '../api/client';

export default function SignupScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [first_name, setFirstName] = useState('');
  const [last_name, setLastName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const sendOtp = async () => {
    setError(''); setSuccess('');
    try {
      setLoading(true);
      await client.post('/auth/send-otp', { email });
      setOtpSent(true);
      setSuccess('OTP sent to your email.');
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const onSignup = async () => {
    setError(''); setSuccess('');
    try {
      setLoading(true);
      await client.post('/auth/signup', { email, password, first_name, last_name, otp, mobile });
      setSuccess('Account created. Please log in.');
      setTimeout(() => navigation.replace('Login'), 1200);
    } catch (e) {
      setError(e?.response?.data?.message || 'Error');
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
          <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 18, textAlign: 'center', color: '#007bff' }}>Sign Up</Text>
          {error ? <Text style={{ color: 'red', marginBottom: 10, textAlign: 'center' }}>{error}</Text> : null}
          {success ? <Text style={{ color: '#28a745', marginBottom: 10, textAlign: 'center' }}>{success}</Text> : null}
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Email</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 12, padding: 10, backgroundColor: '#fff', color: '#000' }}
            placeholderTextColor="#888"
          />
          <TouchableOpacity onPress={sendOtp} style={{ backgroundColor: '#007bff', borderRadius: 8, padding: 12, alignItems: 'center', marginBottom: 12 }} disabled={loading || !email}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '600' }}>Send OTP</Text>}
          </TouchableOpacity>
          {otpSent && (
            <>
              <Text style={{ fontWeight: '600', marginBottom: 4 }}>OTP</Text>
              <TextInput
                value={otp}
                onChangeText={setOtp}
                style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 12, padding: 10, backgroundColor: '#fff', color: '#000' }}
                placeholderTextColor="#888"
              />
            </>
          )}
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>First Name</Text>
          <TextInput
            value={first_name}
            onChangeText={setFirstName}
            style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 12, padding: 10, backgroundColor: '#fff', color: '#000' }}
            placeholderTextColor="#888"
          />
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Last Name</Text>
          <TextInput
            value={last_name}
            onChangeText={setLastName}
            style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 12, padding: 10, backgroundColor: '#fff', color: '#000' }}
            placeholderTextColor="#888"
          />
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Mobile</Text>
          <TextInput
            value={mobile}
            onChangeText={setMobile}
            keyboardType="phone-pad"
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
          <TouchableOpacity onPress={onSignup} style={{ backgroundColor: '#28a745', borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 8 }} disabled={loading || !otpSent || !email || !password || !first_name || !otp}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Sign Up</Text>}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.replace('Login')} style={{ alignItems: 'center', marginTop: 4 }}>
            <Text style={{ color: '#007bff', fontWeight: '600' }}>Already have an account? Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
