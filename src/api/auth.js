import client from './client';
import * as SecureStore from 'expo-secure-store';

export async function validateToken() {
  const token = await SecureStore.getItemAsync('token');
  if (!token) return false;
  try {
    client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    await client.get('/auth/validate-token');
    return true;
  } catch (e) {
    await SecureStore.deleteItemAsync('token');
    delete client.defaults.headers.common['Authorization'];
    return false;
  }
}
