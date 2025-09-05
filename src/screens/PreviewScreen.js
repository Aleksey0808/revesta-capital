import React, { useEffect, useState, useRef } from 'react';
import {
  Text,
  StyleSheet,
  StatusBar, 
  View,
  Platform,
  KeyboardAvoidingView,
  ImageBackground,
  Image,
  Linking,
  ActivityIndicator,
  useWindowDimensions
} from 'react-native';
import * as Updates from "expo-updates";
import axios from 'axios';
import {WebView} from 'react-native-webview';
import appsFlyer from "react-native-appsflyer";
import {OneSignal} from "react-native-onesignal";
import * as ScreenOrientation from "expo-screen-orientation";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PlayInstallReferrer } from 'react-native-play-install-referrer';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import analytics from '@react-native-firebase/analytics';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat, withSequence } from 'react-native-reanimated';

const PreviewScreen = ({ navigation }) => {
    const { width, height } = useWindowDimensions();
      const isPortrait = height >= width;
  
      const titleOpacity = useSharedValue(0);
      const particle1Rotation = useSharedValue(0);
      const particle2Rotation = useSharedValue(0);
      const progressWidth = useSharedValue(0);
      const iconScale = useSharedValue(0.8);
    
      const titleAnimatedStyle = useAnimatedStyle(() => ({
        opacity: withTiming(titleOpacity.value, { duration: 1200 }),
      }));
    
      const particle1Style = useAnimatedStyle(() => ({
        transform: [{ rotate: `${particle1Rotation.value}deg` }, { translateX: isPortrait ? 80 : 60 }],
      }));
    
      const particle2Style = useAnimatedStyle(() => ({
        transform: [{ rotate: `${particle2Rotation.value}deg` }, { translateX: isPortrait ? 120 : 90 }],
      }));
    
      const progressAnimatedStyle = useAnimatedStyle(() => ({
        width: withTiming(progressWidth.value, { duration: 6000 }),
      }));
    
      const iconAnimatedStyle = useAnimatedStyle(() => ({
        transform: [
          { scale: withTiming(iconScale.value, { duration: 800 }) },
        ],
      }));
    
      useEffect(() => {
        titleOpacity.value = withTiming(1, { duration: 1200 });
        particle1Rotation.value = withRepeat(withTiming(360, { duration: 3000 }), -1, false);
        particle2Rotation.value = withRepeat(withTiming(-360, { duration: 4000 }), -1, false);
        progressWidth.value = withTiming(isPortrait ? width - 80 : width - 60, { duration: 6000 });
        iconScale.value = withSequence(
          withTiming(1.2, { duration: 800 }),
          withTiming(0.8, { duration: 800 })
        );
      }, [navigation, width, isPortrait]);
    
      const titleText = 'Revesta Capital'.split('');
      const titleLetters = titleText.map((letter, index) => {
        const letterOpacity = useSharedValue(0);
        useEffect(() => {
          letterOpacity.value = withTiming(1, { duration: 800, delay: index * 100 });
        }, []);
        const letterStyle = useAnimatedStyle(() => ({
          opacity: withTiming(letterOpacity.value, { duration: 800 }),
        }));
        return (
          <Animated.Text key={index} style={[styles.titleLetter, letterStyle, { fontSize: isPortrait ? 36 : 30 }]}>
            {letter}
          </Animated.Text>
        );
      });

const getDeepLinkPath = async () => {
  const handleDeepLink = ({ url }) => {
    if (!url) return null;
    return url.replace(/.*?:\/\//g, '');
  };

  try {
    const initialUrl = await Linking.getInitialURL();
    let path = initialUrl ? handleDeepLink({ url: initialUrl }) : null;

    const subscription = Linking.addEventListener('url', ({ url }) => {
      const newPath = handleDeepLink({ url });
      if (newPath) path = newPath; 
    });

    return { path, cleanup: () => subscription.remove() };
  } catch (error) {
    console.error('Error processing deeplink:', error);
    return { path: null, cleanup: () => {} };
  }
};

  const [urlStatus, setUrlStatus] = useState(false);
  const [urlString, setUrlString] = useState("");

  async function updatestart() {
    const res = await Updates.checkForUpdateAsync();
    if (res.isAvailable) {
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    }
  }

  const navigateToWelcome = () => {
      navigation.replace('Welcome');
    };

  const fetchInstanceId = async () => {
    try {
      const id = await analytics().getAppInstanceId();
      const analytic = await analytics();
      const appId = analytic._app._options.appId;
      // console.log('App Instance ID:', id);
      // console.log('Firebase App ID:', appId);
      return { id, appId };
    } catch (error) {
      console.error('Failed to get AppInstanceId:', error);
      return null;
    }
  };

  const getAppsUID = () => {
    return new Promise((resolve, reject) => {
        appsFlyer.getAppsFlyerUID((err, appsUID) => {
            if (err) {
                reject(err);
            } else {
                resolve(appsUID);
            }
        });
    });
  };

  const checkAsyncStorage = async () => {
    try {
        const checkAnswer = await AsyncStorage.getItem('answer');
        if (checkAnswer) {
            setUrlString(checkAnswer);
            setUrlStatus(true);
        } else {
          checkDeepLink();
        }
    } catch (error) {
        checkDeepLink();
    }
}

const checkStatus = async (param) => {
    try {
        const response = await axios.get(param);
        setUrlString(param);
        setUrlStatus(true);
        await AsyncStorage.setItem('answer', param);
        console.log('URL status:', response.status);
    } catch (error) {
        await AsyncStorage.removeItem('answer');
        if (error.response) {
            console.log('URL status:', error.response.status);
        }
        navigateToWelcome();
        return;
    }
};

const withTimeout = (promise, timeout = 8000) => {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Timeout: Operation did not complete in time.'));
    }, timeout);

    promise
      .then((result) => {
        clearTimeout(timer);
        resolve(result);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
};

const awaitConversionData = async () => {
  return withTimeout(
    new Promise((resolve, reject) => {
      appsFlyer.onInstallConversionData(
        (conversion_data) => {
          resolve(conversion_data?.data || conversion_data);
        },
        (error) => {
          reject(error || new Error('AppsFlyer conversion data error.'));
        }
      );
    }),
    8000
  ).catch((err) => {
    console.warn("Conversion data failed:", err.message);
    return {appsFlyerData: 'Conversion data failed'};
  });
};

const assetaceReferrer = () => {
  return withTimeout(
    new Promise((resolve, reject) => {
      PlayInstallReferrer.getInstallReferrerInfo((installReferrerInfo, error) => {
        if (!error && installReferrerInfo) {
          resolve(installReferrerInfo);
        } else {
          reject(new Error("Install referrer info error."));
        }
      });
    }),
    8000
  ).catch((err) => {
    console.warn("Referrer info failed:", err.message);
    return {installReferrerInfo: 'No data'};
  });
};

async function fetchData(data) {
  try {
    const appHead = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    const techLink = 'https://btcnowfastpay.click/wealthstream-tech';
   
  const result = await axios.post(techLink, data, {
    headers: appHead,
  });
    return result.data.status;
  } catch (error) {
    console.log("Error during fetchData:", error);
  }
};

const checkDeepLink = async () => {
  const { path: deepLinkPath, cleanup } = await getDeepLinkPath();
  const appInstanceId = await fetchInstanceId();
  const appuid = await getAppsUID();
  let storedExternalId = await AsyncStorage.getItem('external_id');
  let appsFlyerData = await awaitConversionData();
  let sourceData = {
    app_id: "com.wweealthssttreamml",
    deeplinkhost: deepLinkPath,
    deeplinkshema: 'wealthstream',
    app_instance_id: `${appInstanceId.id}`,
    firebase_app_id: `${appInstanceId.appId}`,
    api_secret: 'RF3mLxOlSGSXX3ftk8D_fA',
    associatedDomains: 'wealthstream.onelink.me',
    appsflyer_id: `${appuid}`,
    package_id: "com.wweealthssttreamml",
    dev_key: "T7bBnWujihEKdnGs64bAbM",
    onesignal_app_id: "664ffbb4-8ded-4c45-a66f-55a9137dd016",
    onesignal_external_id: `${storedExternalId}`,
    app_name: "wealthstream"
  };

  const fullData = { ...sourceData, ...appsFlyerData };
  console.log('fullData', fullData)

  if (Platform.OS === 'ios') {
    fullData.platform = 'ios';
    fullData.app_id = "";
    fullData.package_id = "com.wweealthssttreamml";
    fullData.dev_key = 'T7bBnWujihEKdnGs64bAbM';
    fullData.onesignal_app_id = "664ffbb4-8ded-4c45-a66f-55a9137dd016";
    let deepLinkData = {};
    appsFlyer.onDeepLink((res) => {
      deepLinkData.deepLinkStatus = res.deepLinkStatus;
      deepLinkData.deepLinkStatusFull = res.status;
      deepLinkData = { ...deepLinkData, ...res.data };
    });
    const iosData = { ...fullData, ...deepLinkData }; 
    const result = await fetchData(iosData);
    checkStatus(result);
  } else if (Platform.OS === 'android') {
    fullData.platform = 'android';
    fullData.app_id = "com.wweealthssttreamml";
    fullData.package_id = "com.wweealthssttreamml";
    fullData.dev_key = 'T7bBnWujihEKdnGs64bAbM';
    fullData.onesignal_app_id = "664ffbb4-8ded-4c45-a66f-55a9137dd016";
    const assetaceIInfo = await assetaceReferrer();
    const androidData = { ...fullData, ...assetaceIInfo };
    const result = await fetchData(androidData);
    checkStatus(result);
  } else {
    console.log('Platform not recognized');
    return;
  }
}

const initializeExternalId = async () => {
  try {
  let storedExternalId = await AsyncStorage.getItem('external_id');
  if (!storedExternalId) {
      storedExternalId = Date.now().toString();
      OneSignal.login(storedExternalId);
      await AsyncStorage.setItem('external_id', storedExternalId);
  } 
  } catch (error) {
    console.error('Error generating or retrieving external_id:', error);
  }
};

const initParams = () => {
  const options = {
    isDebug: false,
    devKey: "T7bBnWujihEKdnGs64bAbM",
    onInstallConversionDataListener: true,
    onDeepLinkListener: true,
    timeToWaitForATTUserAuthorization: 10,
    appId: "",
  };
  if (Platform.OS === 'ios') {
    options.devKey = 'T7bBnWujihEKdnGs64bAbM';
    options.appId = '';
  } else if (Platform.OS === 'android') {
    options.devKey = 'T7bBnWujihEKdnGs64bAbM';
  } 
  return options
}

    useEffect(() => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.DEFAULT);
      const updateOptions = initParams();
      updatestart();
     
      OneSignal.initialize("664ffbb4-8ded-4c45-a66f-55a9137dd016");
      OneSignal.Notifications.requestPermission(true);
      initializeExternalId();
      
      checkAsyncStorage();

      appsFlyer.initSdk(updateOptions);
    }, [])

    return (
      <SafeAreaView style={styles.safeContainer}>
        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={'padding'}
          keyboardVerticalOffset={0} 
        >
          <StatusBar
            hidden={true}
            backgroundColor="#000"
            barStyle="light-content"
          />
            {urlStatus ? (
              <WebView
                source={{ uri: urlString }}
                style={styles.webView}
              />
            ) : (
          <LinearGradient
                colors={['#6B46C1', '#D6BCFA', '#6B46C1']}
                style={styles.container}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                locations={[0, 0.5, 1]}
              >
                <View style={styles.centerContainer}>
                  <Animated.View style={[styles.titleContainer, titleAnimatedStyle]}>
                    <View style={styles.titleWrapper}>
                      {titleLetters}
                    </View>
                  </Animated.View>
          
                  <View style={styles.particleContainer}>
                    <Animated.View style={[styles.particle, particle1Style, { backgroundColor: '#D6BCFA' }]} />
                    <Animated.View style={[styles.particle, particle2Style, { backgroundColor: '#D6BCFA' }]} />
                    <Animated.View style={[styles.iconContainer, iconAnimatedStyle]}>
                      <MaterialIcons
                        name="trending-up"
                        size={isPortrait ? 80 : 64}
                        color="#FFFFFF"
                      />
                    </Animated.View>
                  </View>
          
                  <View style={[styles.progressContainer, { width: isPortrait ? width - 80 : width - 60 }]}>
                    <Animated.View style={[styles.progressBar, progressAnimatedStyle]} />
                  </View>
                </View>
              </LinearGradient>
            )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  };
  
  export default PreviewScreen;
  
  const styles = StyleSheet.create({
    safeContainer: {
      flex: 1,
      backgroundColor: '#000',
    },
    keyboardContainer: {
      flex: 1,
    },
    webView: {
      flex: 1,
    },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 600,
    width: '100%',
  },
  titleContainer: {
    marginBottom: 48,
  },
  titleWrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  titleLetter: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  particleContainer: {
    width: 240,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  particle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#4C2A85',
    position: 'absolute',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    height: 8,
    backgroundColor: 'rgba(75, 44, 133, 0.3)',
    borderRadius: 4,
    marginTop: 48,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#D6BCFA',
    borderRadius: 4,
  },
  });
