import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AdminButton from '../components/AdminButton';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../constants/colors';
import { propertyService } from '../services/api';

const PropertiesScreen = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all'); // 'all', 'pending', 'approved', 'blocked'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    if (properties.length === 0) {
      fetchProperties();
    }
  }, []);

  const fetchProperties = async () => {
    try {
      const response = await propertyService.getProperties();
      setProperties(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch properties');
    } finally {
      setLoading(false);
    }
  };

  const handleStatus = (id, newStatus) => {
    const updateProp = async () => {
      // Optimistic Update
      const oldProperties = [...properties];
      setProperties(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));

      try {
        await propertyService.updatePropertyStatus(id, newStatus);
      } catch (error) {
        Alert.alert('Error', 'Failed to update property');
        setProperties(oldProperties); // Revert
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Confirm ${newStatus}?`)) updateProp();
    } else {
      const actionMap = { 'approved': 'Approve', 'rejected': 'Reject', 'blocked': 'Block' };
      Alert.alert(`Confirm ${actionMap[newStatus] || 'Update'}`, `Are you sure?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Confirm', onPress: updateProp }]);
    }
  };

  const toggleSelection = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBatchAction = (action) => {
    // action: 'approve', 'reject', 'block', 'unblock'
    // Map action to status
    let newStatus = '';
    let validPreviousStatuses = [];

    switch (action) {
      case 'approve':
        newStatus = 'approved';
        validPreviousStatuses = ['pending', 'blocked', 'rejected'];
        break;
      case 'reject':
        newStatus = 'rejected';
        validPreviousStatuses = ['pending'];
        break;
      case 'block':
        newStatus = 'blocked';
        validPreviousStatuses = ['approved'];
        break;
      default: return;
    }

    const targets = properties.filter(p => selectedIds.includes(p.id));
    const propsToUpdate = targets.filter(p => validPreviousStatuses.includes(p.status));

    if (propsToUpdate.length === 0) {
      Alert.alert('Info', `No properties eligible to be ${action}ed.`);
      return;
    }

    const performBatchUpdate = async () => {
      // Optimistic Update
      setProperties(prev => prev.map(p => selectedIds.includes(p.id) && validPreviousStatuses.includes(p.status) ? { ...p, status: newStatus } : p));
      setSelectedIds([]);

      try {
        await Promise.all(propsToUpdate.map(p => propertyService.updatePropertyStatus(p.id, newStatus)));
      } catch (error) {
        Alert.alert('Error', 'Failed to update some properties');
        fetchProperties();
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Confirm ${action} ${propsToUpdate.length} selected properties?`)) {
        performBatchUpdate();
      }
    } else {
      Alert.alert(
        `Confirm Batch ${action.charAt(0).toUpperCase() + action.slice(1)}`,
        `Are you sure you want to ${action} ${propsToUpdate.length} properties?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Yes', onPress: performBatchUpdate }
        ]
      );
    }
  };

  const filteredProperties = properties.filter(p => {
    const matchesFilter = selectedFilter === 'all' ? true : p.status === selectedFilter;
    const matchesSearch = (p.title || '').toLowerCase().includes((searchQuery || '').toLowerCase());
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
              <Text style={styles.title}>{item.title}</Text>
              <StatusBadge status={item.status} />
            </View>

            <View style={styles.detailsRow}>
              <Text style={styles.price}>
                <Ionicons name="cash-outline" size={14} color={colors.primary} /> ₹{Number(item.price).toLocaleString()}
              </Text>
              <Text style={styles.location}>
                <Ionicons name="location-outline" size={14} color={colors.textSecondary} /> {item.location}
              </Text>
            </View>

            <View style={styles.actions}>
              {item.status === 'pending' && (
                <>
                  <AdminButton title="Approve" type="success" onPress={() => handleStatus(item.id, 'approved')} style={styles.btn} />
                  <View style={{ width: 10 }} />
                  <AdminButton title="Reject" type="danger" onPress={() => handleStatus(item.id, 'rejected')} style={styles.btn} />
                </>
              )}

              {item.status === 'approved' && (
                <AdminButton title="Block Listing" type="danger" onPress={() => handleStatus(item.id, 'blocked')} style={styles.btn} />
              )}

              {item.status === 'blocked' && (
                <AdminButton title="Unblock" type="warning" onPress={() => handleStatus(item.id, 'approved')} style={styles.btn} />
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
          placeholder="Search by title..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <View style={styles.filterContainer}>
          {['all', 'pending', 'approved', 'blocked'].map(filter => (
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
        data={filteredProperties}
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
            {/* Dynamically show buttons based on potential actions? Or just show all? */}
            {/* Showing commonly used ones */}
            <AdminButton title="Approve" type="success" onPress={() => handleBatchAction('approve')} style={styles.batchBtn} />
            <View style={{ width: 8 }} />
            <AdminButton title="Reject" type="danger" onPress={() => handleBatchAction('reject')} style={styles.batchBtn} />
            <View style={{ width: 8 }} />
            <AdminButton title="Block" type="warning" onPress={() => handleBatchAction('block')} style={styles.batchBtn} />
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
  title: { fontSize: 18, fontWeight: 'bold', color: colors.text },
  detailsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  location: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
  btn: { paddingVertical: 6, paddingHorizontal: 12, minWidth: 'auto' },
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
    paddingHorizontal: 10,
    minWidth: 60,
  }
});

export default PropertiesScreen;