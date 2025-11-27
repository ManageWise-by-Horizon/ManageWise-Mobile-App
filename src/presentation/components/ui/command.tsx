import * as React from 'react'
import {
  View,
  Text,
  Modal,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type CommandApi = {
  // Simplified API for command functionality
}

type CommandProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function Command({ children, style }: CommandProps) {
  return (
    <View style={[styles.container, style]}>
      {children}
    </View>
  )
}

type CommandDialogProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  title?: string
  description?: string
  children: React.ReactNode
}

function CommandDialog({
  open = false,
  onOpenChange,
  title = 'Command Palette',
  description = 'Search for a command to run...',
  children,
}: CommandDialogProps) {
  return (
    <Modal
      visible={open}
      animationType="fade"
      transparent={true}
      onRequestClose={() => onOpenChange?.(false)}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

type CommandInputProps = {
  placeholder?: string
  value?: string
  onChangeText?: (text: string) => void
  style?: ViewStyle
}

function CommandInput({
  placeholder = 'Type a command...',
  value,
  onChangeText,
  style,
}: CommandInputProps) {
  return (
    <View style={[styles.inputWrapper, style]}>
      <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  )
}

type CommandListProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function CommandList({ children, style }: CommandListProps) {
  const items = React.Children.toArray(children).filter(
    (child): child is React.ReactElement => React.isValidElement(child)
  )

  return (
    <FlatList
      data={items}
      renderItem={({ item }) => item}
      keyExtractor={(item, index) => index.toString()}
      style={[styles.list, style]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    />
  )
}

type CommandEmptyProps = {
  children: React.ReactNode
}

function CommandEmpty({ children }: CommandEmptyProps) {
  return (
    <View style={styles.empty}>
      {children}
    </View>
  )
}

type CommandGroupProps = {
  children: React.ReactNode
  heading?: string
  style?: ViewStyle
}

function CommandGroup({ children, heading, style }: CommandGroupProps) {
  return (
    <View style={[styles.group, style]}>
      {heading && (
        <Text style={styles.groupHeading}>{heading}</Text>
      )}
      {children}
    </View>
  )
}

type CommandSeparatorProps = {
  style?: ViewStyle
}

function CommandSeparator({ style }: CommandSeparatorProps) {
  return <View style={[styles.separator, style]} />
}

type CommandItemProps = {
  children: React.ReactNode
  onSelect?: () => void
  disabled?: boolean
  style?: ViewStyle
}

function CommandItem({ children, onSelect, disabled = false, style }: CommandItemProps) {
  return (
    <TouchableOpacity
      style={[
        styles.item,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onSelect}
      disabled={disabled}
    >
      {children}
    </TouchableOpacity>
  )
}

type CommandShortcutProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function CommandShortcut({ children, style }: CommandShortcutProps) {
  return (
    <Text style={[styles.shortcut, style]}>
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    width: '90%',
    maxWidth: 500,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
  },
  list: {
    maxHeight: 300,
  },
  empty: {
    padding: 16,
    alignItems: 'center',
  },
  group: {
    paddingVertical: 8,
  },
  groupHeading: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    paddingHorizontal: 16,
    paddingVertical: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  separator: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 16,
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
  disabled: {
    opacity: 0.5,
  },
  shortcut: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
})

export {
  type CommandApi,
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}