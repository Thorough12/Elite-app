import { NavigationContainer } from '@react-navigation/native';
import React, { JSX } from 'react';
import { Provider } from 'react-redux';
import { store } from '../Redux/Store/Store';
import { NavigationContainerStack } from './NavigationContainerStack';
import SnackbarComponent from '../../View/Components/SnackbarComponent';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Platform} from 'react-native';

export const NavigationContainers = (): JSX.Element => {

  const androidcontent = (
    <SafeAreaView style={{ flex: 1 }}>
      <NavigationContainer>
        <NavigationContainerStack />
        <SnackbarComponent />
      </NavigationContainer>
    </SafeAreaView>
  );

  // Check for Ios if not working consult with ANISH
  const ioscontent = (
    <>
      <NavigationContainer>
        <NavigationContainerStack />
        <SnackbarComponent />
      </NavigationContainer>
    </>
  );
  return (
    <Provider store={store}>
      {/* <SafeAreaView style={{ flex: 1 }}>

          <NavigationContainerStack />
          <SnackbarComponent />

      </SafeAreaView> */}
      {Platform.OS === 'android' ? androidcontent : ioscontent}
    </Provider>
  );
};
