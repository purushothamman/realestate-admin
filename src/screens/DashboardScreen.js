import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/colors';
import { authService, builderService, propertyService, userService } from '../services/api';

const StatsCard = ({ label, count, color }) => (
  <View style={[styles.statsCard, { borderLeftColor: color }]}>
    <Text style={styles.statsCount}>{count}</Text>
    <Text style={styles.statsLabel}>{label}</Text>
  </View>
);

const DashboardCard = ({ title, subtitle, onPress, color }) => (
  <Pressable style={[styles.card, { borderLeftColor: color }]} onPress={onPress}>
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={styles.cardSubtitle}>{subtitle}</Text>
  </Pressable>
);

const DashboardScreen = ({ navigation }) => {
  const [stats, setStats] = useState({ clients: 0, agents: 0, builders: 0, properties: 0 });

  useFocusEffect(
    useCallback(() => {
      const fetchStats = async () => {
        try {
          const [usersRes, buildersRes, propertiesRes] = await Promise.all([
            userService.getUsers(),
            builderService.getBuilders(),
            propertyService.getProperties()
          ]);

          const clients = usersRes.data.filter(u => u.role === 'client').length;
          const agents = usersRes.data.filter(u => u.role === 'agent').length;
          const builders = buildersRes.data.length;
          const properties = propertiesRes.data.length;

          setStats({ clients, agents, builders, properties });
        } catch (error) {
          console.error("Failed to fetch dashboard stats", error);
        }
      };

      fetchStats();
    }, [])
  );

  const handleLogout = async () => {
    try {
      await authService.logout();
      // Reset navigation stack and navigate to Login
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to logout');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Dashboard</Text>
        <Pressable onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color={colors.danger} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <StatsCard label="Total Clients" count={stats.clients} color="#4CAF50" />
          <StatsCard label="Total Agents" count={stats.agents} color="#2196F3" />
        </View>
        <View style={styles.statsRow}>
          <StatsCard label="Total Builders" count={stats.builders} color="#FF9800" />
          <StatsCard label="Total Properties" count={stats.properties} color="#9C27B0" />
        </View>
      </View>

      <Text style={styles.subHeader}>Select a module to manage</Text>

      <DashboardCard
        title="Users Management"
        subtitle="View clients, update status"
        color={colors.primary}
        onPress={() => navigation.navigate('Users')}
      />

      <DashboardCard
        title="Builders Management"
        subtitle="KYC approvals, suspension"
        color={colors.info}
        onPress={() => navigation.navigate('Builders')}
      />

      <DashboardCard
        title="Properties Moderation"
        subtitle="Approve/Reject listings"
        color={colors.warning}
        onPress={() => navigation.navigate('Properties')}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 4,
  },
  logoutText: {
    color: colors.danger,
    fontWeight: '600',
    fontSize: 16,
  },
  statsGrid: {
    marginBottom: 30,
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statsCard: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 5,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  statsLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  subHeader: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 16,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.white,
    padding: 20,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 6,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default DashboardScreen;