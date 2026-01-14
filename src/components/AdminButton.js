import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../constants/colors';

const AdminButton = ({ title, onPress, type = 'primary', style }) => {
    const backgroundColor = type === 'danger' ? colors.danger : type === 'success' ? colors.success : colors.primary;

    return (
        <Pressable
            style={({ pressed }) => [
                styles.button,
                { backgroundColor: pressed ? backgroundColor + 'CC' : backgroundColor },
                style
            ]}
            onPress={onPress}
        >
            <Text style={styles.text}>{title}</Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    button: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 100,
    },
    text: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default AdminButton;
