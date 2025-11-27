import * as React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type PopoverProps = {
  children: React.ReactNode
  trigger: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

function Popover({ children, trigger, open, onOpenChange }: PopoverProps) {
  const [isOpen, setIsOpen] = React.useState(open || false)

  React.useEffect(() => {
    if (open !== undefined) {
      setIsOpen(open)
    }
  }, [open])

  const handleOpenChange = (newOpen: boolean) => {
    setIsOpen(newOpen)
    onOpenChange?.(newOpen)
  }

  return (
    <>
      <TouchableOpacity onPress={() => handleOpenChange(true)}>
        {trigger}
      </TouchableOpacity>
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => handleOpenChange(false)}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => handleOpenChange(false)}
        >
          <View style={styles.content}>
            {children}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  )
}

type PopoverTriggerProps = {
  children: React.ReactNode
  asChild?: boolean
}

function PopoverTrigger({ children }: PopoverTriggerProps) {
  return <>{children}</>
}

type PopoverContentProps = {
  children: React.ReactNode
  className?: string
  style?: ViewStyle
  sideOffset?: number
}

function PopoverContent({ children, style }: PopoverContentProps) {
  return (
    <View style={[styles.popoverContent, style]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  popoverContent: {
    backgroundColor: '#ffffff',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
})

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
}