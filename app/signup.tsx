import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { signupUser } from '@/lib/auth';

export default function SignupScreen() {
  const { signIn, isAuthenticated } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    router.replace('/(tabs)');
  }

  const handleSignup = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      Alert.alert('Missing details', 'Name, email, and password are required.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Password too short', 'Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { token } = await signupUser(cleanName, cleanEmail, password);
      await signIn(token);
      router.replace('/(tabs)');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create account.';
      Alert.alert('Signup failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <ThemedView style={styles.card}>
        <ThemedText type="title" style={styles.title}>
          Signup
        </ThemedText>
        <ThemedText style={styles.subtitle}>Create an account to start using the app.</ThemedText>

        <View style={styles.fieldWrap}>
          <ThemedText style={styles.label}>Name</ThemedText>
          <TextInput
            placeholder="Your full name"
            placeholderTextColor="#7A7A7A"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />
        </View>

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
            placeholder="At least 6 characters"
            placeholderTextColor="#7A7A7A"
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <Pressable style={[styles.button, isSubmitting && styles.buttonDisabled]} onPress={handleSignup} disabled={isSubmitting}>
          <ThemedText style={styles.buttonText}>{isSubmitting ? 'Creating account...' : 'Create account'}</ThemedText>
        </Pressable>

        <Link href="/login" asChild>
          <Pressable style={styles.linkButton}>
            <ThemedText style={styles.linkText}>Already have an account? Login</ThemedText>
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
