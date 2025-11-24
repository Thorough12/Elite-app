import { NavigationContainer } from '@react-navigation/native';
import React, { JSX } from 'react';
import { Provider } from 'react-redux';
import { store } from '../Redux/Store/Store';
import { NavigationContainerStack } from './NavigationContainerStack';
import SnackbarComponent from '../../View/Components/SnackbarComponent';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export const NavigationContainers = (): JSX.Element => {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <NavigationContainer>
          <NavigationContainerStack />
          <SnackbarComponent />
        </NavigationContainer>
      </SafeAreaProvider>
    </Provider>
  );
};
