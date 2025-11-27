import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ViewStyle,
  Dimensions,
  Platform,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

const { width, height } = Dimensions.get('window')

type ContextMenuProps = {
  children: React.ReactNode
}

function ContextMenu({ children }: ContextMenuProps) {
  const [open, setOpen] = React.useState(false)
  const [position, setPosition] = React.useState({ x: 0, y: 0 })

  return (
    <ContextMenuProvider value={{ open, setOpen, position, setPosition }}>
      {children}
    </ContextMenuProvider>
  )
}

type ContextMenuProviderProps = {
  children: React.ReactNode
  value: {
    open: boolean
    setOpen: (open: boolean) => void
    position: { x: number; y: number }
    setPosition: (position: { x: number; y: number }) => void
  }
}

const ContextMenuContext = React.createContext<ContextMenuProviderProps['value'] | null>(null)

function ContextMenuProvider({ children, value }: ContextMenuProviderProps) {
  return (
    <ContextMenuContext.Provider value={value}>
      {children}
    </ContextMenuContext.Provider>
  )
}

function useContextMenu() {
  const context = React.useContext(ContextMenuContext)
  if (!context) {
    throw new Error('useContextMenu must be used within a ContextMenu')
  }
  return context
}

type ContextMenuTriggerProps = {
  children: React.ReactNode
  asChild?: boolean
}

function ContextMenuTrigger({ children, asChild }: ContextMenuTriggerProps) {
  const { setOpen, setPosition } = useContextMenu()

  const handleLongPress = (event: any) => {
    const { pageX, pageY } = event.nativeEvent
    setPosition({ x: pageX, y: pageY })
    setOpen(true)
  }

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onLongPress: handleLongPress,
    } as any)
  }

  return (
    <TouchableOpacity onLongPress={handleLongPress}>
      {children}
    </TouchableOpacity>
  )
}

type ContextMenuContentProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function ContextMenuContent({ children, style }: ContextMenuContentProps) {
  const { open, setOpen, position } = useContextMenu()

  const menuHeight = 200 // Approximate height
  const adjustedY = position.y + menuHeight > height ? position.y - menuHeight : position.y

  return (
    <Modal
      visible={open}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setOpen(false)}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={() => setOpen(false)}
      >
        <View
          style={[
            styles.content,
            {
              left: Math.max(10, Math.min(position.x, width - 200)),
              top: Math.max(10, adjustedY),
            },
            style,
          ]}
          onStartShouldSetResponder={() => true}
        >
          {children}
        </View>
      </TouchableOpacity>
    </Modal>
  )
}

type ContextMenuItemProps = {
  children: React.ReactNode
  onSelect?: () => void
  disabled?: boolean
  destructive?: boolean
  style?: ViewStyle
}

function ContextMenuItem({
  children,
  onSelect,
  disabled = false,
  destructive = false,
  style,
}: ContextMenuItemProps) {
  const { setOpen } = useContextMenu()

  const handlePress = () => {
    onSelect?.()
    setOpen(false)
  }

  return (
    <TouchableOpacity
      style={[
        styles.item,
        disabled && styles.disabled,
        destructive && styles.destructive,
        style,
      ]}
      onPress={handlePress}
      disabled={disabled}
    >
      {children}
    </TouchableOpacity>
  )
}

type ContextMenuLabelProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function ContextMenuLabel({ children, style }: ContextMenuLabelProps) {
  return (
    <Text style={[styles.label, style]}>
      {children}
    </Text>
  )
}

type ContextMenuSeparatorProps = {
  style?: ViewStyle
}

function ContextMenuSeparator({ style }: ContextMenuSeparatorProps) {
  return <View style={[styles.separator, style]} />
}

type ContextMenuShortcutProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function ContextMenuShortcut({ children, style }: ContextMenuShortcutProps) {
  return (
    <Text style={[styles.shortcut, style]}>
      {children}
    </Text>
  )
}

// Placeholder components for compatibility
function ContextMenuGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function ContextMenuPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function ContextMenuSub({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function ContextMenuRadioGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function ContextMenuSubTrigger({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function ContextMenuSubContent({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function ContextMenuCheckboxItem({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function ContextMenuRadioItem({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    position: 'absolute',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingVertical: 4,
    minWidth: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 44,
  },
  disabled: {
    opacity: 0.5,
  },
  destructive: {
    // Add destructive styling if needed
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    paddingHorizontal: 12,
    paddingVertical: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  separator: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 8,
  },
  shortcut: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
})

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
}