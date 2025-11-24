import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../Types/types';
import { Interceptor } from '../Axios/Interceptor';
import { StackNavigation } from './StackNavigation';
import { useAppDispatch } from '../Redux/Store/useAppDispatch';
import { useEffect } from 'react';
import { PermissionsAndroid, Platform, View } from 'react-native';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const NavigationContainerStack = (): JSX.Element => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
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
    </View>
  );
};
