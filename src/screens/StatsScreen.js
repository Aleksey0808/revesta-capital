import React, { useEffect } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import LinearGradient from 'react-native-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useTasks } from '../utils/TaskContext';

const StatsScreen = () => {
  const { tasks } = useTasks();
  const { width, height } = useWindowDimensions();
  const isPortrait = height >= width;

  // Анимация
  const contentOpacity = useSharedValue(0);
  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(contentOpacity.value, { duration: 500 }),
  }));

  useEffect(() => {
    contentOpacity.value = withTiming(1, { duration: 500 });
  }, []);

  // Подготовка данных
  const readyCount = Array.isArray(tasks?.ready) ? tasks.ready.length : 0;
  const inWorkCount = Array.isArray(tasks?.inWork) ? tasks.inWork.length : 0;
  const pendingCount = Array.isArray(tasks?.pending) ? tasks.pending.length : 0;
  const taskCount = Array.isArray(tasks?.task) ? tasks.task.length : 0;

  const data = {
    labels: ['Ready', 'In Work', 'Pending', 'Task'],
    datasets: [{ data: [readyCount, inWorkCount, pendingCount, taskCount] }],
  };

  const chartConfig = {
    backgroundGradientFrom: '#FFFFFF',
    backgroundGradientTo: '#FFFFFF',
    decimalPlaces: 0,
    color: () => '#6B46C1',
    labelColor: () => '#4C2A85',
    style: { borderRadius: 12 },
    propsForBars: { strokeWidth: 1, stroke: '#D6BCFA' },
    propsForBackgroundLines: { stroke: '#4C2A85', strokeWidth: 1 },
    propsForLabels: {
      fontSize: isPortrait ? 14 : 12,
      fontWeight: '600',
      fill: '#4C2A85',
    },
  };

  return (
    <LinearGradient
      colors={['#6B46C1', '#D6BCFA', '#6B46C1']}
      style={styles.container}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      locations={[0, 0.5, 1]}
    >
      <Animated.View style={[styles.board, contentAnimatedStyle]}>
        <Text style={[styles.title, { fontSize: isPortrait ? 20 : 18 }]}>
          Task Statistics
        </Text>
        <View style={styles.chartContainer}>
          <BarChart
            data={data}
            width={width - 32}
            height={isPortrait ? 220 : 180}
            chartConfig={chartConfig}
            style={styles.chart}
            fromZero={true}
            showBarTops={false}
            withInnerLines={true}
            yAxisInterval={1}
          />
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <MaterialIcons name="check-circle" size={isPortrait ? 24 : 20} color="#4C2A85" />
            <Text style={[styles.statText, { fontSize: isPortrait ? 16 : 14 }]}>
              Ready: {readyCount}
            </Text>
          </View>
          <View style={styles.statItem}>
            <MaterialIcons name="work" size={isPortrait ? 24 : 20} color="#4C2A85" />
            <Text style={[styles.statText, { fontSize: isPortrait ? 16 : 14 }]}>
              In Work: {inWorkCount}
            </Text>
          </View>
          <View style={styles.statItem}>
            <MaterialIcons name="hourglass-empty" size={isPortrait ? 24 : 20} color="#4C2A85" />
            <Text style={[styles.statText, { fontSize: isPortrait ? 16 : 14 }]}>
              Pending: {pendingCount}
            </Text>
          </View>
          <View style={styles.statItem}>
            <MaterialIcons name="list" size={isPortrait ? 24 : 20} color="#4C2A85" />
            <Text style={[styles.statText, { fontSize: isPortrait ? 16 : 14 }]}>
              Task: {taskCount}
            </Text>
          </View>
        </View>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    width: '100%',
    maxWidth: 600,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4C2A85',
    marginBottom: 16,
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#6B46C1',
  },
  chart: {
    borderRadius: 12,
  },
  statsContainer: {
    width: '100%',
    gap: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#6B46C1',
  },
  statText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#4C2A85',
    marginLeft: 12,
  },
});

export default StatsScreen;