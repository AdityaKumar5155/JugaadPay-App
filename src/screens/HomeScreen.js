import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, ActivityIndicator, RefreshControl, ScrollView, TouchableOpacity } from 'react-native';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen({ navigation }) {
  const { isAuthenticated, loading: authLoading, logout } = useAuth();
  const [name, setName] = useState('');
  const [debt, setDebt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const loadingRef = useRef(false);

  const fetchData = async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    try {
      setLoading(true);
      setError('');
      // Fetch profile for name
      const profileRes = await client.get('/users/profile');
      const profile = profileRes?.data?.data || {};
      const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(' ') || profile.email || '';
      setName(fullName);
      setDebt(parseFloat(profile?.persons?.[0]?.debt_amount))
      // Fetch transactions to compute debt across all pages
      // ...existing code...
    } catch (e) {
      console.error(e);
      setError(e?.response?.data?.message || 'Failed to load home data');
    } finally {
      setLoading(false);
      setRefreshing(false);
      loadingRef.current = false;
    }
  };

  useEffect(()=>{
    fetchData();
  }, [])

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigation.replace('Login');
      return;
    }
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authLoading]);

  const onRefresh = useCallback(() => {
    if (loadingRef.current) return;
    setRefreshing(true);
    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f6f8fa' }}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: '#f6f8fa' }}>
        <Text style={{ color: 'red', fontSize: 16, marginBottom: 12 }}>{error}</Text>
        <TouchableOpacity onPress={fetchData} style={{ backgroundColor: '#007bff', borderRadius: 8, padding: 12, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f6f8fa', padding: 16 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#007bff"]} />}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, alignItems: 'center' }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: '#007bff', marginBottom: 10, textAlign: 'center' }}>Welcome</Text>
        <Text style={{ fontSize: 20, fontWeight: '600', marginBottom: 6, color: '#222', textAlign: 'center' }}>Hello, {name || 'User'}</Text>
        <View style={{ marginVertical: 18, width: '100%', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: '#888', marginBottom: 4 }}>Your Debt</Text>
          <Text style={{ fontSize: 32, fontWeight: 'bold', color: debt >= 0 ? '#28a745' : '#dc3545' }}>{debt.toFixed(2)}</Text>
        </View>
        <TouchableOpacity onPress={onRefresh} style={{ backgroundColor: '#007bff', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 24, alignItems: 'center', marginTop: 8 }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Refresh</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={handleLogout} style={{ backgroundColor: '#dc3545', borderRadius: 8, paddingVertical: 12, paddingHorizontal: 32, alignItems: 'center', marginTop: 32, width: '100%', maxWidth: 400 }}>
        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
