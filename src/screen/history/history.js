import React, { useState, useEffect } from 'react';
import { Text, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FIREBASE_FIRESTORE as firestore } from '../../../firebaseConfig';
import { getDocs, collection, query, where } from 'firebase/firestore';
import HistoryChart from '../../components/HistoryChart';
import ScreenHeader from '../../components/ScreenHeader';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import SelectField from '../../components/SelectField';
import { fetchCategoryPlayers } from '../../utils/fetchCategoryPlayers';
import { historyTime } from '../../utils/format';
import { useStyles } from './style';

export default function History({ navigation, route }) {
  const styles = useStyles();

  const { studentName, studentUid, category, filteredCategories } = route?.params;
  const isGuest = studentName === "guest";
  const [levels] = useState(isGuest ? filteredCategories : filteredCategories.map(item => item.level));
  const [selectedLevel, setSelectedLevel] = useState(levels[0]);
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [averagePercent, setAveragePercent] = useState(0);

  useEffect(() => {
    if (!isGuest) return;

    const loadPlayers = async () => {
      setLoading(true);
      try {
        const categoryPlayers = await fetchCategoryPlayers(firestore, category.id);
        setPlayers(categoryPlayers);
        if (categoryPlayers.length > 0) setSelectedPlayer(categoryPlayers[0]);
      } catch (error) {
        console.error('Error fetching players:', error);
      }
      setLoading(false);
    };

    loadPlayers();
  }, [isGuest, category?.id]);

  useEffect(() => {
    if (isGuest && !selectedPlayer) return;

    const fetchHistory = async () => {
      // Matched by account ID: older results keep the name used before a rename.
      const uidToFilter = isGuest ? selectedPlayer.id : studentUid;

      // Both filters are required: the rules reject any wider history query.
      const querySnapshot = await getDocs(query(
        collection(firestore, 'history'),
        where('studentUid', '==', uidToFilter),
        where('categoryId', '==', category.id)
      ));

      const filteredData = querySnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((item) => item.difficultyLevel === selectedLevel)
        .sort((a, b) => historyTime(a) - historyTime(b)); // Oldest first

      setHistory(filteredData);

      if (filteredData.length > 0) {
        const totalPercent = filteredData.reduce((acc, item) => acc + item.percent, 0);
        setAveragePercent((totalPercent / filteredData.length).toFixed(2));
      } else {
        setAveragePercent(0);
      }
    };

    setLoading(true);
    fetchHistory()
      .catch((error) => {
        console.error('Error fetching history:', error);
        setHistory([]);
        setAveragePercent(0);
      })
      .finally(() => setLoading(false));
  }, [category?.id, selectedLevel, selectedPlayer, isGuest, studentName, studentUid]);

  const chartPoints = history.map((item) => {
    const time = historyTime(item);
    return {
      label: time ? new Date(time).toLocaleDateString() : (item.date?.split(',')[0] ?? ''),
      percent: item.percent,
    };
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title={category?.title} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {isGuest && (
          players.length === 0 && !loading ? (
            <EmptyState icon="player" title="No players yet" description="Players appear after they finish a quiz here." />
          ) : (
            <SelectField
              label="Player :"
              value={selectedPlayer?.id}
              onChange={(id) => setSelectedPlayer(players.find((p) => p.id === id))}
              items={players.map((player) => ({ label: player.name, value: player.id }))}
            />
          )
        )}

        {(!isGuest || selectedPlayer) && (
          <SelectField
            label="Level :"
            value={selectedLevel ?? ''}
            onChange={setSelectedLevel}
            placeholder={levels.length ? undefined : 'No levels'}
            disabled={!levels.length}
            items={levels.map((level) => ({ label: level, value: level }))}
          />
        )}

        {loading ? (
          <Loader style={styles.loader} />
        ) : isGuest && players.length === 0 ? null : history.length === 0 ? (
          <EmptyState icon="history" title="No results yet" description="Scores appear after a quiz is played." />
        ) : (
          <View style={styles.card}>
            <Text style={styles.overallLabel}>Overall Percentage</Text>
            <Text style={styles.overallPercent}>{averagePercent}%</Text>

            <HistoryChart points={chartPoints} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
