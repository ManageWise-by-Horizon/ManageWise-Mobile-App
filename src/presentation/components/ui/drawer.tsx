import * as React from 'react'
import {
  View,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  Animated,
  Dimensions,
  PanResponder,
} from 'react-native'

const { width, height } = Dimensions.get('window')

type DrawerProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
  direction?: 'left' | 'right' | 'top' | 'bottom'
}

function Drawer({ open = false, onOpenChange, children, direction = 'right' }: DrawerProps) {
  const slideAnim = React.useRef(new Animated.Value(getInitialPosition(direction))).current

  React.useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: open ? getOpenPosition(direction) : getInitialPosition(direction),
      duration: 300,
      useNativeDriver: true,
    }).start()
  }, [open, direction, slideAnim])

  const handleClose = () => {
    onOpenChange?.(false)
  }

  const getTransform = () => {
    if (direction === 'left' || direction === 'right') {
      return [{ translateX: slideAnim }]
    } else {
      return [{ translateY: slideAnim }]
    }
  }

  return (
    <Modal
      visible={open}
      animationType="none"
      transparent={true}
      onRequestClose={() => onOpenChange?.(false)}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleClose}
      >
        <Animated.View
          style={[
            styles.drawer,
            getDrawerStyle(direction),
            { transform: getTransform() },
          ]}
        >
          {children}
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  )
}

function getInitialPosition(direction: string) {
  switch (direction) {
    case 'left':
      return -width
    case 'right':
      return width
    case 'top':
      return -height
    case 'bottom':
      return height
    default:
      return width
  }
}

function getOpenPosition(direction: string) {
  return 0
}

function getDrawerStyle(direction: string) {
  const baseStyle = {
    position: 'absolute' as const,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  }

  switch (direction) {
    case 'left':
      return {
        ...baseStyle,
        left: 0,
        top: 0,
        bottom: 0,
        width: width * 0.8,
      }
    case 'right':
      return {
        ...baseStyle,
        right: 0,
        top: 0,
        bottom: 0,
        width: width * 0.8,
      }
    case 'top':
      return {
        ...baseStyle,
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.6,
      }
    case 'bottom':
      return {
        ...baseStyle,
        bottom: 0,
        left: 0,
        right: 0,
        height: height * 0.6,
      }
    default:
      return {
        ...baseStyle,
        right: 0,
        top: 0,
        bottom: 0,
        width: width * 0.8,
      }
  }
}

type DrawerTriggerProps = {
  children: React.ReactNode
  asChild?: boolean
  onPress?: () => void
}

function DrawerTrigger({ children, asChild, onPress }: DrawerTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onPress: (event: any) => {
        onPress?.()
        ;(children.props as any).onPress?.(event)
      },
    } as any)
  }

  return (
    <TouchableOpacity onPress={onPress}>
      {children}
    </TouchableOpacity>
  )
}

function DrawerPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

function DrawerClose({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) {
  return (
    <TouchableOpacity onPress={onPress}>
      {children}
    </TouchableOpacity>
  )
}

type DrawerOverlayProps = {
  style?: ViewStyle
}

function DrawerOverlay({ style }: DrawerOverlayProps) {
  return <View style={[styles.overlay, style]} />
}

type DrawerContentProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DrawerContent({ children, style }: DrawerContentProps) {
  return (
    <View style={[styles.content, style]}>
      {children}
    </View>
  )
}

type DrawerHeaderProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DrawerHeader({ children, style }: DrawerHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      {children}
    </View>
  )
}

type DrawerFooterProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DrawerFooter({ children, style }: DrawerFooterProps) {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  )
}

type DrawerTitleProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DrawerTitle({ children, style }: DrawerTitleProps) {
  return (
    <View style={style}>
      {children}
    </View>
  )
}

type DrawerDescriptionProps = {
  children: React.ReactNode
  style?: ViewStyle
}

function DrawerDescription({ children, style }: DrawerDescriptionProps) {
  return (
    <View style={style}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  drawer: {
    // Styles are applied dynamically based on direction
  },
  content: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  footer: {
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
})

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}