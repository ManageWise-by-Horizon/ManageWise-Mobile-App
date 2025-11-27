import Toast from 'react-native-toast-message';

interface ToastProps {
  title: string;
  description: string;
  variant?: 'default' | 'destructive';
}

export function useToast() {
  const toast = ({ title, description, variant }: ToastProps) => {
    const type = variant === 'destructive' ? 'error' : 'success';
    Toast.show({
      type: type,
      text1: title,
      text2: description,
    });
  };
  return { toast };
}
