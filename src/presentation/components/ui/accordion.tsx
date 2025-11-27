import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface AccordionProps {
  children: React.ReactNode;
  type?: 'single' | 'multiple';
  defaultValue?: string | string[];
  value?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  collapsible?: boolean;
}

interface AccordionItemProps {
  value: string;
  children: React.ReactNode;
  style?: any;
}

interface AccordionTriggerProps {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
}

interface AccordionContentProps {
  children: React.ReactNode;
  style?: any;
}

function Accordion({
  children,
  type = 'single',
  defaultValue,
  value,
  onValueChange,
  collapsible = true,
}: AccordionProps) {
  const [internalValue, setInternalValue] = useState<string | string[]>(
    defaultValue || (type === 'multiple' ? [] : '')
  );

  const currentValue = value !== undefined ? value : internalValue;

  const handleValueChange = (newValue: string | string[]) => {
    if (value === undefined) {
      setInternalValue(newValue);
    }
    onValueChange?.(newValue);
  };

  const toggleItem = (itemValue: string) => {
    if (type === 'multiple') {
      const currentValues = Array.isArray(currentValue) ? currentValue : [];
      const newValues = currentValues.includes(itemValue)
        ? currentValues.filter(v => v !== itemValue)
        : [...currentValues, itemValue];
      handleValueChange(newValues);
    } else {
      const currentSingleValue = Array.isArray(currentValue) ? currentValue[0] || '' : currentValue;
      if (currentSingleValue === itemValue && collapsible) {
        handleValueChange('');
      } else {
        handleValueChange(itemValue);
      }
    }
  };

  return (
    <View style={styles.accordion}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as React.ReactElement<AccordionItemProps & { isOpen?: boolean; onToggle?: () => void }>, {
              isOpen: type === 'multiple'
                ? (Array.isArray(currentValue) ? currentValue.includes((child.props as AccordionItemProps).value) : false)
                : currentValue === (child.props as AccordionItemProps).value,
              onToggle: () => toggleItem((child.props as AccordionItemProps).value),
            })
          : child
      )}
    </View>
  );
}

function AccordionItem({
  value,
  children,
  isOpen,
  onToggle,
  style,
}: AccordionItemProps & { isOpen?: boolean; onToggle?: () => void }) {
  return (
    <View style={[styles.accordionItem, style]}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child as any, {
              isOpen,
              onPress: onToggle,
            })
          : child
      )}
    </View>
  );
}

function AccordionTrigger({
  children,
  isOpen,
  onPress,
  style,
}: AccordionTriggerProps & { isOpen?: boolean }) {
  return (
    <TouchableOpacity
      style={[styles.accordionTrigger, style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.triggerContent}>
        {children}
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={16}
          color="#6b7280"
          style={styles.chevron}
        />
      </View>
    </TouchableOpacity>
  );
}

function AccordionContent({
  children,
  isOpen,
  style,
}: AccordionContentProps & { isOpen?: boolean }) {
  const [height, setHeight] = useState(0);

  React.useEffect(() => {
    if (isOpen) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <View
      style={[styles.accordionContent, style]}
      onLayout={(event) => {
        const { height: contentHeight } = event.nativeEvent.layout;
        setHeight(contentHeight);
      }}
    >
      {children}
    </View>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };

const styles = StyleSheet.create({
  accordion: {
    // Container styles
  },
  accordionItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  accordionTrigger: {
    paddingVertical: 16,
  },
  triggerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chevron: {
    // Chevron icon styles
  },
  accordionContent: {
    paddingBottom: 16,
    overflow: 'hidden',
  },
});