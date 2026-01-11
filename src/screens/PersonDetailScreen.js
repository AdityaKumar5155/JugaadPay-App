import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import client from '../api/client';

export default function PersonDetailScreen({ route }) {
  const { id } = route.params;
  const [person, setPerson] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [first_name, setFirst] = useState('');
  const [last_name, setLast] = useState('');
  const [mobile, setMobile] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const fetchPerson = useCallback(async () => {
    const res = await client.get(`/persons/${id}`);
    setPerson(res?.data?.data);
    setFirst(res?.data?.data?.first_name || '');
    setLast(res?.data?.data?.last_name || '');
    setMobile(res?.data?.data?.mobile || '');
    setNickname(res?.data?.data?.nickname || '');
    setEmail(res?.data?.data?.email || '');
  }, [id]);

  useEffect(() => {
    fetchPerson();
  }, [fetchPerson]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPerson();
    setRefreshing(false);
  };

  const validate = () => {
    const e = {};
    if (!first_name || typeof first_name !== 'string' || first_name.trim().length < 2) {
      e.first_name = 'First name is required and must be at least 2 characters.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const res = await client.put(`/persons/update/${id}`, { first_name, last_name, mobile, nickname, email });
      console.log(res)

      Alert.alert('Saved');
      await fetchPerson();
    } catch (e) {
      console.error(e);
      Alert.alert('Error', e?.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (!person) return (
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
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, alignItems: 'center', justifyContent: 'center' }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 }}>
          <Text style={{ fontSize: 22, fontWeight: '700', marginBottom: 18, color: '#007bff', textAlign: 'center' }}>Person Details</Text>
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>First Name*</Text>
          <TextInput value={first_name} onChangeText={setFirst} style={{ borderWidth: 1, borderColor: errors.first_name ? 'red' : '#ccc', borderRadius: 8, marginBottom: 6, padding: 12, backgroundColor: '#f9f9f9' }} />
          {errors.first_name ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.first_name}</Text> : null}
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Last Name</Text>
          <TextInput value={last_name} onChangeText={setLast} style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 14, padding: 12, backgroundColor: '#f9f9f9' }} />
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Email</Text>
          <TextInput value={email} onChangeText={setEmail} style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 14, padding: 12, backgroundColor: '#f9f9f9' }} />
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Mobile</Text>
          <TextInput value={mobile} onChangeText={setMobile} keyboardType="phone-pad" maxLength={10} style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 14, padding: 12, backgroundColor: '#f9f9f9' }} />
          <Text style={{ fontWeight: '600', marginBottom: 4 }}>Nickname</Text>
          <TextInput value={nickname} onChangeText={setNickname} style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 18, padding: 12, backgroundColor: '#f9f9f9' }} />
          <TouchableOpacity onPress={onSave} disabled={saving} style={{ backgroundColor: saving ? '#aaa' : '#007bff', borderRadius: 8, padding: 16, alignItems: 'center', marginTop: 8 }}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Save</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
