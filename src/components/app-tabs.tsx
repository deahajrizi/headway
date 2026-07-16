import { Tabs } from "expo-router";

import { NavigationBar } from "@/components/navigation-bar";

export default function AppTabs() {
  return (
    <Tabs
      tabBar={(props) => <NavigationBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="resources" />
      <Tabs.Screen name="faq" />
      <Tabs.Screen name="questionnaire" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}