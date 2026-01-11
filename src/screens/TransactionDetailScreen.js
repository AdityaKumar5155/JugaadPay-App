import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import client from '../api/client';

function formatDateTime(dt) {
  if (!dt) return '';
  try {
    const d = new Date(dt);
    return d.toLocaleString();
  } catch {
    return dt;
  }
}

export default function TransactionDetailScreen({ route }) {
  const { id } = route.params;
  const [txn, setTxn] = useState(null);

  useEffect(() => {
    (async () => {
      const res = await client.get(`/transactions/${id}`);
      setTxn(res?.data?.data);
    })();
  }, [id]);

  if (!txn) return null;

  const isSent = txn.type === 'Sent' || txn.type === 'sent';
  const isReceived = txn.type === 'Received';

  return (
    <View style={{ flex: 1, backgroundColor: '#f6f8fa', padding: 18 }}>
      <View style={{
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 22,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
        marginTop: 24,
      }}>
        {/* Icon and Type */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <View style={{
            width: 54,
            height: 54,
            borderRadius: 27,
            backgroundColor: isSent ? '#eaf6ff' : '#eaffea',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 16,
          }}>
            <Text style={{
              fontSize: 28,
              color: isSent ? '#007bff' : '#28a745',
              fontWeight: 'bold',
            }}>
              {isSent ? '↑' : '↓'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: '700', color: '#222' }}>
              {isSent ? 'Sent' : 'Received'}
            </Text>
            <Text style={{ color: '#888', fontSize: 14, marginTop: 2 }}>{formatDateTime(txn.datetime)}</Text>
          </View>
        </View>
        {/* Amount */}
        <Text style={{ fontSize: 28, fontWeight: '800', color: isSent ? '#007bff' : '#28a745', marginBottom: 10 }}>
          ₹{txn.amount}
        </Text>
        {/* Description */}
        {txn.description ? (
          <Text style={{ color: '#444', fontSize: 16, marginBottom: 16 }}>{txn.description}</Text>
        ) : null}
        {/* Payees or Payer */}
        {isSent && Array.isArray(txn.payees) && txn.payees.length > 0 && (
          <View style={{ marginTop: 10 }}>
            <Text style={{ fontWeight: '600', fontSize: 16, marginBottom: 4 }}>Payees</Text>
            {txn.payees.map((p, idx) => (
              <View key={p.payee_id || idx} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Text style={{ color: '#007bff', fontWeight: '600', fontSize: 15 }}>
                  {p.person ? `${p.person.first_name || ''} ${p.person.last_name || ''}`.trim() : 'Payee'}
                </Text>
                <Text style={{ marginLeft: 8, color: '#555', fontSize: 15 }}>₹{p.amount}</Text>
              </View>
            ))}
          </View>
        )}
        {isReceived && txn.payer && (
          <View style={{ marginTop: 10 }}>
            <Text style={{ fontWeight: '600', fontSize: 16, marginBottom: 4 }}>Payer</Text>
            <Text style={{ color: '#28a745', fontWeight: '600', fontSize: 15 }}>{`${txn.payer.first_name || ''} ${txn.payer.last_name || ''}`.trim()}</Text>
          </View>
        )}
      </View>
    </View>
  );
}
