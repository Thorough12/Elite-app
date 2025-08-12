import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import Background from '../../Components/Background';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { BlankSpace } from '../../Components/BlankSpace';
import { InputField, InputVariant } from '../../Components/InputField';
import { images } from '../../../Utils/ImagePath';
import Checkbox from '../../Components/Checkbox';
import { Button, ButtonVariant } from '../../Components/Button';
import { CustomImage } from '../../Components/CustomImage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import { produce } from 'immer';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { useFormik } from 'formik';
import { initialFormValues, Schemas } from '../../../Adapter/Yup/Schemas';
import {
  SigninUserInformationTypes,
  SigninUserResponseType,
  UserType,
} from '../../../Types/AuthTypes';
import { useMutation } from '@tanstack/react-query';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { colorLog } from '../../../Utils/colorLog';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import {
  setRefreshToken,
  setSessionId,
  setToken,
  setUser,
} from '../../../Model/Auth/authSlice';
import { errorTypes } from '../../../Types/types';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { DeviceInfoType, END_POINTS } from '../../../Utils/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../../../Adapter/AsyncStorage/AsyncStorageController';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  AccessToken,
  AuthenticationToken,
  LoginManager,
} from 'react-native-fbsdk-next';
import {
  getAndSetFcmToken,
  isCaregiver,
  setTheUserLanguage,
  setTokenLocalStorage,
} from '../../../Utils/utilsMethods';
import { useFetchUserProfile } from '../../../Utils/apiCommonMethods';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { appleAuth } from '@invertase/react-native-apple-authentication';

type Props = NativeStackScreenProps<ScreenParamList, Screens.SignIn>;
const SignIn = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const dispatch = useAppDispatch();
  const { translate } = useTranslate();
  const [rememberMe, setRememberMe] = useState(false);

  const {
    values,
    handleSubmit,
    handleBlur,
    setFieldValue,
    errors,
    touched,
    handleChange,
  } = useFormik({
    initialValues: initialFormValues.signinInitialFormValues,
    validationSchema: Schemas.signInSchema,
    onSubmit: (values: SigninUserInformationTypes) => {
      Keyboard.dismiss();
      mutate({
        email: values.email,
        password: values.password,
        platform: Platform.OS,
      });
    },
  });

  const { mutate, isPending } = useMutation({
    mutationKey: [END_POINTS.LOGIN],
    mutationFn: async (body: SigninUserInformationTypes): Promise<any> => {
      return await apiServices.postCall(END_POINTS.LOGIN, body);
    },
    onSuccess: async (data: SigninUserResponseType) => {
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      colorLog.green(data);
      const { refresh_token, access_token, role, session } = data.data;

      if (session) {
        ToastMessage.TOAST_LONG_BOTTOM(data?.message);
        dispatch(setSessionId(data.data));
        navigation.replace(Screens.Verification);
      } else {
        // Fetch user
        fetchUserProfile(access_token);
        //get and set fcm token
        getAndSetFcmToken(access_token);
        setTokenLocalStorage({
          refresh_token: refresh_token,
          access_token: access_token,
        });
        if (rememberMe) {
          AsyncStorageController.SET_DATA(
            PersistanceStorageKey.REMEMBER_ME,
            'true',
          );
        }

        //Set details to reducer
        dispatch(setToken(access_token));
        dispatch(setRefreshToken(refresh_token));
      }

    },
    onError: (error: errorTypes) => {
      console.log('error', error);
      ErrorMethods.errorHandler(error);
    },
  });

  const { mutate: fetchUserProfile, isPending: isFetchingUser } =
    useFetchUserProfile(async (userDetails: UserType) => {
      colorLog.red(userDetails);
      setTheUserLanguage(userDetails.language);
      dispatch(setUser(userDetails));
      isCaregiver(userDetails?.role)
        ? navigation.reset({
          index: 0,
          routes: [{ name: Screens.CaregiverBottomTab }],
        })
        : navigation.reset({
          index: 0,
          routes: [{ name: Screens.TabScreen }],
        });
    });

  const renderTitle = () => {
    return (
      <View style={{ padding: wp(5) }}>
        <BlankSpace height={hp(0.5)} />
        <View>
          <CustomText
            text={translate(lngKey.SignIn)}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={translate(lngKey.Pleasesigninyour)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_003}
          />
        </View>
      </View>
    );
  };

  const renderInputFields = () => {
    return (
      <>
        <View>
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.enterEmailAddress)}
            keyboardType="email-address"
            label={translate(lngKey.Email)}
            onBlur={handleBlur('email')}
            value={values.email ?? ''}
            error={errors.email}
            isEnableError={!!(errors.email && touched.email)}
            onChangeText={handleChange('email')}
            leftIcon={true}
            leftImage={images.email1}
          />
          <BlankSpace height={hp(2)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.Enterpassword)}
            onBlur={handleBlur('email')}
            value={values.password ?? ''}
            error={errors.password}
            isEnableError={!!(errors.password && touched.password)}
            onChangeText={handleChange('password')}
            keyboardType="default"
            label={translate(lngKey.Password)}
            leftIcon={true}
            showPasswordEye={true}
            leftImage={images.lock}
            secureTextEntry={true}
          />
        </View>
        <BlankSpace height={hp(2)} />
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: wp(2), // optional padding
          }}>
          {/* Left side: Checkbox + Remember Me */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Checkbox
              initialChecked={rememberMe}
              onChange={(item: boolean) => setRememberMe(item)}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={translate(lngKey.RememberMe)}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>

          {/* Right side: Forgot Password */}
          <CustomText
            onPress={() => navigation.navigate(Screens.ForgotPassword)}
            text={translate(lngKey.ForgotPassword)}
            fontFamily={FontsVariant.FigtreeMedium}
            fontSize={textSize.small_4x}
            color={Colors.secondary_009}
          />
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <Button
          isButtonDisabled={isPending || isFetchingUser}
          isButtonLoading={isPending || isFetchingUser}
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          title={translate(lngKey.SignIn)}
          onPress={() => handleSubmit()}
          variant={ButtonVariant.defaultBackground}
        />
      </>
    );
  };

  const loginWithGoogle = () => {
    GoogleSignin.configure({
      scopes: [
        'profile',
        'email',
        'https://www.googleapis.com/auth/drive.readonly',
      ],
      webClientId:
        '740810938609-j4a7g9pqrqftphbm2rdraigk1565doia.apps.googleusercontent.com',

      offlineAccess: false,
      hostedDomain: '',
      accountName: '',
    });

    GoogleSignin.hasPlayServices()
      .then(hasPlayService => {
        if (hasPlayService) {
          GoogleSignin.signIn()
            .then(userInfo => {
              console.log('user info from the google sign in', JSON.stringify(userInfo));
            })
            .catch(e => {
              console.log('ERROR IS: ' + JSON.stringify(e));
            });
        }
      })
      .catch(e => {
        console.log('ERROR IS: ' + JSON.stringify(e));
      });
  };

  // const handleFacebookLogin = async () => {
  //   try {
  //     // Request Facebook login permissions
  //     const loginResult = await LoginManager.logInWithPermissions([
  //       'public_profile',
  //       'openid',
  //     ]);

  //     if (loginResult.isCancelled) {
  //       console.log('Facebook login was cancelled by user.');
  //       return;
  //     }

  //     let accessToken: string | null = null;

  //     if (Platform.OS === 'ios') {
  //       // Get iOS authentication token
  //       const authTokenResult =
  //         await AuthenticationToken.getAuthenticationTokenIOS();
  //       accessToken = authTokenResult?.authenticationToken ?? null;
  //     } else {
  //       // Get Android access token
  //       const accessTokenResult = await AccessToken.getCurrentAccessToken();
  //       accessToken = accessTokenResult?.accessToken ?? null;
  //     }

  //     if (!accessToken) {
  //       console.log('Failed to obtain access token.');
  //       return;
  //     }

  //     console.log('Access Token:', accessToken);

  //     // Optional: Fetch additional user info from Facebook Graph API
  //     const userData = await fetchFacebookUserData(accessToken);
  //     console.log('Facebook User Data:', userData);
  //   } catch (error) {
  //     console.error('Facebook login error:', error);
  //   }
  // };

  // Helper function to fetch user info from Facebook Graph API
  // const fetchFacebookUserData = async (token: string) => {
  //   const response = await fetch(
  //     `https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${token}`,
  //   );
  //   if (!response.ok) {
  //     throw new Error('Failed to fetch Facebook user data');
  //   }
  //   return response.json();
  // };


  const handleAppleLogin = async () => {
    console.log('handleAppleLogin ... 1')
    const appleAuthRequestResponse = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      // Note: it appears putting FULL_NAME first is important, see issue #293
      requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
    });
  
    // get current authentication state for user
    // /!\ This method must be tested on a real device. On the iOS simulator it always throws an error.
    const credentialState = await appleAuth.getCredentialStateForUser(appleAuthRequestResponse.user);
    console.log('user is authenticated ... 1',appleAuthRequestResponse,credentialState)

    // use credentialState response to ensure the user is authenticated
    if (credentialState === appleAuth.State.AUTHORIZED) {
      // user is authenticated
      console.log('user is authenticated ... 2',appleAuthRequestResponse,credentialState)
    }
  };


  const renderSocialIcons = () => {
    return (
      <>
        <View style={{ flexDirection: 'row', alignSelf: 'center' }}>
          <TouchableOpacity
          onPress={()=>handleAppleLogin()}
            style={{
              borderRadius: wp(50),
              borderWidth: wp(0.1),
              borderColor: Colors.secondary_012,
              height: wp(15),
              width: wp(15),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              source={images.ioslogo}
              resizeMode="contain"
              height={wp(8)}
              width={wp(8)}
            />
          </TouchableOpacity>
          <BlankSpace width={wp(5)} />
          <TouchableOpacity
            style={{
              borderRadius: wp(50),
              borderWidth: wp(0.1),
              borderColor: Colors.secondary_012,
              height: wp(15),
              width: wp(15),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              onPress={() => loginWithGoogle()}
              source={images.googlelogo}
              resizeMode="contain"
              height={wp(8)}
              width={wp(8)}
            />
          </TouchableOpacity>
          {/* <BlankSpace width={wp(5)} /> 
          <TouchableOpacity
            style={{
              borderRadius: wp(50),
              borderWidth: wp(0.1),
              borderColor: Colors.secondary_012,
              height: wp(15),
              width: wp(15),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              onPress={() => handleFacebookLogin()}
              source={images.fblogo}
              resizeMode="contain"
              height={wp(8)}
              width={wp(8)}
            />
          </TouchableOpacity> */}
        </View>
      </>
    );
  };

  // google login api call

  // const {mutate,isPending}=useMutation({
  //     mutationKey:[END_POINTS.Goo],
  //     mutationFn:END_POINTS.
  // })

  return (
    <>
      <Background isFullWidthEnabled>
        <StatusBar
          backgroundColor={Colors.secondary_001}
          barStyle="dark-content"
        />
        <BlankSpace height={hp(7)} />
        {renderTitle()}
        <BlankSpace height={hp(1)} />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}>
          <ScrollView
            style={{ flex: 1, padding: wp(5) }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <>
              {renderInputFields()}
              <BlankSpace height={hp(4)} />
              {renderButton()}
              <BlankSpace height={hp(3.5)} />
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <BlankSpace
                  height={wp(0.3)}
                  backgroundColor={Colors.secondary_011}
                  width={wp(40)}
                />
                <BlankSpace width={wp(3)} />
                <CustomText
                  text={translate(lngKey.OR)}
                  fontFamily={FontsVariant.FigtreeMedium}
                  fontSize={textSize.small_2x}
                  color={Colors.secondary_010}
                />
                <BlankSpace width={wp(3)} />
                <BlankSpace
                  height={wp(0.3)}
                  backgroundColor={Colors.secondary_011}
                  width={wp(40)}
                />
              </View>
              <BlankSpace height={hp(2)} />
              <CustomText
                text={translate(lngKey.Youcanloginvia)}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_3x}
                color={Colors.secondary_003}
                style={{ alignSelf: 'center' }}
              />
              <BlankSpace height={hp(2)} />
              {renderSocialIcons()}
              <View
                style={{
                  flexDirection: 'row',
                  // position: 'absolute',
                  top: hp(7),
                  alignSelf: 'center',
                }}>
                <CustomText
                  text={translate(lngKey.Donthaveanaccount)}
                  fontFamily={FontsVariant.FigtreeRegular}
                  fontSize={textSize.small_4x}
                  color={Colors.secondary_003}
                />
                <BlankSpace width={wp(1)} />
                <CustomText
                  onPress={() => navigation.navigate(Screens.LanguageSelection)}
                  text={translate(lngKey.signUp)}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  fontSize={textSize.small_4x}
                  color={Colors.secondary_009}
                />
              </View>
            </>
          </ScrollView>
        </KeyboardAvoidingView>
      </Background>
    </>
  );
};

export default SignIn;
