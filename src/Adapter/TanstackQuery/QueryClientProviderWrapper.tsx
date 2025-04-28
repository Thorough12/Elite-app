import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import React from 'react';
import NetInfo from '@react-native-community/netinfo';
import {ToastMessage} from '../Alert/ToastMessage';

type Props = {
  children: string | JSX.Element | JSX.Element[];
};

const QueryClientProviderWrapper = ({children}: Props): JSX.Element => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 1, // 1 minutes
        retry: 3,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 1,
      },
    },
  });
  onlineManager.setEventListener(setOnline => {
    return NetInfo.addEventListener(state => {
      console.log(state);
      if (!state.isConnected) {
        ToastMessage.TOAST_SHORT_BOTTOM(
          'Please check your internet connection',
        );
      }
      setOnline(!!state.isConnected);
    });
  });
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

export default QueryClientProviderWrapper;
