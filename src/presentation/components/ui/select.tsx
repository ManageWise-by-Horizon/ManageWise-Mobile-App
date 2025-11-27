import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type SelectProps = {
  value?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
}

function Select({ value, onValueChange, children }: SelectProps) {
  return (
    <SelectContext.Provider value={{ value, onValueChange }}>
      {children}
    </SelectContext.Provider>
  )
}

type SelectContextType = {
  value?: string
  onValueChange?: (value: string) => void
}

const SelectContext = React.createContext<SelectContextType>({})

type SelectTriggerProps = {
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function SelectTrigger({ children, style }: SelectTriggerProps) {
  const { value } = React.useContext(SelectContext)
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <>
      <TouchableOpacity
        style={[styles.trigger, style]}
        onPress={() => setIsOpen(true)}
      >
        <Text style={styles.triggerText}>{value || 'Select...'}</Text>
        <Ionicons name="chevron-down" size={16} color="#6b7280" />
      </TouchableOpacity>
      <SelectContent isOpen={isOpen} onClose={() => setIsOpen(false)}>
        {children}
      </SelectContent>
    </>
  )
}

type SelectContentProps = {
  isOpen: boolean
  onClose: () => void
  children: React.ReactNode
  options?: Array<{ value: string; label: string }>
}

function SelectContent({ isOpen, onClose, children, options = [] }: SelectContentProps) {
  return (
    <Modal
      visible={isOpen}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.content}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
          <FlatList
            data={options}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <SelectItem value={item.value}>{item.label}</SelectItem>
            )}
          />
        </View>
      </View>
    </Modal>
  )
}

type SelectItemProps = {
  value: string
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function SelectItem({ value, children, style }: SelectItemProps) {
  const { value: selectedValue, onValueChange } = React.useContext(SelectContext)

  const handlePress = () => {
    onValueChange?.(value)
  }

  return (
    <TouchableOpacity
      style={[styles.item, style]}
      onPress={handlePress}
    >
      <Text style={styles.itemText}>{children}</Text>
      {selectedValue === value && (
        <Ionicons name="checkmark" size={16} color="#3b82f6" />
      )}
    </TouchableOpacity>
  )
}

type SelectValueProps = {
  placeholder?: string
}

function SelectValue({ placeholder }: SelectValueProps) {
  const { value } = React.useContext(SelectContext)
  return <Text>{value || placeholder}</Text>
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },
  triggerText: {
    fontSize: 14,
    color: '#374151',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    maxHeight: '50%',
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  itemText: {
    fontSize: 16,
    color: '#374151',
  },
})

export {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
}