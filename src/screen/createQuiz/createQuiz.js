import React, { useState, useEffect } from 'react';
import { Animated, View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { collection, addDoc, updateDoc, onSnapshot, doc, writeBatch } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { FIREBASE_FIRESTORE as firestore } from '../../../firebaseConfig';
import AppButton from '../../components/AppButton';
import ScreenHeader from '../../components/ScreenHeader';
import ConfirmDialog from '../../components/ConfirmDialog';
import DateTimeField from '../../components/DateTimeField';
import DateTimePickerModal from '../../components/DateTimePickerModal';
import InputField from '../../components/InputField';
import RemoveButton from '../../components/RemoveButton';
import FloatingButton from '../../components/FloatingButton';
import Loader from '../../components/Loader';
import SegmentedControl from '@expo/ui/community/segmented-control';
import StepperField from '../../components/StepperField';
import SelectField from '../../components/SelectField';
import Toast from '../../components/Toast';
import { useToast } from '../../hooks/useToast';
import { useColors } from '../../theme/theme';
import { DURATION_MINUTES, LEVEL_MODE, MIN_OPTIONS } from '../../utils/constant';
import { authenticateDevice } from '../../utils/localAuth';
import { formatDateTime, parseDateTime } from '../../utils/format';
import { useImagePicker } from '../../hooks/useImagePicker';
import { uploadQuestionImage, deleteQuestionImage } from '../../utils/questionImage';
import { deleteQuestion } from '../../utils/deleteData';
import { useStyles } from './style';

// Filled options first, padded with blank slots up to the minimum.
const toOptionSlots = (saved = []) => {
  const filled = saved.filter(Boolean);
  return [...filled, ...Array(Math.max(0, MIN_OPTIONS - filled.length)).fill('')];
};

/** Add Question form. Pass `quiz` in route params to edit that question instead. */
import { useShake } from '../../animations';

export default function CreateQuiz({ route, navigation }) {
  const Colors = useColors();
  const styles = useStyles();
  const { categoryId, quiz } = route.params;
  const isEdit = !!quiz;
  const initialOptions = toOptionSlots(quiz?.options);

  const [question, setQuestion] = useState(quiz?.question ?? '');
  const [options, setOptions] = useState(initialOptions);
  const [correctIndex, setCorrectIndex] = useState(Math.max(0, initialOptions.indexOf(quiz?.correct_option)));
  const [reason, setReason] = useState(quiz?.reason ?? '');
  const [score, setScore] = useState(Number(quiz?.score) || 1);
  const [levelMode, setLevelMode] = useState(isEdit ? LEVEL_MODE.EXISTING : LEVEL_MODE.NEW);
  const [level, setLevel] = useState(quiz?.level ?? '');
  const [duration, setDuration] = useState(quiz ? String(quiz.duration) : '');
  const [passScore, setPassScore] = useState(quiz?.passScore ?? 0); // 0 means more than half
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [picking, setPicking] = useState(null); // 'start' | 'end' | null
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [quizData, setQuizData] = useState([]);
  const [availableLevels, setAvailableLevels] = useState([]);
  const { toastMessage, showToast } = useToast();
  const [savedImage, setSavedImage] = useState(quiz?.image ?? null); // null once removed
  // Whole picture, no crop; compressed to keep uploads small.
  const { uri: pickedImage, pickImage, clearImage } = useImagePicker({
    allowsEditing: false,
    aspect: undefined,
    quality: 0.6,
  });
  const imageUri = pickedImage || savedImage;
  const shaker = useShake();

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
      setPassScore(0);
      setStartTime(null);
      setEndTime(null);
      return;
    }

    const selected = quizData.find((item) => item.level === level);
    if (selected) {
      setDuration(String(selected.duration));
      setPassScore(selected.passScore ?? 0);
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

    if (!question.trim() || !level.trim() || !duration.trim()) {
      shaker.shake(
        ...[
          !question.trim() && 'question',
          !level.trim() && 'level',
          !duration.trim() && 'duration',
        ].filter(Boolean)
      );
      return showToast('Please fill in related fields.');
    }
    if (filledOptions.length < 2 || !correctOption) {
      // Too few: shake the empty rows. Otherwise the problem is the empty row picked as correct.
      shaker.shake(
        ...(filledOptions.length < 2
          ? options.flatMap((option, index) => (option.trim() ? [] : [`option${index}`]))
          : [`option${correctIndex}`])
      );
      return showToast('Add at least two options and pick a filled one as correct.');
    }
    // The correct answer is saved as text, so two identical options couldn't be told apart.
    const trimmed = options.map((option) => option.trim());
    const repeated = trimmed.flatMap((option, index) =>
      option && trimmed.indexOf(option) !== index ? [`option${index}`] : []
    );
    if (repeated.length) {
      shaker.shake(...repeated);
      return showToast('Each option must be different.');
    }
    if (startTime && endTime && endTime <= startTime) {
      shaker.shake('time');
      return showToast('End time must be greater than start time.');
    }
    if (!isExisting && quizData.some((item) => item.level === level)) {
      shaker.shake('level');
      return showToast("A level with the same name exists. Choose 'Add to existing level'.");
    }

    const data = {
      question,
      options: filledOptions,
      correct_option: correctOption,
      reason,
      level,
      score,
      duration,
      passScore: passScore || null,
      startTime: startTime ? startTime.toISOString() : null,
      endTime: endTime ? endTime.toISOString() : null,
    };

    const creatorUid = getAuth().currentUser?.uid ?? null;

    setSaving(true);
    let uploaded = null;
    try {
      if (pickedImage) uploaded = await uploadQuestionImage(firestore.app, creatorUid, pickedImage);
      data.image = uploaded ?? savedImage;
      if (isEdit) {
        await updateDoc(doc(firestore, 'categories', categoryId, 'quizzes', quiz.id), data);
      } else {
        await addDoc(collection(firestore, 'categories', categoryId, 'quizzes'), {
          ...data,
          creatorUid,
        });
      }
      // The minimum belongs to the level, so its other questions take the new value too.
      // ponytail: one batch, so 500 questions per level at most.
      const batch = writeBatch(firestore);
      quizData
        .filter((item) => item.level === level && item.id !== quiz?.id && (item.passScore ?? null) !== data.passScore)
        .forEach((item) => batch.update(doc(firestore, 'categories', categoryId, 'quizzes', item.id), { passScore: data.passScore }));
      await batch.commit();
      if (quiz?.image !== data.image) await deleteQuestionImage(firestore.app, quiz?.image);
      navigation.goBack();
    } catch (error) {
      await deleteQuestionImage(firestore.app, uploaded);
      showToast(`Error saving question: ${error.message}`);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    setConfirmDelete(false);
    setSaving(true);
    const remove = async () => {
      if (!(await authenticateDevice('Authenticate to delete this question'))) {
        return showToast('Authentication failed. Question not deleted.');
      }
      await deleteQuestion(firestore, categoryId, quiz);
      navigation.goBack();
    };

    await remove()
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
        right={
          <FloatingButton icon="image" side="inline" label="Add image" onPress={() => !saving && pickImage()} />
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={shaker.style('question')}>
          <InputField label="Question :" placeholder="Enter the question" value={question} onChangeText={setQuestion} />
        </Animated.View>

        {imageUri ? (
          <View style={styles.imageRow}>
            <Image source={{ uri: imageUri }} style={styles.image} resizeMode="contain" accessibilityLabel="Question image" />
            <View style={styles.removeOption}>
              <RemoveButton
                label="Remove image"
                onPress={() => {
                  if (saving) return;
                  clearImage();
                  setSavedImage(null);
                }}
              />
            </View>
          </View>
        ) : null}

        <Text style={styles.label}>Options :</Text>
        {options.map((option, index) => (
          <Animated.View key={index} style={[styles.optionRow, shaker.style(`option${index}`)]}>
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
          </Animated.View>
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

        <StepperField label="Score :" value={score} onChange={setScore} />

        <SegmentedControl
          style={styles.segmented}
          tintColor={Colors.primaryHighlight}
          values={['New Level', 'Existing Level']}
          selectedIndex={isExisting ? 1 : 0}
          onChange={({ nativeEvent }) =>
            chooseLevelMode(nativeEvent.selectedSegmentIndex === 1 ? LEVEL_MODE.EXISTING : LEVEL_MODE.NEW)
          }
        />

        <Animated.View style={shaker.style('level')}>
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
        </Animated.View>

        <Animated.View style={shaker.style('duration')}>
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
        </Animated.View>

        <StepperField
          label="Win Score :"
          value={passScore}
          valueText={passScore || 'Over half'}
          min={0}
          onChange={setPassScore}
        />

        <Animated.View style={shaker.style('time')}>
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
        </Animated.View>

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

      <DateTimePickerModal
        open={picking !== null}
        date={(picking === 'start' ? startTime : endTime) || new Date()}
        onCancel={() => setPicking(null)}
        onConfirm={(date) => {
          (picking === 'start' ? setStartTime : setEndTime)(date);
          setPicking(null);
        }}
      />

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
