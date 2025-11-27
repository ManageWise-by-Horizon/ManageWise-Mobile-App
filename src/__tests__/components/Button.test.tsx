import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '../../presentation/components/ui/button';

describe('Button Component', () => {
  it('renders correctly with text', () => {
    const { getByText } = render(<Button>Click Me</Button>);
    expect(getByText('Click Me')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPressMock = jest.fn();
    const { getByText } = render(<Button onPress={onPressMock}>Press</Button>);
    
    fireEvent.press(getByText('Press'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('applies variant styles correctly', () => {
    const { getByText } = render(
      <Button variant="outline">Outline Button</Button>
    );
    expect(getByText('Outline Button')).toBeTruthy();
  });

  it('is disabled when disabled prop is true', () => {
    const onPressMock = jest.fn();
    const { getByText } = render(
      <Button disabled onPress={onPressMock}>
        Disabled
      </Button>
    );
    
    fireEvent.press(getByText('Disabled'));
    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('applies custom styles', () => {
    const customStyle = { backgroundColor: 'red' };
    const { getByText } = render(
      <Button style={customStyle}>Custom Style</Button>
    );
    expect(getByText('Custom Style')).toBeTruthy();
  });
});
