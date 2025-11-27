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

const { width: screenWidth } = Dimensions.get('window')

type SidebarContextProps = {
  open: boolean
  setOpen: (open: boolean) => void
  isMobile: boolean
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.')
  }
  return context
}

type SidebarProviderProps = {
  children: React.ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

function SidebarProvider({
  children,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
}: SidebarProviderProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = openProp ?? internalOpen
  const setOpen = React.useCallback(
    (value: boolean) => {
      if (onOpenChange) {
        onOpenChange(value)
      } else {
        setInternalOpen(value)
      }
    },
    [onOpenChange]
  )

  const isMobile = screenWidth < 768

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      open,
      setOpen,
      isMobile,
    }),
    [open, setOpen, isMobile]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      {children}
    </SidebarContext.Provider>
  )
}

type SidebarProps = {
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function Sidebar({ children, style }: SidebarProps) {
  const { open, isMobile } = useSidebar()

  if (isMobile) {
    return (
      <Modal visible={open} transparent={true} animationType="slide">
        <View style={styles.mobileOverlay}>
          <View style={[styles.mobileSidebar, style]}>
            {children}
          </View>
        </View>
      </Modal>
    )
  }

  return (
    <View
      style={[
        styles.desktopSidebar,
        open ? styles.desktopSidebarOpen : styles.desktopSidebarClosed,
        style,
      ]}
    >
      {children}
    </View>
  )
}

type SidebarTriggerProps = {
  className?: string
  style?: ViewStyle
}

function SidebarTrigger({ style }: SidebarTriggerProps) {
  const { setOpen } = useSidebar()

  return (
    <TouchableOpacity
      style={[styles.trigger, style]}
      onPress={() => setOpen(true)}
    >
      <Ionicons name="menu" size={20} color="#6b7280" />
    </TouchableOpacity>
  )
}

type SidebarContentProps = {
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function SidebarContent({ children, style }: SidebarContentProps) {
  return (
    <View style={[styles.content, style]}>
      {children}
    </View>
  )
}

type SidebarHeaderProps = {
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function SidebarHeader({ children, style }: SidebarHeaderProps) {
  return (
    <View style={[styles.header, style]}>
      {children}
    </View>
  )
}

type SidebarFooterProps = {
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function SidebarFooter({ children, style }: SidebarFooterProps) {
  return (
    <View style={[styles.footer, style]}>
      {children}
    </View>
  )
}

type SidebarMenuProps = {
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function SidebarMenu({ children, style }: SidebarMenuProps) {
  return (
    <View style={[styles.menu, style]}>
      {children}
    </View>
  )
}

type SidebarMenuItemProps = {
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function SidebarMenuItem({ children, style }: SidebarMenuItemProps) {
  return (
    <View style={[styles.menuItem, style]}>
      {children}
    </View>
  )
}

type SidebarMenuButtonProps = {
  children: React.ReactNode
  isActive?: boolean
  onPress?: () => void
  className?: string
  style?: ViewStyle
}

function SidebarMenuButton({ children, isActive, onPress, style }: SidebarMenuButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.menuButton,
        isActive && styles.menuButtonActive,
        style,
      ]}
      onPress={onPress}
    >
      {children}
    </TouchableOpacity>
  )
}

type SidebarInsetProps = {
  children: React.ReactNode
  className?: string
  style?: ViewStyle
}

function SidebarInset({ children, style }: SidebarInsetProps) {
  const { isMobile } = useSidebar()

  return (
    <View
      style={[
        styles.inset,
        !isMobile && styles.insetDesktop,
        style,
      ]}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  mobileOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
  },
  mobileSidebar: {
    width: screenWidth * 0.8,
    height: '100%',
    backgroundColor: '#ffffff',
    padding: 16,
  },
  desktopSidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 240,
    backgroundColor: '#ffffff',
    borderRightWidth: 1,
    borderRightColor: '#e5e7eb',
    padding: 16,
    zIndex: 10,
  },
  desktopSidebarOpen: {
    transform: [{ translateX: 0 }],
  },
  desktopSidebarClosed: {
    transform: [{ translateX: -240 }],
  },
  trigger: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  header: {
    marginBottom: 16,
  },
  footer: {
    marginTop: 16,
  },
  menu: {
    gap: 4,
  },
  menuItem: {
    marginBottom: 2,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 6,
    gap: 8,
  },
  menuButtonActive: {
    backgroundColor: '#f3f4f6',
  },
  inset: {
    flex: 1,
  },
  insetDesktop: {
    marginLeft: 240,
  },
})

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
}