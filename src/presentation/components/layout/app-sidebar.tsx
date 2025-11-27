import React, { useState } from "react"
import { View, Text, TouchableOpacity, StyleSheet, Modal, FlatList, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../../providers/AuthProvider"

interface NavigationItem {
  name: string
  key: string
  icon: string
}

const navigation: NavigationItem[] = [
  { name: "Dashboard", key: "dashboard", icon: "grid" },
  { name: "Proyectos", key: "projects", icon: "folder" },
  { name: "Analytics", key: "analytics", icon: "bar-chart" },
  { name: "Notificaciones", key: "notifications", icon: "notifications" },
]

const secondaryNavigation: NavigationItem[] = [
  { name: "Planes", key: "pricing", icon: "flash" },
  { name: "Configuración", key: "settings", icon: "settings" },
]

interface AppSidebarProps {
  currentRoute?: string
  onNavigate: (route: string) => void
  onLogout: () => void
}

export function AppSidebar({ currentRoute, onNavigate, onLogout }: AppSidebarProps) {
  const { user } = useAuth()
  const [showUserMenu, setShowUserMenu] = useState(false)

  if (!user) return null

  const handleLogout = () => {
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro de que quieres cerrar sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Cerrar Sesión", style: "destructive", onPress: onLogout },
      ]
    )
  }

  const renderNavigationItem = ({ item }: { item: NavigationItem }) => {
    const isActive = currentRoute === item.key
    return (
      <TouchableOpacity
        style={[styles.navItem, isActive && styles.navItemActive]}
        onPress={() => onNavigate(item.key)}
      >
        <Ionicons
          name={item.icon as any}
          size={20}
          color={isActive ? "#fff" : "#666"}
        />
        <Text style={[styles.navText, isActive && styles.navTextActive]}>
          {item.name}
        </Text>
      </TouchableOpacity>
    )
  }

  return (
    <View style={styles.sidebar}>
      {/* Logo */}
      <View style={styles.logo}>
        <View style={styles.logoIcon}>
          <Ionicons name="grid" size={24} color="#fff" />
        </View>
        <Text style={styles.logoText}>Manage Wize</Text>
      </View>

      {/* User Info */}
      <TouchableOpacity
        style={styles.userInfo}
        onPress={() => setShowUserMenu(true)}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </Text>
        </View>
        <View style={styles.userDetails}>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
        </View>
        <Ionicons name="chevron-down" size={16} color="#666" />
      </TouchableOpacity>

      {/* Navigation */}
      <View style={styles.navigation}>
        <FlatList
          data={navigation}
          renderItem={renderNavigationItem}
          keyExtractor={(item) => item.key}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.secondarySection}>
          <Text style={styles.sectionTitle}>Configuración</Text>
          <FlatList
            data={secondaryNavigation}
            renderItem={renderNavigationItem}
            keyExtractor={(item) => item.key}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>

      {/* Plan Badge */}
      <View style={styles.planBadge}>
        <View style={styles.planContent}>
          <View>
            <Text style={styles.planText}>
              Plan {user.subscription?.plan === "premium" ? "Premium" : "Gratuito"}
            </Text>
            {user.subscription?.plan === "free" && (
              <Text style={styles.tokensText}>
                {user.subscription.tokensUsed}/{user.subscription.tokensLimit} tokens
              </Text>
            )}
          </View>
          {user.subscription?.plan === "free" && (
            <TouchableOpacity
              style={styles.upgradeButton}
              onPress={() => onNavigate("pricing")}
            >
              <Text style={styles.upgradeText}>Upgrade</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* User Menu Modal */}
      <Modal
        visible={showUserMenu}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowUserMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowUserMenu(false)}
        >
          <View style={styles.userMenu}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowUserMenu(false)
                onNavigate("profile")
              }}
            >
              <Ionicons name="person" size={20} color="#666" />
              <Text style={styles.menuText}>Perfil</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowUserMenu(false)
                onNavigate("subscription")
              }}
            >
              <Ionicons name="card" size={20} color="#666" />
              <Text style={styles.menuText}>Suscripción</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowUserMenu(false)
                onNavigate("settings")
              }}
            >
              <Ionicons name="settings" size={20} color="#666" />
              <Text style={styles.menuText}>Configuración</Text>
            </TouchableOpacity>
            <View style={styles.separator} />
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowUserMenu(false)
                handleLogout()
              }}
            >
              <Ionicons name="log-out" size={20} color="#dc3545" />
              <Text style={[styles.menuText, { color: "#dc3545" }]}>Cerrar Sesión</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  sidebar: {
    width: 280,
    height: '100%',
    backgroundColor: '#fff',
    borderRightWidth: 1,
    borderRightColor: '#e9ecef',
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    gap: 12,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#007bff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#007bff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  userDetails: {
    flex: 1,
    marginLeft: 12,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  userEmail: {
    fontSize: 12,
    color: '#666',
  },
  navigation: {
    flex: 1,
    padding: 16,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  navItemActive: {
    backgroundColor: '#007bff',
  },
  navText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 12,
  },
  navTextActive: {
    color: '#fff',
  },
  secondarySection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#999',
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 12,
  },
  planBadge: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  planContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
  },
  planText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  tokensText: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  upgradeButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  upgradeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  userMenu: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginTop: 80,
    marginLeft: 16,
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  menuText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  separator: {
    height: 1,
    backgroundColor: '#e9ecef',
    marginHorizontal: 12,
  },
})