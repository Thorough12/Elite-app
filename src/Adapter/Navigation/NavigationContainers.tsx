import {NavigationContainer} from '@react-navigation/native';
import React from 'react';
import {Provider} from 'react-redux';
// import {MenuProvider} from 'react-native-popup-menu';
import {store} from '../Redux/Store/Store';
// import {StackNavigation} from './StackNavigation';
// import DrawerWrapper from '../../View/Components/DrawerWrapper';
import {Interceptor} from '../Axios/Interceptor';
import App from '../../../App';
import { StackNavigation } from './StackNavigation';

export const NavigationContainers = (): JSX.Element => {
  return (
    <Provider store={store}>
      <NavigationContainer>
        {/* <Interceptor> */}
        {/* <MenuProvider> */}
        
        {/* <DrawerWrapper> */}
        <StackNavigation />
        {/* </DrawerWrapper> */}
        {/* </MenuProvider> */}
        {/* </Interceptor> */}
      </NavigationContainer>
    </Provider>
  );
};
