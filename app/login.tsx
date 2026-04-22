import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { loginUser } from '@/lib/auth';

export default function LoginScreen() {
  const { signIn, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    router.replace('/(tabs)');
  }

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Alert.alert('Missing details', 'Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { token } = await loginUser(cleanEmail, password);
      await signIn(token);
      router.replace('/(tabs)');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to login.';
      Alert.alert('Login failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <ThemedView style={styles.card}>
        <ThemedText type="title" style={styles.title}>
          Login
        </ThemedText>
        <ThemedText style={styles.subtitle}>Sign in to continue using the app.</ThemedText>

        <View style={styles.fieldWrap}>
          <ThemedText style={styles.label}>Email</ThemedText>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
            placeholderTextColor="#7A7A7A"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.fieldWrap}>
          <ThemedText style={styles.label}>Password</ThemedText>
          <TextInput
            secureTextEntry
            placeholder="Enter password"
            placeholderTextColor="#7A7A7A"
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <Pressable style={[styles.button, isSubmitting && styles.buttonDisabled]} onPress={handleLogin} disabled={isSubmitting}>
          <ThemedText style={styles.buttonText}>{isSubmitting ? 'Logging in...' : 'Login'}</ThemedText>
        </Pressable>

        <Link href="/signup" asChild>
          <Pressable style={styles.linkButton}>
            <ThemedText style={styles.linkText}>No account? Create one</ThemedText>
          </Pressable>
        </Link>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4EFE6',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D7C3A8',
    backgroundColor: '#FFF8EE',
    padding: 18,
    gap: 12,
  },
  title: {
    color: '#1D2A24',
  },
  subtitle: {
    color: '#516159',
  },
  fieldWrap: {
    gap: 6,
  },
  label: {
    color: '#1D2A24',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#FFFDF9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D7C3A8',
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: '#1D2A24',
    fontSize: 16,
  },
  button: {
    marginTop: 4,
    borderRadius: 14,
    backgroundColor: '#146356',
    alignItems: 'center',
    paddingVertical: 14,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  linkButton: {
    paddingVertical: 4,
    alignItems: 'center',
  },
  linkText: {
    color: '#146356',
    fontWeight: '700',
  },
});
