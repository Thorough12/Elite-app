import { View, Text, ImageBackground, StatusBar, Dimensions } from 'react-native';
import React, { useEffect } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenParamList, Screens } from '../../Adapter/Navigation/screenTypes';
import { getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import Background from '../Components/Background';
import { CustomImage } from '../Components/CustomImage';
import { images } from '../../Utils/ImagePath';
import { BlankSpace } from '../Components/BlankSpace';
import { CustomText } from '../Components/CustomText';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import i18n from '../../i18n/config';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../../Adapter/AsyncStorage/AsyncStorageController';
import {
  SetTokenType,
  SigninUserResponseType,
  UserType,
} from '../../Types/AuthTypes';
import { errorTypes, LanguageType, UserTypes } from '../../Types/types';
import { useAppDispatch } from '../../Adapter/Redux/Store/useAppDispatch';
import {
  logoutAuth,
  setLanguage,
  setRefreshToken,
  setToken,
  setUser,
} from '../../Model/Auth/authSlice';
import { logoutDashboard } from '../../Model/Client/dashboardSlice';
import { logoutAppointment } from '../../Model/Appointment/appointmentSlice';
import { useMutation } from '@tanstack/react-query';
import { END_POINTS } from '../../Utils/constants';
import { apiServices } from '../../Adapter/Axios/axiosService';
import { ToastMessage } from '../../Adapter/Alert/ToastMessage';
import { colorLog } from '../../Utils/colorLog';
import { ErrorMethods } from '../../Utils/ErrorHandler';
import {
  useFetchServices,
  useFetchUserProfile,
} from '../../Utils/apiCommonMethods';
import {
  getAndSetFcmToken,
  getDeviceState,
  isCaregiver,
  setTheUserLanguage,
} from '../../Utils/utilsMethods';
import { getMessaging } from '@react-native-firebase/messaging';
import { useTranslate } from '../../i18n/useTranslate';
import { useDimensions } from '../../Hooks/responsive';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Splash>;
const Splash = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const dispatch = useAppDispatch();
  const { translate } = useTranslate();
  const Colors = useColor();
  const { scaleWidth, scaleHeight, scaleVerticalSize } = useDimensions()

  const { mutate: getTheServices, isPending } = useFetchServices();

  const { mutate: fetchUserProfile, isPending: isFetchingUser } =
    useFetchUserProfile(async (userDetails: UserType) => {
      setTheUserLanguage(userDetails.language);
      isCaregiver(userDetails?.role)
        ? navigation.replace(Screens.CaregiverBottomTab)
        : navigation.replace(Screens.TabScreen);
    });

  // Helper to clear store and navigate to Welcome
  const clearAndNavigate = () => {
    AsyncStorageController.CLEAR_ALL();
    dispatch(logoutAuth());
    dispatch(logoutDashboard());
    dispatch(logoutAppointment());
    setTimeout(() => {
      navigation.replace(Screens.Welcome);
    }, 200);
  };

  useEffect(() => {
    const checkToken = async () => {
      const getLanguage: LanguageType = await AsyncStorageController.GET_DATA(
        PersistanceStorageKey.LANGUAGE,
      );
      if (getLanguage) {
        // console.log('set language.................', getLanguage)
        dispatch(setLanguage(getLanguage));
        i18n.changeLanguage(getLanguage.value)
      }
      const tokens: SetTokenType = await AsyncStorageController.GET_DATA(
        PersistanceStorageKey.TOKEN,
      );

      const rememberMe: string = await AsyncStorageController.GET_DATA(
        PersistanceStorageKey.REMEMBER_ME,
      );

      if (rememberMe || rememberMe === 'true') {
        if (tokens) {
          dispatch(setToken(tokens.access_token));
          dispatch(setRefreshToken(tokens.refresh_token));
          fetchUserProfile(tokens.access_token);
          //get and set fcm token
          getAndSetFcmToken(tokens.access_token);
        } else {
          setTimeout(() => {
            navigation.replace(Screens.Welcome);
          }, 1000);
        }
      } else {
        // Remember me not set — call logout API if tokens exist, then clear store
        if (tokens) {
          try {
            await apiServices.postCall(
              END_POINTS.LOGOUT,
              {
                refresh_token: tokens.refresh_token,
                mobile_id: getDeviceState().device_id,
              },
              {},
              {
                Authorization: `Bearer ${tokens.access_token}`,
              },
            );
          } catch (error) {
            console.log('Splash logout error:', error);
          } finally {
            clearAndNavigate();
          }
        } else {
          setTimeout(() => {
            navigation.replace(Screens.Welcome);
          }, 1000);
        }
      }
    };
    //Check the token and get the details
    checkToken();

    //Get the service
    getTheServices();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <StatusBar
        translucent
        backgroundColor={'transparent'}
        barStyle="light-content"
      />
      <ImageBackground
        source={images.Splash}
        imageStyle={{ height: Dimensions.get('screen').height, width: '100%' }}>
        {/* <BlankSpace height={getResponsiveValue(wp(18), wp(2), wp(0), wp(0))} backgroundColor={'red'} /> */}
        <CustomImage
          source={images.splashLogo}
          height={getResponsiveValue(wp(36), hp(36), wp(36), hp(30))}
          width={getResponsiveValue(wp(60), hp(60), wp(60), hp(100))}
          resizeMode="contain"
          style={{
            top: getResponsiveValue(hp(42), hp(35), hp(35), hp(35)),
            left: getResponsiveValue(wp(20), wp(35), wp(20), wp(20)),
          }}
        // tintColor={'transparent'}
        />
      </ImageBackground>
    </View>
  );
};

export default Splash;
