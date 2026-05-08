import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Award,
  Check,
  Clock,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
  SafeAreaView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");
const STORAGE_KEY = "@taskflow_tasks";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showInput, setShowInput] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const inputSlideAnim = useRef(new Animated.Value(-100)).current;
  const headerScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadTasks();
    Animated.spring(slideAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 40,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      saveTasks(tasks);
    }
  }, [tasks, isLoading]);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        setTasks(JSON.parse(stored));
      } else {
        const sample = [
          {
            id: "1",
            title: "Welcome to TaskFlow Premium",
            completed: false,
            createdAt: Date.now(),
          },
          {
            id: "2",
            title: "Swipe to delete tasks",
            completed: false,
            createdAt: Date.now() - 1000,
          },
          {
            id: "3",
            title: "Double tap to complete",
            completed: true,
            createdAt: Date.now() - 2000,
          },
          {
            id: "4",
            title: "Enjoy the animations!",
            completed: false,
            createdAt: Date.now() - 3000,
          },
        ];
        setTasks(sample);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveTasks = async (tasksToSave) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasksToSave));
    } catch (error) {
      console.error(error);
    }
  };

  const addTask = () => {
    const trimmed = newTaskTitle.trim();
    if (trimmed === "") {
      animateShake();
      Alert.alert("Empty Task", "Please enter a task", [{ text: "OK" }]);
      return;
    }

    const newTask = {
      id: Date.now().toString(),
      title: trimmed,
      completed: false,
      createdAt: Date.now(),
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle("");
    setShowInput(false);
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0.7,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateShake = () => {
    Animated.sequence([
      Animated.timing(headerScale, {
        toValue: 1.02,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(headerScale, {
        toValue: 0.98,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(headerScale, {
        toValue: 1,
        duration: 50,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const toggleTask = (id) => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const deleteTask = (id, title) => {
    Alert.alert("Delete Task", Remove "${title}"?, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            setTasks(tasks.filter((task) => task.id !== id));
            fadeAnim.setValue(1);
          });
        },
      },
    ]);
  };

  const completeAllTasks = () => {
    if (tasks.length === 0) {
      Alert.alert("No Tasks", "Nothing to complete");
      return;
    }
    Animated.timing(fadeAnim, {
      toValue: 0.5,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setTasks(tasks.map((task) => ({ ...task, completed: true })));
      fadeAnim.setValue(1);
    });
  };

  const deleteCompletedTasks = () => {
    const completed = tasks.filter((t) => t.completed);
    if (completed.length === 0) {
      Alert.alert("No Completed Tasks", "Nothing to delete");
      return;
    }
    Alert.alert(
      "Delete Completed",
      Remove ${completed.length} completed task(s)?,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }).start(() => {
              setTasks(tasks.filter((t) => !t.completed));
              fadeAnim.setValue(1);
            });
          },
        },
      ],
    );
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const TaskItem = ({ item, index }) => {
    const translateX = useRef(new Animated.Value(0)).current;

    const handleDelete = () => {
      Animated.spring(translateX, {
        toValue: -width,
        speed: 20,
        useNativeDriver: true,
      }).start(() => deleteTask(item.id, item.title));
    };

    return (
      <Animated.View
        style={{
          transform: [{ translateX }],
          opacity: fadeAnim,
        }}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => toggleTask(item.id)}
          onLongPress={handleDelete}
          style={{
            backgroundColor: item.completed
              ? "rgba(139, 92, 246, 0.05)"
              : "white",
            transform: [{ scale: scaleAnim }],
          }}
          className="mx-5 mb-3 rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
        >
          <View className="flex-row items-center p-4">
            <View
              className={`w-6 h-6 rounded-full border-2 mr-3 items-center justify-center ${
                item.completed
                  ? "bg-purple-500 border-purple-500"
                  : "border-gray-300"
              }`}
            >
              {item.completed && <Check size={14} color="white" />}
            </View>

            <Text
              className={`flex-1 text-base ${item.completed ? "line-through text-gray-400" : "text-gray-800"}`}
              style={{ fontFamily: "System" }}
            >
              {item.title}
            </Text>

            <TouchableOpacity
              onPress={() => deleteTask(item.id, item.title)}
              className="p-1"
            >
              <Trash2 size={18} color="#F472B6" />
            </TouchableOpacity>
          </View>

          {!item.completed && (
            <View
              className="h-0.5 bg-gradient-to-r from-purple-500 to-pink-500"
              style={{ width: "100%" }}
            />
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Sparkles size={40} color="#8B5CF6" />
          <Text className="mt-4 text-gray-400">Loading tasks...</Text>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      {/* Gradient Header */}
      <View className="bg-white border-b border-gray-100">
        <Animated.View style={{ transform: [{ scale: headerScale }] }}>
          <View className="px-5 pt-4 pb-6">
            <View className="flex-row justify-between items-start mb-4">
              <View>
                <Text className="text-3xl font-bold text-gray-800">
                  TaskFlow
                </Text>
                <Text className="text-sm text-gray-400 mt-1">
                  Stay organized, stay productive
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setShowInput(!showInput);
                  Animated.spring(inputSlideAnim, {
                    toValue: showInput ? -100 : 0,
                    tension: 40,
                    friction: 6,
                    useNativeDriver: true,
                  }).start();
                }}
                className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full items-center justify-center shadow-lg"
                style={{ elevation: 5 }}
              >
                {showInput ? (
                  <X size={24} color="white" />
                ) : (
                  <Plus size={24} color="black" />
                )}
              </TouchableOpacity>
            </View>

            {/* Animated Input Section */}
            {showInput && (
              <Animated.View
                style={{ transform: [{ translateY: inputSlideAnim }] }}
                className="mt-2"
              >
                <View className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
                  <TextInput
                    className="bg-white rounded-xl px-4 py-3 text-base border border-gray-200 mb-3"
                    placeholder="What needs to be done?"
                    placeholderTextColor="#D1D5DB"
                    value={newTaskTitle}
                    onChangeText={setNewTaskTitle}
                    autoFocus={true}
                    onSubmitEditing={addTask}
                  />
                  <TouchableOpacity
                    onPress={addTask}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 py-3 rounded-xl"
                  >
                    <Text className="text-white text-center font-semibold">
                      Add Task
                    </Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            )}
          </View>
        </Animated.View>
      </View>

      {/* Statistics Section with Animations */}
      <Animated.View style={{ transform: [{ translateY: slideAnim }] }}>
        <View className="flex-row mx-5 mt-5 mb-4">
          <View className="flex-1 bg-white rounded-2xl p-4 mr-2 shadow-sm border border-gray-100">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-2xl font-bold text-gray-800">
                  {totalTasks}
                </Text>
                <Text className="text-xs text-gray-400 mt-1">Total Tasks</Text>
              </View>
              <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center">
                <TrendingUp size={20} color="#3B82F6" />
              </View>
            </View>
          </View>

          <View className="flex-1 bg-white rounded-2xl p-4 mx-1 shadow-sm border border-gray-100">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-2xl font-bold text-green-600">
                  {completedTasks}
                </Text>
                <Text className="text-xs text-gray-400 mt-1">Completed</Text>
              </View>
              <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center">
                <Award size={20} color="#10B981" />
              </View>
            </View>
          </View>

          <View className="flex-1 bg-white rounded-2xl p-4 ml-2 shadow-sm border border-gray-100">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-2xl font-bold text-orange-600">
                  {pendingTasks}
                </Text>
                <Text className="text-xs text-gray-400 mt-1">Pending</Text>
              </View>
              <View className="w-10 h-10 bg-orange-100 rounded-full items-center justify-center">
                <Clock size={20} color="#F59E0B" />
              </View>
            </View>
          </View>
        </View>

        {/* Progress Ring Style Bar */}
        <View className="mx-5 mb-5">
          <View className="bg-white rounded-2xl p-4 border border-gray-100">
            <View className="flex-row justify-between mb-2">
              <Text className="text-sm font-semibold text-gray-700">
                Progress
              </Text>
              <Text className="text-sm font-bold text-purple-500">
                {completionRate}%
              </Text>
            </View>
            <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <Animated.View
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                style={{ width: ${completionRate}% }}
              />
            </View>
          </View>
        </View>
      </Animated.View>

      {/* Action Buttons */}
      <View className="flex-row mx-5 mb-4">
        <TouchableOpacity
          onPress={completeAllTasks}
          className="flex-1 mr-2 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600"
          activeOpacity={0.8}
        >
          <Text className="text-white text-center font-semibold">
            Complete All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={deleteCompletedTasks}
          className="flex-1 ml-2 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-pink-600"
          activeOpacity={0.8}
        >
          <Text className="text-white text-center font-semibold">
            Clear Completed
          </Text>
        </TouchableOpacity>
      </View>

      {/* Task List */}
      {tasks.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <View className="items-center">
              <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-4">
                <Sparkles size={40} color="#D1D5DB" />
              </View>
              <Text className="text-gray-400 text-lg font-medium">
                No tasks yet
              </Text>
              <Text className="text-gray-400 text-sm mt-2 text-center">
                Tap the + button to add your first task
              </Text>
            </View>
          </Animated.View>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <TaskItem item={item} index={index} />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </SafeAreaView>
  );
}