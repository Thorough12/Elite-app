import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import React, {useState, useEffect, useMemo, useRef} from 'react';
import NetInfo from '@react-native-community/netinfo';
import {View, Text, Modal, StyleSheet, Platform, Image} from 'react-native';
import {useTranslate} from '../../i18n/useTranslate';
import {lngKey} from '../../i18n/lngKey';
import {CustomImage} from '../../View/Components/CustomImage';
import {images} from '../../Utils/ImagePath';
import {useResponsive} from '../../Controller/Styles/useResponsive';

type Props = {
  children: string | JSX.Element | JSX.Element[];
};

const QueryClientProviderWrapper = ({children}: Props): JSX.Element => {
  // const [isConnected, setIsConnected] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isNetworkInitialized, setIsNetworkInitialized] = useState(false);
  const {wp, hp} = useResponsive();
  const {translate} = useTranslate();
  const unsubscribeRef = useRef<() => void>();

  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 1, // 1 minute
            retry: 3,
            refetchOnWindowFocus: false,
          },
          mutations: {
            retry: 1,
          },
        },
      }),
    [],
  );

  const updateNetworkStatus = (connected: boolean) => {
    onlineManager.setOnline(connected);
    
    // Only show/hide modal after network is initialized
    if (isNetworkInitialized) {
      setShowModal(!connected);
    }
  };

  const checkNetworkState = async () => {
    try {
      const state = await NetInfo.fetch();
      const connected = !!state.isConnected && !!state.isInternetReachable;
      
      // For iOS, add extra validation
      if (Platform.OS === 'ios' && !connected) {
        // Wait a moment and check again to avoid false negatives
        await new Promise(resolve => setTimeout(resolve, 500));
        const retryState = await NetInfo.fetch();
        const retryConnected = !!retryState.isConnected && !!retryState.isInternetReachable;
        updateNetworkStatus(retryConnected);
      } else {
        updateNetworkStatus(connected);
      }
    } catch (error) {
      console.warn('Network state check failed:', error);
      // Assume connected on error to avoid false offline state
      updateNetworkStatus(true);
    } finally {
      setIsNetworkInitialized(true);
    }
  };

  useEffect(() => {
    let mounted = true;

    // Initialize network state
    checkNetworkState();

    // Set up network listener
    const setupNetworkListener = () => {
      const unsubscribe = NetInfo.addEventListener(state => {
        if (!mounted) return;
        
        const connected = !!state.isConnected && !!state.isInternetReachable;
        updateNetworkStatus(connected);
      });

      unsubscribeRef.current = unsubscribe;

      // Configure React Query's online manager
      onlineManager.setEventListener(setOnline => {
        return unsubscribe;
      });
    };

    // Add small delay for iOS to settle
    const timer = setTimeout(() => {
      if (mounted) {
        setupNetworkListener();
      }
    }, Platform.OS === 'ios' ? 100 : 0);

    return () => {
      mounted = false;
      clearTimeout(timer);
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [isNetworkInitialized]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        statusBarTranslucent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={{alignItems: 'center'}}>
              <Image
                source={images.nowifi}
                // height={wp(15)}
                // width={wp(15)}
                style={{height:wp(15), width:wp(15)}}
                resizeMode='contain'
              />
            </View>
            <Text style={styles.title}>
              {translate(lngKey.NoInternetConnection)}
            </Text>
            <Text style={styles.message}>
              {translate(lngKey.PleaseCheckInternetConnection)}
            </Text>
          </View>
        </View>
      </Modal>
    </QueryClientProvider>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    marginHorizontal: 40,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    elevation: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
  },
});

export default QueryClientProviderWrapper;
