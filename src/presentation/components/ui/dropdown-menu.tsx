import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ViewStyle,
  Dimensions,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

const { width, height } = Dimensions.get('window')

type DropdownMenuProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

function DropdownMenu({ open = false, onOpenChange, children }: DropdownMenuProps) {
  const [position, setPosition] = React.useState({ x: 0, y: 0, width: 0, height: 0 })

  return (
    <DropdownMenuProvider value={{ open, onOpenChange, position, setPosition }}>
      {children}
    </DropdownMenuProvider>
  )
}

type DropdownMenuProviderProps = {
  children: React.ReactNode
  value: {
    open: boolean
    onOpenChange?: (open: boolean) => void
    position: { x: number; y: number; width: number; height: number }
    setPosition: (position: { x: number; y: number; width: number; height: number }) => void
  }
}

const DropdownMenuContext = React.createContext<DropdownMenuProviderProps['value'] | null>(null)

function DropdownMenuProvider({ children, value }: DropdownMenuProviderProps) {
  return (
    <DropdownMenuContext.Provider value={value}>
      {children}
    </DropdownMenuContext.Provider>
  )
}

function useDropdownMenu() {
  const context = React.useContext(DropdownMenuContext)
  if (!context) {
    throw new Error('useDropdownMenu must be used within a DropdownMenu')
  }
  return context
}

type DropdownMenuTriggerProps = {
  children: React.ReactNode
  asChild?: boolean
}

function DropdownMenuTrigger({ children, asChild }: DropdownMenuTriggerProps) {
  const { onOpenChange, setPosition } = useDropdownMenu()

  const handlePress = (event: any) => {
    const { pageX, pageY, locationX, locationY } = event.nativeEvent
    // Measure the trigger element to position the dropdown
    event.target.measure?.((x: number, y: number, width: number, height: number) => {
      setPosition({
        x: pageX - locationX,
        y: pageY - locationY + height,
        width,
        height,
      })
      onOpenChange?.(true)
    })
  }

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onPress: handlePress,
    } as any)
  }

  return (
    <TouchableOpacity onPress={handlePress}>
      {children}
    </TouchableOpacity>
  )
}

type DropdownMenuContentProps = {
  children: React.ReactNode
  sideOffset?: number
  style?: ViewStyle
}

function DropdownMenuContent({ children, sideOffset = 4, style }: DropdownMenuContentProps) {
  const { open, onOpenChange, position } = useDropdownMenu()

  const menuHeight = 200 // Approximate height
  const adjustedY = position.y + menuHeight > height ? position.y - menuHeight - position.height : position.y

  return (
    <Modal
      visible={open}
      transparent={true}
      animationType="fade"
      onRequestClose={() => onOpenChange?.(false)}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={() => onOpenChange?.(false)}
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

type DropdownMenuItemProps = {
  children: React.ReactNode
  onSelect?: () => void
  disabled?: boolean
  variant?: 'default' | 'destructive'
  style?: ViewStyle
}

function DropdownMenuItem({
  children,
  onSelect,
  disabled = false,
  variant = 'default',
  style,
}: DropdownMenuItemProps) {
  const { onOpenChange } = useDropdownMenu()

  const handlePress = () => {
    onSelect?.()
    onOpenChange?.(false)
  }

  return (
    <TouchableOpacity
      style={[
        styles.item,
        disabled && styles.disabled,
        variant === 'destructive' && styles.destructive,
        style,
      ]}
      onPress={handlePress}
      disabled={disabled}
    >
      {children}
    </TouchableOpacity>
  )
}

type DropdownMenuLabelProps = {
  children: React.ReactNode
  inset?: boolean
  style?: ViewStyle
}

function DropdownMenuLabel({ children, inset, style }: DropdownMenuLabelProps) {
  return (
    <Text style={[styles.label, inset && styles.labelInset, style]}>
      {children}
    </Text>
  )
}

type DropdownMenuSeparatorProps = {
  style?: ViewStyle
}

function DropdownMenuSeparator({ style }: DropdownMenuSeparatorProps) {
  return <View style={[styles.separator, style]} />
}

type DropdownMenuShortcutProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DropdownMenuShortcut({ children, style }: DropdownMenuShortcutProps) {
  return (
    <Text style={[styles.shortcut, style]}>
      {children}
    </Text>
  )
}

// Placeholder components for compatibility
function DropdownMenuGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function DropdownMenuPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function DropdownMenuSub({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function DropdownMenuRadioGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function DropdownMenuRadioItem({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function DropdownMenuCheckboxItem({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function DropdownMenuSubTrigger({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function DropdownMenuSubContent({ children }: { children: React.ReactNode }) {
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
  labelInset: {
    paddingLeft: 32,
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
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}