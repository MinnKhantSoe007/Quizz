import React, { useState, useEffect } from "react";
import { FlatList, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStyles } from "./style";
import { FIREBASE_FIRESTORE as firestore } from "../../../firebaseConfig";
import { collection, doc, onSnapshot, query, where } from "firebase/firestore";
import { authenticateDevice } from "../../utils/localAuth";
import ScreenHeader from '../../components/ScreenHeader';
import Toast from '../../components/Toast';
import { useToast } from '../../hooks/useToast';
import CategoryCard from "../../components/CategoryCard";
import FloatingButton from '../../components/FloatingButton';
import SortSheet from "../../components/SortSheet";
import SearchBar from "../../components/SearchBar";
import Loader from "../../components/Loader";
import EmptyState from '../../components/EmptyState';
import { useColors } from '../../theme/theme';
import { formatShortDateTime, parseDateTime } from "../../utils/format";
import { dismissKeyboardOnTap } from '../../utils/keyboard';

export default function Level({ navigation, route }) {
  const Colors = useColors();
  const styles = useStyles();
  const { category, studentName, studentUid } = route.params;
  const [loading, setLoading] = useState(false);
  const [levels, setLevels] = useState([]);
  const [now, setNow] = useState(() => new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [sortOption, setSortOption] = useState("");
  const { toastMessage, showToast } = useToast();
  const [bests, setBests] = useState({}); // level -> highest percent

  useEffect(() => {
    if (studentName === "guest") return; // Guest results aren't saved
    // Both filters are required: the rules reject any wider history query.
    return onSnapshot(
      query(
        collection(firestore, "history"),
        where("studentUid", "==", studentUid),
        where("categoryId", "==", category.id),
      ),
      (snapshot) => {
        const next = {};
        snapshot.forEach((entry) => {
          const { difficultyLevel, percent } = entry.data();
          next[difficultyLevel] = Math.max(percent, next[difficultyLevel] ?? 0);
        });
        setBests(next);
      },
      (error) => console.log("Error fetching best scores:", error),
    );
  }, [category.id, studentName, studentUid]);

  useEffect(() => {
    setLoading(true);
    const quizzesRef = collection(
      doc(firestore, "categories", category.id),
      "quizzes",
    );

    return onSnapshot(
      quizzesRef,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        // Extract unique 'level' values
        const uniqueLevels = Array.from(
          new Set(data.map((item) => item.level)),
        );

        // Map each unique level to include score, duration, startTime, and endTime
        setLevels(
          uniqueLevels.map((level) => {
            // Assuming all items for a level have the same score, duration, startTime, and endTime
            const item = data.find((item) => item.level === level);
            return {
              level,
              score: parseInt(item.score), // Convert score to integer
              duration: item.duration,
              startTime: parseDateTime(item.startTime),
              endTime: parseDateTime(item.endTime),
            };
          }),
        );
        setLoading(false);
      },
      (error) => {
        console.log("Error fetching data:", error);
        setLoading(false);
      },
    );
  }, [category.id]);

  // Tick so levels appear at their start time and disappear at their end time.
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter levels based on startTime, endTime, and studentName
  const openLevels = levels.filter(({ startTime, endTime }) => {
    if (studentName === "guest" && endTime) {
      return false; // Hide levels with endTime for guest users
    }
    return (!startTime || now >= startTime) && (!endTime || now <= endTime);
  });

  const filteredCategories = openLevels
    .filter((item) =>
      item.level.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortOption === "level") {
        return a.level.localeCompare(b.level); // Sort by level
      } else if (sortOption === "duration") {
        return parseInt(a.duration) - parseInt(b.duration); // Sort by duration (ascending)
      }
      return 0;
    });

  const handleLevel = async (difficultyLevel, timeLimit) => {
    if (studentName != "guest") {
      const authenticated = await authenticateDevice("Authenticate to play");
      if (authenticated) {
        navigation.navigate("QuizTest", {
          difficultyLevel,
          timeLimit,
          category,
        });
      } else {
        showToast("You need to authenticate to play.");
      }
    } else {
      navigation.navigate("QuizTest", { difficultyLevel, timeLimit, category });
    }
  };

  const renderCategoryItem = ({ item }) => (
    <CategoryCard
      title={`Level: ${item.level}`}
      subtitle={`Duration: ${item.duration} minutes${bests[item.level] === undefined ? "" : `\nBest: ${bests[item.level]}%`}${item.endTime ? `\nEnds ${formatShortDateTime(item.endTime)}` : ""}`}
      highlighted={!!(item.startTime || item.endTime)}
      onPress={() => handleLevel(item.level, item.duration)}
    />
  );

  const handleSort = (sortKey) => {
    setSortOption(sortKey);
    setSortModalVisible(false);
  };

  const clearSort = () => handleSort("");

  return (
    <SafeAreaView style={styles.container} {...dismissKeyboardOnTap}>
      <ScreenHeader title="Choose Level" onPress={() => navigation.popTo("Category")} />

      <SearchBar
        placeholder="Search by level..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        onFilterPress={() => setSortModalVisible(true)}
      />

      <View style={styles.listContainer}>
        {loading ? (
          <Loader style={styles.loader} />
        ) : filteredCategories.length === 0 ? (
          <EmptyState
            icon={searchQuery ? "search" : "level"}
            title={searchQuery ? "No matching levels" : "No levels right now"}
            description={searchQuery ? "Try a different search." : "Timed levels appear here when they open."}
          />
        ) : (
          <FlatList
            keyboardDismissMode="on-drag"
            data={filteredCategories}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.level}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>

      {studentName != "guest" && (
        <FloatingButton
          icon="ranking"
          side="left"
          color={Colors.secondary}
          onPress={() =>
            navigation.navigate("History", {
              studentName,
              studentUid,
              category,
              filteredCategories,
            })
          }
        />
      )}

      <SortSheet
        visible={sortModalVisible}
        onClose={() => setSortModalVisible(false)}
        options={[
          { label: "Level", value: "level" },
          { label: "Duration", value: "duration" },
        ]}
        value={sortOption}
        onSelect={handleSort}
        onClear={clearSort}
      />

      <Toast message={toastMessage} />
    </SafeAreaView>
  );
}
