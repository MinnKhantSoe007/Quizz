import React, { useState, useEffect } from 'react';
import { Text, ScrollView, View, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FIREBASE_FIRESTORE as firestore } from '../../../firebaseConfig';
import { getDocs, collection, query, where } from 'firebase/firestore';
import { LineChart } from 'react-native-chart-kit';
import ScreenHeader from '../../components/ScreenHeader';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import SelectField from '../../components/SelectField';
import { fetchCategoryPlayers } from '../../utils/fetchCategoryPlayers';
import { historyTime } from '../../utils/format';
import { useColors } from '../../theme/theme';
import { useStyles } from './style';

export default function History({ navigation, route }) {
  const Colors = useColors();
  const styles = useStyles();

  const screenWidth = Dimensions.get("window").width;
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

  const chartConfig = {
    backgroundGradientFrom: Colors.white,
    backgroundGradientFromOpacity: 0,
    backgroundGradientTo: Colors.white,
    backgroundGradientToOpacity: 0,
    color: (opacity = 1) => `rgba(${Colors.chartLine}, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(${Colors.chartLabel}, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
  };

  const chartData = {
    labels: history.map((item) => {
      const time = historyTime(item);
      return time ? new Date(time).toLocaleDateString() : (item.date?.split(',')[0] ?? '');
    }),
    datasets: [
      {
        data: history.map(item => item.percent),
        color: (opacity = 1) => `rgba(${Colors.chartLine}, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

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

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <LineChart
                data={chartData}
                width={history.length === 1 ? screenWidth : screenWidth * history.length * 0.5}
                height={280}
                verticalLabelRotation={30}
                chartConfig={chartConfig}
                bezier
              />
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
