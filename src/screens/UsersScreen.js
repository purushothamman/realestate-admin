import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AdminButton from '../components/AdminButton';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../constants/colors';
import { userService } from '../services/api';

const UsersScreen = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState('all'); // 'all', 'client', 'agent'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    if (users.length === 0) {
      fetchUsers();
    }
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await userService.getUsers();
      // Keep strict scope: only client/agent
      const filteredUsers = response.data.filter(u => ['client', 'agent'].includes(u.role));
      setUsers(filteredUsers);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = (id, currentStatus) => {
    const isBlocked = currentStatus === 'blocked';
    const action = isBlocked ? 'Unblock' : 'Block';
    const newStatus = isBlocked ? 'active' : 'blocked';

    const performUpdate = async () => {
      // Optimistic Update
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));

      try {
        await userService.updateUserStatus(id, newStatus);
      } catch (error) {
        Alert.alert('Error', 'Failed to update status');
        setUsers(prev => prev.map(u => u.id === id ? { ...u, status: currentStatus } : u));
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Are you sure you want to ${action} this user?`)) {
        performUpdate();
      }
    } else {
      Alert.alert(
        `Confirm ${action}`,
        `Are you sure you want to ${action.toLowerCase()} this user?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: `Yes, ${action}`, style: isBlocked ? 'default' : 'destructive', onPress: performUpdate }
        ]
      );
    }
  };

  const toggleSelection = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBatchAction = (action) => {
    // action: 'block' or 'unblock'
    const newStatus = action === 'block' ? 'blocked' : 'active';
    const targets = users.filter(u => selectedIds.includes(u.id));

    // Filter out users who don't need update (e.g. blocking an already blocked user)
    const usersToUpdate = targets.filter(u => u.status !== newStatus);

    if (usersToUpdate.length === 0) {
      Alert.alert('Info', 'No eligible users selected for this action.');
      return;
    }

    const performBatchUpdate = async () => {
      // Optimistic Update
      setUsers(prev => prev.map(u => selectedIds.includes(u.id) ? { ...u, status: newStatus } : u));
      setSelectedIds([]); // Clear selection

      try {
        await Promise.all(usersToUpdate.map(u => userService.updateUserStatus(u.id, newStatus)));
      } catch (error) {
        Alert.alert('Error', 'Failed to update some users');
        fetchUsers(); // Revert by refetching
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Confirm ${action} ${usersToUpdate.length} selected users?`)) {
        performBatchUpdate();
      }
    } else {
      Alert.alert(
        `Confirm Batch ${action.charAt(0).toUpperCase() + action.slice(1)}`,
        `Are you sure you want to ${action} ${usersToUpdate.length} users?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Yes', style: action === 'block' ? 'destructive' : 'default', onPress: performBatchUpdate }
        ]
      );
    }
  };

  const filteredList = users.filter(user => {
    const matchesRole = selectedRole === 'all' ? true : user.role === selectedRole;
    const matchesSearch = (user.name || '').toLowerCase().includes((searchQuery || '').toLowerCase());
    return matchesRole && matchesSearch;
  });

  const renderItem = ({ item }) => {
    const isSelected = selectedIds.includes(item.id);
    return (
      <View style={[styles.card, isSelected && styles.selectedCard]}>
        <View style={styles.cardContent}>
          {/* Checkbox Area */}
          <Pressable onPress={() => toggleSelection(item.id)} style={styles.checkboxContainer}>
            <Ionicons
              name={isSelected ? "checkbox" : "square-outline"}
              size={24}
              color={isSelected ? colors.primary : colors.textSecondary}
            />
          </Pressable>

          {/* Info Area */}
          <View style={styles.infoContainer}>
            <View style={styles.infoRow}>
              <View>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.role}>{item.role.toUpperCase()}</Text>
              </View>
              <StatusBadge status={item.status} />
            </View>

            {/* Individual Action (Optional: can hide if selection active, but keeping for now) */}
            <View style={styles.actions}>
              <AdminButton
                title={item.status === 'active' ? 'Block' : 'Unblock'}
                type={item.status === 'active' ? 'danger' : 'success'}
                onPress={() => handleToggleStatus(item.id, item.status)}
                style={styles.actionButton}
              />
            </View>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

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
          {['all', 'client', 'agent'].map(role => (
            <AdminButton
              key={role}
              title={role.charAt(0).toUpperCase() + role.slice(1)}
              type={selectedRole === role ? 'primary' : 'secondary'}
              onPress={() => setSelectedRole(role)}
              style={[styles.filterBtn, selectedRole !== role && styles.inactiveFilter]}
            />
          ))}
        </View>
      </View>

      <FlatList
        data={filteredList}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={[
          styles.list,
          selectedIds.length > 0 && { paddingBottom: 100 } // Add padding for floating bar
        ]}
        keyboardShouldPersistTaps="handled"
      />

      {/* Batch Action Bar */}
      {selectedIds.length > 0 && (
        <View style={styles.batchBar}>
          <Text style={styles.batchText}>{selectedIds.length} Selected</Text>
          <View style={styles.batchActions}>
            <AdminButton
              title="Block Selected"
              type="danger"
              onPress={() => handleBatchAction('block')}
            />
            <View style={{ width: 10 }} />
            <AdminButton
              title="Unblock Selected"
              type="success"
              onPress={() => handleBatchAction('unblock')}
            />
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 20,
  },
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
  cardContent: {
    flexDirection: 'row',
  },
  checkboxContainer: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: colors.surface,
  },
  infoContainer: {
    flex: 1,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  role: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: colors.surface,
    paddingTop: 12,
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    minWidth: 70,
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
    left: 20,
    right: 20,
    backgroundColor: colors.text, // Dark background
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3.84,
  },
  batchText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  batchActions: {
    flexDirection: 'row',
  }
});

export default UsersScreen;