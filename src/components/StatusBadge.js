import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/colors';

const StatusBadge = ({ status }) => {
    let backgroundColor = colors.surface;
    let textColor = colors.text;
    let displayText = status.toUpperCase();

    switch (status.toLowerCase()) {
        case 'active':
        case 'approved':
            backgroundColor = colors.success + '20'; // 20% opacity
            textColor = colors.success;
            break;
        case 'blocked':
        case 'rejected':
        case 'suspended':
            backgroundColor = colors.danger + '20';
            textColor = colors.danger;
            break;
        case 'pending':
            backgroundColor = colors.warning + '20';
            textColor = colors.warning; // darker yellow? warning is yellow
            break;
        case 'not_submitted':
            backgroundColor = colors.textSecondary + '20';
            textColor = colors.textSecondary;
            displayText = 'NOT SUBMITTED';
            break;
        default:
            backgroundColor = colors.secondary + '20';
            textColor = colors.secondary;
    }

    return (
        <View style={[styles.badge, { backgroundColor }]}>
            <Text style={[styles.text, { color: textColor }]}>
                {displayText}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    badge: {
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 4,
        alignSelf: 'flex-start',
    },
    text: {
        fontSize: 12,
        fontWeight: '700',
    },
});

export default StatusBadge;
