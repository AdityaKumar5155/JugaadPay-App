import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, ActivityIndicator } from 'react-native';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import HomeScreen from '../screens/HomeScreen';
import PeopleListScreen from '../screens/PeopleListScreen';
import PersonDetailScreen from '../screens/PersonDetailScreen';
import TransactionsListScreen from '../screens/TransactionsListScreen';
import TransactionDetailScreen from '../screens/TransactionDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { validateToken } from '../api/auth';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider } from '../context/AuthContext';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs({ navigation }) {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Home') {
            return <Ionicons name="home" size={size} color={color} />;
          } else if (route.name === 'People') {
            return <Ionicons name="people" size={size} color={color} />;
          } else if (route.name === 'Transactions') {
            return <Ionicons name="swap-horizontal" size={size} color={color} />;
          }
          return null;
        },
        tabBarActiveTintColor: '#007bff',
        tabBarInactiveTintColor: '#888',
        headerShown: true,
        headerRight: () => (
          <Ionicons
            name="person-circle"
            size={30}
            color="#007bff"
            style={{ marginRight: 16 }}
            onPress={() => navigation.navigate('Profile')}
            accessibilityLabel="Profile"
            accessibilityRole="button"
          />
        ),
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
      <Tabs.Screen name="People" component={PeopleListScreen} options={{ title: 'People' }} />
      <Tabs.Screen name="Transactions" component={TransactionsListScreen} options={{ title: 'Transactions' }} />
    </Tabs.Navigator>
  );
}

export default function AppWithProvider() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}

function App() {
  const [initialRoute, setInitialRoute] = useState(null);
  useEffect(() => {
    (async () => {
      const valid = await validateToken();
      setInitialRoute(valid ? 'Main' : 'Welcome');
    })();
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="PersonDetail" component={PersonDetailScreen} />
        <Stack.Screen name="Transaction Detail" component={TransactionDetailScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
