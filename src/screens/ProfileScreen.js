import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, Alert, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import client from '../api/client';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const [profile, setProfile] = useState(null);
  const [first_name, setFirst] = useState('');
  const [last_name, setLast] = useState('');
  const [mobile, setMobile] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await client.get('/users/profile');
        setProfile(res?.data?.data);
        setFirst(res?.data?.data?.first_name || '');
        setLast(res?.data?.data?.last_name || '');
        setMobile(res?.data?.data?.mobile || '');
      } catch {}
    })();
  }, []);

  const onSave = async () => {
    setSaving(true);
    try {
      await client.put('/users/profile', { first_name, last_name, mobile });
      Alert.alert('Saved');
    } catch (e) {
      Alert.alert('Error', e?.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f6f8fa' }}>
      <ActivityIndicator size="large" color="#007bff" />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#f6f8fa' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 16 }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, alignItems: 'center' }}>
          <Ionicons name="person-circle" size={64} color="#007bff" style={{ marginBottom: 12 }} />
          <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 18, color: '#007bff' }}>Profile</Text>
          <View style={{ width: '100%' }}>
            <Text style={{ fontWeight: '600', marginBottom: 4 }}>Email (cannot be changed)</Text>
            <TextInput value={profile.email} editable={false} style={{ borderWidth: 1, marginBottom: 14, padding: 12, backgroundColor: '#f3f3f3', color: '#888', borderRadius: 8 }} />
            <Text style={{ fontWeight: '600', marginBottom: 4 }}>First Name</Text>
            <TextInput value={first_name} onChangeText={setFirst} style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 14, padding: 12, backgroundColor: '#f9f9f9' }} />
            <Text style={{ fontWeight: '600', marginBottom: 4 }}>Last Name</Text>
            <TextInput value={last_name} onChangeText={setLast} style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 14, padding: 12, backgroundColor: '#f9f9f9' }} />
            <Text style={{ fontWeight: '600', marginBottom: 4 }}>Mobile</Text>
            <TextInput value={mobile} onChangeText={setMobile} keyboardType="phone-pad" maxLength={10} style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 18, padding: 12, backgroundColor: '#f9f9f9' }} />
            <TouchableOpacity onPress={onSave} disabled={saving} style={{ backgroundColor: saving ? '#aaa' : '#007bff', borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 8 }}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Save</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
