import React from 'react';
import { render } from '@testing-library/react-native';
import { Card, CardHeader, CardTitle, CardContent } from '../../presentation/components/ui/card';

describe('Card Components', () => {
  describe('Card', () => {
    it('renders children correctly', () => {
      const { getByText } = render(
        <Card>
          <CardContent>Test Content</CardContent>
        </Card>
      );
      expect(getByText('Test Content')).toBeTruthy();
    });

    it('applies custom styles', () => {
      const customStyle = { padding: 20 };
      const { getByText } = render(
        <Card style={customStyle}>
          <CardContent>Styled Card</CardContent>
        </Card>
      );
      expect(getByText('Styled Card')).toBeTruthy();
    });
  });

  describe('CardHeader', () => {
    it('renders correctly', () => {
      const { getByText } = render(
        <Card>
          <CardHeader>
            <CardTitle>Header Title</CardTitle>
          </CardHeader>
        </Card>
      );
      expect(getByText('Header Title')).toBeTruthy();
    });
  });

  describe('CardTitle', () => {
    it('renders title text', () => {
      const { getByText } = render(<CardTitle>My Title</CardTitle>);
      expect(getByText('My Title')).toBeTruthy();
    });
  });

  describe('CardContent', () => {
    it('renders content', () => {
      const { getByText } = render(<CardContent>Content Here</CardContent>);
      expect(getByText('Content Here')).toBeTruthy();
    });
  });

  describe('Full Card Structure', () => {
    it('renders complete card with all parts', () => {
      const { getByText } = render(
        <Card>
          <CardHeader>
            <CardTitle>Complete Card</CardTitle>
          </CardHeader>
          <CardContent>This is the content</CardContent>
        </Card>
      );
      
      expect(getByText('Complete Card')).toBeTruthy();
      expect(getByText('This is the content')).toBeTruthy();
    });
  });
});
