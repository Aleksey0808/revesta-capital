import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import Header from '../components/Header';

const SettingsScreen = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const isPortrait = height >= width;

  const contentOpacity = useSharedValue(0);
  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(contentOpacity.value, { duration: 500 }),
  }));

  useEffect(() => {
    contentOpacity.value = withTiming(1, { duration: 500 });
  }, []);

  const handlePolicy = () => {
    Linking.openURL('https://btcnowfastpay.click/wealthstream-policy');
  };

  return (
    <LinearGradient
      colors={['#6B46C1', '#D6BCFA', '#6B46C1']}
      style={styles.container}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      locations={[0, 0.5, 1]}
    >
      <Header navigation={navigation} show={false} title="Settings" />
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.board, contentAnimatedStyle]}>
          <TouchableOpacity style={styles.button} onPress={handlePolicy}>
            <LinearGradient
              colors={['#6B46C1', '#D6BCFA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.buttonGradient}
            >
              <MaterialIcons name="policy" size={isPortrait ? 24 : 20} color="#FFFFFF" />
              <Text style={[styles.buttonText, { fontSize: isPortrait ? 16 : 14 }]}>
                Privacy Policy
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    width: '100%',
    maxWidth: 600,
    alignItems: 'center',
  },
  button: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#4C2A85',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 12,
  },
});

export default SettingsScreen;