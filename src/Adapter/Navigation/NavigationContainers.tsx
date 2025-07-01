import {NavigationContainer} from '@react-navigation/native';
import React from 'react';
import {Provider} from 'react-redux';
import {store} from '../Redux/Store/Store';   
import { NavigationContainerStack } from './NavigationContainerStack';

export const NavigationContainers = (): JSX.Element => {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <NavigationContainerStack />
      </NavigationContainer>
    </Provider>
  );
};
