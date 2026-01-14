import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import AdminButton from '../components/AdminButton';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../constants/colors';
import { userService } from '../services/api';

const UsersScreen = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState('all'); // 'all', 'client', 'agent'
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredList = users.filter(user => {
    const matchesRole = selectedRole === 'all' ? true : user.role === selectedRole;
    const matchesSearch = (user.name || '').toLowerCase().includes((searchQuery || '').toLowerCase());
    return matchesRole && matchesSearch;
  });

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.infoRow}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.role}>{item.role.toUpperCase()}</Text>
        </View>
        <StatusBadge status={item.status} />
      </View>

      <View style={styles.actions}>
        <AdminButton
          title={item.status === 'active' ? 'Block User' : 'Unblock User'}
          type={item.status === 'active' ? 'danger' : 'success'}
          onPress={() => handleToggleStatus(item.id, item.status)}
          style={styles.actionButton}
        />
      </View>
    </View>
  );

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
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
      />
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
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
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
    paddingVertical: 8,
    paddingHorizontal: 16,
    minWidth: 80,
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

export default UsersScreen;