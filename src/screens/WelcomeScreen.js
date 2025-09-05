import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat, withSequence } from 'react-native-reanimated';

const WelcomeScreen = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const isPortrait = height >= width;

  // Анимации
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(50);
  const descOpacity = useSharedValue(0);
  const descTranslateY = useSharedValue(50);
  const buttonOpacity = useSharedValue(0);
  const buttonTranslateY = useSharedValue(50);
  const waveTranslateX = useSharedValue(0);
  const waveTranslateX2 = useSharedValue(0); // Вторая волна
  const buttonScale = useSharedValue(1);

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(titleOpacity.value, { duration: 800 }),
    transform: [{ translateY: withTiming(titleTranslateY.value, { duration: 800 }) }],
  }));

  const descAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(descOpacity.value, { duration: 800 }),
    transform: [{ translateY: withTiming(descTranslateY.value, { duration: 800 }) }],
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(buttonOpacity.value, { duration: 800 }),
    transform: [
      { translateY: withTiming(buttonTranslateY.value, { duration: 800 }) },
      { scale: withTiming(buttonScale.value, { duration: 600 }) },
    ],
  }));

  const waveAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(waveTranslateX.value, { duration: 4000 }) }],
  }));

  const waveAnimatedStyle2 = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(waveTranslateX2.value, { duration: 4000 }) }],
  }));

  useEffect(() => {
    // Анимации карточек
    titleOpacity.value = withTiming(1, { duration: 800, delay: 200 });
    titleTranslateY.value = withTiming(0, { duration: 800, delay: 200 });
    descOpacity.value = withTiming(1, { duration: 800, delay: 400 });
    descTranslateY.value = withTiming(0, { duration: 800, delay: 400 });
    buttonOpacity.value = withTiming(1, { duration: 800, delay: 600 });
    buttonTranslateY.value = withTiming(0, { duration: 800, delay: 600 });
    // Анимация волн
    waveTranslateX.value = withRepeat(withTiming(width, { duration: 4000 }), -1, false);
    waveTranslateX2.value = withRepeat(withTiming(width + 50, { duration: 4000 }), -1, false); // Смещение для второй волны
    // Пульсация кнопки
    buttonScale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 600 }),
        withTiming(1, { duration: 600 })
      ),
      -1
    );
  }, [width]);

  return (
    <LinearGradient
      colors={['#6B46C1', '#D6BCFA', '#6B46C1']}
      style={styles.container}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      locations={[0, 0.5, 1]}
    >
      <View style={styles.waveContainer}>
        <Animated.View style={[styles.wave, waveAnimatedStyle, { backgroundColor: 'rgba(214, 188, 250, 0.2)' }]} />
        <Animated.View style={[styles.wave, waveAnimatedStyle2, { backgroundColor: 'rgba(214, 188, 250, 0.15)' }]} />
      </View>

      <View style={styles.content}>
        <Animated.View style={[styles.card, titleAnimatedStyle, { zIndex: 3 }]}>
          <Text style={[styles.title, { fontSize: isPortrait ? 40 : 34 }]}>
            Wealth Stream
          </Text>
        </Animated.View>

        <Animated.View style={[styles.card, descAnimatedStyle, { zIndex: 2, marginTop: -20 }]}>
          <Text style={[styles.description, { fontSize: isPortrait ? 20 : 18 }]}>
            Your ultimate task assistant
          </Text>
        </Animated.View>

        <Animated.View style={[styles.card, buttonAnimatedStyle, { zIndex: 1, marginTop: -20 }]}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Home')}
          >
            <LinearGradient
              colors={['#6B46C1', '#D6BCFA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.buttonGradient, { width: isPortrait ? 80 : 70, height: isPortrait ? 80 : 70 }]}
            >
              <MaterialIcons
                name="arrow-forward"
                size={isPortrait ? 32 : 28}
                color="#FFFFFF"
              />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  waveContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  wave: {
    position: 'absolute',
    width: '200%',
    height: 100,
    top: '40%',
    borderRadius: 50,
    opacity: 0.3,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 600,
    width: '100%',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#6B46C1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
    width: '100%',
    alignItems: 'center',
  },
  title: {
    fontSize: 40,
    fontWeight: '800',
    color: '#4C2A85',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  description: {
    fontSize: 20,
    fontWeight: '500',
    color: '#4C2A85',
    textAlign: 'center',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonGradient: {
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#4C2A85',
  },
});

export default WelcomeScreen;