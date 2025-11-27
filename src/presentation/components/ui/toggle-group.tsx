import * as React from 'react'
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native'
import { Toggle } from './toggle'

type ToggleGroupContextType = {
  value?: string
  onValueChange?: (value: string) => void
  type?: 'single' | 'multiple'
}

const ToggleGroupContext = React.createContext<ToggleGroupContextType>({})

type ToggleGroupProps = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  type?: 'single' | 'multiple'
  disabled?: boolean
  children: React.ReactNode
  className?: string
  style?: ViewStyle
  variant?: 'default' | 'outline'
  size?: 'default' | 'sm' | 'lg'
}

function ToggleGroup({
  value,
  defaultValue,
  onValueChange,
  type = 'single',
  disabled,
  children,
  style,
  variant = 'outline',
  size = 'default',
}: ToggleGroupProps) {
  const [internalValue, setInternalValue] = React.useState<string>(
    value ?? defaultValue ?? ''
  )

  const currentValue = value ?? internalValue

  const handleValueChange = (itemValue: string) => {
    let newValue: string

    if (type === 'single') {
      newValue = currentValue === itemValue ? '' : itemValue
    } else {
      // For multiple selection, we'd need to handle arrays
      // For now, keeping it simple with single selection
      newValue = currentValue === itemValue ? '' : itemValue
    }

    if (value === undefined) {
      setInternalValue(newValue)
    }
    onValueChange?.(newValue)
  }

  return (
    <ToggleGroupContext.Provider
      value={{
        value: currentValue,
        onValueChange: handleValueChange,
        type,
      }}
    >
      <View style={[styles.container, style]}>
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child) && child.type === ToggleGroupItem) {
            return React.cloneElement(child as React.ReactElement<ToggleGroupItemProps>, {
              disabled: disabled || (child.props as ToggleGroupItemProps).disabled,
            })
          }
          return child
        })}
      </View>
    </ToggleGroupContext.Provider>
  )
}

type ToggleGroupItemProps = {
  value: string
  children: React.ReactNode
  disabled?: boolean
  className?: string
  style?: ViewStyle
}

function ToggleGroupItem({ value, children, disabled, style }: ToggleGroupItemProps) {
  const { value: selectedValue, onValueChange } = React.useContext(ToggleGroupContext)
  const isPressed = selectedValue === value

  return (
    <Toggle
      pressed={isPressed}
      onPressedChange={(pressed) => {
        if (pressed) {
          onValueChange?.(value)
        }
      }}
      disabled={disabled}
      style={style}
    >
      {children}
    </Toggle>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 6,
  },
})

export { ToggleGroup, ToggleGroupItem }