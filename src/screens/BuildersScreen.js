import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import AdminButton from '../components/AdminButton';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../constants/colors';
import { builderService } from '../services/api';

const BuildersScreen = () => {
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all'); // 'all', 'pending', 'approved'
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (builders.length === 0) {
      fetchBuilders();
    }
  }, []);

  const fetchBuilders = async () => {
    try {
      const response = await builderService.getBuilders();
      setBuilders(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch builders');
    } finally {
      setLoading(false);
    }
  };

  // Admin can only make valid transitions
  const handleKycAction = (id, action) => {
    const updateKyc = async () => {
      // Optimistic Update
      const oldBuilders = [...builders];
      const newStatus = action === 'approved' ? 'active' : 'inactive';
      setBuilders(prev =>
        prev.map(b => b.id === id ? { ...b, kyc_status: action, status: newStatus } : b)
      );

      try {
        await builderService.updateKycStatus(id, action);
      } catch (error) {
        Alert.alert('Error', 'Failed to update KYC');
        setBuilders(oldBuilders); // Revert
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Confirm ${action} for this builder?`)) updateKyc();
    } else {
      Alert.alert(
        `Confirm ${action === 'approved' ? 'Approval' : 'Rejection'}`,
        `Are you sure you want to ${action} this builder's KYC?`,
        [{ text: 'Cancel', style: 'cancel' }, { text: 'Confirm', onPress: updateKyc }]
      );
    }
  };

  const handleStatusAction = (id, newStatus) => {
    const updateStatus = async () => {
      // Optimistic Update
      const oldBuilders = [...builders];
      const currentBuilder = builders.find(b => b.id === id);
      setBuilders(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));

      try {
        await builderService.updateBuilderStatus(id, newStatus);
      } catch (error) {
        Alert.alert('Error', 'Failed to update status');
        setBuilders(oldBuilders); // Revert
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Confirm ${newStatus}?`)) updateStatus();
    } else {
      Alert.alert(`Confirm ${newStatus}`, `Change status?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Confirm', onPress: updateStatus }]);
    }
  };

  const filteredBuilders = builders.filter(b => {
    const matchesFilter = selectedFilter === 'all' ? true : b.kyc_status === selectedFilter;
    const matchesSearch = (b.company_name || '').toLowerCase().includes((searchQuery || '').toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.company}>{item.company_name}</Text>
        <StatusBadge status={item.status} />
      </View>

      <Text style={styles.label}>KYC Status: <Text style={{ fontWeight: 'bold' }}>{item.kyc_status.toUpperCase()}</Text></Text>

      <View style={styles.actions}>
        {item.kyc_status === 'pending' && (
          <>
            <AdminButton title="Approve KYC" type="success" onPress={() => handleKycAction(item.id, 'approved')} style={styles.actionButton} />
            <View style={{ width: 8 }} />
            <AdminButton title="Reject KYC" type="danger" onPress={() => handleKycAction(item.id, 'rejected')} style={styles.actionButton} />
          </>
        )}

        {item.kyc_status === 'approved' && (
          item.status === 'active' ? (
            <AdminButton title="Suspend Builder" type="warning" onPress={() => handleStatusAction(item.id, 'suspended')} style={[styles.actionButton, { marginLeft: 'auto' }]} />
          ) : item.status === 'suspended' ? (
            <AdminButton title="Re-activate" type="success" onPress={() => handleStatusAction(item.id, 'active')} style={[styles.actionButton, { marginLeft: 'auto' }]} />
          ) : null
        )}
      </View>
    </View>
  );

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by company..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <View style={styles.filterContainer}>
          {['all', 'pending', 'approved'].map(filter => (
            <AdminButton
              key={filter}
              title={filter.charAt(0).toUpperCase() + filter.slice(1)}
              type={selectedFilter === filter ? 'primary' : 'secondary'}
              onPress={() => setSelectedFilter(filter)}
              style={[styles.filterBtn, selectedFilter !== filter && styles.inactiveFilter]}
            />
          ))}
        </View>
      </View>

      <FlatList
        data={filteredBuilders}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 20 },
  card: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  company: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  label: { fontSize: 14, color: colors.textSecondary, marginBottom: 12 },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    minWidth: 'auto',
  },
  headerContainer: {
    padding: 16,
    paddingBottom: 0,
    backgroundColor: colors.background,
  },
  searchInput: {
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: 8,
  },
  filterBtn: {
    minWidth: 60,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  inactiveFilter: {
    opacity: 0.6,
    backgroundColor: colors.secondary,
  }
});

export default BuildersScreen;