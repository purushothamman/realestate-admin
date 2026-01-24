import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AdminButton from '../components/AdminButton';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../constants/colors';
import { userService } from '../services/api';


const UsersScreen = ({ navigation }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all'); // 'all', 'user', 'agent'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'active', 'blocked'
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await userService.getUsers();
      setUsers(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (id, currentStatus) => {
    if (__DEV__) {
      console.log(`Toggle block for user ${id}, current status: ${currentStatus}`);
    }
    const isCurrentlyBlocked = currentStatus === 'blocked';

    const performAction = async () => {
      if (__DEV__) {
        console.log(`Performing toggle action. New blocked state will be: ${!isCurrentlyBlocked}`);
      }
      try {
        await userService.updateUserBlockStatus(id, !isCurrentlyBlocked);
        await fetchUsers();
      } catch (error) {
        if (__DEV__) {
          console.error("Error toggling user block status:", error);
        }
        const msg = error.response?.data?.message || 'Failed to update user status';
        Alert.alert('Error', msg);
      }
    };

    if (isCurrentlyBlocked) {
      if (__DEV__) {
        console.log("Unblocking user - calling performAction directly");
      }
      performAction();
    } else {
      if (__DEV__) {
        console.log("Blocking user - showing confirmation dialog");
      }

      if (Platform.OS === 'web') {
        if (window.confirm("Are you sure you want to block this user?")) {
          if (__DEV__) {
            console.log("Web confirmation accepted");
          }
          performAction();
        } else {
          if (__DEV__) {
            console.log("Web confirmation cancelled");
          }
        }
      } else {
        Alert.alert(
          "Confirm Block",
          "Are you sure you want to block this user?",
          [
            {
              text: "Cancel", style: "cancel", onPress: () => {
                if (__DEV__) {
                  console.log("Alert cancelled");
                }
              }
            },
            {
              text: "Block", style: "destructive", onPress: () => {
                if (__DEV__) {
                  console.log("Alert confirmed");
                }
                performAction();
              }
            }
          ]
        );
      }
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const renderItem = ({ item }) => {
    const isBlocked = item.status === 'blocked';
    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.infoContainer}>
            <View style={styles.header}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{item.name}</Text>
                <StatusBadge status={item.status} />
              </View>
              <Text style={styles.email}>
                <Ionicons name="mail-outline" size={14} color={colors.textSecondary} /> {item.email}
              </Text>
              <Text style={styles.role}>{item.role.toUpperCase()}</Text>
            </View>

            <View style={styles.actions}>
              <AdminButton
                title="View Details"
                onPress={() => navigation.navigate('UserDetails', { user: item })}
                style={styles.actionButton}
              />
              <AdminButton
                title={isBlocked ? 'Unblock' : 'Block'}
                type={isBlocked ? 'success' : 'danger'}
                onPress={() => handleToggleBlock(item.id, item.status)}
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
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or email..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={colors.textSecondary}
          />
          <Pressable
            onPress={() => setShowFilters(!showFilters)}
            style={[styles.filterIconButton, showFilters && styles.filterIconButtonActive]}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={showFilters ? colors.white : colors.primary}
            />
          </Pressable>
        </View>

        {showFilters && (
          <View style={styles.filterPanel}>
            <View style={styles.filterRow}>
              <Text style={styles.filterTitle}>Role</Text>
              <View style={styles.chipContainer}>
                {['all', 'user', 'agent'].map(role => (
                  <Pressable
                    key={role}
                    onPress={() => setRoleFilter(role)}
                    style={[
                      styles.chip,
                      roleFilter === role && styles.chipActive
                    ]}
                  >
                    <Text style={[
                      styles.chipText,
                      roleFilter === role && styles.chipTextActive
                    ]}>
                      {role === 'all' ? 'All' : role.charAt(0).toUpperCase() + role.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.filterRow}>
              <Text style={styles.filterTitle}>Status</Text>
              <View style={styles.chipContainer}>
                {['all', 'active', 'blocked'].map(status => (
                  <Pressable
                    key={status}
                    onPress={() => setStatusFilter(status)}
                    style={[
                      styles.chip,
                      statusFilter === status && styles.chipActive
                    ]}
                  >
                    <Text style={[
                      styles.chipText,
                      statusFilter === status && styles.chipTextActive
                    ]}>
                      {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        )}
      </View>

      <FlatList
        data={filteredUsers}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerContainer: {
    padding: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 50,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    height: '100%',
  },
  filterIconButton: {
    padding: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  filterIconButtonActive: {
    backgroundColor: colors.primary,
  },
  filterPanel: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.surface,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  filterTitle: {
    width: 60,
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textSecondary,
  },
  chipContainer: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  chipTextActive: {
    color: colors.white,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    padding: 16,
  },
  cardContent: {
    flexDirection: 'row',
  },
  infoContainer: {
    flex: 1,
  },
  header: {
    marginBottom: 12,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  email: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  role: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.surface,
    paddingTop: 12,
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    minWidth: 90,
  },
});

export default UsersScreen;