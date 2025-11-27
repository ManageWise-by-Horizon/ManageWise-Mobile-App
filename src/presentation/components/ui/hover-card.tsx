import * as React from 'react'
import {
  View,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ViewStyle,
  Dimensions,
} from 'react-native'

const { width } = Dimensions.get('window')

type HoverCardProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

function HoverCard({ open = false, onOpenChange, children }: HoverCardProps) {
  return (
    <HoverCardProvider value={{ open, onOpenChange }}>
      {children}
    </HoverCardProvider>
  )
}

type HoverCardProviderProps = {
  children: React.ReactNode
  value: {
    open?: boolean
    onOpenChange?: (open: boolean) => void
  }
}

const HoverCardContext = React.createContext<HoverCardProviderProps['value'] | null>(null)

function HoverCardProvider({ children, value }: HoverCardProviderProps) {
  return (
    <HoverCardContext.Provider value={value}>
      {children}
    </HoverCardContext.Provider>
  )
}

function useHoverCard() {
  const context = React.useContext(HoverCardContext)
  if (!context) {
    throw new Error('useHoverCard must be used within a HoverCard')
  }
  return context
}

type HoverCardTriggerProps = {
  children: React.ReactNode
  asChild?: boolean
}

function HoverCardTrigger({ children, asChild }: HoverCardTriggerProps) {
  const { onOpenChange } = useHoverCard()

  const handlePress = () => {
    onOpenChange?.(true)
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

type HoverCardContentProps = {
  children: React.ReactNode
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  style?: ViewStyle
}

function HoverCardContent({
  children,
  align = 'center',
  sideOffset = 4,
  style,
}: HoverCardContentProps) {
  const { open, onOpenChange } = useHoverCard()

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
            getAlignStyle(align),
            { marginTop: sideOffset },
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

function getAlignStyle(align: string) {
  switch (align) {
    case 'start':
      return { alignSelf: 'flex-start' as const }
    case 'end':
      return { alignSelf: 'flex-end' as const }
    default:
      return { alignSelf: 'center' as const }
  }
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    minWidth: 200,
    maxWidth: width * 0.8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
})

export { HoverCard, HoverCardTrigger, HoverCardContent }