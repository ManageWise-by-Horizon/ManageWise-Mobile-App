import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import HomeScreen from '../../presentation/screens/dashboard/HomeScreen';
import { AuthProvider } from '../../presentation/providers/AuthProvider';
import { NavigationContainer } from '@react-navigation/native';

// Mock navigation
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: mockNavigate,
      goBack: jest.fn(),
    }),
  };
});

// Mock fetch
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve([]),
  })
) as jest.Mock;

const mockUser = {
  id: '1',
  email: 'test@test.com',
  name: 'Test User',
  role: 'user' as const,
  subscription: {
    plan: 'free' as const,
    tokensUsed: 50,
    tokensLimit: 100,
  },
};

const MockedHomeScreen = () => (
  <AuthProvider>
    <HomeScreen />
  </AuthProvider>
);

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', () => {
    const { getByText } = render(<MockedHomeScreen />);
    expect(getByText('Dashboard')).toBeTruthy();
  });

  it('displays greeting message', () => {
    const { getByText } = render(<MockedHomeScreen />);
    const hour = new Date().getHours();
    const expectedGreeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';
    expect(getByText(new RegExp(expectedGreeting))).toBeTruthy();
  });

  it('shows stats cards', () => {
    const { getByText } = render(<MockedHomeScreen />);
    expect(getByText('Proyectos')).toBeTruthy();
    expect(getByText('Tareas')).toBeTruthy();
    expect(getByText('Reuniones')).toBeTruthy();
    expect(getByText('Tokens IA')).toBeTruthy();
  });

  it('displays welcome card', () => {
    const { getByText } = render(<MockedHomeScreen />);
    expect(getByText('Aquí está el resumen de tus proyectos')).toBeTruthy();
  });

  it('shows quick actions', () => {
    const { getByText } = render(<MockedHomeScreen />);
    expect(getByText('Crear Proyecto')).toBeTruthy();
    expect(getByText('IA Generativa')).toBeTruthy();
    expect(getByText('Backlogs')).toBeTruthy();
    expect(getByText('Calendario')).toBeTruthy();
  });

  it('navigates to settings when settings button is pressed', () => {
    const { getAllByTestId } = render(<MockedHomeScreen />);
    // Note: You would need to add testID props to the buttons in the actual component
    // This is a placeholder for the navigation test
  });
});
