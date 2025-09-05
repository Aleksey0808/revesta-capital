import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  useWindowDimensions,
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { useTasks } from '../utils/TaskContext';
import { MaterialIcons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';

const TaskFormScreen = ({ navigation, route }) => {
  const { addTask, editTask, deleteTask } = useTasks();
  const { task, isEditing, status } = route.params || {};
  const { width, height } = useWindowDimensions();
  const isPortrait = height >= width;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [statusOn, setStatusOn] = useState(status || 'task');
  const [open, setOpen] = useState(false);

  const statusOptions = [
    { label: 'Task', value: 'task' },
    { label: 'In Work', value: 'inWork' },
    { label: 'Pending', value: 'pending' },
    { label: 'Ready', value: 'ready' },
  ];

  const opacity = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(opacity.value, { duration: 500 }),
  }));

  useEffect(() => {
    opacity.value = 1;
  }, []);

  useEffect(() => {
    if (isEditing && task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatusOn(task.status);
    }
  }, [isEditing, task]);

  const handleSave = () => {
    if (!title.trim() || !description.trim() || !statusOn) {
      Alert.alert('Error', 'Title, description, and status cannot be empty.');
      return;
    }
    if (isEditing) {
      editTask(task.id, title, description, statusOn);
    } else {
      addTask(title, description, statusOn);
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteTask(status, task.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <LinearGradient
      colors={['#6B46C1', '#D6BCFA', '#6B46C1']}
      style={styles.container}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      locations={[0, 0.5, 1]}
    >
      <Header navigation={navigation} show={false} title={isEditing ? 'Edit Task' : 'Add Task'} />
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.formContainer, animatedStyle]}>
          <LinearGradient
            colors={['#6B46C1', '#D6BCFA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardBorder}
          >
            <View style={styles.cardContent}>
              <TextInput
                style={[styles.input, { fontSize: isPortrait ? 16 : 14 }]}
                placeholder="Task Title"
                placeholderTextColor="#4C2A85"
                value={title}
                onChangeText={setTitle}
              />
              <TextInput
                style={[styles.input, styles.descriptionInput, { fontSize: isPortrait ? 16 : 14 }]}
                placeholder="Task Description"
                placeholderTextColor="#4C2A85"
                value={description}
                onChangeText={setDescription}
                multiline
              />
              <DropDownPicker
                open={open}
                value={statusOn}
                items={statusOptions}
                setOpen={setOpen}
                setValue={setStatusOn}
                style={[styles.dropdown, { fontSize: isPortrait ? 16 : 14 }]}
                dropDownContainerStyle={styles.dropdownContainer}
                textStyle={[styles.dropdownText, { fontSize: isPortrait ? 16 : 14 }]}
                placeholder="Select Status"
              />
              <View style={styles.buttonWrapper}>
                <TouchableOpacity onPress={handleSave}>
                  <LinearGradient
                    colors={['#6B46C1', '#D6BCFA']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.button}
                  >
                    <MaterialIcons name="save" size={isPortrait ? 24 : 20} color="#FFFFFF" />
                  </LinearGradient>
                </TouchableOpacity>
                {isEditing && (
                  <TouchableOpacity onPress={handleDelete}>
                    <LinearGradient
                      colors={['#FF4C4C', '#FF7878']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.button}
                    >
                      <MaterialIcons name="delete" size={isPortrait ? 24 : 20} color="#FFFFFF" />
                    </LinearGradient>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </LinearGradient>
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
  },
  formContainer: {
    width: '100%',
    maxWidth: 600,
  },
  cardBorder: {
    padding: 2,
    borderRadius: 12,
  },
  cardContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 16,
    gap: 12,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#6B46C1',
    borderRadius: 8,
    padding: 12,
    color: '#4C2A85',
  },
  descriptionInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  dropdown: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#6B46C1',
    borderRadius: 8,
    padding: 12,
  },
  dropdownContainer: {
    borderWidth: 1,
    borderColor: '#6B46C1',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  dropdownText: {
    fontSize: 16,
    color: '#4C2A85',
    fontWeight: '500',
  },
  buttonWrapper: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  button: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#4C2A85',
  },
});

export default TaskFormScreen;