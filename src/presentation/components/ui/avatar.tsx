import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

interface AvatarProps {
  children: React.ReactNode;
  className?: string;
  style?: any;
}

interface AvatarImageProps {
  source?: { uri?: string } | string;
  alt?: string;
  className?: string;
  style?: any;
}

interface AvatarFallbackProps {
  children: React.ReactNode;
  className?: string;
  style?: any;
}

const Avatar = React.forwardRef<View, AvatarProps>(
  ({ children, className, style }, ref) => (
    <View
      ref={ref}
      style={[styles.avatar, style]}
    >
      {children}
    </View>
  )
);
Avatar.displayName = 'Avatar';

const AvatarImage = React.forwardRef<View, AvatarImageProps>(
  ({ source, alt, className, style }, ref) => (
    <View ref={ref} style={[styles.avatarImage, style]}>
      {/* In a real app, you'd use Image component here */}
      <Text style={styles.avatarImageText}>{alt}</Text>
    </View>
  )
);
AvatarImage.displayName = 'AvatarImage';

const AvatarFallback = React.forwardRef<View, AvatarFallbackProps>(
  ({ children, className, style }, ref) => (
    <View ref={ref} style={[styles.avatarFallback, style]}>
      {typeof children === 'string' ? (
        <Text style={styles.avatarFallbackText}>{children}</Text>
      ) : (
        children
      )}
    </View>
  )
);
AvatarFallback.displayName = 'AvatarFallback';

export { Avatar, AvatarImage, AvatarFallback };

const styles = StyleSheet.create({
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImageText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#6b7280',
  },
  avatarFallbackText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});