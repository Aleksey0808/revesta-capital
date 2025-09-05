import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState({
    task: [],
    inWork: [],
    pending: [],
    ready: [],
  });

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const storedTasks = await AsyncStorage.getItem('task');
        if (storedTasks) setTasks(JSON.parse(storedTasks));
      } catch (error) {
        console.error('Error loading tasks:', error);
      }
    };
    loadTasks();
  }, []);

  const saveTasks = async (newTasks) => {
    try {
      await AsyncStorage.setItem('task', JSON.stringify(newTasks));
      setTasks(newTasks);
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  };

  const addTask = (title, description, status) => {
    if (!title || !title.trim()) {
      console.error('Task title cannot be empty.');
      return;
    }
    if (!description || !description.trim()) {
      console.error('Task description cannot be empty.');
      return;
    }
    if (!tasks[status]) {
      console.error('Invalid status provided.');
      return;
    }
  
    const newTask = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      status, 
    };
  
    const updatedTasks = {
      ...tasks,
      [status]: [...tasks[status], newTask],
    };
  
    saveTasks(updatedTasks);
  };
  
  

  const deleteTask = (status, taskId) => {
    if (!tasks[status]) {
      console.error('Invalid status provided.');
      return;
    }
  
    const updatedTasks = {
      ...tasks,
      [status]: tasks[status].filter((task) => task.id !== taskId),
    };
  
    saveTasks(updatedTasks);
  };
  
  
  
  
  const editTask = (taskId, title, description, newStatus) => {
    console.log('newStatus', newStatus);
  
    if (!title || !title.trim()) {
      console.error('Task title cannot be empty.');
      return;
    }
  
    if (!description || !description.trim()) {
      console.error('Task description cannot be empty.');
      return;
    }
  
    if (!newStatus || !tasks[newStatus]) {
      console.error('Invalid status provided or status does not exist.');
      console.log('Available statuses:', Object.keys(tasks));
      return;
    }
  
    const currentStatus = Object.keys(tasks).find((status) =>
      tasks[status].some((task) => task.id === taskId)
    );
  
    if (!currentStatus) {
      console.error('Task not found.');
      return;
    }
  
    console.log('Current status:', currentStatus);
  
    if (currentStatus !== newStatus) {
      const updatedTasks = {
        ...tasks,
        [currentStatus]: tasks[currentStatus].filter((task) => task.id !== taskId), // Удалить из текущей колонки
        [newStatus]: [
          ...tasks[newStatus],
          { id: taskId, title: title.trim(), description: description.trim(), status: newStatus }, // Добавить в новую колонку
        ],
      };
      saveTasks(updatedTasks);
    } else {
      const updatedTasks = {
        ...tasks,
        [currentStatus]: tasks[currentStatus].map((task) =>
          task.id === taskId
            ? { ...task, title: title.trim(), description: description.trim() }
            : task
        ),
      };
      saveTasks(updatedTasks);
    }
  
    console.log('Tasks after edit:', tasks);
  };
  
  
  
  
  

  const moveTask = (fromStatus, toStatus, taskId) => {
    if (!tasks[fromStatus] || !tasks[toStatus]) {
      console.error('Invalid fromStatus or toStatus.');
      return;
    }
  
    const taskToMove = tasks[fromStatus].find((task) => task.id === taskId);
    if (!taskToMove) {
      console.error('Task not found in fromStatus.');
      return;
    }
  
    const updatedFromStatus = tasks[fromStatus].filter((task) => task.id !== taskId);
  
    const updatedToStatus = [
      ...tasks[toStatus],
      { ...taskToMove, status: toStatus }, 
    ];
  
    const updatedTasks = {
      ...tasks,
      [fromStatus]: updatedFromStatus,
      [toStatus]: updatedToStatus,
    };
  
    saveTasks(updatedTasks); 
  };
  

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        deleteTask,
        editTask,
        moveTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => useContext(TaskContext);