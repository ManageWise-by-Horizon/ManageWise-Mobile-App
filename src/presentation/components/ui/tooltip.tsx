import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Dimensions,
} from 'react-native'

const { width: screenWidth, height: screenHeight } = Dimensions.get('window')

type TooltipProviderProps = {
  children: React.ReactNode
  delayDuration?: number
}

function TooltipProvider({ children, delayDuration = 700 }: TooltipProviderProps) {
  return (
    <TooltipContext.Provider value={{ delayDuration }}>
      {children}
    </TooltipContext.Provider>
  )
}

type TooltipContextType = {
  delayDuration: number
}

const TooltipContext = React.createContext<TooltipContextType>({
  delayDuration: 700,
})

type TooltipProps = {
  children: React.ReactNode
}

function Tooltip({ children }: TooltipProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null)

  const { delayDuration } = React.useContext(TooltipContext)

  const handlePressIn = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true)
    }, delayDuration)
  }

  const handlePressOut = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    setIsOpen(false)
  }

  return (
    <View>
      <TooltipTrigger onPressIn={handlePressIn} onPressOut={handlePressOut}>
        {children}
      </TooltipTrigger>
      <TooltipContent isOpen={isOpen} />
    </View>
  )
}

type TooltipTriggerProps = {
  children: React.ReactNode
  asChild?: boolean
  onPressIn?: () => void
  onPressOut?: () => void
}

function TooltipTrigger({ children, asChild, onPressIn, onPressOut }: TooltipTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    return children
  }

  return (
    <TouchableOpacity
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      activeOpacity={1}
    >
      {children}
    </TouchableOpacity>
  )
}

type TooltipContentProps = {
  children?: React.ReactNode
  className?: string
  style?: ViewStyle | TextStyle
  side?: 'top' | 'right' | 'bottom' | 'left'
  sideOffset?: number
  isOpen?: boolean
}

function TooltipContent({
  children,
  style,
  side = 'top',
  sideOffset = 4,
  isOpen,
}: TooltipContentProps) {
  if (!isOpen) return null

  return (
    <Modal transparent visible={isOpen} animationType="fade">
      <View style={styles.overlay}>
        <View
          style={[
            styles.tooltip,
            getPositionStyle(side, sideOffset),
            style,
          ]}
        >
          <Text style={styles.tooltipText}>
            {children}
          </Text>
          <View style={[styles.arrow, getArrowStyle(side)]} />
        </View>
      </View>
    </Modal>
  )
}

function getPositionStyle(side: string, offset: number) {
  const centerX = screenWidth / 2 - 75 // Assuming tooltip width ~150
  const centerY = screenHeight / 2 - 25 // Assuming tooltip height ~50

  switch (side) {
    case 'top':
      return { top: centerY - offset - 50, left: centerX }
    case 'bottom':
      return { top: centerY + offset + 50, left: centerX }
    case 'left':
      return { top: centerY, left: centerX - offset - 150 }
    case 'right':
      return { top: centerY, left: centerX + offset + 150 }
    default:
      return { top: centerY - offset - 50, left: centerX }
  }
}

function getArrowStyle(side: string) {
  switch (side) {
    case 'top':
      return { bottom: -4, left: 75, marginLeft: -4, borderTopColor: '#111827' }
    case 'bottom':
      return { top: -4, left: 75, marginLeft: -4, borderBottomColor: '#111827' }
    case 'left':
      return { right: -4, top: 25, marginTop: -4, borderLeftColor: '#111827' }
    case 'right':
      return { left: -4, top: 25, marginTop: -4, borderRightColor: '#111827' }
    default:
      return { bottom: -4, left: 75, marginLeft: -4, borderTopColor: '#111827' }
  }
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  tooltip: {
    position: 'absolute',
    backgroundColor: '#111827',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    maxWidth: 200,
    zIndex: 1000,
  },
  tooltipText: {
    color: '#ffffff',
    fontSize: 12,
    textAlign: 'center',
  },
  arrow: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderWidth: 4,
    borderColor: 'transparent',
  },
})

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }