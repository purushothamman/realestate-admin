import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/colors';
import { authService, builderService, propertyService, userService } from '../services/api';

const StatsCard = ({ label, count, color, icon }) => (
  <View style={[styles.statsCard, { shadowColor: color }]}>
    <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <View>
      <Text style={styles.statsCount}>{count}</Text>
      <Text style={styles.statsLabel}>{label}</Text>
    </View>
  </View>
);

const DashboardCard = ({ title, subtitle, onPress, color, icon }) => (
  <Pressable
    style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    onPress={onPress}
  >
    <View style={[styles.cardIcon, { backgroundColor: color + '15' }]}>
      <Ionicons name={icon} size={28} color={color} />
    </View>
    <View style={styles.cardContent}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSubtitle}>{subtitle}</Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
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

          const clients = usersRes.data.filter(u => u.role === 'user').length;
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
        <View>
          <Text style={styles.greeting}>Welcome, Admin</Text>
          <Text style={styles.subGreeting}>Here's your overview</Text>
        </View>
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [styles.logoutButton, pressed && styles.logoutPressed]}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <StatsCard
            label="Total Clients"
            count={stats.clients}
            color="#4CAF50" // Green
            icon="people"
          />
          <StatsCard
            label="Total Agents"
            count={stats.agents}
            color="#2196F3" // Blue
            icon="briefcase"
          />
        </View>
        <View style={styles.statsRow}>
          <StatsCard
            label="Total Builders"
            count={stats.builders}
            color="#FF9800" // Orange
            icon="construct"
          />
          <StatsCard
            label="Properties"
            count={stats.properties}
            color="#9C27B0" // Purple
            icon="home"
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Management Modules</Text>

      <DashboardCard
        title="Users Management"
        subtitle="Manage clients & agents accounts"
        color={colors.primary}
        icon="people-circle"
        onPress={() => navigation.navigate('Users')}
      />

      <DashboardCard
        title="Builders Management"
        subtitle="KYC verification & approvals"
        color={colors.info}
        icon="business"
        onPress={() => navigation.navigate('Builders')}
      />

      <DashboardCard
        title="Properties Moderation"
        subtitle="Review property listings"
        color={colors.warning}
        icon="list"
        onPress={() => navigation.navigate('Properties')}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA', // Slightly cooler gray
  },
  content: {
    padding: 24,
    paddingTop: Platform.OS === 'web' ? 40 : 24,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subGreeting: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#FFF0F0',
    borderWidth: 1,
    borderColor: '#FFDcdc',
  },
  logoutPressed: {
    backgroundColor: '#FFE0E0',
  },
  logoutText: {
    color: colors.danger,
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 6,
  },
  statsGrid: {
    marginBottom: 40,
    gap: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  statsCard: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 20,
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statsCount: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 2,
  },
  statsLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
    marginLeft: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
    backgroundColor: '#FAFAFA',
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});

export default DashboardScreen;