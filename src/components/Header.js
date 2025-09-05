import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import AntDesign from '@expo/vector-icons/AntDesign';
import Fontisto from '@expo/vector-icons/Fontisto';

const Header = ({ title, navigation, show }) => {

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <AntDesign name="arrowleft" size={24} color="black" />
      </TouchableOpacity>
      <View style={styles.containerTitle}>
        <Text style={styles.title}>{title}</Text>
      </View>
      <TouchableOpacity onPress={() => navigation.navigate('Settings')} style={styles.backButton}>
        {show &&
          <Fontisto name="player-settings" size={24} color="black" />
        }
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 80,
    zIndex: 999,
  },
  backButton: {
    // position: 'absolute',
    // left: 10,
    // padding: 5,
  },
  containerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  title: {
    fontSize: 25,
    fontWeight: 700,
    color: '#fff',
  },
});

export default Header;
