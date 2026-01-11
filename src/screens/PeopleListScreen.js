import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Alert, Modal, RefreshControl, KeyboardAvoidingView, Platform } from 'react-native';
import client from '../api/client';

export default function PeopleListScreen({ navigation }) {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    mobile: '',
    email: '',
    nickname: '',
  });
  const [errors, setErrors] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  const fetchPeople = useCallback(async () => {
    setLoading(true);
    try {
      const res = await client.get('/persons');
      setPeople(res?.data?.data?.persons || []);
    } catch (e) {
      // Optionally show an error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPeople();
  }, [fetchPeople]);

  const validate = () => {
    const e = {};
    const onlyLetters = /^[A-Za-z]+$/;
    const lastNamePattern = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
    const mobilePattern = /^[6-9]\d{9}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // first_name: required, min 2, only letters
    if (!form.first_name || typeof form.first_name !== 'string') {
      e.first_name = 'First name is required.';
    } else if (form.first_name.trim().length < 2) {
      e.first_name = 'First name must be at least 2 characters.';
    } else if (!onlyLetters.test(form.first_name.trim())) {
      e.first_name = 'First name must contain only letters.';
    }

    // last_name: optional, if provided: min 2, regex letters and single spaces
    if (form.last_name) {
      const ln = form.last_name.trim();
      if (ln.length < 2) {
        e.last_name = 'Last name must be at least 2 characters.';
      } else if (!lastNamePattern.test(ln)) {
        e.last_name = 'Last name must contain only letters and single spaces between names.';
      }
    }

    // mobile: optional, if provided must be valid
    if (form.mobile) {
      const m = form.mobile.trim();
      if (m.length < 10) {
        e.mobile = 'Mobile must be at least 10 digits.';
      } else if (!mobilePattern.test(m)) {
        e.mobile = 'Mobile must start with 6, 7, 8, or 9 and be exactly 10 digits.';
      }
    }

    // email: optional, if provided must be valid
    if (form.email) {
      const em = form.email.trim();
      if (!emailPattern.test(em)) {
        e.email = 'Email must be valid.';
      }
    }

    // nickname: optional, but must be a string if provided (already ensured)

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        first_name: form.first_name.trim(),
        ...(form.last_name ? { last_name: form.last_name.trim() } : {}),
        ...(form.mobile ? { mobile: form.mobile.trim() } : {}),
        ...(form.email ? { email: form.email.trim() } : {}),
        ...(form.nickname ? { nickname: form.nickname.trim() } : {}),
      };
      const res = await client.post('/persons/create', payload);
      if (res?.data?.success) {
        Alert.alert('Success', 'Person created successfully');
        setForm({ first_name: '', last_name: '', mobile: '', email: '', nickname: '' });
        setErrors({});
        setShowAddModal(false);
        await fetchPeople();
      } else {
        const msg = res?.data?.message || 'Failed to create person';
        Alert.alert('Error', msg);
      }
    } catch (err) {
      const msg = err?.response?.data?.message || 'An error occurred while creating the person.';
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPeople();
    setRefreshing(false);
  };

  return (
    <View style={{ flex: 1 }}>
      {loading && people.length === 0 ? (
        <View style={{ padding: 16 }}>
          <ActivityIndicator />
        </View>
      ) : null}
      <FlatList
        data={people}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => navigation.navigate('PersonDetail', { id: item.id })} activeOpacity={0.85}>
            <View style={{
              backgroundColor: '#fff',
              marginHorizontal: 16,
              marginVertical: 8,
              borderRadius: 12,
              padding: 16,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 6,
              elevation: 2,
              borderWidth: 1,
              borderColor: '#f0f0f0',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#222', marginBottom: 2 }}>
                  {item.first_name} {item.last_name}
                </Text>
                {item.nickname ? (
                  <Text style={{ fontSize: 14, color: '#007bff', marginBottom: 2 }}>
                    @{item.nickname}
                  </Text>
                ) : null}
                {item.email ? (
                  <Text style={{ fontSize: 14, color: '#555', marginBottom: 2 }}>{item.email}</Text>
                ) : null}
                {item.mobile ? (
                  <Text style={{ fontSize: 14, color: '#555' }}>{item.mobile}</Text>
                ) : null}
              </View>
              <View style={{ marginLeft: 12, alignItems: 'flex-end', minWidth: 70 }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: (item.debt_amount ?? 0) >= 0 ? '#28a745' : '#dc3545' }}>
                  {(parseFloat(item.debt_amount) ?? 0).toFixed(2)}
                </Text>
                <Text style={{ fontSize: 12, color: '#888' }}>Debt</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => null}
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />

      {/* Floating Add Button */}
      <TouchableOpacity
        onPress={() => setShowAddModal(true)}
        style={{ position: 'absolute', right: 24, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#007bff', alignItems: 'center', justifyContent: 'center',
          shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 5 }}
        accessibilityLabel="Add Person"
        accessibilityRole="button"
      >
        <Text style={{ color: '#fff', fontSize: 28, lineHeight: 30 }}>+</Text>
      </TouchableOpacity>

      {/* Add Person Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>
            <View style={{ backgroundColor: '#fff', padding: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
              <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 12 }}>Add Person</Text>

              <TextInput
                placeholder="First Name*"
                value={form.first_name}
                onChangeText={(t) => onChange('first_name', t)}
                autoCapitalize="words"
                style={{ borderWidth: 1, borderColor: errors.first_name ? 'red' : '#ccc', borderRadius: 8, padding: 12, marginBottom: 6, backgroundColor: '#fff', color: '#000' }}
                placeholderTextColor="#888"
              />
            {errors.first_name ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.first_name}</Text> : null}

            <TextInput
              placeholder="Last Name"
              value={form.last_name}
              onChangeText={(t) => onChange('last_name', t)}
              autoCapitalize="words"
              style={{ borderWidth: 1, borderColor: errors.last_name ? 'red' : '#ccc', borderRadius: 8, padding: 12, marginBottom: 6, backgroundColor: '#fff', color: '#000' }}
              placeholderTextColor="#888"
            />
            {errors.last_name ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.last_name}</Text> : null}

            <TextInput
              placeholder="Mobile"
              value={form.mobile}
              onChangeText={(t) => onChange('mobile', t.replace(/[^0-9]/g, ''))}
              keyboardType="phone-pad"
              maxLength={10}
              style={{ borderWidth: 1, borderColor: errors.mobile ? 'red' : '#ccc', borderRadius: 8, padding: 12, marginBottom: 6, backgroundColor: '#fff', color: '#000' }}
              placeholderTextColor="#888"
            />
            {errors.mobile ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.mobile}</Text> : null}

            <TextInput
              placeholder="Email"
              value={form.email}
              onChangeText={(t) => onChange('email', t)}
              keyboardType="email-address"
              autoCapitalize="none"
              style={{ borderWidth: 1, borderColor: errors.email ? 'red' : '#ccc', borderRadius: 8, padding: 12, marginBottom: 6, backgroundColor: '#fff', color: '#000' }}
              placeholderTextColor="#888"
            />
            {errors.email ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.email}</Text> : null}

            <TextInput
              placeholder="Nickname"
              value={form.nickname}
              onChangeText={(t) => onChange('nickname', t)}
              autoCapitalize="words"
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12, backgroundColor: '#fff', color: '#000' }}
              placeholderTextColor="#888"
            />

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity onPress={() => setShowAddModal(false)} disabled={submitting} style={{ flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ccc', alignItems: 'center' }}>
                <Text style={{ fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={submit} disabled={submitting} style={{ flex: 1, backgroundColor: submitting ? '#aaa' : '#007bff', padding: 12, borderRadius: 8, alignItems: 'center' }}>
                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '600' }}>Create</Text>}
              </TouchableOpacity>
            </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
