import {NavigationContainer} from '@react-navigation/native';
import React from 'react';
import {Provider} from 'react-redux';
import {store} from '../Redux/Store/Store';
import {NavigationContainerStack} from './NavigationContainerStack';
import SnackbarComponent from '../../View/Components/SnackbarComponent';

export const NavigationContainers = (): JSX.Element => {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <NavigationContainerStack />
        <SnackbarComponent />
      </NavigationContainer>
    </Provider>
  );
};
