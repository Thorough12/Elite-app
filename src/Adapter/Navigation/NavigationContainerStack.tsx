import { CommonActions, useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../Types/types';
import { Interceptor } from '../Axios/Interceptor';
import { StackNavigation } from './StackNavigation';
import { useAppDispatch } from '../Redux/Store/useAppDispatch';
import { useAppSelector } from '../Redux/Store/useAppSelector';
import { JSX, useEffect } from 'react';
import { PermissionsAndroid, Platform, View, Modal, Text, StyleSheet } from 'react-native';
import {
  PERMISSIONS,
  RESULTS,
  check,
  checkNotifications,
  request,
} from 'react-native-permissions';
import messaging, {
  AuthorizationStatus,
  getMessaging,
} from '@react-native-firebase/messaging';
import { changeNewNotificationStatus, changeNewChatStatus } from '../../Model/Notification/notificationSlice';
import { successMsg } from '../../Utils/messageUtils';
import { getDeviceInfo } from '../../Utils/utilsMethods';
import { Button, ButtonVariant } from '../../View/Components/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { logoutAuth, setShowAccountDelete } from '../../Model/Auth/authSlice';
import { AsyncStorageController } from '../AsyncStorage/AsyncStorageController';
import { logoutDashboard } from '../../Model/Client/dashboardSlice';
import { logoutAppointment } from '../../Model/Appointment/appointmentSlice';
import { Screens } from '../Navigation/screenTypes';
import { ToastMessage } from '../Alert/ToastMessage';

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
});

export const NavigationContainerStack = (): JSX.Element => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const isShowAccountDelete = useAppSelector(state => state.AuthSlice.isShowAccountDelete);

  const handleReload = async () => {
    dispatch(setShowAccountDelete(false));
    await AsyncStorageController.CLEAR_ALL();
    dispatch(logoutAuth());
    dispatch(logoutDashboard());
    dispatch(logoutAppointment());

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: Screens.SignIn }],
      }),
    );
    ToastMessage.TOAST_SHORT_BOTTOM('Logout successfully');
  };

  useEffect(() => {
    getDeviceInfo(); // add devcie information
    if (Platform.OS === 'android') {
      requestPermission();
      permissionForNotification();
    } else if (Platform.OS === 'ios') {
      permissionForNotification();
      console.log('ios');
      checkNotifications()
        .then(() => {
          setupNotificationListeners();
        })
        .catch(err => console.log(err, 'error'));
    }
  }, []);

  const requestNotificationPermission = async () => {
    if (
      Platform.OS === 'android' &&
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    ) {
      // Safe to use
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      return result;
    }
  };

  const checkNotificationPermission = async () => {
    const result = await check('android.permission.POST_NOTIFICATIONS' as any);
    return result;
  };
  const requestPermission = async () => {
    const checkPermission = await checkNotificationPermission();
    if (checkPermission !== RESULTS.GRANTED) {
      const request = await requestNotificationPermission();
      if (request !== RESULTS.GRANTED) {
        // permission not granted
      }
    }
  };

  const permissionForNotification = async () => {
    try {
      const authStatus = await getMessaging().requestPermission();
      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;
      if (enabled) {
        setupNotificationListeners();
      }
    } catch (error) {
      console.log(error, 'permission error');
    }
  };

  /** FCM Notification Listeners */
  const setupNotificationListeners = () => {
    // Foreground
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('Foreground FCM message:', remoteMessage);


      //added forground notification
      const title = remoteMessage?.notification?.title ?? 'Notification';
      const body = remoteMessage?.notification?.body ?? '';

      // mark chat flag for chat notifications
      const messageType = (remoteMessage?.data as any)?.type;
      if (title === 'Message') {
        dispatch(changeNewChatStatus(true));
      } else {
        dispatch(changeNewNotificationStatus(true));
      }

      successMsg({
        message: title,
        description: body,
      });
    });

    // When app opened from background
    const unsubscribeBackground = messaging().onNotificationOpenedApp(
      remoteMessage => {
        console.log(
          'Notification caused app to open from background:',
          remoteMessage,
        );
        // dispatch(changeNewNotificationStatus(true));
        //added forground notification
        const title = remoteMessage?.notification?.title ?? 'Notification';
        const body = remoteMessage?.notification?.body ?? '';

        // mark chat flag for chat notifications
        const messageType = (remoteMessage?.data as any)?.type;
        if (title === 'Message') {
          dispatch(changeNewChatStatus(true));
        } else {
          dispatch(changeNewNotificationStatus(true));
        }
      },
    );

    // When app opened from quit state
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log(
            'Notification caused app to open from quit state:',
            remoteMessage,
          );
          // dispatch(changeNewNotificationStatus(true));
          //added forground notification
          const title = remoteMessage?.notification?.title ?? 'Notification';
          const body = remoteMessage?.notification?.body ?? '';

          // mark chat flag for chat notifications
          const messageType = (remoteMessage?.data as any)?.type;
          if (title === 'Message') {
            dispatch(changeNewChatStatus(true));
          } else {
            dispatch(changeNewNotificationStatus(true));
          }
        }
      });

    // Cleanup on unmount
    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
    };
  };

  return (
    <View style={{ flex: 1, paddingBottom: Platform.OS === 'android' ? insets.bottom : 0 }}>
      <Interceptor>
        <StackNavigation />
      </Interceptor>
      <Modal
        visible={isShowAccountDelete}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Account Removed</Text>
            <Text style={styles.modalMessage}>
              You have been removed from an agency please login again to continue.
            </Text>
            <Button
              variant={ButtonVariant.defaultBackground}
              title="Login"
              onPress={handleReload}
              width={'100%'}
              titleSize={16}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};
