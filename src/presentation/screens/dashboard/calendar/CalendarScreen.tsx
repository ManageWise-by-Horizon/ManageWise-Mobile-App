import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { MODERN_GRADIENTS, GLASSMORPHISM, MODERN_SHADOWS, MODERN_SHAPES } from '../../../styles/modern-theme';
import { createApiUrl } from '../../../../infrastructure/services/api-config';

interface Meeting {
  id: string;
  title: string;
  type: 'daily' | 'planning' | 'review' | 'retrospective';
  date: string;
  time: string;
  duration: number;
  sprintId?: string;
  projectId: string;
  attendees: string[];
  status: 'scheduled' | 'completed' | 'cancelled';
  aiGenerated: boolean;
}

interface CalendarDay {
  date: Date;
  day: number;
  month: number;
  year: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  meetings: Meeting[];
}

const MEETING_TYPES = {
  daily: { icon: 'sunny-outline', label: 'Daily Standup', gradient: MODERN_GRADIENTS.info },
  planning: { icon: 'calendar-outline', label: 'Sprint Planning', gradient: MODERN_GRADIENTS.primary },
  review: { icon: 'eye-outline', label: 'Sprint Review', gradient: MODERN_GRADIENTS.success },
  retrospective: { icon: 'analytics-outline', label: 'Retrospective', gradient: MODERN_GRADIENTS.warning },
};

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function CalendarScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadMeetings();
  }, []);

  useEffect(() => {
    generateCalendarDays();
  }, [currentDate, meetings]);

  const loadMeetings = async () => {
    try {
      setLoading(true);
      const response = await fetch(createApiUrl('/meetings'));
      const data = await response.json();
      setMeetings(data);
    } catch (error) {
      console.error('Error loading meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevMonthLastDay = new Date(year, month, 0);

    const days: CalendarDay[] = [];
    const today = new Date();

    // Previous month days
    const firstDayOfWeek = firstDay.getDay();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      days.push({
        date,
        day: date.getDate(),
        month: date.getMonth(),
        year: date.getFullYear(),
        isCurrentMonth: false,
        isToday: false,
        meetings: getMeetingsForDate(date),
      });
    }

    // Current month days
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(year, month, day);
      days.push({
        date,
        day,
        month,
        year,
        isCurrentMonth: true,
        isToday: date.toDateString() === today.toDateString(),
        meetings: getMeetingsForDate(date),
      });
    }

    // Next month days
    const remainingDays = 42 - days.length;
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day);
      days.push({
        date,
        day,
        month: month + 1,
        year,
        isCurrentMonth: false,
        isToday: false,
        meetings: getMeetingsForDate(date),
      });
    }

    setCalendarDays(days);
  };

  const getMeetingsForDate = (date: Date): Meeting[] => {
    return meetings.filter(meeting => {
      const meetingDate = new Date(meeting.date);
      return meetingDate.toDateString() === date.toDateString();
    });
  };

  const generateAIMeetings = async () => {
    Alert.alert(
      'Generar Reuniones con IA',
      '¿Deseas que la IA genere automáticamente las reuniones de Scrum para el próximo sprint?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Generar',
          onPress: async () => {
            try {
              setGenerating(true);
              
              // Simular generación con IA
              const newMeetings: Meeting[] = [];
              const startDate = new Date();
              startDate.setDate(startDate.getDate() + 1);

              // Daily Standup - 10 reuniones (lunes a viernes, 2 semanas)
              for (let i = 0; i < 10; i++) {
                const meetingDate = new Date(startDate);
                meetingDate.setDate(startDate.getDate() + i);
                
                // Saltar fines de semana
                if (meetingDate.getDay() === 0 || meetingDate.getDay() === 6) continue;

                newMeetings.push({
                  id: `meeting-daily-${i}`,
                  title: 'Daily Standup',
                  type: 'daily',
                  date: meetingDate.toISOString(),
                  time: '09:00',
                  duration: 15,
                  projectId: 'project-1',
                  attendees: ['user-1', 'user-2', 'user-3'],
                  status: 'scheduled',
                  aiGenerated: true,
                });
              }

              // Sprint Planning
              newMeetings.push({
                id: 'meeting-planning-1',
                title: 'Sprint Planning - Sprint 2',
                type: 'planning',
                date: startDate.toISOString(),
                time: '10:00',
                duration: 120,
                sprintId: 'sprint-2',
                projectId: 'project-1',
                attendees: ['user-1', 'user-2', 'user-3', 'user-4'],
                status: 'scheduled',
                aiGenerated: true,
              });

              // Sprint Review
              const reviewDate = new Date(startDate);
              reviewDate.setDate(startDate.getDate() + 13);
              newMeetings.push({
                id: 'meeting-review-1',
                title: 'Sprint Review - Sprint 2',
                type: 'review',
                date: reviewDate.toISOString(),
                time: '14:00',
                duration: 90,
                sprintId: 'sprint-2',
                projectId: 'project-1',
                attendees: ['user-1', 'user-2', 'user-3', 'user-4', 'user-5'],
                status: 'scheduled',
                aiGenerated: true,
              });

              // Retrospective
              const retroDate = new Date(startDate);
              retroDate.setDate(startDate.getDate() + 13);
              retroDate.setHours(16, 0, 0);
              newMeetings.push({
                id: 'meeting-retro-1',
                title: 'Retrospectiva - Sprint 2',
                type: 'retrospective',
                date: retroDate.toISOString(),
                time: '16:00',
                duration: 60,
                sprintId: 'sprint-2',
                projectId: 'project-1',
                attendees: ['user-1', 'user-2', 'user-3'],
                status: 'scheduled',
                aiGenerated: true,
              });

              // Guardar en backend
              for (const meeting of newMeetings) {
                await fetch(createApiUrl('/meetings'), {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(meeting),
                });
              }

              await loadMeetings();
              Alert.alert('¡Éxito!', `Se generaron ${newMeetings.length} reuniones automáticamente.`);
            } catch (error) {
              Alert.alert('Error', 'No se pudieron generar las reuniones.');
            } finally {
              setGenerating(false);
            }
          },
        },
      ]
    );
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const renderCalendarHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerGradient}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={previousMonth} style={styles.navButton}>
            <Ionicons name="chevron-back" size={28} color="#FFF" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <View style={styles.calendarIcon}>
              <Ionicons name="calendar" size={32} color="#FFF" />
            </View>
            <View>
              <Text style={styles.monthText}>
                {MONTHS[currentDate.getMonth()]}
              </Text>
              <Text style={styles.yearText}>{currentDate.getFullYear()}</Text>
            </View>
            {generating && <ActivityIndicator color="#FFF" size="small" style={{ marginLeft: 12 }} />}
          </View>

          <TouchableOpacity onPress={nextMonth} style={styles.navButton}>
            <Ionicons name="chevron-forward" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={generateAIMeetings}
          disabled={generating}
          style={styles.aiButton}
        >
          <View style={styles.aiButtonIcon}>
            <Ionicons name="sparkles" size={22} color="#6366F1" />
          </View>
          <Text style={styles.aiButtonText}>Generar Reuniones con IA</Text>
          <Ionicons name="arrow-forward" size={18} color="#6366F1" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDaysOfWeek = () => (
    <View style={styles.daysOfWeek}>
      {DAYS.map((day, index) => (
        <View key={index} style={styles.dayOfWeekCell}>
          <Text style={styles.dayOfWeekText}>{day}</Text>
        </View>
      ))}
    </View>
  );

  const renderCalendarGrid = () => (
    <View style={styles.calendarGrid}>
      {calendarDays.map((calendarDay, index) => {
        const isSelected = selectedDate?.toDateString() === calendarDay.date.toDateString();
        const hasMeetings = calendarDay.meetings.length > 0;
        
        return (
          <TouchableOpacity
            key={index}
            style={[
              styles.dayCell,
              calendarDay.isToday && styles.todayCell,
              isSelected && styles.selectedCell,
              hasMeetings && !isSelected && styles.dayCellWithMeetings,
            ]}
            onPress={() => setSelectedDate(calendarDay.date)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.dayNumber,
                !calendarDay.isCurrentMonth && styles.otherMonthDay,
                calendarDay.isToday && styles.todayText,
                isSelected && styles.selectedDayText,
              ]}
            >
              {calendarDay.day}
            </Text>
            
            {hasMeetings && (
              <View style={styles.meetingIndicators}>
                {calendarDay.meetings.slice(0, 3).map((meeting, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.meetingDot,
                      { backgroundColor: MEETING_TYPES[meeting.type].gradient.colors[0] },
                    ]}
                  />
                ))}
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderMeetingsList = () => {
    const dayMeetings = selectedDate ? getMeetingsForDate(selectedDate) : [];
    
    if (!selectedDate) {
      return (
        <Card style={styles.emptyCard}>
          <CardContent>
            <Ionicons name="calendar-outline" size={48} color="#CBD5E1" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>Selecciona un día para ver las reuniones</Text>
          </CardContent>
        </Card>
      );
    }

    if (dayMeetings.length === 0) {
      return (
        <Card style={styles.emptyCard}>
          <CardContent>
            <Ionicons name="checkmark-circle-outline" size={48} color="#10B981" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>No hay reuniones programadas</Text>
          </CardContent>
        </Card>
      );
    }

    return (
      <View style={styles.meetingsList}>
        <View style={styles.meetingsHeader}>
          <Ionicons name="time" size={24} color="#6366F1" />
          <Text style={styles.meetingsTitle}>
            {selectedDate.getDate()} de {MONTHS[selectedDate.getMonth()]}
          </Text>
          <View style={styles.meetingsCount}>
            <Text style={styles.meetingsCountText}>{dayMeetings.length}</Text>
          </View>
        </View>
        {dayMeetings.map((meeting) => {
          const meetingType = MEETING_TYPES[meeting.type];
          return (
            <View
              key={meeting.id}
              style={styles.meetingCard}
            >
              <View style={[styles.meetingColorBar, { backgroundColor: meetingType.gradient.colors[0] }]} />
              
              <View style={[styles.meetingIconContainer, { backgroundColor: meetingType.gradient.colors[0] }]}>
                <Ionicons name={meetingType.icon as any} size={28} color="#FFF" />
              </View>
              
              <View style={styles.meetingContent}>
                <View style={styles.meetingHeader}>
                  <Text style={styles.meetingTitle}>{meeting.title}</Text>
                  {meeting.aiGenerated && (
                    <View style={[styles.aiBadge, { backgroundColor: meetingType.gradient.colors[0] }]}>
                      <Ionicons name="sparkles" size={14} color="#FFF" />
                      <Text style={styles.aiText}>IA</Text>
                    </View>
                  )}
                </View>
                
                <Text style={styles.meetingTypeLabel}>{meetingType.label}</Text>
                
                <View style={styles.meetingDetails}>
                  <View style={styles.meetingDetailRow}>
                    <View style={styles.detailIcon}>
                      <Ionicons name="time-outline" size={18} color={meetingType.gradient.colors[0]} />
                    </View>
                    <Text style={styles.meetingDetailText}>
                      {meeting.time} • {meeting.duration} min
                    </Text>
                  </View>
                  
                  <View style={styles.meetingDetailRow}>
                    <View style={styles.detailIcon}>
                      <Ionicons name="people-outline" size={18} color={meetingType.gradient.colors[0]} />
                    </View>
                    <Text style={styles.meetingDetailText}>
                      {meeting.attendees.length} participantes
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#6366F1" style={styles.loader} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderCalendarHeader()}
        
        <View style={styles.calendarContainer}>
          {renderDaysOfWeek()}
          {renderCalendarGrid()}
        </View>

        <View style={styles.meetingsSection}>
          {renderMeetingsList()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  loader: {
    marginTop: 100,
  },
  header: {
    margin: 16,
    overflow: 'hidden',
    backgroundColor: '#6366F1',
    borderRadius: 20,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  headerGradient: {
    padding: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  calendarIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  yearText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 2,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 12,
    backgroundColor: '#FFF',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  aiButtonIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiButtonText: {
    color: '#6366F1',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  calendarContainer: {
    backgroundColor: '#FFF',
    margin: 16,
    marginTop: 0,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  daysOfWeek: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#F1F5F9',
  },
  dayOfWeekCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  dayOfWeekText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayCell: {
    width: '13%',
    aspectRatio: 1,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
  },
  dayCellWithMeetings: {
    backgroundColor: '#FEF3C7',
  },
  todayCell: {
    backgroundColor: '#EEF2FF',
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  selectedCell: {
    backgroundColor: '#6366F1',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
  },
  selectedDayText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  otherMonthDay: {
    color: '#CBD5E1',
  },
  todayText: {
    color: '#6366F1',
    fontWeight: 'bold',
  },
  meetingIndicators: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 4,
  },
  meetingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  meetingsSection: {
    padding: 16,
    paddingTop: 0,
  },
  meetingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  meetingsTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  meetingsCount: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  meetingsCountText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
  },
  emptyCard: {
    padding: 40,
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
  },
  meetingsList: {
    gap: 16,
  },
  meetingCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative',
  },
  meetingColorBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  meetingIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  meetingContent: {
    flex: 1,
  },
  meetingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  meetingTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E293B',
    flex: 1,
  },
  meetingTypeLabel: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 12,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 4,
  },
  aiText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFF',
  },
  meetingDetails: {
    gap: 8,
  },
  meetingDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  meetingDetailText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
});
