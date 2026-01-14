import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import AdminButton from '../components/AdminButton';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../constants/colors';
import { propertyService } from '../services/api';

const PropertiesScreen = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all'); // 'all', 'pending', 'approved', 'blocked'
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredProperties = properties.filter(p => {
    const matchesFilter = selectedFilter === 'all' ? true : p.status === selectedFilter;
    const matchesSearch = (p.title || '').toLowerCase().includes((searchQuery || '').toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.title}>{item.title}</Text>
        <StatusBadge status={item.status} />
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
  );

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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: 'bold', color: colors.text },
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
  }
});

export default PropertiesScreen;