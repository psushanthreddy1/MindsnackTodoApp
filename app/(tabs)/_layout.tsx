import { SignedIn, SignedOut } from '@clerk/clerk-expo';
import { Tabs } from 'expo-router';
import React from 'react';
import { Button, Linking, Platform, View } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Update your Clerk hosted sign-in URL with a redirect to your Expo app:
const signInUrl = 'https://meet-gorilla-52.accounts.dev/sign-in?redirect_url=http://localhost:8081';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <>
      <SignedIn>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
            headerShown: false,
            tabBarButton: HapticTab,
          }}>
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              tabBarIcon: ({ color }) => (
                <IconSymbol size={28} name="house.fill" color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="explore"
            options={{
              title: 'Explore',
              tabBarIcon: ({ color }) => (
                <IconSymbol size={28} name="paperplane.fill" color={color} />
              ),
            }}
          />
        </Tabs>
      </SignedIn>
      <SignedOut>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Button
            title="Sign In"
            onPress={() => {
              if (Platform.OS === 'web') {
                window.location.href = signInUrl; // Use location.href to replace the current tab!
              } else {
                Linking.openURL(signInUrl);
              }
            }}
          />
        </View>
      </SignedOut>
    </>
  );
}
