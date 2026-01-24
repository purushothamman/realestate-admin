import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AdminButton from '../components/AdminButton';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../constants/colors';
import { builderService } from '../services/api';


const BuildersScreen = ({ navigation }) => {
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [accountStatusFilter, setAccountStatusFilter] = useState('all'); // 'all', 'active', 'blocked'
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchBuilders();
  }, []);

  const fetchBuilders = async () => {
    try {
      const response = await builderService.getBuilders();
      console.log('Builder data sample:', response.data[0]);
      setBuilders(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch builders');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveKyc = async (builderId) => {
    if (__DEV__) {
      console.log(`Approving KYC for builder ${builderId}`);
    }
    try {
      await builderService.approveBuilderKyc(builderId);
      await fetchBuilders();
    } catch (error) {
      if (__DEV__) {
        console.error("Error approving KYC:", error);
      }
      const msg = error.response?.data?.message || 'Failed to approve KYC';
      Alert.alert('Error', msg);
    }
  };

  const handleRejectKyc = async (builderId) => {
    if (__DEV__) {
      console.log(`Rejecting KYC for builder ${builderId}`);
    }

    const performAction = async () => {
      try {
        await builderService.rejectBuilderKyc(builderId);
        await fetchBuilders();
      } catch (error) {
        if (__DEV__) {
          console.error("Error rejecting KYC:", error);
        }
        const msg = error.response?.data?.message || 'Failed to reject KYC';
        Alert.alert('Error', msg);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure you want to reject this builder's KYC?")) {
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
        "Confirm Reject",
        "Are you sure you want to reject this builder's KYC?",
        [
          {
            text: "Cancel", style: "cancel", onPress: () => {
              if (__DEV__) {
                console.log("Alert cancelled");
              }
            }
          },
          {
            text: "Reject", style: "destructive", onPress: () => {
              if (__DEV__) {
                console.log("Alert confirmed");
              }
              performAction();
            }
          }
        ]
      );
    }
  };

  const handleBlock = async (userId) => {
    if (__DEV__) {
      console.log(`Blocking user ${userId}`);
    }

    const performAction = async () => {
      try {
        await builderService.updateUserBlockStatus(userId, true);
        await fetchBuilders();
      } catch (error) {
        if (__DEV__) {
          console.error("Error blocking user:", error);
        }
        const msg = error.response?.data?.message || 'Failed to block user';
        Alert.alert('Error', msg);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure you want to block this builder?")) {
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
        "Are you sure you want to block this builder?",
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
  };

  const handleUnblock = async (userId) => {
    if (__DEV__) {
      console.log(`Unblocking builder ${userId}`);
    }
    try {
      await builderService.updateUserBlockStatus(userId, false);
      await fetchBuilders();
    } catch (error) {
      if (__DEV__) {
        console.error("Error unblocking builder:", error);
      }
      const msg = error.response?.data?.message || 'Failed to unblock builder';
      Alert.alert('Error', msg);
    }
  };

  const filteredUsers = builders.filter(user => {
    const matchesSearch =
      (user.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.company_name || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesAccountStatus = accountStatusFilter === 'all' || (accountStatusFilter === 'active' && user.is_blocked !== 1) || (accountStatusFilter === 'blocked' && user.is_blocked === 1);

    return matchesSearch && matchesAccountStatus;
  });

  const renderItem = ({ item }) => {
    const isBlocked = item.is_blocked;
    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.infoContainer}>
            <View style={styles.header}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{item.name}</Text>
                <View style={styles.statusContainer}>
                  <StatusBadge status={isBlocked ? 'blocked' : 'active'} />
                  <StatusBadge status={item.verification_status} />
                </View>
              </View>
              <Text style={styles.email}>
                <Ionicons name="mail-outline" size={14} color={colors.textSecondary} /> {item.email}
              </Text>
              {item.company_name ? (
                <Text style={styles.company}>{item.company_name}</Text>
              ) : (
                <Text style={[styles.company, styles.placeholderText]}>No company details submitted</Text>
              )}
            </View>

            <View style={styles.actions}>
              <AdminButton
                title="View Details"
                onPress={() => navigation.navigate('BuilderDetails', { builder: item })}
                style={styles.actionButton}
              />

              <View style={{ flexDirection: 'row' }}>
                {/* CASE 1: not_submitted + not blocked → Show Block */}
                {item.verification_status === 'not_submitted' && !item.is_blocked ? (
                  <AdminButton
                    title="Block"
                    type="danger"
                    onPress={() => handleBlock(item.user_id)}
                    style={styles.actionButton}
                  />
                ) : null}

                {/* CASE 2: not_submitted + blocked → Show Unblock */}
                {item.verification_status === 'not_submitted' && item.is_blocked ? (
                  <AdminButton
                    title="Unblock"
                    type="success"
                    onPress={() => handleUnblock(item.user_id)}
                    style={styles.actionButton}
                  />
                ) : null}

                {/* CASE 3: pending + not blocked → Show Approve, Reject */}
                {item.verification_status === 'pending' && !item.is_blocked ? (
                  <>
                    <AdminButton
                      title="Approve"
                      type="success"
                      onPress={() => handleApproveKyc(item.builder_id)}
                      style={[styles.actionButton, { marginRight: 8 }]}
                    />
                    <AdminButton
                      title="Reject"
                      type="danger"
                      onPress={() => handleRejectKyc(item.builder_id)}
                      style={styles.actionButton}
                    />
                  </>
                ) : null}

                {/* CASE 4: pending + blocked → Show Unblock */}
                {item.verification_status === 'pending' && item.is_blocked ? (
                  <AdminButton
                    title="Unblock"
                    type="success"
                    onPress={() => handleUnblock(item.user_id)}
                    style={styles.actionButton}
                  />
                ) : null}

                {/* CASE 5: approved + not blocked → Show Block */}
                {item.verification_status === 'approved' && !item.is_blocked ? (
                  <AdminButton
                    title="Block"
                    type="danger"
                    onPress={() => handleBlock(item.user_id)}
                    style={styles.actionButton}
                  />
                ) : null}

                {/* CASE 6: approved + blocked → Show Unblock */}
                {item.verification_status === 'approved' && item.is_blocked ? (
                  <AdminButton
                    title="Unblock"
                    type="success"
                    onPress={() => handleUnblock(item.user_id)}
                    style={styles.actionButton}
                  />
                ) : null}

                {/* CASE 7: rejected + not blocked → Show NOTHING */}
                {/* No buttons for this case */}

                {/* CASE 8: rejected + blocked → Show Unblock (optional) */}
                {item.verification_status === 'rejected' && item.is_blocked ? (
                  <AdminButton
                    title="Unblock"
                    type="success"
                    onPress={() => handleUnblock(item.user_id)}
                    style={styles.actionButton}
                  />
                ) : null}
              </View>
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
            placeholder="Search by name, email, or company..."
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
              <Text style={styles.filterTitle}>Account Status</Text>
              <View style={styles.chipContainer}>
                {['all', 'active', 'blocked'].map(status => (
                  <Pressable
                    key={status}
                    onPress={() => setAccountStatusFilter(status)}
                    style={[
                      styles.chip,
                      accountStatusFilter === status && styles.chipActive
                    ]}
                  >
                    <Text style={[
                      styles.chipText,
                      accountStatusFilter === status && styles.chipTextActive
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
        keyExtractor={item => item.user_id.toString()}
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
  company: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  placeholderText: {
    fontStyle: 'italic',
    opacity: 0.7,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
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

export default BuildersScreen;
