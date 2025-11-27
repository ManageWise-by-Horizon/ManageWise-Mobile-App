import { useWindowDimensions } from 'react-native';

const MOBILE_BREAKPOINT = 768;

/**
 * Un hook de React Native para determinar si el ancho de la pantalla
 * corresponde a un dispositivo móvil (o a una ventana estrecha en tablets).
 * 
 * @returns `true` si el ancho de la pantalla es menor que el `MOBILE_BREAKPOINT`.
 */
export function useIsMobile(): boolean {
  const { width } = useWindowDimensions();
  return width < MOBILE_BREAKPOINT;
}
