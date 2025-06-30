import { View, Text, ImageBackground, StatusBar, Dimensions } from 'react-native';
import React, { useEffect } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenParamList, Screens } from '../../Adapter/Navigation/screenTypes';
import { useResponsive } from '../../Controller/Styles/useResponsive';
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
import { errorTypes, LanguageType, UserTypes } from '../../Model/Types/types';
import { useAppDispatch } from '../../Adapter/Redux/Store/useAppDispatch';
import {
  setLanguage,
  setRefreshToken,
  setToken,
  setUser,
} from '../../Model/Auth/authSlice';
import { useMutation } from '@tanstack/react-query';
import { END_POINTS } from '../../Utils/constants';
import { apiServices } from '../../Adapter/Axios/axiosService';
import { ToastMessage } from '../../Adapter/Alert/ToastMessage';
import { colorLog } from '../../Utils/colorLog';
import { ErrorMethods } from '../../Utils/ErrorHandler';
import { useFetchServices, useFetchUserProfile } from '../../Utils/apiCommonMethods';
import { isCaregiver, setTheUserLanguage } from '../../Utils/utilsMethods';
import { getMessaging } from '@react-native-firebase/messaging';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Splash>;
const Splash = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const dispatch = useAppDispatch();
  const Colors = useColor();


  const {mutate:getTheServices,isPending} = useFetchServices()

  const { mutate: fetchUserProfile, isPending: isFetchingUser } =
    useFetchUserProfile(async (userDetails: UserType) => {
      setTheUserLanguage(userDetails.language);
      isCaregiver(userDetails?.role)
        ? navigation.replace(Screens.CaregiverBottomTab)
        : navigation.replace(Screens.TabScreen);
    });

  useEffect(() => {
    const checkToken = async () => {
      const getLanguage: LanguageType = await AsyncStorageController.GET_DATA(
        PersistanceStorageKey.LANGUAGE,
      );
      if (getLanguage) {
        dispatch(setLanguage(getLanguage));
        //i18n.changeLanguage('en')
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
        } else {
          setTimeout(() => {
            navigation.replace(Screens.Welcome);
          }, 1000);
        }
      } else {
        AsyncStorageController.CLEAR_ALL();
        setTimeout(() => {
          navigation.replace(Screens.Welcome);
        }, 1000);
      }
    };
    //Check the token and get the details
    checkToken();

    //Get the service
    getTheServices();

    getToken()
   
  }, []);

 const getToken = async ()=>{
  const messaging = getMessaging();
  const token = await messaging.getToken();
  console.log('messaging',messaging,token)
 }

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
        <BlankSpace height={wp(5)} />
        <CustomImage
          source={images.splashLogo}
          height={wp(36)}
          width={wp(60)}
          resizeMode="contain"
          style={{
            position: 'absolute',
            top: hp(35),
            // alignSelf: 'center',
            left: wp(20),
          }}
        // tintColor={'transparent'}
        />
      </ImageBackground>
    </View>
  );
};

export default Splash;
