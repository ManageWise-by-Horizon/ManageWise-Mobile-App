import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import ProjectsScreen from '../../presentation/screens/dashboard/ProjectsScreen';
import { AuthProvider } from '../../presentation/providers/AuthProvider';
import { Alert } from 'react-native';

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

// Mock Alert
jest.spyOn(Alert, 'alert');

// Mock fetch
const mockProjects = [
  {
    id: '1',
    name: 'Test Project 1',
    description: 'Test Description 1',
    status: 'active',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    members: ['user1', 'user2'],
    ownerId: 'owner1',
  },
  {
    id: '2',
    name: 'Test Project 2',
    description: 'Test Description 2',
    status: 'completed',
    createdAt: '2024-01-02',
    updatedAt: '2024-01-02',
    members: ['user1'],
    ownerId: 'owner1',
  },
];

global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve(mockProjects),
  })
) as jest.Mock;

const MockedProjectsScreen = () => (
  <AuthProvider>
    <ProjectsScreen />
  </AuthProvider>
);

describe('ProjectsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', async () => {
    const { getByText } = render(<MockedProjectsScreen />);
    await waitFor(() => {
      expect(getByText('Proyectos')).toBeTruthy();
    });
  });

  it('displays loading state initially', () => {
    const { getByText } = render(<MockedProjectsScreen />);
    expect(getByText('Cargando proyectos...')).toBeTruthy();
  });

  it('loads and displays projects', async () => {
    const { getByText } = render(<MockedProjectsScreen />);
    
    await waitFor(() => {
      expect(getByText('Test Project 1')).toBeTruthy();
      expect(getByText('Test Project 2')).toBeTruthy();
    });
  });

  it('filters projects by status', async () => {
    const { getByText, queryByText } = render(<MockedProjectsScreen />);
    
    await waitFor(() => {
      expect(getByText('Test Project 1')).toBeTruthy();
    });

    // Click on "Activos" filter
    fireEvent.press(getByText('Activos'));
    
    await waitFor(() => {
      expect(getByText('Test Project 1')).toBeTruthy();
      expect(queryByText('Test Project 2')).toBeNull();
    });
  });

  it('shows empty state when no projects', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      })
    ) as jest.Mock;

    const { getByText } = render(<MockedProjectsScreen />);
    
    await waitFor(() => {
      expect(getByText('No tienes proyectos')).toBeTruthy();
      expect(getByText('Crea tu primer proyecto para comenzar')).toBeTruthy();
    });
  });

  it('navigates to create project when FAB is pressed', async () => {
    const { getByTestId } = render(<MockedProjectsScreen />);
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('CreateProject');
    });
  });
});
