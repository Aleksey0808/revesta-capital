import { View, Image, StyleSheet, StatusBar, AppState, Linking } from "react-native";
import React, { useEffect } from "react";
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { navigationRef, replace } from './src/navigationRef';
import { TaskProvider } from './src/utils/TaskContext';
import PreviewScreen from './src/screens/PreviewScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import HomeScreen from './src/screens/HomeScreen';
import TaskFormScreen from './src/screens/TaskFormScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import StatsScreen from './src/screens/StatsScreen';
import { requestTrackingPermissionsAsync } from "expo-tracking-transparency";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => {
          let icon;
          let iconOpacity = focused ? '#9803b6ff' : '#ffffffff'

          if (route.name === "HomeTab") {
            return <Entypo name="home" size={24} color={iconOpacity} />
          } else if (route.name === "Stats") {
            return <Ionicons name="stats-chart-sharp" size={24} color={iconOpacity} />
          } else if (route.name === "More") {
            return <Ionicons name="stats-chart-sharp" size={24} color={iconOpacity} />
          } 
          
          return (
            <View style={styles.iconWrapper}>
               <Image source={icon} style={styles.icon} />
            </View>
          );
        },
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Stats" component={StatsScreen} options={{ headerShown: false }} />
    </Tab.Navigator>
  );
};

export default function App() {

  useEffect(() => {
  const handleDeepLink = (url) => {
    if (!url || globalThis.__deeplinkRedirected) return;

    globalThis.__deeplinkRedirected = true;
    replace('Preview');
  };

  Linking.getInitialURL().then(handleDeepLink);

  const subscription = Linking.addEventListener('url', ({ url }) => {
    handleDeepLink(url);
  });

  return () => subscription.remove();
}, []);


  const getPermission = async () => {
    if (AppState.currentState === "active") {
      await requestTrackingPermissionsAsync();
    } else {
      setTimeout(() => getPermission(), 100);
    }
  };

  useEffect(() => {
    getPermission();
  }, []);

  return (
    <TaskProvider>
       <NavigationContainer ref={navigationRef}>
        <StatusBar 
              barStyle="light-content" 
              backgroundColor="transparent" 
              translucent 
            />
        <Stack.Navigator initialRouteName="Preview">
          <Stack.Screen name="Preview" component={PreviewScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Home" component={TabNavigator} options={{ headerShown: false }} />
          <Stack.Screen name="TaskForm" component={TaskFormScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false }} />
        </Stack.Navigator>
      </NavigationContainer>
    </TaskProvider>
  );
}


const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#161616F0", 
    position: "absolute",
    height: 70,
  },
  iconWrapper: {
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    resizeMode: "contain",
  },
  activeIndicator: {
    width: 92,
    height: 6,
    backgroundColor: "#BD286B",
    borderRadius: 3,
    marginTop: 20,
  },
});
