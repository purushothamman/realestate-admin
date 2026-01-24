import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import StatusBadge from '../components/StatusBadge';
import { colors } from '../constants/colors';

const DetailRow = ({ icon, label, value }) => (
    <View style={styles.detailRow}>
        <View style={styles.iconContainer}>
            <Ionicons name={icon} size={20} color={colors.primary} />
        </View>
        <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value || 'Not provided'}</Text>
        </View>
    </View>
);

const SectionHeader = ({ title }) => (
    <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
    </View>
);

const BuilderDetailsScreen = ({ route }) => {
    const { builder } = route.params;

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.headerCard}>
                <View style={styles.avatarContainer}>
                    <Text style={styles.avatarText}>
                        {builder.name ? builder.name.charAt(0).toUpperCase() : 'B'}
                    </Text>
                </View>
                <Text style={styles.name}>{builder.name}</Text>
                <Text style={styles.subtitle}>{builder.email}</Text>

                <View style={styles.statusRow}>
                    <StatusBadge status={builder.is_blocked ? 'blocked' : 'active'} />
                    <StatusBadge status={builder.verification_status || 'not_submitted'} />
                </View>
            </View>

            <View style={styles.card}>
                <SectionHeader title="Personal Information" />
                <DetailRow icon="person-outline" label="Full Name" value={builder.name} />
                <DetailRow icon="mail-outline" label="Email Address" value={builder.email} />
                <DetailRow icon="call-outline" label="Phone Number" value={builder.phone} />
                <DetailRow icon="calendar-outline" label="Joined On" value={formatDate(builder.created_at)} />
                <DetailRow icon="id-card-outline" label="User ID" value={`#${builder.user_id}`} />
            </View>

            <View style={styles.card}>
                <SectionHeader title="Company Details" />
                <DetailRow icon="business-outline" label="Company Name" value={builder.company_name} />
                <DetailRow icon="location-outline" label="Address" value={builder.address} />
                <DetailRow icon="document-text-outline" label="GST / PAN" value={builder.gst_or_pan} />
                <DetailRow
                    icon="checkmark-circle-outline"
                    label="Verification Status"
                    value={builder.verification_status ? builder.verification_status.toUpperCase() : 'NOT SUBMITTED'}
                />
                {builder.builder_id && (
                    <DetailRow icon="list-outline" label="Builder ID" value={`#${builder.builder_id}`} />
                )}
            </View>

            <View style={styles.footerSpacer} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    headerCard: {
        backgroundColor: colors.white,
        padding: 24,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        marginBottom: 16,
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        elevation: 4,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    avatarText: {
        color: colors.white,
        fontSize: 32,
        fontWeight: 'bold',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 16,
        color: colors.textSecondary,
        marginBottom: 16,
    },
    statusRow: {
        flexDirection: 'row',
        gap: 12,
    },
    card: {
        backgroundColor: colors.white,
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
    },
    sectionHeader: {
        backgroundColor: colors.surface,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.textSecondary,
        textTransform: 'uppercase',
    },
    detailRow: {
        flexDirection: 'row',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.surface,
        alignItems: 'flex-start',
    },
    iconContainer: {
        width: 32,
        alignItems: 'center',
        marginRight: 12,
        marginTop: 2,
    },
    detailContent: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 12,
        color: colors.textSecondary,
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 16,
        color: colors.text,
        fontWeight: '500',
    },
    footerSpacer: {
        height: 32,
    },
});

export default BuilderDetailsScreen;
