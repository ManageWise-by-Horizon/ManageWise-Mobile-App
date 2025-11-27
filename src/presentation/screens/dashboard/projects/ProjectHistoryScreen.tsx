import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { ProjectHistoryDashboard } from '../../../components/projects/project-history-dashboard';

type RouteParams = { projectId: string } | undefined;

export default function ProjectHistoryScreen() {
  const route: any = useRoute();
  const projectId = route.params?.projectId;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <ProjectHistoryDashboard projectId={projectId} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  content: { flex: 1, padding: 16 },
});
