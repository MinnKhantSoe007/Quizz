import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { collection, addDoc, updateDoc, deleteDoc, onSnapshot, doc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { FIREBASE_FIRESTORE as firestore } from '../../../firebaseConfig';
import AppButton from '../../components/AppButton';
import ScreenHeader from '../../components/ScreenHeader';
import ConfirmDialog from '../../components/ConfirmDialog';
import DateTimeField from '../../components/DateTimeField';
import DateTimePickerModal from '../../components/DateTimePickerModal';
import InputField from '../../components/InputField';
import RemoveButton from '../../components/RemoveButton';
import Loader from '../../components/Loader';
import SegmentedControl from '@expo/ui/community/segmented-control';
import SelectField from '../../components/SelectField';
import Toast from '../../components/Toast';
import { useToast } from '../../hooks/useToast';
import { Colors } from '../../theme/theme';
import { DURATION_MINUTES, LEVEL_MODE, MIN_OPTIONS } from '../../utils/constant';
import { authenticateDevice } from '../../utils/localAuth';
import { digitsOnly, formatDateTime, parseDateTime } from '../../utils/format';
import { styles } from './style';

// Filled options first, padded with blank slots up to the minimum.
const toOptionSlots = (saved = []) => {
  const filled = saved.filter(Boolean);
  return [...filled, ...Array(Math.max(0, MIN_OPTIONS - filled.length)).fill('')];
};

/** Add Question form. Pass `quiz` in route params to edit that question instead. */
export default function CreateQuiz({ route, navigation }) {
  const { categoryId, quiz } = route.params;
  const isEdit = !!quiz;
  const initialOptions = toOptionSlots(quiz?.options);

  const [question, setQuestion] = useState(quiz?.question ?? '');
  const [options, setOptions] = useState(initialOptions);
  const [correctIndex, setCorrectIndex] = useState(Math.max(0, initialOptions.indexOf(quiz?.correct_option)));
  const [reason, setReason] = useState(quiz?.reason ?? '');
  const [score, setScore] = useState(quiz ? String(quiz.score) : '');
  const [levelMode, setLevelMode] = useState(isEdit ? LEVEL_MODE.EXISTING : LEVEL_MODE.NEW);
  const [level, setLevel] = useState(quiz?.level ?? '');
  const [duration, setDuration] = useState(quiz ? String(quiz.duration) : '');
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [picking, setPicking] = useState(null); // 'start' | 'end' | null
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [quizData, setQuizData] = useState([]);
  const [availableLevels, setAvailableLevels] = useState([]);
  const { toastMessage, showToast } = useToast();

  const isExisting = levelMode === LEVEL_MODE.EXISTING;

  useEffect(() => {
    setLoading(true);
    const unsubscribe = onSnapshot(collection(doc(firestore, 'categories', categoryId), 'quizzes'), (snapshot) => {
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setQuizData(data);
      setAvailableLevels(Array.from(new Set(data.map((item) => item.level))));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [categoryId]);

  // Existing level: inherit its duration and window. New level: start blank.
  useEffect(() => {
    if (!isExisting) {
      setDuration('');
      setStartTime(null);
      setEndTime(null);
      return;
    }

    const selected = quizData.find((item) => item.level === level);
    if (selected) {
      setDuration(String(selected.duration));
      setStartTime(parseDateTime(selected.startTime));
      setEndTime(parseDateTime(selected.endTime));
    }
  }, [isExisting, level, quizData]);

  const chooseLevelMode = (mode) => {
    setLevelMode(mode);
    setLevel(mode === LEVEL_MODE.EXISTING ? availableLevels[0] || '' : '');
  };

  const setOptionAt = (index, text) =>
    setOptions((prev) => prev.map((option, i) => (i === index ? text : option)));

  const removeOption = (index) => {
    setOptions((prev) => prev.filter((_, i) => i !== index));
    setCorrectIndex((prev) => (index < prev ? prev - 1 : index === prev ? 0 : prev));
  };

  // A level inherited from an older quiz may use a duration that isn't in the standard list.
  const durationChoices = duration && !DURATION_MINUTES.includes(Number(duration))
    ? [...DURATION_MINUTES, Number(duration)].sort((a, b) => a - b)
    : DURATION_MINUTES;

  const handleSave = async () => {
    const filledOptions = options.map((option) => option.trim()).filter(Boolean);
    const correctOption = options[correctIndex].trim();

    if (!question.trim() || !level.trim() || !score.trim() || !duration.trim()) {
      return showToast('Please fill in related fields.');
    }
    if (filledOptions.length < 2 || !correctOption) {
      return showToast('Add at least two options and pick a filled one as correct.');
    }
    if (startTime && endTime && endTime <= startTime) {
      return showToast('End time must be greater than start time.');
    }
    if (!isExisting && quizData.some((item) => item.level === level)) {
      return showToast("A level with the same name exists. Choose 'Add to existing level'.");
    }

    const data = {
      question,
      options: filledOptions,
      correct_option: correctOption,
      reason,
      level,
      score: parseInt(score, 10),
      duration,
      startTime: startTime ? startTime.toISOString() : null,
      endTime: endTime ? endTime.toISOString() : null,
    };

    const creatorUid = getAuth().currentUser?.uid ?? null;

    setSaving(true);
    try {
      if (isEdit) {
        await updateDoc(doc(firestore, 'categories', categoryId, 'quizzes', quiz.id), data);
      } else {
        await addDoc(collection(firestore, 'categories', categoryId, 'quizzes'), {
          ...data,
          creatorUid,
        });
      }
      navigation.goBack();
    } catch (error) {
      showToast(`Error saving question: ${error.message}`);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    setConfirmDelete(false);
    setSaving(true);
    const deleteQuestion = async () => {
      if (!(await authenticateDevice('Authenticate to delete this question'))) {
        return showToast('Authentication failed. Question not deleted.');
      }
      await deleteDoc(doc(firestore, 'categories', categoryId, 'quizzes', quiz.id));
      navigation.goBack();
    };

    await deleteQuestion()
      .catch((error) => {
        showToast(`Error deleting question: ${error.message}`);
      })
      .finally(() => setSaving(false));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title={isEdit ? 'Edit Question' : 'Add Question'}
        disabled={saving}
        style={styles.header}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <DateTimePickerModal
          open={picking !== null}
          date={(picking === 'start' ? startTime : endTime) || new Date()}
          onCancel={() => setPicking(null)}
          onConfirm={(date) => {
            (picking === 'start' ? setStartTime : setEndTime)(date);
            setPicking(null);
          }}
        />

        <InputField label="Question :" placeholder="Enter the question" value={question} onChangeText={setQuestion} />

        <Text style={styles.label}>Options :</Text>
        {options.map((option, index) => (
          <View key={index} style={styles.optionRow}>
            <View style={styles.optionNumber}>
              <Text style={styles.optionNumberText}>{index + 1}</Text>
            </View>
            <InputField
              style={styles.optionInput}
              placeholder={`Option ${index + 1}`}
              value={option}
              onChangeText={(text) => setOptionAt(index, text)}
            />
            {options.length > MIN_OPTIONS && (
              <View style={styles.removeOption}>
                <RemoveButton onPress={() => removeOption(index)} />
              </View>
            )}
          </View>
        ))}
        <TouchableOpacity style={styles.addOption} onPress={() => setOptions((prev) => [...prev, ''])}>
          <Ionicons name="add-circle-outline" size={32} color={Colors.primary} />
          <Text style={styles.addOptionText}>Add Option</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Correct Option :</Text>
        <SegmentedControl
          // Remount when the count changes: Android otherwise keeps the old rounded end on a middle segment.
          key={options.length}
          style={styles.segmented}
          tintColor={Colors.primaryHighlight}
          // Same numbers as the option rows above.
          values={options.map((_, index) => `${index + 1}`)}
          selectedIndex={correctIndex}
          onChange={({ nativeEvent }) => setCorrectIndex(nativeEvent.selectedSegmentIndex)}
        />

        <InputField label="Reason :" placeholder="Enter Reason" value={reason} onChangeText={setReason} />

        <InputField
          label="Score :"
          placeholder="Enter Score"
          value={score}
          onChangeText={(text) => setScore(digitsOnly(text))}
          keyboardType="number-pad"
        />

        <SegmentedControl
          style={styles.segmented}
          tintColor={Colors.primaryHighlight}
          values={['New Level', 'Existing Level']}
          selectedIndex={isExisting ? 1 : 0}
          onChange={({ nativeEvent }) =>
            chooseLevelMode(nativeEvent.selectedSegmentIndex === 1 ? LEVEL_MODE.EXISTING : LEVEL_MODE.NEW)
          }
        />

        {isExisting ? (
          <SelectField
            label="Level :"
            value={level}
            onChange={setLevel}
            items={availableLevels.map((item) => ({ label: item, value: item }))}
          />
        ) : (
          <InputField label="Level :" placeholder="Enter Level" value={level} onChangeText={setLevel} />
        )}

        <SelectField
          label="Duration :"
          value={duration}
          onChange={setDuration}
          placeholder="Select duration"
          disabled={isExisting}
          items={durationChoices.map((minutes) => ({
            label: `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`,
            value: String(minutes),
          }))}
        />

        <View style={styles.timeRow}>
          <View style={styles.timeCol}>
            <Text style={styles.label}>Start Time :</Text>
            <DateTimeField
              value={formatDateTime(startTime)}
              placeholder="Select Start Time"
              disabled={isExisting}
              onPress={() => setPicking('start')}
            />
          </View>
          <View style={styles.timeCol}>
            <Text style={styles.label}>End Time :</Text>
            <DateTimeField
              value={formatDateTime(endTime)}
              placeholder="Select End Time"
              disabled={isExisting}
              onPress={() => setPicking('end')}
            />
          </View>
        </View>

        {loading ? (
          <Loader />
        ) : (
          <>
            <AppButton
              label={isEdit ? 'Update' : 'Create'}
              onPress={handleSave}
              variant="filled"
              loading={saving}
              style={styles.primaryButton}
            />
            {isEdit && (
              <AppButton
                label="Delete"
                onPress={() => setConfirmDelete(true)}
                variant="filled"
                color={Colors.error}
                disabled={saving}
                style={styles.deleteButton}
              />
            )}
          </>
        )}
      </ScrollView>

      <ConfirmDialog
        visible={confirmDelete}
        message="This question will be permanently deleted."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />

      <Toast message={toastMessage} />
    </SafeAreaView>
  );
}
