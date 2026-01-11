import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Modal, TextInput, ActivityIndicator, Alert, RefreshControl, Platform, ScrollView, KeyboardAvoidingView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
// Helper to format date/time for display
function formatDateTime(dt) {
  if (!dt) return '';
  try {
    const d = new Date(dt);
    return d.toLocaleString();
  } catch {
    return dt;
  }
}
import client from '../api/client';

export default function TransactionsListScreen({ navigation }) {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  // Filters
  const [filterMonth, setFilterMonth] = useState(''); // 1-12
  const [filterYear, setFilterYear] = useState('');
  const [filterType, setFilterType] = useState(''); // '', 'Sent', 'Received'
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    amount: '',
    datetime: '',
    description: '',
    payees: [], // array of { payee_id, amount }
  });
  const [errors, setErrors] = useState({});
  const [people, setPeople] = useState([]);
  const [fetchingPeople, setFetchingPeople] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [txnType, setTxnType] = useState('Sent'); // 'Sent' or 'Received'
  const [selfPerson, setSelfPerson] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  // New: android-specific time picker flow
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [tempDateAndroid, setTempDateAndroid] = useState(new Date());

  const currentYear = new Date().getFullYear();
  const years = [];
  for (let y = currentYear; y >= 2000; y -= 1) {
    years.push(String(y));
  }

  const fetchTxns = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterMonth) params.month = Number(filterMonth);
      if (filterYear) params.year = Number(filterYear);
      if (filterType) params.type = filterType;
      console.log('Fetching transactions with params:', params);
      const res = await client.get('/transactions?' + new URLSearchParams(params).toString());
      console.log('Fetched transactions response:', res?.data);
      setTxns(res?.data?.data?.transactions || []);
    } catch (e) {
      Alert.alert('Error', 'An error occurred while fetching transactions.');
      console.error('Error fetching transactions:', e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTxns();
  }, [filterMonth, filterYear, filterType]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTxns();
    setRefreshing(false);
  };

  const openAddModal = async () => {
    setShowAddModal(true);
    setFetchingPeople(true);
    try {
      const res = await client.get('/persons');
      const persons = res?.data?.data?.persons || [];
      setPeople(persons);
      const self = persons.find((p) => p.is_self);
      setSelfPerson(self);
      if (txnType === 'Sent') {
        setForm({
          amount: '',
          datetime: new Date().toISOString(),
          description: '',
          payees: [],
        });
      } else if (txnType === 'Received' && self) {
        setForm({
          amount: '',
          datetime: new Date().toISOString(),
          description: '',
          payer_id: '', // one payer
        });
      }
    } catch (e) {}
    setFetchingPeople(false);
  };

  // For Sent, total is sum of payee amounts
  // For Received, amount is entered once (for self)
  const totalAmount = txnType === 'Sent'
    ? form.payees.reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
    : Number(form.amount) || 0;

  const validate = () => {
    const e = {};
    if (!form.datetime || isNaN(Date.parse(form.datetime))) {
      e.datetime = 'Datetime must be a valid date.';
    }
    if (txnType === 'Sent') {
      if (!form.payees || !Array.isArray(form.payees) || form.payees.length === 0) {
        e.payees = 'At least one payee is required.';
      } else {
        form.payees.forEach((p, i) => {
          if (!p.payee_id) e[`payee_id_${i}`] = 'Payee is required.';
          if (!p.amount || isNaN(Number(p.amount)) || Number(p.amount) <= 0) e[`payee_amount_${i}`] = 'Amount must be positive.';
        });
      }
    } else {
      if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
        e.amount = 'Amount must be positive.';
      }
      if (!form.payer_id) {
        e.payer_id = 'Payer is required.';
      }
      if (!selfPerson) {
        e.payee = 'Self person not found.';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const setPayee = (idx, key, value) => {
    setForm((prev) => {
      const arr = [...prev.payees];
      arr[idx] = { ...arr[idx], [key]: value };
      return { ...prev, payees: arr };
    });
  };

  const addPayee = () => {
    setForm((prev) => ({ ...prev, payees: [...prev.payees, { payee_id: '', amount: '' }] }));
  };

  const removePayee = (idx) => {
    setForm((prev) => ({ ...prev, payees: prev.payees.filter((_, i) => i !== idx) }));
  };

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (txnType === 'Sent') {
        const payload = {
          amount: totalAmount,
          datetime: form.datetime,
          description: form.description,
          payees: form.payees.map((p) => ({ payee_id: Number(p.payee_id), amount: Number(p.amount) })),
        };
        const res = await client.post('/transactions/sent', payload);
        if (res?.data?.success) {
          Alert.alert('Success', 'Transaction created successfully');
          setForm({ amount: '', datetime: '', description: '', payees: [] });
          setErrors({});
          setShowAddModal(false);
          await fetchTxns();
        } else {
          const msg = res?.data?.message || 'Failed to create transaction';
          Alert.alert('Error', msg);
        }
      } else {
        const payload = {
          amount: Number(form.amount),
          datetime: form.datetime,
          description: form.description,
          payer_id: Number(form.payer_id),
        };
        const res = await client.post('/transactions/received', payload);
        if (res?.data?.success) {
          Alert.alert('Success', 'Transaction created successfully');
          setForm({ amount: '', datetime: '', description: '', payer_id: '' });
          setErrors({});
          setShowAddModal(false);
          await fetchTxns();
        } else {
          const msg = res?.data?.message || 'Failed to create transaction';
          Alert.alert('Error', msg);
        }
      }
    } catch (err) {
      const msg = err?.response?.data?.message || 'An error occurred while creating the transaction.';
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Filters */}
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, backgroundColor: '#f8f9fb' }}>
        <Text style={{ fontWeight: '600', marginBottom: 6 }}>Filters</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, marginRight: 6 }}>
            <Text style={{ fontSize: 12, color: '#555', marginBottom: 2 }}>Month</Text>
            <Picker
              selectedValue={filterMonth}
              onValueChange={(v) => setFilterMonth(v)}
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, backgroundColor: '#fff', color: '#000' }}
            >
              <Picker.Item label="All" value="" />
              <Picker.Item label="Jan" value="1" />
              <Picker.Item label="Feb" value="2" />
              <Picker.Item label="Mar" value="3" />
              <Picker.Item label="Apr" value="4" />
              <Picker.Item label="May" value="5" />
              <Picker.Item label="Jun" value="6" />
              <Picker.Item label="Jul" value="7" />
              <Picker.Item label="Aug" value="8" />
              <Picker.Item label="Sep" value="9" />
              <Picker.Item label="Oct" value="10" />
              <Picker.Item label="Nov" value="11" />
              <Picker.Item label="Dec" value="12" />
            </Picker>
          </View>
          <View style={{ flex: 1, marginHorizontal: 6 }}>
            <Text style={{ fontSize: 12, color: '#555', marginBottom: 2 }}>Year</Text>
            <Picker
              selectedValue={filterYear}
              onValueChange={(v) => setFilterYear(v)}
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, backgroundColor: '#fff', color: '#000' }}
            >
              <Picker.Item label="All" value="" />
              {years.map((y) => (
                <Picker.Item key={y} label={y} value={y} />
              ))}
            </Picker>
          </View>
          <View style={{ flex: 1, marginLeft: 6 }}>
            <Text style={{ fontSize: 12, color: '#555', marginBottom: 2 }}>Type</Text>
            <Picker
              selectedValue={filterType}
              onValueChange={(v) => setFilterType(v)}
              style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, backgroundColor: '#fff', color: '#000' }}
            >
              <Picker.Item label="All" value="" />
              <Picker.Item label="Sent" value="Sent" />
              <Picker.Item label="Received" value="Received" />
            </Picker>
          </View>
        </View>
      </View>
      <FlatList
        data={txns}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('Transaction Detail', { id: item.id })}
            style={{
              backgroundColor: '#fff',
              marginHorizontal: 16,
              marginVertical: 8,
              borderRadius: 14,
              padding: 18,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 8,
              elevation: 3,
              flexDirection: 'row',
              alignItems: 'center',
            }}
            activeOpacity={0.85}
          >
            {/* Icon/Type */}
            <View style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: item.type === 'Sent' ? '#eaf6ff' : '#eaffea',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 16,
            }}>
              <Text style={{
                fontSize: 22,
                color: item.type === 'Sent' ? '#007bff' : '#28a745',
                fontWeight: 'bold',
              }}>
                {item.type === 'Sent' ? '↑' : '↓'}
              </Text>
            </View>
            {/* Details */}
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: '#222' }}>
                  {item.type === 'Sent' ? 'Sent' : 'Received'}
                </Text>
                <Text style={{
                  fontSize: 18,
                  fontWeight: '700',
                  color: item.type === 'Sent' ? '#007bff' : '#28a745',
                }}>
                  ₹{item.amount}
                </Text>
              </View>
              <Text style={{ color: '#888', fontSize: 13, marginTop: 2 }}>
                {formatDateTime(item.datetime)}
              </Text>
              {item.description ? (
                <Text style={{ color: '#444', fontSize: 14, marginTop: 4 }} numberOfLines={2}>
                  {item.description}
                </Text>
              ) : null}
              {/* Parties */}
              <View style={{ flexDirection: 'row', marginTop: 6, alignItems: 'center' }}>
                {item.type === 'Sent' ? (
                  <>
                    <Text style={{ color: '#555', fontSize: 13 }}>To: </Text>
                    {item.payees && item.payees.length > 0 ? (
                      <Text style={{ color: '#007bff', fontSize: 13, fontWeight: '600' }}>
                        {item.payees.map((p) => p.payee_name).join(', ')}
                      </Text>
                    ) : (
                      <Text style={{ color: '#aaa', fontSize: 13 }}>N/A</Text>
                    )}
                  </>
                ) : (
                  <>
                    <Text style={{ color: '#555', fontSize: 13 }}>From: </Text>
                    {item.payer.first_name ? (
                      <Text style={{ color: '#28a745', fontSize: 13, fontWeight: '600' }}>{item.payer.first_name} {item.payer.last_name}</Text>
                    ) : (
                      <Text style={{ color: '#aaa', fontSize: 13 }}>N/A</Text>
                    )}
                  </>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />
      {/* Floating Add Button */}
      <TouchableOpacity
        onPress={openAddModal}
        style={{ position: 'absolute', right: 24, bottom: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#007bff', alignItems: 'center', justifyContent: 'center',
          shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 5 }}
        accessibilityLabel="Add Transaction"
        accessibilityRole="button"
      >
        <Text style={{ color: '#fff', fontSize: 28, lineHeight: 30 }}>+</Text>
      </TouchableOpacity>
      {/* Add Transaction Modal */}
      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>
            <View style={{ backgroundColor: '#fff', padding: 16, borderTopLeftRadius: 16, borderTopRightRadius: 16, maxHeight: '90%' }}>
              <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
              <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 12 }}>Add Transaction</Text>
              <View style={{ flexDirection: 'row', marginBottom: 12 }}>
                <TouchableOpacity onPress={() => setTxnType('Sent')} style={{ flex: 1, backgroundColor: txnType === 'Sent' ? '#007bff' : '#eee', padding: 10, borderRadius: 8, alignItems: 'center', marginRight: 4 }}>
                  <Text style={{ color: txnType === 'Sent' ? '#fff' : '#222', fontWeight: '600' }}>Sent</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setTxnType('Received')} style={{ flex: 1, backgroundColor: txnType === 'Received' ? '#007bff' : '#eee', padding: 10, borderRadius: 8, alignItems: 'center', marginLeft: 4 }}>
                  <Text style={{ color: txnType === 'Received' ? '#fff' : '#222', fontWeight: '600' }}>Received</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                onPress={() => {
                  if (Platform.OS === 'android') {
                    setShowDatePicker(true);
                  } else {
                    setShowDatePicker(true);
                  }
                }}
                style={{ borderWidth: 1, borderColor: errors.datetime ? 'red' : '#ccc', borderRadius: 8, padding: 12, marginBottom: 6 }}
                accessibilityRole="button"
              >
                <Text style={{ color: form.datetime ? '#222' : '#aaa' }}>
                  {form.datetime ? formatDateTime(form.datetime) : 'Select date & time'}
                </Text>
              </TouchableOpacity>
              {/* iOS: single inline datetime picker */}
              {showDatePicker && Platform.OS === 'ios' && (
                <DateTimePicker
                  value={form.datetime ? new Date(form.datetime) : new Date()}
                  mode="datetime"
                  display="inline"
                  onChange={(event, selectedDate) => {
                    if (selectedDate) {
                      onChange('datetime', selectedDate.toISOString());
                    }
                  }}
                />
              )}
              {/* Android: two-step date then time pickers */}
              {showDatePicker && Platform.OS === 'android' && !showTimePicker && (
                <DateTimePicker
                  value={form.datetime ? new Date(form.datetime) : new Date()}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => {
                    if (event.type === 'set' && selectedDate) {
                      setTempDateAndroid(selectedDate);
                      setShowDatePicker(false);
                      setShowTimePicker(true);
                    } else {
                      setShowDatePicker(false);
                    }
                  }}
                />
              )}
              {showTimePicker && Platform.OS === 'android' && (
                <DateTimePicker
                  value={tempDateAndroid}
                  mode="time"
                  display="default"
                  onChange={(event, selectedDate) => {
                    if (event.type === 'set' && selectedDate) {
                      const finalDate = new Date(tempDateAndroid);
                      finalDate.setHours(selectedDate.getHours());
                      finalDate.setMinutes(selectedDate.getMinutes());
                      finalDate.setSeconds(selectedDate.getSeconds());
                      onChange('datetime', finalDate.toISOString());
                    }
                    setShowTimePicker(false);
                  }}
                />
              )}
              {errors.datetime ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.datetime}</Text> : null}
              <TextInput
                placeholder="Description"
                value={form.description}
                onChangeText={(t) => onChange('description', t)}
                style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 6, backgroundColor: '#fff', color: '#000' }}
                placeholderTextColor="#888"
                maxLength={255}
              />
              {txnType === 'Sent' ? (
                <>
                  <Text style={{ fontWeight: '600', marginTop: 8, marginBottom: 4 }}>Payees (Not Self)</Text>
                  {errors.payees ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.payees}</Text> : null}
                  {form.payees.map((p, idx) => (
                    <View key={idx} style={{
                      flexDirection: 'row',
                      alignItems: 'flex-end',
                      marginBottom: 12,
                      backgroundColor: '#f7fafd',
                      borderRadius: 10,
                      padding: 10,
                      borderWidth: 1,
                      borderColor: errors[`payee_id_${idx}`] || errors[`payee_amount_${idx}`] ? 'red' : '#e3eaf2',
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.04,
                      shadowRadius: 2,
                      elevation: 1,
                      flexDirection: 'column',
                      gap: 0,
                    }}>
                      <View style={{ width: '100%' }}>
                        <Text style={{ fontSize: 13, color: '#555', marginBottom: 4 }}>Payee</Text>
                        <View style={{ borderWidth: 1, borderColor: errors[`payee_id_${idx}`] ? 'red' : '#ccc', borderRadius: 8, marginBottom: 8, backgroundColor: '#fff', paddingLeft: 8 }}>
                          <Picker
                            selectedValue={p.payee_id}
                            onValueChange={(v) => setPayee(idx, 'payee_id', v)}
                            enabled={!fetchingPeople}
                            style={{ fontSize: 15, paddingLeft: 8, width: '100%', color: '#000' }}
                            itemStyle={{ fontSize: 15, color: '#000' }}
                          >
                            <Picker.Item label="Select payee" value="" />
                            {people.filter((person) => !person.is_self).map((person) => (
                              <Picker.Item key={person.id} label={`${person.first_name} ${person.last_name || ""}`} value={person.id} />
                            ))}
                          </Picker>
                        </View>
                        {errors[`payee_id_${idx}`] ? <Text style={{ color: 'red', marginBottom: 2 }}>{errors[`payee_id_${idx}`]}</Text> : null}
                      </View>
                      <View style={{ width: '100%' }}>
                        <Text style={{ fontSize: 13, color: '#555', marginBottom: 4 }}>Amount</Text>
                        <TextInput
                          value={p.amount}
                          onChangeText={(t) => setPayee(idx, 'amount', t.replace(/[^0-9.]/g, ''))}
                          keyboardType="decimal-pad"
                          style={{ borderWidth: 1, borderColor: errors[`payee_amount_${idx}`] ? 'red' : '#ccc', borderRadius: 8, padding: 10, backgroundColor: '#fff', marginBottom: 2, height: 44, minHeight: 44, textAlignVertical: 'center', width: '100%', color: '#000' }}
                          placeholder="Amount"
                          placeholderTextColor="#888"
                        />
                        {errors[`payee_amount_${idx}`] ? <Text style={{ color: 'red', marginBottom: 2 }}>{errors[`payee_amount_${idx}`]}</Text> : null}
                      </View>
                      <TouchableOpacity onPress={() => removePayee(idx)} style={{ marginLeft: 0, marginTop: 8, padding: 8, alignSelf: 'flex-end' }}>
                        <Text style={{ color: '#d00', fontWeight: 'bold', fontSize: 18 }}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                  <TouchableOpacity onPress={addPayee} style={{ marginVertical: 8, alignSelf: 'flex-start' }}>
                    <Text style={{ color: '#007bff', fontWeight: '600', fontSize: 15 }}>+ Add Payee</Text>
                  </TouchableOpacity>
                  <Text style={{ fontWeight: '600', marginTop: 8 }}>Total Amount: {totalAmount}</Text>
                </>
              ) : null}
              {txnType === 'Received' && selfPerson ? (
                <>
                  <Text style={{ fontWeight: '600', marginTop: 8, marginBottom: 4 }}>Payer (Not Self)</Text>
                  <View style={{ borderWidth: 1, borderColor: errors.payer_id ? 'red' : '#ccc', borderRadius: 8, marginBottom: 6, backgroundColor: '#fff', paddingLeft: 8 }}>
                    <Picker
                      selectedValue={form.payer_id}
                      onValueChange={(v) => onChange('payer_id', v)}
                      enabled={!fetchingPeople}
                      style={{ color: '#000' }}
                    >
                      <Picker.Item label="Select payer" value="" />
                      {people.filter((person) => !person.is_self).map((person) => (
                        <Picker.Item key={person.id} label={`${person.first_name} ${person.last_name}`} value={person.id} />
                      ))}
                    </Picker>
                  </View>
                  {errors.payer_id ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.payer_id}</Text> : null}
                  <Text style={{ fontWeight: '600', marginTop: 8, marginBottom: 4 }}>Payee (Self)</Text>
                  <Text style={{ marginBottom: 4 }}>{selfPerson.first_name} {selfPerson.last_name}</Text>
                  <TextInput
                    placeholder="Amount*"
                    value={form.amount}
                    onChangeText={(t) => onChange('amount', t.replace(/[^0-9.]/g, ''))}
                    keyboardType="decimal-pad"
                    style={{ borderWidth: 1, borderColor: errors.amount ? 'red' : '#ccc', borderRadius: 8, padding: 12, marginBottom: 6, backgroundColor: '#fff', color: '#000' }}
                    placeholderTextColor="#888"
                  />
                  {errors.amount ? <Text style={{ color: 'red', marginBottom: 8 }}>{errors.amount}</Text> : null}
                </>
              ) : null}
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                <TouchableOpacity onPress={() => setShowAddModal(false)} disabled={submitting} style={{ flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ccc', alignItems: 'center' }}>
                  <Text style={{ fontWeight: '600' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={submit} disabled={submitting} style={{ flex: 1, backgroundColor: submitting ? '#aaa' : '#007bff', padding: 12, borderRadius: 8, alignItems: 'center' }}>
                  {submitting ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '600' }}>Create</Text>}
                </TouchableOpacity>
              </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
