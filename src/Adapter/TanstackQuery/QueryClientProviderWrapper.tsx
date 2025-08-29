import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import React, {useState, useEffect, useMemo} from 'react';
import NetInfo from '@react-native-community/netinfo';
import {View, Text, Modal, StyleSheet} from 'react-native';
import {useTranslate} from '../../i18n/useTranslate';
import {lngKey} from '../../i18n/lngKey';
import {CustomImage} from '../../View/Components/CustomImage';
import {images} from '../../Utils/ImagePath';
import {useResponsive} from '../../Controller/Styles/useResponsive';

type Props = {
  children: string | JSX.Element | JSX.Element[];
};

const QueryClientProviderWrapper = ({children}: Props): JSX.Element => {
  const [isConnected, setIsConnected] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const {wp, hp} = useResponsive();
  const {translate} = useTranslate();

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

  useEffect(() => {
    onlineManager.setEventListener(setOnline => {
      return NetInfo.addEventListener(state => {
        const connected = !!state.isConnected && !!state.isInternetReachable;

        setIsConnected(connected);
        setOnline(connected);

        if (!connected) {
          setShowModal(true);
        } else {
          setShowModal(false);
        }
      });
    });
  }, []);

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
              <CustomImage
                source={images.nowifi}
                height={wp(15)}
                width={wp(15)}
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
