import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../constants/colors';
import BuildersScreen from '../screens/BuildersScreen';
import DashboardScreen from '../screens/DashboardScreen';
import LoginScreen from '../screens/LoginScreen';
import PropertiesScreen from '../screens/PropertiesScreen';
import UsersScreen from '../screens/UsersScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
    return (
        <Stack.Navigator
            initialRouteName="Login"
            screenOptions={{
                headerStyle: { backgroundColor: colors.primary },
                headerTintColor: colors.white,
                headerTitleStyle: { fontWeight: 'bold' },
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    title: 'Admin Dashboard',
                    headerLeft: () => null, // Disable back button on Dashboard
                    gestureEnabled: false,
                }}
            />
            <Stack.Screen name="Users" component={UsersScreen} options={{ title: 'Manage Users' }} />
            <Stack.Screen name="Builders" component={BuildersScreen} options={{ title: 'Manage Builders' }} />
            <Stack.Screen name="Properties" component={PropertiesScreen} options={{ title: 'Moderate Properties' }} />
        </Stack.Navigator>
    );
};

export default AppNavigator;