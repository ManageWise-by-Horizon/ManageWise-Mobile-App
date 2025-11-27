import * as React from 'react'
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'

type TabsProps = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function Tabs({ value, defaultValue, onValueChange, children, style }: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(
    value ?? defaultValue ?? ''
  )

  const currentValue = value ?? internalValue

  const handleValueChange = (newValue: string) => {
    if (value === undefined) {
      setInternalValue(newValue)
    }
    onValueChange?.(newValue)
  }

  return (
    <TabsContext.Provider value={{ value: currentValue, onValueChange: handleValueChange }}>
      <View style={[styles.container, style]}>
        {children}
      </View>
    </TabsContext.Provider>
  )
}

type TabsContextType = {
  value?: string
  onValueChange?: (value: string) => void
}

const TabsContext = React.createContext<TabsContextType>({})

type TabsListProps = {
  className?: string
  style?: ViewStyle
  children: React.ReactNode
}

function TabsList({ style, children }: TabsListProps) {
  return (
    <View style={[styles.list, style]}>
      {children}
    </View>
  )
}

type TabsTriggerProps = {
  value: string
  disabled?: boolean
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function TabsTrigger({ value, disabled, children, style }: TabsTriggerProps) {
  const { value: selectedValue, onValueChange } = React.useContext(TabsContext)
  const isActive = selectedValue === value

  return (
    <TouchableOpacity
      style={[
        styles.trigger,
        isActive && styles.triggerActive,
        disabled && styles.triggerDisabled,
        style,
      ]}
      onPress={() => !disabled && onValueChange?.(value)}
      disabled={disabled}
    >
      <Text style={[
        styles.triggerText,
        isActive && styles.triggerTextActive,
        disabled && styles.triggerTextDisabled,
      ]}>
        {children}
      </Text>
    </TouchableOpacity>
  )
}

type TabsContentProps = {
  value: string
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function TabsContent({ value, children, style }: TabsContentProps) {
  const { value: selectedValue } = React.useContext(TabsContext)

  if (selectedValue !== value) {
    return null
  }

  return (
    <View style={[styles.content, style]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    padding: 4,
    borderRadius: 6,
  },
  trigger: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  triggerActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  triggerDisabled: {
    opacity: 0.5,
  },
  triggerText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  triggerTextActive: {
    color: '#111827',
  },
  triggerTextDisabled: {
    color: '#9ca3af',
  },
  content: {
    marginTop: 8,
  },
})

export { Tabs, TabsList, TabsTrigger, TabsContent }