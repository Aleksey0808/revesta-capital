import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { useTasks } from '../utils/TaskContext';
import { MaterialIcons } from '@expo/vector-icons';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import AntDesign from '@expo/vector-icons/AntDesign';
import Header from '../components/Header';

const HomeScreen = ({ navigation }) => {
  const { tasks, moveTask } = useTasks();
  const { width, height } = useWindowDimensions();
  const isPortrait = height >= width;

  // Состояние для сворачивания/разворачивания колонок
  const [expanded, setExpanded] = useState({
    task: true,
    inWork: true,
    pending: true,
    ready: true,
  });

  // Анимация только для контента
  const contentOpacity = useSharedValue(0);
  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(contentOpacity.value, { duration: 600 }),
  }));

  useEffect(() => {
    contentOpacity.value = withTiming(1, { duration: 600 });
  }, []);

  const toggleColumn = (status) => {
    setExpanded((prev) => ({ ...prev, [status]: !prev[status] }));
  };

  const renderColumn = (title, status) => (
    <View style={styles.column}>
      <TouchableOpacity onPress={() => toggleColumn(status)}>
        <LinearGradient
          colors={['#6B46C1', '#D6BCFA']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.columnHeader}
        >
          <Text style={[styles.columnTitle, { fontSize: isPortrait ? 18 : 16 }]}>
            {title} ({tasks[status].length})
          </Text>
          <AntDesign
            name={expanded[status] ? 'caretup' : 'caretdown'}
            size={isPortrait ? 20 : 18}
            color="#FFFFFF"
          />
        </LinearGradient>
      </TouchableOpacity>
      {expanded[status] && (
        <View style={styles.taskContainer}>
          {tasks[status].length > 0 ? (
            tasks[status].map((item) => (
              <View key={item.id} style={styles.taskItem}>
                <TouchableOpacity
                  style={styles.taskContent}
                  onPress={() => navigation.navigate('TaskForm', { task: item, isEditing: true, status })}
                >
                  <Text style={[styles.taskText, { fontSize: isPortrait ? 16 : 14 }]}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
                <View style={styles.buttonWrapper}>
                  {status !== 'task' && (
                    <TouchableOpacity
                      style={styles.arrowButton}
                      onPress={() => moveTask(status, getPreviousColumn(status), item.id)}
                    >
                      <AntDesign name="arrowleft" size={isPortrait ? 24 : 20} color="#4C2A85" />
                    </TouchableOpacity>
                  )}
                  {status !== 'ready' && (
                    <TouchableOpacity
                      style={styles.arrowButton}
                      onPress={() => moveTask(status, getNextColumn(status), item.id)}
                    >
                      <AntDesign name="arrowright" size={isPortrait ? 24 : 20} color="#4C2A85" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          ) : (
            <Text style={[styles.noTasksText, { fontSize: isPortrait ? 14 : 12 }]}>
              No tasks
            </Text>
          )}
        </View>
      )}
    </View>
  );

  const getPreviousColumn = (status) => {
    const order = ['task', 'inWork', 'pending', 'ready'];
    const index = order.indexOf(status);
    return index > 0 ? order[index - 1] : null;
  };

  const getNextColumn = (status) => {
    const order = ['task', 'inWork', 'pending', 'ready'];
    const index = order.indexOf(status);
    return index < order.length - 1 ? order[index + 1] : null;
  };

  return (
    <LinearGradient
      colors={['#6B46C1', '#D6BCFA', '#6B46C1']}
      style={styles.container}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      locations={[0, 0.5, 1]}
    >
      <Header navigation={navigation} title="Home" show={true} />
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.board, contentAnimatedStyle]}>
          <Text style={[styles.headerTitle, { fontSize: isPortrait ? 22 : 18 }]}>
            Task Manager
          </Text>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {renderColumn('Tasks', 'task')}
            {renderColumn('In Progress', 'inWork')}
            {renderColumn('Expectation', 'pending')}
            {renderColumn('Ready', 'ready')}
          </ScrollView>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('TaskForm', { isEditing: false })}
          >
            <LinearGradient
              colors={['#6B46C1', '#D6BCFA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.addButtonGradient}
            >
              <MaterialIcons name="add" size={isPortrait ? 28 : 24} color="#FFFFFF" />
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
    paddingBottom: 80,
  },
  board: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: 16,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#4C2A85',
    textAlign: 'center',
    marginBottom: 16,
  },
  column: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#6B46C1',
    overflow: 'hidden',
  },
  columnHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  columnTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  taskContainer: {
    padding: 12,
  },
  taskItem: {
    backgroundColor: '#D6BCFA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#6B46C1',
  },
  taskContent: {
    flex: 1,
  },
  taskText: {
    fontSize: 16,
    color: '#4C2A85',
    fontWeight: '500',
  },
  noTasksText: {
    fontSize: 14,
    color: '#4C2A85',
    textAlign: 'center',
    padding: 12,
  },
  buttonWrapper: {
    flexDirection: 'row',
    gap: 8,
  },
  arrowButton: {
    padding: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6B46C1',
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  addButtonGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#4C2A85',
  },
});

export default HomeScreen;