import * as React from 'react'
import { View, ViewStyle, Text, TextStyle, TouchableOpacity } from 'react-native'

interface CardProps {
  className?: string
  style?: ViewStyle
  children?: React.ReactNode
  onPress?: () => void
}

function Card({ className, style, children, onPress, ...props }: CardProps) {
  const Component = onPress ? TouchableOpacity : View;
  const componentProps = onPress ? { onPress, activeOpacity: 0.7, ...props } : props;

  return (
    <Component
      style={[
        {
          backgroundColor: '#ffffff',
          borderRadius: 12,
          borderWidth: 1,
          borderColor: '#e5e7eb',
          paddingVertical: 24,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 2,
          elevation: 2,
        },
        style,
      ]}
      {...componentProps}
    >
      {children}
    </Component>
  )
}

interface CardHeaderProps {
  className?: string
  style?: ViewStyle
  children?: React.ReactNode
}

function CardHeader({ className, style, children, ...props }: CardHeaderProps) {
  return (
    <View
      style={[
        {
          paddingHorizontal: 24,
          marginBottom: 6,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  )
}

interface CardTitleProps {
  className?: string
  style?: TextStyle
  children?: React.ReactNode
}

function CardTitle({ className, style, children, ...props }: CardTitleProps) {
  return (
    <Text
      style={[
        {
          fontSize: 24,
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: 2,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  )
}

interface CardDescriptionProps {
  className?: string
  style?: ViewStyle
  children?: React.ReactNode
}

function CardDescription({ className, style, children, ...props }: CardDescriptionProps) {
  return (
    <View
      style={[
        {
          opacity: 0.7,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  )
}

interface CardActionProps {
  className?: string
  style?: ViewStyle
  children?: React.ReactNode
}

function CardAction({ className, style, children, ...props }: CardActionProps) {
  return (
    <View
      style={[
        {
          position: 'absolute',
          top: 12,
          right: 12,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  )
}

interface CardContentProps {
  className?: string
  style?: ViewStyle
  children?: React.ReactNode
}

function CardContent({ className, style, children, ...props }: CardContentProps) {
  return (
    <View
      style={[
        {
          paddingHorizontal: 24,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  )
}

interface CardFooterProps {
  className?: string
  style?: ViewStyle
  children?: React.ReactNode
}

function CardFooter({ className, style, children, ...props }: CardFooterProps) {
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 24,
          paddingTop: 24,
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}