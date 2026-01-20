import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AdminButton from '../components/AdminButton';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../constants/colors';
import { builderService } from '../services/api';

const BuildersScreen = () => {
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all'); // 'all', 'pending', 'approved'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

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

  const toggleSelection = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBatchAction = (action) => {
    // action: 'approve_kyc', 'reject_kyc', 'suspend', 'activate'
    const targets = builders.filter(b => selectedIds.includes(b.id));
    let buildersToUpdate = [];
    let updateFn = null;
    let newStatusOrKyc = '';

    if (action === 'approve_kyc') {
      buildersToUpdate = targets.filter(b => b.kyc_status === 'pending');
      updateFn = (id) => builderService.updateKycStatus(id, 'approved');
      newStatusOrKyc = 'approved'; // Logic for state update helper
    } else if (action === 'reject_kyc') {
      buildersToUpdate = targets.filter(b => b.kyc_status === 'pending');
      updateFn = (id) => builderService.updateKycStatus(id, 'rejected');
      newStatusOrKyc = 'rejected';
    } else if (action === 'suspend') {
      buildersToUpdate = targets.filter(b => b.status === 'active' && b.kyc_status === 'approved');
      updateFn = (id) => builderService.updateBuilderStatus(id, 'suspended');
      newStatusOrKyc = 'suspended';
    } else if (action === 'activate') {
      buildersToUpdate = targets.filter(b => b.status === 'suspended');
      updateFn = (id) => builderService.updateBuilderStatus(id, 'active');
      newStatusOrKyc = 'active';
    }

    if (buildersToUpdate.length === 0) {
      Alert.alert('Info', 'No eligible builders selected for this action.');
      return;
    }

    const performBatchUpdate = async () => {
      // Optimistic Update Logic
      // This is a bit more complex due to two different services/fields being updated
      setBuilders(prev => prev.map(b => {
        if (!selectedIds.includes(b.id)) return b;

        // Only update if it was part of the valid filter
        if (!buildersToUpdate.find(target => target.id === b.id)) return b;

        if (action === 'approve_kyc') return { ...b, kyc_status: 'approved', status: 'active' };
        if (action === 'reject_kyc') return { ...b, kyc_status: 'rejected', status: 'inactive' };
        if (action === 'suspend') return { ...b, status: 'suspended' };
        if (action === 'activate') return { ...b, status: 'active' };

        return b;
      }));
      setSelectedIds([]);

      try {
        await Promise.all(buildersToUpdate.map(b => updateFn(b.id)));
      } catch (error) {
        Alert.alert('Error', 'Failed to update some builders');
        fetchBuilders();
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Confirm batch ${action.replace('_', ' ')}?`)) performBatchUpdate();
    } else {
      Alert.alert(`Confirm Batch`, `Proceed with ${action.replace('_', ' ')}?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Yes', onPress: performBatchUpdate }]);
    }
  };

  const filteredBuilders = builders.filter(b => {
    const matchesFilter = selectedFilter === 'all' ? true : b.kyc_status === selectedFilter;
    const matchesSearch = (b.name || '').toLowerCase().includes((searchQuery || '').toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const renderItem = ({ item }) => {
    const isSelected = selectedIds.includes(item.id);
    return (
      <View style={[styles.card, isSelected && styles.selectedCard]}>
        <View style={styles.cardContent}>
          {/* Checkbox */}
          <Pressable onPress={() => toggleSelection(item.id)} style={styles.checkboxContainer}>
            <Ionicons
              name={isSelected ? "checkbox" : "square-outline"}
              size={24}
              color={isSelected ? colors.primary : colors.textSecondary}
            />
          </Pressable>

          <View style={styles.infoContainer}>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.company}>{item.name}</Text>
                <Text style={styles.email}>{item.email}</Text>
              </View>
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
        </View>
      </View>
    );
  };

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color={colors.primary} /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name..."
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
        contentContainerStyle={[
          styles.list,
          selectedIds.length > 0 && { paddingBottom: 100 }
        ]}
      />

      {/* Batch Action Bar */}
      {selectedIds.length > 0 && (
        <View style={styles.batchBar}>
          <Text style={styles.batchText}>{selectedIds.length} Selected</Text>
          <View style={styles.batchActions}>
            <AdminButton title="Approve KYC" type="success" onPress={() => handleBatchAction('approve_kyc')} style={styles.batchBtn} />
            <View style={{ width: 8 }} />
            <AdminButton title="Suspend" type="warning" onPress={() => handleBatchAction('suspend')} style={styles.batchBtn} />
            <View style={{ width: 8 }} />
            <AdminButton title="Activate" type="success" onPress={() => handleBatchAction('activate')} style={styles.batchBtn} />
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 20 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    overflow: 'hidden',
  },
  selectedCard: {
    borderColor: colors.primary,
    backgroundColor: '#F0F9FF',
  },
  cardContent: { flexDirection: 'row' },
  checkboxContainer: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: colors.surface,
  },
  infoContainer: { flex: 1, padding: 16 },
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
  },
  batchBar: {
    position: 'absolute',
    bottom: 20,
    left: 10,
    right: 10,
    backgroundColor: colors.text,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 5,
  },
  batchText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 14,
    marginRight: 10,
  },
  batchActions: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'flex-end',
  },
  batchBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    minWidth: 50,
  }
});

export default BuildersScreen;