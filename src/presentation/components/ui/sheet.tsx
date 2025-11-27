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
import { Ionicons } from '@expo/vector-icons'

const { height: screenHeight } = Dimensions.get('window')

type SheetProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}

function Sheet({ open, onOpenChange, children }: SheetProps) {
  return (
    <SheetContext.Provider value={{ open, onOpenChange }}>
      {children}
    </SheetContext.Provider>
  )
}

type SheetContextType = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const SheetContext = React.createContext<SheetContextType>({})

function SheetTrigger({ children }: { children: React.ReactNode }) {
  const { onOpenChange } = React.useContext(SheetContext)

  return (
    <TouchableOpacity onPress={() => onOpenChange?.(true)}>
      {children}
    </TouchableOpacity>
  )
}

function SheetClose({ children }: { children: React.ReactNode }) {
  const { onOpenChange } = React.useContext(SheetContext)

  return (
    <TouchableOpacity onPress={() => onOpenChange?.(false)}>
      {children}
    </TouchableOpacity>
  )
}

type SheetContentProps = {
  children: React.ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  className?: string
  style?: ViewStyle
}

function SheetContent({ children, side = 'bottom', style }: SheetContentProps) {
  const { open, onOpenChange } = React.useContext(SheetContext)

  const getModalStyle = () => {
    switch (side) {
      case 'top':
        return styles.modalTop
      case 'bottom':
        return styles.modalBottom
      case 'left':
        return styles.modalLeft
      case 'right':
        return styles.modalRight
      default:
        return styles.modalBottom
    }
  }

  const getContentStyle = () => {
    switch (side) {
      case 'top':
        return styles.contentTop
      case 'bottom':
        return styles.contentBottom
      case 'left':
        return styles.contentLeft
      case 'right':
        return styles.contentRight
      default:
        return styles.contentBottom
    }
  }

  return (
    <Modal
      visible={open || false}
      transparent={true}
      animationType="slide"
      onRequestClose={() => onOpenChange?.(false)}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={() => onOpenChange?.(false)}
      >
        <View style={[getModalStyle(), style]}>
          <TouchableOpacity
            style={getContentStyle()}
            activeOpacity={1}
            onPress={() => {}} // Prevent closing when tapping content
          >
            {children}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  )
}

function SheetHeader({ className, style, children }: { className?: string; style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.header, style]}>
      {children}
    </View>
  )
}

function SheetFooter({ className, style, children }: { className?: string; style?: ViewStyle; children?: React.ReactNode }) {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  )
}

function SheetTitle({ className, style, children }: { className?: string; style?: TextStyle; children?: React.ReactNode }) {
  return (
    <Text style={[styles.title, style]}>
      {children}
    </Text>
  )
}

function SheetDescription({ className, style, children }: { className?: string; style?: TextStyle; children?: React.ReactNode }) {
  return (
    <Text style={[styles.description, style]}>
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalBottom: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalTop: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  modalLeft: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  modalRight: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  contentBottom: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    padding: 16,
    maxHeight: screenHeight * 0.8,
  },
  contentTop: {
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    padding: 16,
    maxHeight: screenHeight * 0.8,
  },
  contentLeft: {
    backgroundColor: '#ffffff',
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    padding: 16,
    width: '80%',
    maxWidth: 300,
  },
  contentRight: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    padding: 16,
    width: '80%',
    maxWidth: 300,
  },
  header: {
    marginBottom: 16,
  },
  footer: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
})

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}