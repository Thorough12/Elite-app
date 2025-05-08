import React from 'react';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import { NavigationContainers } from './src/Adapter/Navigation/NavigationContainers';
import QueryClientProviderWrapper from './src/Adapter/TanstackQuery/QueryClientProviderWrapper';


function App(): JSX.Element {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <QueryClientProviderWrapper> 
      <NavigationContainers />
      </QueryClientProviderWrapper> 
    </GestureHandlerRootView>
  );
}

export default App;
