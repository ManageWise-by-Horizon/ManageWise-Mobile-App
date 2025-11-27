import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import TasksScreen from '../../presentation/screens/dashboard/TasksScreen';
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

// Mock tasks data
const mockTasks = [
  {
    id: '1',
    title: 'Test Task 1',
    description: 'Description 1',
    status: 'todo' as const,
    priority: 'high' as const,
    projectId: 'proj1',
    estimatedHours: 4,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: '2',
    title: 'Test Task 2',
    description: 'Description 2',
    status: 'in_progress' as const,
    priority: 'medium' as const,
    projectId: 'proj1',
    estimatedHours: 2,
    createdAt: '2024-01-02',
    updatedAt: '2024-01-02',
  },
  {
    id: '3',
    title: 'Test Task 3',
    description: 'Description 3',
    status: 'done' as const,
    priority: 'low' as const,
    projectId: 'proj2',
    estimatedHours: 8,
    createdAt: '2024-01-03',
    updatedAt: '2024-01-03',
  },
];

global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve(mockTasks),
  })
) as jest.Mock;

const MockedTasksScreen = () => (
  <AuthProvider>
    <TasksScreen />
  </AuthProvider>
);

describe('TasksScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', async () => {
    const { getByText } = render(<MockedTasksScreen />);
    await waitFor(() => {
      expect(getByText(/Tareas/)).toBeTruthy();
    });
  });

  it('displays loading state', () => {
    const { getByText } = render(<MockedTasksScreen />);
    expect(getByText('Cargando tareas...')).toBeTruthy();
  });

  it('loads and displays tasks', async () => {
    const { getByText } = render(<MockedTasksScreen />);
    
    await waitFor(() => {
      expect(getByText('Test Task 1')).toBeTruthy();
      expect(getByText('Test Task 2')).toBeTruthy();
      expect(getByText('Test Task 3')).toBeTruthy();
    });
  });

  it('shows status filters', async () => {
    const { getByText } = render(<MockedTasksScreen />);
    
    await waitFor(() => {
      expect(getByText('Todas')).toBeTruthy();
      expect(getByText('Por Hacer')).toBeTruthy();
      expect(getByText('En Progreso')).toBeTruthy();
      expect(getByText('Completadas')).toBeTruthy();
    });
  });

  it('filters tasks by status', async () => {
    const { getByText, queryByText } = render(<MockedTasksScreen />);
    
    await waitFor(() => {
      expect(getByText('Test Task 1')).toBeTruthy();
    });

    // Filter by "Por Hacer"
    fireEvent.press(getByText('Por Hacer'));
    
    await waitFor(() => {
      expect(getByText('Test Task 1')).toBeTruthy();
      expect(queryByText('Test Task 2')).toBeNull();
      expect(queryByText('Test Task 3')).toBeNull();
    });
  });

  it('shows priority labels correctly', async () => {
    const { getByText } = render(<MockedTasksScreen />);
    
    await waitFor(() => {
      expect(getByText('Alta')).toBeTruthy();
      expect(getByText('Media')).toBeTruthy();
      expect(getByText('Baja')).toBeTruthy();
    });
  });

  it('shows empty state when no tasks', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      })
    ) as jest.Mock;

    const { getByText } = render(<MockedTasksScreen />);
    
    await waitFor(() => {
      expect(getByText('No tienes tareas')).toBeTruthy();
      expect(getByText('Crea tu primera tarea para comenzar')).toBeTruthy();
    });
  });

  it('displays estimated hours for tasks', async () => {
    const { getByText } = render(<MockedTasksScreen />);
    
    await waitFor(() => {
      expect(getByText('4h')).toBeTruthy();
      expect(getByText('2h')).toBeTruthy();
      expect(getByText('8h')).toBeTruthy();
    });
  });
});
