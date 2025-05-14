import {NavigationContainer} from '@react-navigation/native';
import React from 'react';
import {Provider} from 'react-redux';
import {store} from '../Redux/Store/Store';
import {Interceptor} from '../Axios/Interceptor';
import { StackNavigation } from './StackNavigation';

export const NavigationContainers = (): JSX.Element => {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <Interceptor> 
        <StackNavigation />
         </Interceptor> 
      </NavigationContainer>
    </Provider>
  );
};
