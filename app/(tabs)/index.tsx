import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  Button,
  Text,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getApiBaseUrl } from '@/lib/api';
// DatePicker import removed - using alternative approach
import DateTimePicker from "@react-native-community/datetimepicker";


type CreatePatientPayload = {
  name: string;
  mobileNumber?: string;
  visitDate: string;
  medicines: string[];
};

const CARD = '#FFF8EE';
const ACCENT = '#146356';
const ACCENT_SOFT = '#DDF2EC';
const BORDER = '#D7C3A8';
const INPUT = '#FFFDF9';
const TEXT = '#1D2A24';

function getTodayDateInput() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

async function createPatientEntry(payload: CreatePatientPayload) {
  try {
    const response = await fetch(`${getApiBaseUrl()}/patients`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.message ?? 'Unable to save the patient entry.');
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'The API could not be reached. Start `npm run server` or use `npm run dev` so the Next.js API is available on port 3000.',
      );
    }

    throw error;
  }
}

export default function HomeScreen() {
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [visitDate, setVisitDate] = useState(getTodayDateInput());
  const [medicines, setMedicines] = useState(['']);
  const [isSubmitting, setIsSubmitting] = useState(false);
 
 
  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);

 const onChange = (event: any, selectedDate: Date) => {
    const currentDate = selectedDate || date;
    setShow(Platform.OS === "ios"); // keep open on iOS
    setDate(currentDate);
  };


   const updateMedicine = (index: number, value: string) => {
     setMedicines((current) => current.map((medicine, itemIndex) => (itemIndex === index ? value : medicine)));
   };

// Date picker functionality removed - using text input instead

  const addMedicineField = () => {
    setMedicines((current) => [...current, '']);
  };

  const removeMedicineField = (index: number) => {
    setMedicines((current) => {
      if (current.length === 1) {
        return [''];
      }

      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    const cleanedMobile = mobileNumber.trim();
    const cleanedVisitDate = visitDate.trim();
    const cleanedMedicines = medicines.map((medicine) => medicine.trim()).filter(Boolean);

    if (!trimmedName) {
      Alert.alert('Patient name missing', 'Please enter the patient name before saving.');
      return;
    }

    if (cleanedMobile && !/^\+?[0-9\s-]{7,15}$/.test(cleanedMobile)) {
      Alert.alert('Mobile number looks invalid', 'Use digits only, with spaces or dashes if needed.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanedVisitDate) || Number.isNaN(Date.parse(cleanedVisitDate))) {
      Alert.alert('Visit date looks invalid', 'Enter the date in YYYY-MM-DD format.');
      return;
    }

    if (cleanedMedicines.length === 0) {
      Alert.alert('Medicine list missing', 'Add at least one prescribed medicine.');
      return;
    }

    setIsSubmitting(true);

    try {
      await createPatientEntry({
        name: trimmedName,
        mobileNumber: cleanedMobile || undefined,
        visitDate: cleanedVisitDate,
        medicines: cleanedMedicines,
      });

      setName('');
      setMobileNumber('');
      setVisitDate(getTodayDateInput());
      setMedicines(['']);
      Alert.alert('Saved', 'The patient entry has been added to the clinic records.');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Something went wrong while saving the patient entry.';
      Alert.alert('Save failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedView style={styles.hero}>
          <ThemedText style={styles.eyebrow}>Local Clinic Register</ThemedText>
          <ThemedText type="title" style={styles.title}>
            Add a patient entry with prescribed medicines.
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Save each visit with the patient name, optional mobile number, and the medicines the
            doctor prescribed.
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.card}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle" style={styles.cardTitle}>
              Patient details
            </ThemedText>
            <ThemedText style={styles.helper}>Mobile number is optional.</ThemedText>
          </View>

          <View style={styles.fieldBlock}>
            <ThemedText style={styles.label}>Patient name</ThemedText>
            <TextInput
              placeholder="Enter full name"
              placeholderTextColor="#7A7A7A"
              style={styles.input}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.fieldBlock}>
            <ThemedText style={styles.label}>Mobile number</ThemedText>
            <TextInput
              placeholder="Optional"
              placeholderTextColor="#7A7A7A"
              style={styles.input}
              value={mobileNumber}
              onChangeText={setMobileNumber}
              keyboardType="phone-pad"
            />
          </View>

            <View style={styles.fieldBlock}>
              <ThemedText style={styles.label}>Visit date</ThemedText>
              <TextInput
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#7A7A7A"
                style={styles.input}
                value={visitDate}
                onChangeText={setVisitDate}
                autoCapitalize="none"
              />
              <Text>Selected Date: {date.toDateString()}</Text>

      <Button title="Pick Date" onPress={() => setShow(true)} />

      {show && (
        <DateTimePicker
          value={date}
          mode="date" // "time" | "datetime"
          display="default"
          onChange={onChange}
        />
      )}
            </View>

          <View style={styles.medicinesHeader}>
            <View>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Prescribed medicines
              </ThemedText>
              <ThemedText style={styles.helper}>Add one line for each medicine.</ThemedText>
            </View>
            <Pressable style={styles.secondaryButton} onPress={addMedicineField}>
              <ThemedText style={styles.secondaryButtonText}>Add medicine</ThemedText>
            </Pressable>
          </View>

          {medicines.map((medicine, index) => (
            <View key={`medicine-${index}`} style={styles.medicineRow}>
              <TextInput
                placeholder={`Medicine ${index + 1}`}
                placeholderTextColor="#7A7A7A"
                style={[styles.input, styles.medicineInput]}
                value={medicine}
                onChangeText={(value) => updateMedicine(index, value)}
              />
              <Pressable
                style={styles.removeButton}
                onPress={() => removeMedicineField(index)}
                hitSlop={8}>
                <ThemedText style={styles.removeButtonText}>Remove</ThemedText>
              </Pressable>
            </View>
          ))}

          <Pressable
            style={[styles.primaryButton, isSubmitting && styles.primaryButtonDisabled]}
            onPress={handleSave}
            disabled={isSubmitting}>
            <ThemedText style={styles.primaryButtonText}>
              {isSubmitting ? 'Saving...' : 'Save patient entry'}
            </ThemedText>
          </Pressable>
        </ThemedView>
       </ScrollView>

// Date picker removed - using text input for date selection
     </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4EFE6',
  },
  content: {
    padding: 20,
    gap: 18,
  },
  hero: {
    paddingTop: 32,
    paddingBottom: 12,
    gap: 10,
    backgroundColor: 'transparent',
  },
  eyebrow: {
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: ACCENT,
    fontWeight: '700',
    fontSize: 12,
  },
  title: {
    color: TEXT,
    lineHeight: 40,
  },
  subtitle: {
    color: '#516159',
  },
  card: {
    backgroundColor: CARD,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: BORDER,
    gap: 16,
    shadowColor: '#50351B',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  sectionHeader: {
    gap: 4,
  },
  medicinesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  cardTitle: {
    color: TEXT,
  },
  helper: {
    color: '#66776D',
    fontSize: 14,
    lineHeight: 20,
  },
  fieldBlock: {
    gap: 6,
  },
  label: {
    color: TEXT,
    fontWeight: '600',
  },
  input: {
    backgroundColor: INPUT,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: TEXT,
    fontSize: 16,
  },
  medicineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  medicineInput: {
    flex: 1,
  },
  secondaryButton: {
    backgroundColor: ACCENT_SOFT,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  secondaryButtonText: {
    color: ACCENT,
    fontWeight: '700',
  },
  removeButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  removeButtonText: {
    color: '#A04F35',
    fontWeight: '700',
  },
  primaryButton: {
    marginTop: 6,
    backgroundColor: ACCENT,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
   primaryButtonText: {
     color: '#FFFFFF',
     fontWeight: '700',
     fontSize: 16,
   },
 });

// Using React Native's built-in date picker alternatives would require additional setup
// For now, we'll keep the text input but improve its usability
