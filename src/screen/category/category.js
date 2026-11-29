import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStyles } from "./style";
import { Ionicons } from '@expo/vector-icons';
import { FIREBASE_FIRESTORE as firestore, FIREBASE_AUTH } from '../../../firebaseConfig';
import { collection, onSnapshot } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CategoryCard from '../../components/CategoryCard';
import SortSheet from '../../components/SortSheet';
import SearchBar from '../../components/SearchBar';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import DropdownMenu from '../../components/DropdownMenu';
import ConfirmDialog from '../../components/ConfirmDialog';
import ThemeSheet from '../../components/ThemeSheet';
import { useColors } from '../../theme/theme';
import { forgetRole } from '../../utils/session';

export default function Category({ navigation }) {
  const Colors = useColors();
  const styles = useStyles();

  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [themeSheetVisible, setThemeSheetVisible] = useState(false);
  const [sortOption, setSortOption] = useState('');
  const [studentName, setStudentName] = useState("")
  const [studentUid, setStudentYear] = useState("")
  const [signOutModalVisible, setSignOutModalVisible] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('studentUid').then((data) => setStudentYear(data))
    AsyncStorage.getItem('studentName').then((data) => setStudentName(data))
  }, []);

  // Live listeners: new categories and creator names appear without reloading.
  useEffect(() => {
    const listen = (name, setData) =>
      onSnapshot(
        collection(firestore, name),
        (snapshot) => {
          setData(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
          setLoading(false);
        },
        (error) => {
          console.log(`Error fetching ${name}:`, error);
          setLoading(false);
        }
      );
    const unsubscribes = [listen('categories', setCategories), listen('users', setUsers)];
    return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
  }, []);

  const handleCategory = (category) => {
    navigation.navigate("Level", { category, studentName, studentUid });
  };

  const findUserNameByCreatorUid = (creatorUid) => {
    const user = users.find(user => user.creatorUid === creatorUid);
    return user ? user.name : "Unknown User";
  };

  // Search and sort are applied on each render, so they survive live updates.
  const filteredCategories = categories
    .filter((item) => (item.title ?? '').toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortOption === 'category') {
        return a.title.localeCompare(b.title); // Sort by category title
      } else if (sortOption === 'name') {
        return findUserNameByCreatorUid(a.creatorUid).localeCompare(findUserNameByCreatorUid(b.creatorUid));
      }
      return 0;
    });

  const handleSort = (sortKey) => {
    setSortOption(sortKey);
    setSortModalVisible(false);
  };

  const clearSort = () => handleSort('');

  const renderCategoryItem = ({ item }) => {
    const creatorName = findUserNameByCreatorUid(item.creatorUid);

    return (
      <CategoryCard
        badge={item.title}
        title={item.title}
        subtitle={`Created by ${creatorName}`}
        onPress={() => handleCategory(item)}
      />
    );
  };

  const handleSignOutPress = () => {
    setSignOutModalVisible(true);
  };

  const handleConfirmSignOut = async () => {
    setSignOutModalVisible(false);
    await AsyncStorage.setItem("studentName", "guest")
    await AsyncStorage.setItem("studentUid", "guest")
    await forgetRole()
    await FIREBASE_AUTH.signOut()
    navigation.popTo("Home")
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome!</Text>
        <DropdownMenu
          items={[
            ...(studentName && studentName !== 'guest'
              ? [{ label: 'Reset Password', onPress: () => { navigation.navigate('UpdateStudentAccount'); } }]
              : []),
            { label: 'Appearance', onPress: () => setThemeSheetVisible(true) },
            { label: 'Sign Out', onPress: handleSignOutPress },
          ]}
        >
          <View>
          <Ionicons name="person-circle-sharp" size={40} color={Colors.primary} />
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
        ) : filteredCategories.length === 0 ? (
          <EmptyState
            icon={searchQuery ? 'search' : 'category'}
            title={searchQuery ? 'No matching categories' : 'No categories yet'}
            description={searchQuery ? 'Try a different search.' : 'Categories appear here once a quizzer adds them.'}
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

      <SortSheet
        visible={sortModalVisible}
        onClose={() => setSortModalVisible(false)}
        options={[
          { label: 'Category', value: 'category' },
          { label: 'Name', value: 'name' },
        ]}
        value={sortOption}
        onSelect={handleSort}
        onClear={clearSort}
      />


      <ThemeSheet visible={themeSheetVisible} onClose={() => setThemeSheetVisible(false)} />



      <ConfirmDialog
        visible={signOutModalVisible}
        message="You will be logged out of your account."
        confirmLabel="Sign Out"
        onConfirm={handleConfirmSignOut}
        onCancel={() => setSignOutModalVisible(false)}
      />
    </SafeAreaView>
  );
}
