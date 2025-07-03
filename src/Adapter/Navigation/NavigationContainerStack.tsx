import { useNavigation } from "@react-navigation/native";
import { NavigationProp } from "../../Types/types";
import { Interceptor } from "../Axios/Interceptor";
import { StackNavigation } from "./StackNavigation";
import { useAppDispatch } from "../Redux/Store/useAppDispatch";
import { useEffect } from "react";
import { Platform } from "react-native";
import {
  PERMISSIONS,
  RESULTS,
  check,
  checkNotifications,
  request,
} from 'react-native-permissions';
import messaging, {
  AuthorizationStatus,
} from '@react-native-firebase/messaging';
import { changeNewNotificationStatus } from "../../Model/Notification/notificationSlice";

export const NavigationContainerStack = (): JSX.Element => {

  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (Platform.OS === 'android') {
      requestAndroidNotificationPermission();
      setupNotificationListeners();
    } else if (Platform.OS === 'ios') {
      requestiOSNotificationPermission();
    }
  }, []);

  /** Android Permission Request */
  const requestAndroidNotificationPermission = async () => {
    // POST_NOTIFICATIONS is only available on Android 13+ (API 33+)
    // Check if the permission exists before using it
    const permission = (PERMISSIONS.ANDROID as any).POST_NOTIFICATIONS;

    if (!permission) {
      // Permission does not exist on this Android version, skip requesting
      return;
    }

    try {
      const currentStatus = await check(permission);
      if (currentStatus !== RESULTS.GRANTED) {
        const result = await request(permission);
        if (result !== RESULTS.GRANTED) {
          console.log("Android Notification permission not granted");
        }
      }
    } catch (error) {
      console.log("Error checking/requesting Android notification permission:", error);
    }
  };

  /** iOS Permission Request */
  const requestiOSNotificationPermission = async () => {
    try {
      const { status } = await checkNotifications();
      if (status !== RESULTS.GRANTED) {
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === AuthorizationStatus.AUTHORIZED ||
          authStatus === AuthorizationStatus.PROVISIONAL;

        if (enabled) {
          console.log("iOS Notification permission granted");
        } else {
          console.log("iOS Notification permission not granted");
        }
      }
      setupNotificationListeners();
    } catch (error) {
      console.log("iOS notification permission error:", error);
    }
  };

  /** FCM Notification Listeners */
  const setupNotificationListeners = () => {
    // Foreground
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log("Foreground FCM message:", remoteMessage);
      dispatch(changeNewNotificationStatus(true))

    });

    // When app opened from background
    const unsubscribeBackground = messaging().onNotificationOpenedApp(remoteMessage => {
      console.log("Notification caused app to open from background:", remoteMessage);
      dispatch(changeNewNotificationStatus(true))
    });

    // When app opened from quit state
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log("Notification caused app to open from quit state:", remoteMessage);
          dispatch(changeNewNotificationStatus(true))
        }
      });

    // Cleanup on unmount
    return () => {
      unsubscribeForeground();
      unsubscribeBackground();
    };
  };

  return (
    <Interceptor>
      <StackNavigation />
    </Interceptor>
  );
};
