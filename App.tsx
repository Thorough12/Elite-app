import React from 'react';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import { NavigationContainers } from './src/Adapter/Navigation/NavigationContainers';


function App(): JSX.Element {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      {/* <QueryClientProviderWrapper> */}
      <NavigationContainers />
      {/* </QueryClientProviderWrapper> */}
    </GestureHandlerRootView>
  );
}

export default App;
