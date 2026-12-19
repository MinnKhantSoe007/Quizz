import React, { useState, useCallback } from 'react';
import { Animated,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity
  } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  onSnapshot,
  where,
  query,
  getCountFromServer,
  addDoc,
} from 'firebase/firestore';
import { FIREBASE_FIRESTORE as firestore } from '../../../firebaseConfig';
import AppButton from '../../components/AppButton';
import InputField from '../../components/InputField';
import MenuCard from '../../components/MenuCard';
import FloatingButton from '../../components/FloatingButton';
import SortSheet from '../../components/SortSheet';
import SearchBar from '../../components/SearchBar';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import ThemeSheet from '../../components/ThemeSheet';
import DropdownMenu from '../../components/DropdownMenu';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import Toast from '../../components/Toast';
import { useToast } from '../../hooks/useToast';
import { useColors } from '../../theme/theme';
import { forgetRole } from '../../utils/session';
import { authenticateDevice } from '../../utils/localAuth';
import { deleteAccount, deleteWarning } from '../../utils/deleteAccount';
import { useStyles } from './style';
import { useShake } from '../../animations';
import { deleteCategory } from '../../utils/deleteData';

export default function Question({ navigation }) {
  const Colors = useColors();
  const styles = useStyles();
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0); // bumped by "Try Again"
  const [userProfilePicture, setUserProfilePicture] = useState(null);
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [themeSheetVisible, setThemeSheetVisible] = useState(false);
  const [sortOption, setSortOption] = useState('');
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [deckName, setDeckName] = useState('');
  const [creating, setCreating] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState(''); // non-empty shows the dialog
  const [deleting, setDeleting] = useState(false);
  const [signOutModalVisible, setSignOutModalVisible] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(false);
  const auth = getAuth();
  const { toastMessage, showToast } = useToast();
  const shaker = useShake();

  const fetchCategoriesWithCounts = useCallback((userId) => {
    const categoriesQuery = query(
      collection(firestore, 'categories'),
      where('creatorUid', '==', userId)
    );

    return onSnapshot(categoriesQuery, async (snapshot) => {
      const data = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          // Counts on the server, so no question is downloaded. Unlike a read, it fails offline:
          // the card then shows no count rather than holding up the whole list.
          const quizCount = await getCountFromServer(
            collection(firestore, 'categories', docSnap.id, 'quizzes')
          ).then((snap) => snap.data().count, () => undefined);
          return {
            id: docSnap.id,
            ...docSnap.data(),
            quizCount,
          };
        })
      );
      setCategories(data);
      setLoadFailed(false);
      setLoading(false);
    }, (error) => {
      console.log('Error fetching categories:', error);
      setLoadFailed(true);
      setLoading(false);
    });
  }, []);

  // Re-subscribes on focus: the quiz counts are read once per snapshot, and adding a question
  // doesn't change its category document, so they'd otherwise go stale.
  useFocusEffect(useCallback(() => {
    let unsubscribeCategories;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setCategories([]);
        setLoading(false);
        setUserProfilePicture(null);
        return;
      }

      if (user.photoURL) {
        setUserProfilePicture(user.photoURL);
      }

      unsubscribeCategories = fetchCategoriesWithCounts(user.uid);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeCategories) unsubscribeCategories();
    };
  }, [auth, fetchCategoriesWithCounts, attempt]));

  const retryLoad = () => {
    setLoadFailed(false);
    setLoading(true);
    setAttempt((count) => count + 1);
  };

  // Search and sort are applied on each render, so they survive live updates.
  const filteredCategories = categories
    .filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortOption === 'Ascending Order') return a.title.localeCompare(b.title);
      if (sortOption === 'Descending Order') return b.title.localeCompare(a.title);
      return 0;
    });

  const handleCategoryPress = (category) => {
    navigation.navigate('QuizCategory', { category });
  };

  const handleUpdateProfile = () => {
    navigation.navigate('UpdateAccount');
  };

  const handleSignOutPress = () => {
    setSignOutModalVisible(true);
  };

  const handleConfirmSignOut = async () => {
    setSignOutModalVisible(false);
    try {
      await forgetRole();
      await signOut(auth);
      navigation.popTo('Home');
    } catch (error) {
      console.log(error.message);
    }
  };

  const handleDeleteProfilePress = async () => {
    setDeleteMessage(await deleteWarning(auth.currentUser.uid));
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      if (!(await authenticateDevice('Authenticate to delete your account'))) {
        setDeleteMessage('');
        return showToast('Authentication failed. Account not deleted.');
      }

      await deleteAccount(auth.currentUser);

      setDeleteMessage('');
      navigation.popTo('Home');
    } catch (error) {
      setDeleteMessage('');
      showToast(error.message);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCategory = async () => {
    setDeletingCategory(true);
    try {
      if (!(await authenticateDevice('Authenticate to delete this category'))) {
        return showToast('Authentication failed. Category not deleted.');
      }
      await deleteCategory(firestore, categoryToDelete.id);
    } catch (error) {
      console.log(error);
      showToast('Failed to delete category. Please try again later.');
    } finally {
      setCategoryToDelete(null);
      setDeletingCategory(false);
    }
  };

  const handleSort = (option) => {
    setSortOption(option);
    setSortModalVisible(false);
  };

  const clearSort = () => handleSort('');

  const openAddModal = () => {
    setDeckName('');
    setAddModalVisible(true);
  };

  const closeAddModal = () => {
    setAddModalVisible(false);
    setDeckName('');
  };

  const handleCreateCategory = async () => {
    const title = deckName.trim();

    if (!title) {
      shaker.shake('category');
      showToast('Please enter a category name.');
      return;
    }

    const user = auth.currentUser;
    if (!user) return;

    setCreating(true);
    try {
      await addDoc(collection(firestore, 'categories'), {
        title,
        creatorUid: user.uid,
      });
      closeAddModal();
    } catch (error) {
      showToast('Error creating category.');
      console.log(error);
    }
    setCreating(false);
  };

  const renderCategoryItem = ({ item }) => (
    <MenuCard
      items={[
        { label: 'View', onPress: () => handleCategoryPress(item) },
        { label: 'Delete', onPress: () => setCategoryToDelete(item), danger: true },
      ]}
      badge={item.title}
      title={item.title}
      subtitle={item.quizCount === undefined ? undefined : `${item.quizCount} Quiz${item.quizCount === 1 ? '' : 'zes'}`}
      onPress={() => handleCategoryPress(item)}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome!</Text>
        <DropdownMenu
          items={[
            { label: 'Update Profile', onPress: handleUpdateProfile },
            { label: 'Appearance', onPress: () => setThemeSheetVisible(true) },
            { label: 'Sign Out', onPress: handleSignOutPress },
            { label: 'Delete Profile', onPress: handleDeleteProfilePress, danger: true },
          ]}
        >
          <View>
          {userProfilePicture ? (
            <Image source={{ uri: userProfilePicture }} style={styles.avatar} />
          ) : (
            <Ionicons name="person-circle-sharp" size={40} color={Colors.primary} />
          )}
          </View>
        </DropdownMenu>
      </View>

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        onFilterPress={() => setSortModalVisible(true)}
      />

      <View style={styles.listContainer}>
        {loading ? (
          <Loader style={styles.loader} />
        ) : loadFailed ? (
          <>
            <EmptyState icon="category" title="Couldn't load categories" description="Check your connection and try again." />
            <AppButton label="Try Again" onPress={retryLoad} />
          </>
        ) : filteredCategories.length === 0 ? (
          <EmptyState
            icon={searchQuery ? 'search' : 'category'}
            title={searchQuery ? 'No matching categories' : 'No categories yet'}
            description={searchQuery ? 'Try a different search.' : 'Tap + to create your first one.'}
          />
        ) : (
          <FlatList
            data={filteredCategories}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>

      <FloatingButton icon="add" onPress={openAddModal} />

      <SortSheet
        visible={sortModalVisible}
        onClose={() => setSortModalVisible(false)}
        options={[
          { label: 'Ascending Order', value: 'Ascending Order' },
          { label: 'Descending Order', value: 'Descending Order' },
        ]}
        value={sortOption}
        onSelect={handleSort}
        onClear={clearSort}
      />

      <BottomSheet
        index={addModalVisible ? 0 : -1}
        enableDynamicSizing
        enablePanDownToClose
        onClose={closeAddModal}
      >
        <BottomSheetView style={styles.addModalCard}>
          <Text style={styles.addModalTitle}>Add Categories</Text>

          <Animated.View style={shaker.style('category')}>
            <InputField
              label="Custom Category"
              placeholder="Enter your custom name"
              value={deckName}
              onChangeText={setDeckName}
            />
          </Animated.View>

          <AppButton
            label="Create"
            onPress={handleCreateCategory}
            variant="filled"
            loading={creating}
            style={styles.modalActionButton}
          />
          <AppButton
            label="Cancel"
            onPress={closeAddModal}
            variant="outline"
            disabled={creating}
            style={styles.modalActionButton}
          />
        </BottomSheetView>
      </BottomSheet>


      <ThemeSheet visible={themeSheetVisible} onClose={() => setThemeSheetVisible(false)} />



      <ConfirmDialog
        visible={!!deleteMessage}
        message={deleteMessage}
        loading={deleting}
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteMessage('')}
      />

      <ConfirmDialog
        visible={signOutModalVisible}
        message="You will be logged out of your account."
        confirmLabel="Sign Out"
        onConfirm={handleConfirmSignOut}
        onCancel={() => setSignOutModalVisible(false)}
      />

      <ConfirmDialog
        visible={!!categoryToDelete}
        message={`All quizzes and player results in "${categoryToDelete?.title}" will be deleted.`}
        loading={deletingCategory}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteCategory}
        onCancel={() => setCategoryToDelete(null)}
      />

      <Toast message={toastMessage} />
    </SafeAreaView>
  );
}
