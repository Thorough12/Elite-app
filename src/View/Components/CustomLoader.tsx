import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { BlankSpace } from './BlankSpace';
import { useResponsive } from '../../Controller/Styles/useResponsive';

interface CustomLoaderProps {
  message?: string;
  color?: string;
  size?: 'small' | 'large' | number;
}

const CustomLoader: React.FC<CustomLoaderProps> = ({ message = 'Loading...', color = '#7C3AED', size = 'large' }) => {
  const { hp } = useResponsive();
    return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={color} />
      <BlankSpace height={hp(1)} />
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  message: {
    marginTop: 16,
    fontSize: 16,
    color: '#7C3AED',
    fontWeight: '500',
  },
});

export default CustomLoader; 