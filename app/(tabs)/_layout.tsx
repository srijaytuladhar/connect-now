import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ConnectMenu } from '@/components/ConnectMenu';
import type { IconName } from '@/components/IconBadge';
import { CONNECT_SIZE, TAB_BAR_HEIGHT, TabClearanceContext } from '@/constants/tabBar';
import { useAppTheme } from '@/hooks/useAppTheme';

/** Filled icon for the open tab, outline for the others. */
function icon(active: IconName, inactive: IconName) {
  return function TabIcon({
    color,
    size,
    focused,
  }: {
    color: ColorValue;
    size: number;
    focused: boolean;
  }) {
    // The tab colours set below are always plain strings.
    return (
      <Ionicons
        name={focused ? active : inactive}
        color={typeof color === 'string' ? color : undefined}
        size={size}
      />
    );
  };
}

/** Holds open the space under the Connect button. */
function ConnectGap() {
  return <View style={styles.fill} />;
}

export default function TabsLayout() {
  const { colors } = useAppTheme();
  const { bottom } = useSafeAreaInsets();

  return (
    <TabClearanceContext.Provider value={CONNECT_SIZE / 2}>
      <View style={styles.fill}>
        <Tabs
          screenOptions={{
            // Each page draws its own large heading.
            headerShown: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.textMuted,
            // Small, and let into the tab's own padding, so five labels fit on a narrow phone.
            tabBarLabelStyle: { fontSize: 10, fontWeight: '600', minWidth: 44, textAlign: 'center' },
            tabBarLabelPosition: 'below-icon',
            tabBarStyle: {
              height: TAB_BAR_HEIGHT + bottom,
              paddingTop: 4,
              paddingBottom: bottom + 8,
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              // A raised bar would cover the Connect button on Android.
              elevation: 0,
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              tabBarIcon: icon('home', 'home-outline'),
              tabBarItemStyle: styles.wide,
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: 'Profile',
              tabBarIcon: icon('person', 'person-outline'),
              tabBarItemStyle: styles.wide,
            }}
          />
          <Tabs.Screen name="connect" options={{ title: 'Connect', tabBarButton: ConnectGap }} />
          <Tabs.Screen
            name="contacts"
            options={{ title: 'Contacts', tabBarIcon: icon('people', 'people-outline') }}
          />
          <Tabs.Screen
            name="chat"
            options={{ title: 'Chat', tabBarIcon: icon('chatbubbles', 'chatbubbles-outline') }}
          />
          <Tabs.Screen
            name="settings"
            options={{ title: 'Settings', tabBarIcon: icon('settings', 'settings-outline') }}
          />
        </Tabs>
        <ConnectMenu />
      </View>
    </TabClearanceContext.Provider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  // Two tabs on the left against three on the right: this keeps Connect in the middle.
  wide: { flex: 1.5 },
});
