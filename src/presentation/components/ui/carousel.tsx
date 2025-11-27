import * as React from 'react'
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type CarouselApi = {
  scrollToIndex: (index: number) => void
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
  currentIndex: number
}

type CarouselOptions = {
  loop?: boolean
}

type CarouselProps = {
  opts?: CarouselOptions
  orientation?: 'horizontal' | 'vertical'
  setApi?: (api: CarouselApi) => void
  children: React.ReactNode
  style?: ViewStyle
}

type CarouselContextProps = {
  api: CarouselApi
  orientation: 'horizontal' | 'vertical'
}

const CarouselContext = React.createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)

  if (!context) {
    throw new Error('useCarousel must be used within a <Carousel />')
  }

  return context
}

function Carousel({
  orientation = 'horizontal',
  opts,
  setApi,
  children,
  style,
}: CarouselProps) {
  const scrollViewRef = React.useRef<ScrollView>(null)
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [totalItems, setTotalItems] = React.useState(0)

  const api: CarouselApi = React.useMemo(() => ({
    scrollToIndex: (index: number) => {
      if (scrollViewRef.current) {
        const x = orientation === 'horizontal' ? index * 300 : 0
        const y = orientation === 'vertical' ? index * 300 : 0
        scrollViewRef.current.scrollTo({ x, y, animated: true })
        setCurrentIndex(index)
      }
    },
    scrollPrev: () => {
      const newIndex = Math.max(0, currentIndex - 1)
      api.scrollToIndex(newIndex)
    },
    scrollNext: () => {
      const newIndex = Math.min(totalItems - 1, currentIndex + 1)
      api.scrollToIndex(newIndex)
    },
    get canScrollPrev() {
      return currentIndex > 0
    },
    get canScrollNext() {
      return currentIndex < totalItems - 1
    },
    get currentIndex() {
      return currentIndex
    },
  }), [currentIndex, totalItems, orientation])

  React.useEffect(() => {
    if (setApi) {
      setApi(api)
    }
  }, [api, setApi])

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset } = event.nativeEvent
    const index = orientation === 'horizontal'
      ? Math.round(contentOffset.x / 300)
      : Math.round(contentOffset.y / 300)
    setCurrentIndex(index)
  }

  const handleContentSizeChange = (width: number, height: number) => {
    const size = orientation === 'horizontal' ? width : height
    const itemSize = 300 // Assuming fixed item size
    setTotalItems(Math.ceil(size / itemSize))
  }

  return (
    <CarouselContext.Provider value={{ api, orientation }}>
      <View style={[styles.container, style]}>
        <ScrollView
          ref={scrollViewRef}
          horizontal={orientation === 'horizontal'}
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          onContentSizeChange={handleContentSizeChange}
          scrollEventThrottle={16}
        >
          {children}
        </ScrollView>
      </View>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { orientation } = useCarousel()

  return (
    <View
      style={[
        styles.content,
        orientation === 'horizontal' ? styles.contentHorizontal : styles.contentVertical,
        style,
      ]}
    >
      {children}
    </View>
  )
}

function CarouselItem({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.item, style]}>
      {children}
    </View>
  )
}

function CarouselPrevious({
  style,
  ...props
}: {
  style?: ViewStyle
  onPress?: () => void
}) {
  const { api } = useCarousel()

  return (
    <TouchableOpacity
      style={[styles.navButton, styles.navButtonPrev, style]}
      onPress={() => {
        api.scrollPrev()
        props.onPress?.()
      }}
      disabled={!api.canScrollPrev}
      {...props}
    >
      <Ionicons name="chevron-back" size={24} color={api.canScrollPrev ? '#000' : '#ccc'} />
    </TouchableOpacity>
  )
}

function CarouselNext({
  style,
  ...props
}: {
  style?: ViewStyle
  onPress?: () => void
}) {
  const { api } = useCarousel()

  return (
    <TouchableOpacity
      style={[styles.navButton, styles.navButtonNext, style]}
      onPress={() => {
        api.scrollNext()
        props.onPress?.()
      }}
      disabled={!api.canScrollNext}
      {...props}
    >
      <Ionicons name="chevron-forward" size={24} color={api.canScrollNext ? '#000' : '#ccc'} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  content: {
    flexDirection: 'row',
  },
  contentHorizontal: {
    // Default flexDirection: 'row'
  },
  contentVertical: {
    flexDirection: 'column',
  },
  item: {
    width: 300,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  navButtonPrev: {
    left: -20,
    transform: [{ translateY: -20 }],
  },
  navButtonNext: {
    right: -20,
    transform: [{ translateY: -20 }],
  },
})

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
}