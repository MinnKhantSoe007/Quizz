import { Text, View, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStyles } from "./style";
import { useColors } from '../../theme/theme';
import Loader from "../../components/Loader";
import ConfirmDialog from "../../components/ConfirmDialog";
import Pager from "../../components/Pager";
import ResultSummary from "./ResultSummary";
import QuizProgress from "../../components/QuizProgress";
import React, { useState, useEffect, useRef } from "react";
import { TouchableRipple } from "react-native-paper";
import { Ionicons, Entypo } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from "expo-audio";
import { Music } from "../../resource/music";
import { FIREBASE_FIRESTORE as firestore } from "../../../firebaseConfig";
import { collection, query, where, onSnapshot, doc, addDoc, serverTimestamp } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseDateTime, secondsLeft } from '../../utils/format';

// Outside the component: React Compiler rejects assigning to a hook's return value inside it.
const loopForever = (player) => {
  player.loop = true;
};

const TAP_SLOP = 10; // how far a finger may move, in points, and still count as a tap

// Outside QuizTest so options keep their identity between renders instead of remounting.
function AnswerOption({ option, index, questionId, selectedIndex, correctOption, quizEnded, isOptionDisabled, onPress }) {
  const styles = useStyles();
  // By position, not text: two options can read the same.
  const isSelected = selectedIndex[questionId] === index;
  const touchStart = useRef(null);
  const isCorrect = correctOption === option;

  if (!option) {
    return null; // Do not render the option if it is empty
  }

  let containerStyle = styles.answer_container;
  let showSelectedText = false;

  if (isSelected && !quizEnded) {
    containerStyle = styles.selected_option_container; // Highlight selected option while quiz is in progress
    showSelectedText = true;
  } else if (quizEnded && isCorrect) {
    containerStyle = styles.correct_answer_container; // Reveal the correct option once the quiz ends
    showSelectedText = true;
  } else if (quizEnded && isSelected && !isCorrect) {
    containerStyle = styles.wrong_answer_container; // Highlight the wrong pick once the quiz ends
    showSelectedText = true;
  }

  return (
    <TouchableRipple
      onPressIn={({ nativeEvent }) => {
        touchStart.current = nativeEvent;
      }}
      // The native pager doesn't cancel the press when it takes over a drag, so a swipe that
      // starts on an answer would also pick it. A press whose finger travelled isn't a tap.
      onPress={({ nativeEvent }) => {
        const start = touchStart.current;
        const travelled = start
          ? Math.hypot(nativeEvent.pageX - start.pageX, nativeEvent.pageY - start.pageY)
          : 0;
        if (!(travelled > TAP_SLOP)) onPress(index, questionId);
      }}
      borderless
      disabled={isOptionDisabled}
      style={styles.rippleWrapper}
    >
      <View style={containerStyle}>
        <Text style={[styles.answer, showSelectedText && styles.answerSelected]}>
          {index + 1}. {option}
        </Text>
      </View>
    </TouchableRipple>
  );
}

export default function QuizTest({ navigation, route }) {
  const Colors = useColors();
  const styles = useStyles();
  const { timeLimit, category, difficultyLevel } = route.params;
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentOptionSelected, setCurrentOptionSelected] = useState({});
  const [isOptionDisabled, setIsOptionDisabled] = useState(false);
  const [score, setScore] = useState(0);
  const [scoreModal, setScoreModal] = useState(false);
  const [backModal, setBackModal] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [quizEnded, setQuizEnded] = useState(false);
  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  useEffect(() => {
    const fetchData = async () => {
      const quizzesRef = collection(doc(firestore, "categories", category.id), 'quizzes');
      const quizzesQuery = query(quizzesRef, where("level", "==", difficultyLevel));

      try {
        return onSnapshot(quizzesQuery, (snapshot) => {
          const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
          const selectedQuestions = data.sort(() => 0.5 - Math.random());
          setQuestions(selectedQuestions);
        });
      } catch (error) {
        console.log("Error fetching data:", error);
      }
    };

    fetchData();
  }, [category, difficultyLevel]);

  const musicPlayer = useAudioPlayer(Music.music.music);
  const musicStatus = useAudioPlayerStatus(musicPlayer);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true, // iOS rejects duckOthers unless this is true
      interruptionMode: 'duckOthers',
      shouldRouteThroughEarpiece: false,
    }).catch(() => {});
  }, []);

  useEffect(() => {
    loopForever(musicPlayer);
  }, [musicPlayer]);

  useEffect(() => {
    if (quizEnded) {
      musicPlayer.pause();
    }
  }, [quizEnded, musicPlayer]);

  const handleSoundLogoPress = () => {
    if (musicStatus.playing) {
      musicPlayer.pause();
    } else {
      musicPlayer.play();
    }
  };

  const validateAnswer = (optionIndex, questionId) => {
    if (quizEnded) return; // Do not allow changes after the quiz ends
    setCurrentOptionSelected((prevSelected) => ({ ...prevSelected, [questionId]: optionIndex }));
  };

  // Memoized by React Compiler. The end-time interval below depends on that: if this changed
  // every render, the music status updates would keep restarting the interval.
  const endQuiz = async () => {
    if (quizEnded) return; // Ensure endQuiz is only called once

    setIsOptionDisabled(true);
    setQuizEnded(true);
    setBackModal(false); // iOS shows one modal at a time, and time can run out while asking to leave
    setScoreModal(true);

    // Calculate the score
    let totalScore = 0;
    questions.forEach((question) => {
      const picked = question.options.filter(Boolean)[currentOptionSelected[question.id]]; // as displayed
      if (question.correct_option == picked) {
        totalScore += question.score;
      }
    });
    setScore(totalScore);

    // Only signed-in players' results are saved: nobody can read a guest's.
    const studentUid = await AsyncStorage.getItem('studentUid');
    if (!studentUid || studentUid === 'guest') return;
    const studentName = await AsyncStorage.getItem('studentName');

    // Calculate percent score
    const totalPossibleScore = questions.reduce((total, question) => total + question.score, 0);
    const percentScore = Math.round((totalScore / totalPossibleScore) * 100);

    // Prepare the history data
    const historyData = {
      studentName,
      studentUid,
      createdAt: serverTimestamp(),
      categoryName: category?.title,
      categoryId: category?.id, // Assuming category has a name property
      difficultyLevel,
      percent: percentScore,
    };

    try {
      // Add the history data to Firestore
      const historyRef = collection(firestore, 'history');
      await addDoc(historyRef, historyData);
    } catch (error) {
      console.error('Error adding history data:', error);
    }
  };

  useEffect(() => {
    // Assuming endTime is the same for all questions
    const endTime = parseDateTime(questions[0]?.endTime);
    if (!endTime || quizEnded) return;

    const timer = setInterval(() => {
      if (new Date() >= endTime) endQuiz();
    }, 1000);

    return () => clearInterval(timer);
  }, [questions, quizEnded, endQuiz]); // endQuiz changes with the answers, so it never scores stale ones

  const goHome = () => {
    setScoreModal(false);
  };

  const goToPrevious = () => {
    setCurrentQuestionIndex((index) => Math.max(0, index - 1));
  };

  const goToNext = () => {
    if (!quizEnded && isLastQuestion) {
      endQuiz();
      return;
    }
    setCurrentQuestionIndex((index) => Math.min(questions.length - 1, index + 1));
  };

  const renderQuestion = (index) => {
    const question = questions[index];

    return (
      <>
        <View style={styles.metaRow}>
          <Text style={styles.questionCount}>
            Question: {index + 1}/{questions.length}
          </Text>
          <Text style={styles.levelText}>Level : {difficultyLevel}</Text>
        </View>

        <Text style={styles.questionText}>{question.question}</Text>

        <ScrollView style={styles.optionsScroll} showsVerticalScrollIndicator={false}>
          {question.options.filter(Boolean).map((option, optionIndex) => (
            <AnswerOption
              key={optionIndex}
              option={option}
              index={optionIndex}
              questionId={question.id}
              selectedIndex={currentOptionSelected}
              correctOption={question.correct_option}
              quizEnded={quizEnded}
              isOptionDisabled={isOptionDisabled}
              onPress={validateAnswer}
            />
          ))}

          {quizEnded && question.reason ? <Text style={styles.reasonText}>{question.reason}</Text> : null}
        </ScrollView>
      </>
    );
  };

  const totalPossible = questions.reduce((total, question) => total + question.score, 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSoundLogoPress} disabled={quizEnded} activeOpacity={0.75}>
          <Entypo
            name={musicStatus.playing ? 'sound' : 'sound-mute'}
            size={22}
            color={quizEnded ? Colors.textPlaceholder : Colors.textPrimary}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {category?.title}
        </Text>

        <TouchableOpacity onPress={() => setBackModal(true)} activeOpacity={0.75}>
          <Ionicons name="close" size={26} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {!currentQuestion ? (
        <Loader />
      ) : (
        <>
          <View style={styles.card}>
            <TimerComponent initialTime={timeLimit * 60} isOptionDisabled={isOptionDisabled} handleNext={endQuiz} />

            <Pager
              page={currentQuestionIndex}
              count={questions.length}
              onPageChange={setCurrentQuestionIndex}
              renderPage={renderQuestion}
            />
          </View>

          <View style={styles.navRow}>
            {currentQuestionIndex > 0 ? (
              <TouchableOpacity onPress={goToPrevious} style={styles.navButton} activeOpacity={0.75}>
                <Ionicons name="chevron-back" size={18} color={Colors.textPrimary} />
                <Text style={styles.navButtonText}>Previous</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}

            {(!quizEnded || !isLastQuestion) && (
              <TouchableOpacity onPress={goToNext} style={styles.navButton} activeOpacity={0.75}>
                <Text
                  style={[
                    styles.navButtonText,
                    !quizEnded && isLastQuestion && styles.navButtonTextPrimary,
                  ]}
                >
                  {!quizEnded && isLastQuestion ? 'Submit' : 'Next'}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={!quizEnded && isLastQuestion ? Colors.primary : Colors.textPrimary}
                />
              </TouchableOpacity>
            )}
          </View>
        </>
      )}

      <ConfirmDialog visible={scoreModal} title={null} confirmLabel="See Results" onConfirm={goHome}>
        <ResultSummary score={score} total={totalPossible} />
      </ConfirmDialog>

      <ConfirmDialog
        visible={backModal}
        message={
          quizEnded
            ? "You can't see the correct answers and reasons again."
            : 'You will lose all your progress.'
        }
        confirmLabel="Leave"
        destructive
        onConfirm={() => {
          setBackModal(false);
          navigation.popTo('Category');
        }}
        onCancel={() => setBackModal(false)}
      />
    </SafeAreaView>
  );
}

const TimerComponent = ({ initialTime, isOptionDisabled, handleNext }) => {
  const styles = useStyles();
  // Time left is read from a fixed deadline, not counted down tick by tick: timers pause while
  // the app is in the background, but the clock doesn't.
  const [deadline] = useState(() => Date.now() + initialTime * 1000);
  const [remainingTime, setRemainingTime] = useState(initialTime);

  useEffect(() => {
    if (isOptionDisabled) return undefined;

    const timer = setInterval(() => {
      const left = secondsLeft(deadline);
      setRemainingTime(left);
      if (left === 0) {
        clearInterval(timer);
        handleNext();
      }
    }, 250);

    return () => clearInterval(timer);
  }, [deadline, isOptionDisabled, handleNext]); // handleNext changes with the answers, so none are lost

  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;

  return (
    <>
      <Text style={styles.timerText}>
        {minutes}m {seconds}s remaining
      </Text>
      {/* Starts full and drains as the time runs out. */}
      <QuizProgress value={initialTime > 0 ? remainingTime / initialTime : 0} />
    </>
  );
}
