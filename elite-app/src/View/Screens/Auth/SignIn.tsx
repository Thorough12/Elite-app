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
import React, { useState, useRef, JSX } from 'react';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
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
  registerAccountInformationTypes,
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
import { DeviceInfoType, END_POINTS, USER_TYPE } from '../../../Utils/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../../../Adapter/AsyncStorage/AsyncStorageController';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

import {
  formatDateOfBirth,
  getAndSetFcmToken,
  isCaregiver,
  setTheUserLanguage,
  setTokenLocalStorage,
  validateDateOfBirth,
} from '../../../Utils/utilsMethods';
import { useFetchUserProfile } from '../../../Utils/apiCommonMethods';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';
import { CustomDropdown } from '../../Components/CustomDropdown';
import { CustomGoogleAutoComplete } from '../../Components/CustomGoogleAutoComplete';
// @ts-ignore
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { TextInput } from 'react-native-gesture-handler';
import { UserTypeButton } from '../../Components/UserSelectComponent';
import { useSafeArea } from '../../../Adapter/SafeAreaView/useSafeArea';
import { jwtDecode } from 'jwt-decode';
import { WWAnimatedView } from '../../Components/atoms';
import { useDimensions } from '../../../Hooks/responsive';
import { red } from 'react-native-reanimated/lib/typescript/Colors';

type Props = NativeStackScreenProps<ScreenParamList, Screens.SignIn>;
const SignIn = ({ navigation }: Props): JSX.Element => {
  const { wp, hp, isPortrait, isTablet } = useResponsive();

  const { scaleSize, scaleVerticalSize, scaleHeight, scaleWidth, scaleFont } = useDimensions();




  const Colors = useColor();
  const { getSize } = useSize();
  const dispatch = useAppDispatch();
  const { translate } = useTranslate();
  const { hasNotch } = useSafeArea();
  const [rememberMe, setRememberMe] = useState(false);
  // Services master data
  const service = useAppSelector((state: any) => state.MasterDataSlice?.SERVICE);

  // Social sign-up modal state
  const [socialSignupVisible, setSocialSignupVisible] = useState(false);
  // Identity token from Google/Apple; the backend verifies it on social sign-up.
  const socialAuthRef = useRef<{ provider: 'google' | 'apple'; token: string } | null>(null);
  const [cleanSuggestion, setcleanSuggestion] = useState<boolean>(false);
  const dayRef = useRef<TextInput>(null);
  const monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);


  //Validation for the sign in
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


  //Api call for sign in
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

  //Fetch user profile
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

  // Mutation: check if social user exists in DB
  const { mutate: checkUserExistMutate } = useMutation({
    mutationKey: [END_POINTS.LOGIN_SOCIAL],
    mutationFn: async (body: {
      provider: string;
      token?: string;
      email?: string | null;
      apple_user_id?: string;
      first_name?: string;
      last_name?: string;
    }): Promise<any> => {
      return await apiServices.postCall(END_POINTS.LOGIN_SOCIAL, body);
    },
    onSuccess: async (data: any) => {
      colorLog.green(data);

      const { data: { email, id, apple_user_id, first_name, last_name, access_token, refresh_token }, is_account_exist } = data

      if (!is_account_exist) {

        if (email) setFieldValueForRegister('email', email);
        if (first_name) setFieldValueForRegister('first_name', first_name);
        if (last_name) setFieldValueForRegister('last_name', last_name);
        if (apple_user_id) setFieldValueForRegister('apple_user_id', apple_user_id)

        setSocialSignupVisible(true);

      } else {

        // Fetch user
        fetchUserProfile(access_token);
        //get and set fcm token
        getAndSetFcmToken(access_token);
        setTokenLocalStorage({
          refresh_token: refresh_token,
          access_token: access_token,
        });
        // if (rememberMe) {
        AsyncStorageController.SET_DATA(
          PersistanceStorageKey.REMEMBER_ME,
          'true',
        );
        // }

        //Set details to reducer
        dispatch(setToken(access_token));
        dispatch(setRefreshToken(refresh_token));
        setSocialSignupVisible(false);
      }

    },
    onError: (error: errorTypes) => {
      console.log('error', error);
      ErrorMethods.errorHandler(error);
    },
  });

  //Api call for register user.
  const { mutate: registerUser, isPending: isPendingRegister } = useMutation({
    mutationKey: [END_POINTS.LOGIN],
    mutationFn: async (body: registerAccountInformationTypes): Promise<any> => {
      return await apiServices.postCall(END_POINTS.SOCIAL_REGISTER, body);
    },
    onSuccess: async (data: SigninUserResponseType) => {
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      colorLog.green(data);
      const { refresh_token, access_token, role, session } = data.data;

      // Fetch user
      fetchUserProfile(access_token);
      //get and set fcm token
      getAndSetFcmToken(access_token);
      setTokenLocalStorage({
        refresh_token: refresh_token,
        access_token: access_token,
      });
      // if (rememberMe) {
      AsyncStorageController.SET_DATA(
        PersistanceStorageKey.REMEMBER_ME,
        'true',
      );
      // }

      //Set details to reducer
      dispatch(setToken(access_token));
      dispatch(setRefreshToken(refresh_token));
      setSocialSignupVisible(false);


    },
    onError: (error: errorTypes) => {
      console.log('error', error);
      ErrorMethods.errorHandler(error);
    },
  });


  // Social sign-up form validation
  const {
    values: valuesForRegister,
    handleSubmit: handleSubmitForRegister,
    handleBlur: handelBlurForRegister,
    setFieldValue: setFieldValueForRegister,
    errors: errorsForRegister,
    touched: touchedForRegister,
    handleChange: handleChangeForRegister,
  } = useFormik({

    initialValues: initialFormValues.registerAccountInitialValues,
    validationSchema: Schemas.registerAccountSchema,
    onSubmit: values => {
      // TODO: Hook up social sign-up API when available
      colorLog.green(values);
      Keyboard.dismiss();
      if (validateDateOfBirth(values.dob)) {
        const formattedDob = (values.dob.day && values.dob.month && values.dob.year)
          ? formatDateOfBirth(values.dob)
          : null;
        registerUser({
          ...values,
          dob: formattedDob,
          token: socialAuthRef.current?.token,
          provider: socialAuthRef.current?.provider,
        } as any);
      } else {
        ToastMessage.TOAST_LONG_BOTTOM(translate(lngKey.InvalidDateMsg));
      }
    },
  });

  // console.log('errorsForRegister',errorsForRegister)

  const handlePlaces = (item: any) => {
    setcleanSuggestion(true);
    const city = item.addressComponents?.find((comp: any) => comp.types?.includes('locality'))?.longText || '';
    const country = item.addressComponents?.find((comp: any) => comp.types?.includes('country'))?.longText || '';
    const zipcode = item.addressComponents?.find((comp: any) => comp.types?.includes('postal_code'))?.longText || '';
    const state = item.addressComponents?.find((comp: any) => comp.types?.includes('administrative_area_level_1'))?.longText || '';
    const lat = item.location?.latitude ?? null;
    const lon = item.location?.longitude ?? null;
    const street_address = item.address || '';

    setFieldValueForRegister('city', city);
    setFieldValueForRegister('zipcode', zipcode);
    setFieldValueForRegister('state', state);
    setFieldValueForRegister('lat', lat);
    setFieldValueForRegister('lon', lon);
    setFieldValueForRegister('street_address', street_address);
    setFieldValueForRegister('country', country);
  };

  const renderTitle = () => {
    return (
      <View style={{
        // paddingHorizontal: scaleSize(20),
        paddingVertical: scaleVerticalSize(20)
      }}>
        <BlankSpace height={scaleHeight(1)} />
        <View>
          <CustomText
            text={translate(lngKey.SignIn)}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={getResponsiveValue(textSize.large_2x, textSize.small_3xl, textSize.large_1x, textSize.small_5x)}
            color={Colors.secondary_006}
          />
          <BlankSpace height={scaleHeight(1)} />
          <CustomText
            text={translate(lngKey.Pleasesigninyour)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={getResponsiveValue(textSize.small_3x, textSize.extraSmall_4x, textSize.small_1xl, textSize.extraSmall_4x)}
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
          <WWAnimatedView type="slideScale" duration={300} delay={0}>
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
          </WWAnimatedView>
          <BlankSpace height={scaleVerticalSize(16)} />
          <WWAnimatedView type="slideScale" duration={300} delay={100}>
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
          </WWAnimatedView>
        </View>
        <BlankSpace height={getResponsiveValue(scaleVerticalSize(16), scaleVerticalSize(45), scaleVerticalSize(16), scaleVerticalSize(30))} />
        <WWAnimatedView type="slideScale" duration={300} delay={200}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              // paddingHorizontal: getResponsiveValue(wp(2), undefined, wp(3), undefined),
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
                fontSize={getResponsiveValue(textSize.small_4x, textSize.small_1xl, textSize.small_3x, textSize.small_1x)}
                color={Colors.secondary_003}
              />
            </View>

            {/* Right side: Forgot Password */}
            <CustomText
              onPress={() => navigation.navigate(Screens.ForgotPassword)}
              text={translate(lngKey.ForgotPassword)}
              fontFamily={FontsVariant.FigtreeMedium}
              fontSize={getResponsiveValue(textSize.small_4x, textSize.small_1xl, textSize.small_3x, textSize.small_1x)}
              color={Colors.secondary_009}
            />
          </View>
        </WWAnimatedView>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <WWAnimatedView type="slideScale" delay={300}>
          <Button
            isButtonDisabled={isPending || isFetchingUser}
            isButtonLoading={isPending || isFetchingUser}
            // titleSize={isPortrait ? SizeType.small_5x : SizeType.medium_4x}
            titleSize={getResponsiveValue(
              textSize.small_5x,
              textSize.small_5x,
              textSize.large_1x,
              textSize.large_1x)}
            height={getResponsiveValue(scaleHeight(6.5), scaleWidth(6.5), scaleHeight(6.5), scaleWidth(6.5))}
            width={scaleWidth(90)}
            title={translate(lngKey.SignIn)}
            onPress={() => handleSubmit()}
            variant={ButtonVariant.defaultBackground}
          />
        </WWAnimatedView>
      </>
    );
  };

  const loginWithGoogle = () => {
    GoogleSignin.configure({
      scopes: [
        'profile',
        'email',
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
            .then((userInfo: any) => {
              console.log('user info from the google sign in', JSON.stringify(userInfo));
              // Prefill email and open modal if needed
              // const email = userInfo?.data?.user?.email ?? '';
              const user = userInfo?.data?.user ?? {
                givenName: "",
                familyName: "",
                email: "",
                name: "",
                id: ""
              }
              if (user?.email) setFieldValueForRegister('email', user?.email);
              if (user?.givenName) setFieldValueForRegister('first_name', user?.givenName);
              if (user?.givenName) setFieldValueForRegister('last_name', user?.familyName);

              socialAuthRef.current = { provider: 'google', token: userInfo?.data?.idToken ?? '' };
              checkUserExistMutate({
                provider: 'google',
                token: userInfo?.data?.idToken ?? '',
                email: user?.email,
                first_name: user?.givenName,
                last_name: user?.familyName,
                apple_user_id: ""
              });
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



  const handleAppleLogin = async () => {

    const appleAuthRequestResponse = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      // Note: it appears putting FULL_NAME first is important, see issue #293
      requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
    });

    // get current authentication state for user
    // /!\\ This method must be tested on a real device. On the iOS simulator it always throws an error.
    const credentialState = await appleAuth.getCredentialStateForUser(appleAuthRequestResponse.user);

    console.log('user is authenticated ... 1', appleAuthRequestResponse, credentialState)

    // const { email, email_verified, is_private_email, sub } = jwtDecode(appleAuthRequestResponse.identityToken)
    // console.log('jwtDecode.......',jwtDecode(appleAuthRequestResponse.identityToken))

    if (!appleAuthRequestResponse.identityToken) {
      ToastMessage.TOAST_LONG_BOTTOM('Apple sign-in failed. Please try again.');
      return;
    }
    const { email } = jwtDecode<{ email?: string }>(appleAuthRequestResponse.identityToken);

    // use credentialState response to ensure the user is authenticated
    if (credentialState === appleAuth.State.AUTHORIZED) {
      // user is authenticated

      const emailId = email ?? appleAuthRequestResponse?.email ?? null;
      const fastName = appleAuthRequestResponse?.fullName?.givenName ?? '';
      const lastName = appleAuthRequestResponse?.fullName?.familyName ?? '';
      const user = appleAuthRequestResponse?.user ?? ''
      if (email) setFieldValueForRegister('email', email);
      if (fastName) setFieldValueForRegister('first_name', fastName);
      if (lastName) setFieldValueForRegister('last_name', lastName);
      if (user) setFieldValueForRegister('apple_user_id', user);

      socialAuthRef.current = { provider: 'apple', token: appleAuthRequestResponse?.identityToken ?? '' };
      checkUserExistMutate({
        provider: 'apple',
        token: appleAuthRequestResponse?.identityToken ?? '',
        email: emailId,
        apple_user_id: appleAuthRequestResponse?.user ?? '',
        first_name: fastName,
        last_name: lastName
      });
    }
  };


  const renderSocialSignupModal = () => {
    const s = {
      values: valuesForRegister,
      handleSubmit: handleSubmitForRegister,
      handleBlur: handelBlurForRegister,
      setFieldValue: setFieldValueForRegister,
      errors: errorsForRegister as any,
      touched: touchedForRegister as any,
      handleChange: handleChangeForRegister,
    } as any;

    return (
      <RBSheetWrapper
        height={hp(80)}
        visible={socialSignupVisible}
        onClose={() => setSocialSignupVisible(false)}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: wp(5),
            paddingBottom: getResponsiveValue(hp(20), wp(20), hp(20), wp(20)),
            width: '100%',
            backgroundColor: '#fff',
            borderTopLeftRadius: wp(7),
            borderTopRightRadius: wp(7),
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <BlankSpace height={hasNotch() ? hp(3) : hp(1)} />
          <CustomText
            text={translate(lngKey.signUp)}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_014}
            style={{ textAlign: 'center' }}
          />
          <BlankSpace height={hp(2)} />

          <View style={{ flexDirection: 'row', height: getOrientationValue(hp(6), wp(6)), width: '90%', justifyContent: 'flex-start' }}>
            {/* <View style={{ flex: 1 }}> */}
            <UserTypeButton
              item={{ label: 'Patient', value: 'client' }}
              isSelected={s.values?.role === 'client'}
              Colors={Colors}
              translate={translate}
              wp={wp}
              hp={hp}
              onPress={() => {
                s.setFieldValue('social_security_no', '');
                s.setFieldValue('services', []);
                s.setFieldValue('role', 'client');
              }}
            />
            {/* </View> */}
            <BlankSpace width={wp(2)} />
            {/* <View style={{ flex: 1 }}> */}
            <UserTypeButton
              item={{ label: 'ForCaregiver', value: 'caregiver' }}
              isSelected={s.values?.role === 'caregiver'}
              Colors={Colors}
              translate={translate}
              wp={wp}
              hp={hp}
              onPress={() => {
                s.setFieldValue('social_security_no', '');
                s.setFieldValue('services', []);
                s.setFieldValue('role', 'caregiver');
              }}
            />
          </View>
          {/* </View> */}
          <BlankSpace height={hp(3)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.enterFirstName)}
            keyboardType="default"
            label={translate(lngKey.firstName)}
            leftIcon={true}
            leftImage={images.user}
            onBlur={s.handleBlur('first_name')}
            value={s.values.first_name}
            error={(s.errors as any).first_name}
            isEnableError={!!((s.errors as any).first_name && (s.touched as any).first_name)}
            onChangeText={s.handleChange('first_name')}
          />
          <BlankSpace height={hp(2)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.enterLastName)}
            keyboardType="default"
            label={translate(lngKey.lastName)}
            leftIcon={true}
            leftImage={images.user}
            onBlur={s.handleBlur('last_name')}
            value={s.values.last_name}
            error={(s.errors as any).last_name}
            isEnableError={!!((s.errors as any).last_name && (s.touched as any).last_name)}
            onChangeText={s.handleChange('last_name')}
          />
          <BlankSpace height={hp(2)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.enterEmailAddress)}
            keyboardType="email-address"
            label={translate(lngKey.emailAddress)}
            leftIcon={true}
            leftImage={images.email1}
            onBlur={s.handleBlur('email')}
            value={s.values.email}
            error={(s.errors as any).email}
            isEnableError={!!((s.errors as any).email && (s.touched as any).email)}
            onChangeText={s.handleChange('email')}
            editable={false}
          />
          <BlankSpace height={hp(2)} />

          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.Enterphone)}
            keyboardType="number-pad"
            label={translate(lngKey.PhoneNumber)}
            leftIcon={true}
            leftImage={images.phone}
            onBlur={s.handleBlur('phone')}
            value={s.values.phone}
            error={s.errors.phone}
            isEnableError={!!((s.errors as any).phone && (s.touched as any).phone)}
            onChangeText={s.handleChange('phone')}
          />

          <BlankSpace height={hp(2)} />
          <CustomText
            text={translate(lngKey.DOB)}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
          />
          <BlankSpace height={hp(1)} />
          {/* <View style={{ flexDirection: 'row' }}>
            <InputField
              ref={dayRef}
              maxLength={2}
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.DD)}
              keyboardType="numeric"
              width={wp(20)}
              onChangeText={text => {
                s.setFieldValue('dob.day', text ? parseInt(text, 10) : null);
                if (text.length === 2) monthRef.current?.focus();
              }}
              onBlur={s.handleBlur('dob.day') as any}
              error={(s.errors as any)?.dob?.day}
              isEnableError={!!((s.errors as any)?.dob?.day && (s.touched as any)?.dob?.day)}
            />
            <BlankSpace width={wp(1)} />
            <InputField
              ref={monthRef}
              maxLength={2}
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.MM)}
              keyboardType="numeric"
              width={wp(20)}
              onChangeText={text => {
                s.setFieldValue('dob.month', text ? parseInt(text, 10) : null);
                if (text.length === 2) yearRef.current?.focus();
              }}
              onBlur={s.handleBlur('dob.month') as any}
              error={(s.errors as any)?.dob?.month}
              isEnableError={!!((s.errors as any)?.dob?.month && (s.touched as any)?.dob?.month)}
            />
            <BlankSpace width={wp(1)} />
            <InputField
              ref={yearRef}
              maxLength={4}
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.YYYY)}
              keyboardType="numeric"
              onChangeText={text => {
                s.setFieldValue('dob.year', text ? parseInt(text, 10) : null);
              }}
              onBlur={s.handleBlur('dob.year') as any}
              error={(s.errors as any)?.dob?.year}
              isEnableError={!!((s.errors as any)?.dob?.year && (s.touched as any)?.dob?.year)}
              width={wp(20)}
            />
          </View> */}

          <View style={{ flexDirection: 'row', gap: getOrientationValue(scaleSize(2), scaleVerticalSize(2)) }}>
            <View style={{ flex: 1 }}>
              <InputField
                ref={dayRef}
                maxLength={2}
                inputTextFont={FontsVariant.FigtreeRegular}
                inputTextSize={textSize.small_2xl}
                variant={InputVariant.SECONDARY}
                placeHolder={translate(lngKey.DD)}
                keyboardType="numeric"
                onChangeText={text => {
                  s.setFieldValue('dob.day', text);
                  if (text.length === 2) monthRef.current?.focus();
                }}
                onBlur={s.handleBlur('dob.day') as any}
                error={s.errors?.dob?.day}
                isEnableError={!!(s.errors?.dob?.day && s.touched?.dob?.day)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <InputField
                ref={monthRef}
                maxLength={2}
                inputTextFont={FontsVariant.FigtreeRegular}
                inputTextSize={textSize.small_2xl}
                variant={InputVariant.SECONDARY}
                placeHolder={translate(lngKey.MM)}
                keyboardType="numeric"
                onChangeText={text => {
                  s.setFieldValue('dob.month', text);
                  if (text.length === 2) yearRef.current?.focus();
                }}
                onBlur={s.handleBlur('dob.month') as any}
                error={s.errors?.dob?.month}
                isEnableError={!!(s.errors?.dob?.month && s.touched?.dob?.month)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <InputField
                ref={yearRef}
                maxLength={4}
                inputTextFont={FontsVariant.FigtreeRegular}
                inputTextSize={textSize.small_2xl}
                variant={InputVariant.SECONDARY}
                placeHolder={translate(lngKey.YYYY)}
                keyboardType="numeric"
                onChangeText={text => {
                  s.setFieldValue('dob.year', text);
                }}
                onBlur={s.handleBlur('dob.year') as any}
                error={s.errors?.dob?.year}
                isEnableError={!!(s.errors?.dob?.year && s.touched?.dob?.year)}
              />
            </View>
          </View>

          {
            s.values.role === 'caregiver' && <>
              <BlankSpace height={hp(2)} />
              <InputField
                inputTextFont={FontsVariant.FigtreeRegular}
                inputTextSize={textSize.small_2xl}
                variant={InputVariant.SECONDARY}
                placeHolder={translate(lngKey.Enternumber)}
                keyboardType="numeric"
                label={translate(lngKey.SocialSecuritynumber)}
                leftIcon={true}
                leftImage={images.shieldcheck}
                onBlur={s.handleBlur('social_security_no')}
                value={s.values.social_security_no}
                error={(s.errors as any).social_security_no}
                isEnableError={!!((s.errors as any).social_security_no && (s.touched as any).social_security_no)}
                onChangeText={s.handleChange('social_security_no')}
              />
            </>
          }

          <BlankSpace height={hp(2)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.EnterAddress)}
            keyboardType="default"
            label={translate(lngKey.Address)}
            leftIcon={true}
            leftImage={images.locationmarker}
            onBlur={s.handleBlur('street_address')}
            value={s.values.street_address}
            error={(s.errors as any).street_address}
            isEnableError={!!((s.errors as any).street_address && (s.touched as any).street_address)}
            onChangeText={text => {
              s.handleChange('street_address')(text);
            }}
          />
          <CustomGoogleAutoComplete
            text={s.values.street_address}
            label={translate(lngKey.Location)}
            placeData={handlePlaces}
            cleanSuggetion={cleanSuggestion}
          />

          <BlankSpace height={hp(2)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={translate(lngKey.Enterbio)}
            keyboardType="default"
            label={translate(lngKey.Description)}
            leftIcon={true}
            leftImage={images.inactiveassesment}
            onBlur={s.handleBlur('user_description')}
            value={s.values.user_description}
            error={(s.errors as any).user_description}
            isEnableError={!!((s.errors as any).user_description && (s.touched as any).user_description)}
            onChangeText={s.handleChange('user_description')}
            multiline
          />

          {s.values.role === 'caregiver' && <>
            <BlankSpace height={hp(2)} />
            <CustomDropdown
              dropdownPosition={'bottom'}
              label={translate(lngKey.Services)}
              data={service}
              values={s.values.services}
              onSelect={(value) => s.setFieldValue('services', value)}
              placeholder={translate(lngKey.Selectyourservice)}
              leftIcon={images.person}
              multiSelector
            />

          </>}

          <BlankSpace height={hp(3)} />
          <Button
            isButtonDisabled={isPendingRegister}
            isButtonLoading={isPendingRegister}
            title={translate(lngKey.Submit)}
            width={wp(90)}
            height={hp(6)}
            variant={ButtonVariant.defaultBackground}
            onPress={() => handleSubmitForRegister()}
            titleSize={getSize(SizeType.small_4x)}
          />
          <BlankSpace height={hp(3)} />
        </ScrollView>
      </RBSheetWrapper>
    );
  };

  const renderSocialIcons = () => {
    return (
      <>
        <View style={{ flexDirection: 'row', alignSelf: 'center' }}>
          {Platform.OS === 'ios' &&
            <>
              <TouchableOpacity
                onPress={() => handleAppleLogin()}
                style={{
                  borderRadius: wp(50),
                  borderWidth: getResponsiveValue(wp(0.3), wp(0.1), wp(0.1), wp(0.1)),
                  borderColor: Colors.secondary_012,
                  height: getResponsiveValue(scaleHeight(7), scaleWidth(7), scaleHeight(7), scaleWidth(7)),
                  width: getResponsiveValue(scaleHeight(7), scaleWidth(7), scaleHeight(7), scaleWidth(7)),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <CustomImage
                  source={images.ioslogo}
                  resizeMode="contain"
                  height={getResponsiveValue(scaleHeight(4), scaleWidth(4), scaleHeight(4), scaleWidth(4))}
                  width={getResponsiveValue(scaleHeight(4), scaleWidth(4), scaleHeight(4), scaleWidth(4))}
                />
              </TouchableOpacity>
              <BlankSpace width={wp(5)} />
            </>
          }
          <TouchableOpacity
            style={{
              borderRadius: wp(50),
              borderWidth: getResponsiveValue(wp(0.3), wp(0.1), wp(0.1), wp(0.1)),
              borderColor: Colors.secondary_012,
              height: getResponsiveValue(scaleHeight(7), scaleWidth(7), scaleHeight(7), scaleWidth(7)),
              width: getResponsiveValue(scaleHeight(7), scaleWidth(7), scaleHeight(7), scaleWidth(7)),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <CustomImage
              onPress={() => loginWithGoogle()}
              source={images.googlelogo}
              resizeMode="contain"
              height={getResponsiveValue(scaleHeight(4), scaleWidth(4), scaleHeight(4), scaleWidth(4))}
              width={getResponsiveValue(scaleHeight(4), scaleWidth(4), scaleHeight(4), scaleWidth(4))}
            />
          </TouchableOpacity>
        </View>
      </>
    );
  };

  return (
    <>
      <Background isFullWidthEnabled>
        <StatusBar
          backgroundColor={Colors.secondary_001}
          barStyle="light-content"
        />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
          <ScrollView
            style={{
              flex: 1,
              paddingHorizontal: scaleSize(20),
              paddingTop: scaleVerticalSize(20),
              paddingBottom: scaleVerticalSize(100)
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <BlankSpace height={hp(7)} />
            <WWAnimatedView type="zoomIn" duration={300} delay={100}>
              {renderTitle()}
            </WWAnimatedView>
            <BlankSpace height={hp(1)} />
            {renderInputFields()}
            <BlankSpace height={hp(4)} />
            {renderButton()}
            <BlankSpace height={getResponsiveValue(hp(3.5), hp(8), hp(3.5), hp(9))} />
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
                fontSize={getResponsiveValue(textSize.small_3xl, textSize.small_1x, textSize.small_2x, textSize.small_1x)}
                color={Colors.secondary_010}
              />
              <BlankSpace width={wp(3)} />
              <BlankSpace
                height={wp(0.3)}
                backgroundColor={Colors.secondary_011}
                width={wp(40)}
              />
            </View>
            <BlankSpace height={getResponsiveValue(hp(2), hp(5), hp(2), hp(4))} />
            <CustomText
              text={translate(lngKey.Youcanloginvia)}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={getResponsiveValue(
                textSize.small_3x,
                textSize.small_1x,
                textSize.small_3x,
                textSize.small_1x)}
              color={Colors.secondary_003}
              style={{ alignSelf: 'center' }}
            />
            <BlankSpace height={getResponsiveValue(hp(2), hp(5), hp(2), hp(5.1))} />
            {renderSocialIcons()}
            <BlankSpace height={hp(2)} />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
              <CustomText
                text={translate(lngKey.Donthaveanaccount)}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={getResponsiveValue(textSize.small_3xl, textSize.small_1x, textSize.small_2xl, textSize.small_1x)}
                color={Colors.secondary_003}
              />
              <BlankSpace width={wp(1)} />
              <CustomText
                onPress={() => navigation.navigate(Screens.LanguageSelection)}
                text={translate(lngKey.signUp)}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={isPortrait ? textSize.small_4x : textSize.small_1xl}
                color={Colors.secondary_009}
              />
            </View>
            <BlankSpace height={hp(5)} />
          </ScrollView>
        </KeyboardAvoidingView >
        {renderSocialSignupModal()}
      </Background >
    </>
  );
};

export default SignIn;
