import { Text, View, TouchableOpacity, ScrollView, Pressable, Platform, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStyles } from "./style";
import { useColors } from '../../theme/theme';
import Loader from "../../components/Loader";
import ConfirmDialog from "../../components/ConfirmDialog";
import AppButton from "../../components/AppButton";
import EmptyState from "../../components/EmptyState";
import ResultSummary from "./ResultSummary";
import QuizProgress from "../../components/QuizProgress";
import React, { useState, useEffect } from "react";
import Ionicons from '@expo/vector-icons/Ionicons';
import Entypo from '@expo/vector-icons/Entypo';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from "expo-audio";
import { Music } from "../../resource/music";
import { FIREBASE_FIRESTORE as firestore } from "../../../firebaseConfig";
import { collection, query, where, getDocs, doc, addDoc, serverTimestamp } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseDateTime, secondsLeft, shuffle } from '../../utils/format';

// Outside the component: React Compiler rejects assigning to a hook's return value inside it.
const loopForever = (player) => {
  player.loop = true;
};

// Outside QuizTest so options keep their identity between renders instead of remounting.
function AnswerOption({ option, index, questionId, selectedIndex, correctOption, quizEnded, isOptionDisabled, onPress }) {
  const styles = useStyles();
  // By position, not text: two options can read the same.
  const isSelected = selectedIndex[questionId] === index;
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
    <Pressable
      onPress={() => onPress(index, questionId)}
      disabled={isOptionDisabled}
      android_ripple={{ foreground: true }}
      // Android shows the ripple; iOS dims while pressed.
      style={({ pressed }) => [styles.rippleWrapper, pressed && Platform.OS === "ios" && { opacity: 0.7 }]}
      accessibilityRole="button"
    >
      <View style={containerStyle}>
        <Text style={[styles.answer, showSelectedText && styles.answerSelected]}>
          {index + 1}. {option}
        </Text>
      </View>
    </Pressable>
  );
}

export default function QuizTest({ navigation, route }) {
  const Colors = useColors();
  const styles = useStyles();
  // preview: a quizzer trying their own level. Nothing is saved and the schedule is ignored.
  const { timeLimit, category, difficultyLevel, preview } = route.params;
  // A quizzer came from their question list, a player from the category list.
  const leave = () => (preview ? navigation.goBack() : navigation.popTo('Category'));
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentOptionSelected, setCurrentOptionSelected] = useState({});
  const [isOptionDisabled, setIsOptionDisabled] = useState(false);
  const [score, setScore] = useState(0);
  const [scoreModal, setScoreModal] = useState(false);
  const [backModal, setBackModal] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [loadError, setLoadError] = useState(null); // { title, description }
  const [attempt, setAttempt] = useState(0); // bumped by "Try Again"
  const [save, setSave] = useState(null); // { status: 'saving' | 'slow' | 'failed', data }
  const [quizEnded, setQuizEnded] = useState(false);
  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  // Read once, not listened to: a running quiz keeps the questions and order it started with.
  useEffect(() => {
    const quizzesRef = collection(doc(firestore, "categories", category.id), 'quizzes');

    getDocs(query(quizzesRef, where("level", "==", difficultyLevel)))
      .then((snapshot) => {
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        // Offline, an empty answer comes from the cache and says nothing about the server.
        if (data.length === 0) {
          setLoadError(snapshot.metadata.fromCache
            ? { title: "Couldn't load questions", description: 'Check your connection and try again.' }
            : { title: 'No questions yet', description: 'This level has no questions.' });
        }
        setQuestions(shuffle(data));
      })
      .catch((error) => {
        console.log("Error fetching data:", error);
        setLoadError({ title: "Couldn't load questions", description: 'Check your connection and try again.' });
      });
  }, [category, difficultyLevel, attempt]);

  const retryLoad = () => {
    setLoadError(null);
    setAttempt((count) => count + 1);
  };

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

  const saveResult = async (data) => {
    setSave({ status: 'saving', data });
    // Offline, addDoc neither resolves nor fails: it waits for the connection.
    const slow = setTimeout(() => setSave({ status: 'slow', data }), 5000);
    try {
      await addDoc(collection(firestore, 'history'), data);
      setSave(null);
    } catch (error) {
      console.error('Error adding history data:', error);
      setSave({ status: 'failed', data });
    } finally {
      clearTimeout(slow);
    }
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

    // A player may still be remembered on this phone, so a preview must stop here.
    if (preview) return;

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

    await saveResult(historyData);
  };

  useEffect(() => {
    // Assuming endTime is the same for all questions
    const endTime = parseDateTime(questions[0]?.endTime);
    if (preview || !endTime || quizEnded) return;

    const timer = setInterval(() => {
      if (new Date() >= endTime) endQuiz();
    }, 1000);

    return () => clearInterval(timer);
  }, [preview, questions, quizEnded, endQuiz]); // endQuiz changes with the answers, so it never scores stale ones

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
          <Text style={styles.levelText}>{preview ? 'Preview · ' : ''}Level : {difficultyLevel}</Text>
        </View>

        <Text style={styles.questionText}>{question.question}</Text>

        <ScrollView style={styles.optionsScroll} showsVerticalScrollIndicator={false}>
          {question.image ? (
            <Image
              source={{ uri: question.image }}
              style={styles.questionImage}
              resizeMode="contain"
              accessibilityLabel="Question image"
            />
          ) : null}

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

  // Shown in the score popup and, once that is closed, on the screen.
  const saveNotice = save && save.status !== 'saving' && (
    <View style={styles.saveNotice}>
      <Text style={styles.saveNoticeText}>
        {save.status === 'failed'
          ? "Your result wasn't saved."
          : 'Your result is not saved yet. Keep the app open until you are back online.'}
      </Text>
      {save.status === 'failed' && (
        <AppButton label="Retry Save" variant="outline" onPress={() => saveResult(save.data)} />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleSoundLogoPress}
          disabled={quizEnded}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={musicStatus.playing ? 'Mute music' : 'Play music'}
        >
          <Entypo
            name={musicStatus.playing ? 'sound' : 'sound-mute'}
            size={22}
            color={quizEnded ? Colors.textPlaceholder : Colors.textPrimary}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          {category?.title}
        </Text>

        <TouchableOpacity
          // No questions means no progress to lose.
          onPress={() => (currentQuestion ? setBackModal(true) : leave())}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Close quiz"
        >
          <Ionicons name="close" size={26} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {loadError ? (
        <>
          <EmptyState icon="question" title={loadError.title} description={loadError.description} />
          <AppButton label="Try Again" onPress={retryLoad} />
        </>
      ) : !currentQuestion ? (
        <Loader />
      ) : (
        <>
          <View style={styles.card}>
            <TimerComponent initialTime={timeLimit * 60} isOptionDisabled={isOptionDisabled} handleNext={endQuiz} />

            {/* Keyed so each question starts scrolled to the top. */}
            <View key={currentQuestion.id} style={styles.question}>
              {renderQuestion(currentQuestionIndex)}
            </View>
          </View>

          {saveNotice}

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
        <ResultSummary score={score} total={totalPossible} passScore={questions[0]?.passScore} />
        {saveNotice}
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
          leave();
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
