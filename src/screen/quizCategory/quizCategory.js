import React, { useState, useEffect } from 'react';
import { View, FlatList, Text, Share } from 'react-native';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import QRCode from 'react-native-qrcode-svg';
import { categoryLink } from '../../utils/categoryLink';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FIREBASE_FIRESTORE as firestore } from '../../../firebaseConfig';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { useStyles } from './style';
import ScreenHeader from '../../components/ScreenHeader';
import QuestionCard from '../../components/QuestionCard';
import SearchBar from '../../components/SearchBar';
import FilterChips from '../../components/FilterChips';
import FloatingButton from '../../components/FloatingButton';
import SortSheet from '../../components/SortSheet';
import ConfirmDialog from '../../components/ConfirmDialog';
import Toast from '../../components/Toast';
import { useToast } from '../../hooks/useToast';
import AppButton from '../../components/AppButton';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import { useColors } from '../../theme/theme';
import { authenticateDevice } from '../../utils/localAuth';
import { deleteCategory, deleteQuestion } from '../../utils/deleteData';
import { dismissKeyboardOnTap } from '../../utils/keyboard';

export default function QuizCategory({ navigation, route }) {
  const Colors = useColors();
  const styles = useStyles();
  const { category } = route.params;
  const [quizzes, setQuizzes] = useState([]);
  const [levelFilter, setLevelFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { toastMessage, showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [sortOption, setSortOption] = useState('');
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [qrVisible, setQrVisible] = useState(false);

  useEffect(() => {
    setLoading(true);
    return onSnapshot(
      collection(doc(firestore, "categories", category.id), 'quizzes'),
      (snapshot) => {
        setQuizzes(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      }
    );
  }, [category.id]);

  const levels = Array.from(new Set(quizzes.map((quiz) => quiz.level)));
  // Falls back to "All" if the selected level's last question was deleted.
  const activeLevel = levels.includes(levelFilter) ? levelFilter : '';

  // Level chip, search and sort apply together, and stay applied when Firestore sends new data.
  const filteredQuizzes = quizzes
    .filter((quiz) => !activeLevel || quiz.level === activeLevel)
    .filter((quiz) => quiz.question.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortOption === 'question') return a.question.localeCompare(b.question);
      return sortOption === 'score' ? a.score - b.score : 0;
    });

  // One level is played at a time: the chosen chip, or the only level there is.
  const previewLevel = activeLevel || (levels.length === 1 ? levels[0] : '');

  const handlePreview = () => {
    if (!previewLevel) return showToast('Choose a level to preview.');
    navigation.navigate('QuizTest', {
      category,
      difficultyLevel: previewLevel,
      timeLimit: quizzes.find((quiz) => quiz.level === previewLevel).duration,
      preview: true,
    });
  };

  const handleDeleteCategory = async () => {
    setDeleting(true);
    try {
      if (!(await authenticateDevice('Authenticate to delete this category'))) {
        setDeleteModalVisible(false);
        return showToast('Authentication failed. Category not deleted.');
      }
      await deleteCategory(firestore, category.id);
      setDeleteModalVisible(false);
      navigation.goBack();
    } catch (error) {
      setDeleteModalVisible(false);
      showToast('Failed to delete category. Please try again later.');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteQuiz = async () => {
    const quiz = quizToDelete;
    setQuizToDelete(null);
    try {
      if (!(await authenticateDevice('Authenticate to delete this question'))) {
        return showToast('Authentication failed. Question not deleted.');
      }
      await deleteQuestion(firestore, category.id, quiz);
    } catch (error) {
      showToast('Failed to delete question. Please try again later.');
    }
  };

  const handleQuizPress = (quiz) => {
    navigation.navigate('CreateQuiz', { categoryId: category.id, quiz });
  };

  const handleSort = (sortKey) => {
    setSortOption(sortKey);
    setSortModalVisible(false);
  };

  const clearSort = () => handleSort('');

  const renderQuizItem = ({ item }) => (
    <QuestionCard question={item} onEdit={() => handleQuizPress(item)} onDelete={() => setQuizToDelete(item)} />
  );

  return (
    <SafeAreaView style={styles.container} {...dismissKeyboardOnTap}>
      <ScreenHeader
        title={category.title}
        fallbackRoute="Question"
        right={
          <FloatingButton icon="delete" side="inline" color={Colors.error} onPress={() => setDeleteModalVisible(true)} />
        }
      />

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search questions..."
        onFilterPress={() => setSortModalVisible(true)}
      />

      {levels.length > 1 && (
        <FilterChips
          options={[{ label: 'All', value: '' }, ...levels.map((level) => ({ label: level, value: level }))]}
          value={activeLevel}
          onSelect={setLevelFilter}
        />
      )}

      {quizzes.length > 0 && (
        <AppButton
          label={previewLevel ? `Preview ${previewLevel}` : 'Preview Quiz'}
          variant="outline"
          onPress={handlePreview}
          style={styles.preview}
        />
      )}

      <View style={styles.listContainer}>
        {loading ? (
          <Loader style={styles.loader} />
        ) : filteredQuizzes.length === 0 ? (
          <EmptyState
            icon={searchQuery ? 'search' : 'question'}
            title={searchQuery ? 'No matching questions' : 'No questions yet'}
            description={searchQuery ? 'Try a different search or level.' : 'Tap + to add the first question.'}
          />
        ) : (
          <FlatList
            keyboardDismissMode="on-drag"
            data={filteredQuizzes}
            renderItem={renderQuizItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>

      <FloatingButton
        icon="ranking"
        side="left"
        color={Colors.secondary}
        onPress={() =>
          navigation.navigate('History', {
            studentName: 'guest',
            studentUid: 'guest',
            category,
            filteredCategories: levels,
          })
        }
      />

      <FloatingButton icon="qr" side="center" color={Colors.success} onPress={() => setQrVisible(true)} />

      <FloatingButton icon="add" onPress={() => navigation.navigate('CreateQuiz', { categoryId: category.id })} />

      <SortSheet
        visible={sortModalVisible}
        onClose={() => setSortModalVisible(false)}
        options={[
          { label: 'Questions', value: 'question' },
          { label: 'Scores', value: 'score' },
        ]}
        value={sortOption}
        onSelect={handleSort}
        onClear={clearSort}
      />

      <ConfirmDialog
        visible={quizToDelete !== null}
        message="This question will be permanently deleted."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteQuiz}
        onCancel={() => setQuizToDelete(null)}
      />

      <ConfirmDialog
        visible={deleteModalVisible}
        message="All quizzes and player results in this category will be deleted."
        loading={deleting}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteCategory}
        onCancel={() => setDeleteModalVisible(false)}
      />

      <BottomSheet
        index={qrVisible ? 0 : -1}
        enableDynamicSizing
        enablePanDownToClose
        onClose={() => setQrVisible(false)}
      >
        <BottomSheetView style={styles.qrSheet}>
          <Text style={styles.qrTitle}>{category.title}</Text>
          <Text style={styles.qrHint}>Players scan this with their camera.</Text>
          {/* Black on white in both themes, with a margin: scanners need the contrast. */}
          <View style={styles.qr} accessible accessibilityLabel={`QR code for ${category.title}`}>
            <QRCode value={categoryLink(category.id)} size={220} />
          </View>
          <AppButton
            label="Share"
            style={styles.qrShare}
            onPress={() =>
              Share.share({ message: `Play "${category.title}" on QuizLab: ${categoryLink(category.id)}` })
            }
          />
        </BottomSheetView>
      </BottomSheet>

      <Toast message={toastMessage} />
    </SafeAreaView>
  );
}
