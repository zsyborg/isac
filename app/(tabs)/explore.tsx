import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  Pressable,
  Text, // ✅ ADD
  Platform // ✅ ADD
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { getApiBaseUrl } from '@/lib/api';
// DatePicker import kept for now
import DateTimePicker from "@react-native-community/datetimepicker"; // ✅ ADD



type PatientEntry = {
  _id: string;
  name: string;
  mobileNumber?: string;
  visitDate: string;
  medicines: string[];
  createdAt: string;
};

const CARD = '#F7F2E8';
const BORDER = '#D7C3A8';
const TEXT = '#1D2A24';
const ACCENT = '#146356';

type SearchFilters = {
  name: string;
  mobile: string;
  date: string;
};

async function fetchPatientEntries(filters: SearchFilters) {
  const params = new URLSearchParams();

  if (filters.name.trim()) {
    params.set('name', filters.name.trim());
  }

  if (filters.mobile.trim()) {
    params.set('mobile', filters.mobile.trim());
  }

  if (filters.date.trim()) {
    params.set('date', filters.date.trim());
  }

  const query = params.toString();

  try {
    const response = await fetch(`${getApiBaseUrl()}/patients${query ? `?${query}` : ''}`);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(data?.message ?? 'Unable to load patient records.');
    }

    return (data?.patients ?? []) as PatientEntry[];
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'The API could not be reached. Start `npm run server` or use `npm run dev` so the Next.js API is available on port 3000.',
      );
    }

    throw error;
  }
}

function formatVisitDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export default function RecordsScreen() {
   const { signOut } = useAuth();
   const [patients, setPatients] = useState<PatientEntry[]>([]);
   const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [nameQuery, setNameQuery] = useState('');
    const [mobileQuery, setMobileQuery] = useState('');
    const [dateQuery, setDateQuery] = useState('');
const [date, setDate] = useState(new Date());
const [show, setShow] = useState(false);

const onChange = (event: any, selectedDate: Date) => {
  const currentDate = selectedDate || date;
  setShow(Platform.OS === "ios");
  setDate(currentDate);

  // ✅ Format for API query
  const formatted = new Date(
    currentDate.getTime() - currentDate.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 10);

  setDateQuery(formatted); // 🔥 THIS is what search API uses
};

  const loadPatients = useCallback(
    async (
      mode: 'initial' | 'refresh' = 'initial',
      filters?: Partial<SearchFilters>,
    ) => {
      const activeFilters = {
        name: filters?.name ?? nameQuery,
        mobile: filters?.mobile ?? mobileQuery,
        date: filters?.date ?? dateQuery,
      };

    if (mode === 'refresh') {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
        const records = await fetchPatientEntries(activeFilters);
      setPatients(records);
      setError('');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load records.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
    },
    [dateQuery, mobileQuery, nameQuery],
  );

  useFocusEffect(
    useCallback(() => {
      loadPatients();
    }, [loadPatients]),
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={() => loadPatients('refresh')} />}>
      <ThemedView style={styles.header}>
        <ThemedText style={styles.eyebrow}>Clinic Records</ThemedText>
        <ThemedText type="title" style={styles.title}>
          Patient entries
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Every saved visit appears here with contact details and prescribed medicines.
        </ThemedText>
        <Pressable
          style={styles.logoutButton}
          onPress={() => {
            void signOut();
          }}>
          <ThemedText style={styles.logoutText}>Logout</ThemedText>
        </Pressable>
      </ThemedView>

      <ThemedView style={styles.searchCard}>
         <ThemedText type="subtitle" style={styles.messageTitle}>
           Search records
         </ThemedText>
        <TextInput
          placeholder="Search by patient name"
          placeholderTextColor="#7A7A7A"
          style={styles.input}
          value={nameQuery}
          onChangeText={setNameQuery}
        />
        <TextInput
          placeholder="Search by mobile number"
          placeholderTextColor="#7A7A7A"
          style={styles.input}
          value={mobileQuery}
          onChangeText={setMobileQuery}
          keyboardType="phone-pad"
        />
        
        

<Pressable onPress={() => setShow(true)}>
  <Text style={styles.input}>
    {dateQuery || "Search by date"}
  </Text>
</Pressable>

{dateQuery ? (
  <Pressable onPress={() => setDateQuery('')}>
    <ThemedText style={{ color: '#A04F35', fontWeight: '600' }}>
      Clear Date
    </ThemedText>
  </Pressable>
) : null}

{show && (
  <DateTimePicker
    value={date}
    mode="date"
    display="default"
    onChange={onChange}
  />
)}




        <View style={styles.searchActions}>
          <Pressable style={styles.searchButton} onPress={() => loadPatients()}>
            <ThemedText style={styles.searchButtonText}>Search</ThemedText>
          </Pressable>
          <Pressable
            style={styles.clearButton}
            onPress={() => {
              setNameQuery('');
              setMobileQuery('');
              setDateQuery('');
              loadPatients('initial', { name: '', mobile: '', date: '' });
            }}>
            <ThemedText style={styles.clearButtonText}>Clear</ThemedText>
          </Pressable>
        </View>
      </ThemedView>

       {isLoading ? (
         <View style={styles.centerState}>
           <ActivityIndicator size="large" color={ACCENT} />
           <ThemedText style={styles.stateText}>Loading records...</ThemedText>
         </View>
       ) : null}

// Using text input for date selection instead of date picker due to compatibility issues

      {!isLoading && error ? (
        <ThemedView style={styles.messageCard}>
          <ThemedText type="subtitle" style={styles.messageTitle}>
            Could not load records
          </ThemedText>
          <ThemedText style={styles.messageBody}>{error}</ThemedText>
          <ThemedText style={styles.messageHint}>
            Check that the Next.js API is running and that `EXPO_PUBLIC_API_URL` points to it if
            you are using a real device.
          </ThemedText>
        </ThemedView>
      ) : null}

      {!isLoading && !error && patients.length === 0 ? (
        <ThemedView style={styles.messageCard}>
          <ThemedText type="subtitle" style={styles.messageTitle}>
            No patient entries yet
          </ThemedText>
          <ThemedText style={styles.messageBody}>
            Save the first patient from the Add Entry tab and it will appear here.
          </ThemedText>
        </ThemedView>
      ) : null}

      {!isLoading &&
        !error &&
        patients.map((patient) => (
          <ThemedView key={patient._id} style={styles.recordCard}>
            <View style={styles.recordTopRow}>
              <View style={styles.recordIdentity}>
                <ThemedText type="subtitle" style={styles.patientName}>
                  {patient.name}
                </ThemedText>
                <ThemedText style={styles.visitDate}>{formatVisitDate(patient.visitDate)}</ThemedText>
              </View>
              <View style={styles.badge}>
                <ThemedText style={styles.badgeText}>{patient.medicines.length} meds</ThemedText>
              </View>
            </View>

            <ThemedText style={styles.mobileLabel}>
              {patient.mobileNumber ? `Mobile: ${patient.mobileNumber}` : 'Mobile: not provided'}
            </ThemedText>

            <View style={styles.medicineList}>
              {patient.medicines.map((medicine, index) => (
                <View key={`${patient._id}-${medicine}-${index}`} style={styles.medicinePill}>
                  <ThemedText style={styles.medicineText}>{medicine}</ThemedText>
                </View>
              ))}
            </View>
          </ThemedView>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4EFE6',
  },
  content: {
    padding: 20,
    gap: 16,
  },
  header: {
    paddingTop: 32,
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
  logoutButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#E9E2D5',
    borderRadius: 999,
  },
  logoutText: {
    color: '#5D584F',
    fontWeight: '700',
  },
  centerState: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  stateText: {
    color: '#516159',
  },
  messageCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 24,
    padding: 18,
    gap: 8,
  },
  searchCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  messageTitle: {
    color: TEXT,
  },
  input: {
    backgroundColor: '#FFFDF9',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: TEXT,
    fontSize: 16,
  },
  searchActions: {
    flexDirection: 'row',
    gap: 10,
  },
  searchButton: {
    flex: 1,
    backgroundColor: ACCENT,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#E9E2D5',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#5D584F',
    fontWeight: '700',
  },
  messageBody: {
    color: '#516159',
  },
  messageHint: {
    color: '#6F6254',
    fontSize: 14,
    lineHeight: 20,
  },
  recordCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  recordTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  recordIdentity: {
    flex: 1,
    gap: 4,
  },
  patientName: {
    color: TEXT,
  },
  visitDate: {
    color: '#6B706C',
    fontSize: 14,
  },
  badge: {
    backgroundColor: '#E0F1EB',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  badgeText: {
    color: ACCENT,
    fontWeight: '700',
    fontSize: 13,
  },
  mobileLabel: {
    color: '#425048',
  },
  medicineList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  medicinePill: {
    backgroundColor: '#FDE7C8',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
   medicineText: {
     color: '#7C4B0D',
     fontWeight: '600',
    },
  });

// Date picker functionality removed - using text input for date selection
