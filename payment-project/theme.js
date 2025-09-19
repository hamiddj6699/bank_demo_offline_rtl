import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#1976d2',
    accent: '#03dac4',
    background: '#f5f5f5',
    surface: '#ffffff',
    text: '#212121',
    error: '#b00020',
  },
  fonts: {
    regular: {
      fontFamily: 'IRANSans',
      fontWeight: 'normal',
    },
    medium: {
      fontFamily: 'IRANSans',
      fontWeight: '500',