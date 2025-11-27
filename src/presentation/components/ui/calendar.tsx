import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CalendarProps {
  mode?: 'single' | 'multiple' | 'range';
  selected?: Date | Date[];
  onSelect?: (date: Date | Date[]) => void;
  disabled?: (date: Date) => boolean;
  className?: string;
  style?: any;
}

interface CalendarDayButtonProps {
  date: Date;
  selected?: boolean;
  disabled?: boolean;
  onPress?: (date: Date) => void;
}

function Calendar({
  mode = 'single',
  selected,
  onSelect,
  disabled,
  className,
  style,
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const today = new Date();
  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const handlePreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleDayPress = (date: Date) => {
    if (disabled?.(date)) return;

    if (mode === 'single') {
      onSelect?.(date);
    } else if (mode === 'multiple') {
      const currentSelected = Array.isArray(selected) ? selected : [];
      const isSelected = currentSelected.some(d => d.toDateString() === date.toDateString());
      const newSelected = isSelected
        ? currentSelected.filter(d => d.toDateString() !== date.toDateString())
        : [...currentSelected, date];
      onSelect?.(newSelected);
    }
  };

  const isSelected = (date: Date) => {
    if (mode === 'single') {
      return selected instanceof Date && selected.toDateString() === date.toDateString();
    } else if (mode === 'multiple') {
      return Array.isArray(selected) && selected.some(d => d.toDateString() === date.toDateString());
    }
    return false;
  };

  const isToday = (date: Date) => {
    return date.toDateString() === today.toDateString();
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <View style={[styles.calendar, style]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handlePreviousMonth} style={styles.navButton}>
          <Ionicons name="chevron-back" size={20} color="#6b7280" />
        </TouchableOpacity>

        <Text style={styles.monthYear}>
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </Text>

        <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
          <Ionicons name="chevron-forward" size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* Day names */}
      <View style={styles.weekdays}>
        {dayNames.map((day) => (
          <Text key={day} style={styles.weekday}>
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {days.map((date, index) => (
          date ? (
            <CalendarDayButton
              key={index}
              date={date}
              selected={isSelected(date)}
              disabled={disabled?.(date)}
              onPress={handleDayPress}
            />
          ) : (
            <View key={index} style={styles.dayCell} />
          )
        ))}
      </View>
    </View>
  );
}

function CalendarDayButton({ date, selected, disabled, onPress }: CalendarDayButtonProps) {
  if (!date) {
    return <View style={styles.dayCell} />;
  }

  return (
    <TouchableOpacity
      style={[
        styles.dayCell,
        selected && styles.daySelected,
        disabled && styles.dayDisabled,
      ]}
      onPress={() => onPress?.(date)}
      disabled={disabled}
    >
      <Text
        style={[
          styles.dayText,
          selected && styles.dayTextSelected,
          disabled && styles.dayTextDisabled,
        ]}
      >
        {date.getDate()}
      </Text>
    </TouchableOpacity>
  );
}

export { Calendar, CalendarDayButton };

const styles = StyleSheet.create({
  calendar: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    width: 320,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  navButton: {
    padding: 8,
  },
  monthYear: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  weekdays: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    color: '#6b7280',
    paddingVertical: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%', // 100% / 7 days
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  daySelected: {
    backgroundColor: '#3b82f6',
    borderRadius: 6,
  },
  dayDisabled: {
    opacity: 0.5,
  },
  dayText: {
    fontSize: 14,
    color: '#111827',
  },
  dayTextSelected: {
    color: '#ffffff',
    fontWeight: '600',
  },
  dayTextDisabled: {
    color: '#9ca3af',
  },
});