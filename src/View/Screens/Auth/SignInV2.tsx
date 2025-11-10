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
    Image,
} from 'react-native';
import React, { useState, useRef } from 'react';
import {
    getOrientationValue,
    getResponsiveValue,
    useResponsive,
} from '../../../Controller/Styles/useResponsive';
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
import { JwtPayload, jwtDecode } from 'jwt-decode';
import { useDimensions } from '../../../Hooks/responsive';
import { red } from 'react-native-reanimated/lib/typescript/Colors';

interface MyJwtPayload extends JwtPayload {
    email: string;
}

// @ts-ignore

type Props = NativeStackScreenProps<ScreenParamList, Screens.SignIn>;
const SignInV2 = ({ navigation }: Props): JSX.Element => {
    const { wp, hp, isPortrait, isTablet } = useResponsive();

    const { scaleSize, scaleVerticalSize, scaleHeight, scaleWidth, scaleFont } = useDimensions();


    console.log('sd', wp(1));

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
                registerUser({ ...values, dob: formatDateOfBirth(values.dob) });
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
                paddingHorizontal: scaleSize(20),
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
                    <BlankSpace height={scaleVerticalSize(16)} />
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
                <BlankSpace height={getResponsiveValue(scaleVerticalSize(16), scaleVerticalSize(45), scaleVerticalSize(16), scaleVerticalSize(30))} />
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
                            fontSize={getResponsiveValue(
                                textSize.small_4x,
                                textSize.small_1xl,
                                textSize.small_3x,
                                textSize.small_1x,
                            )}
                            color={Colors.secondary_003}
                        />
                    </View>

                    {/* Right side: Forgot Password */}
                    <CustomText
                        onPress={() => navigation.navigate(Screens.ForgotPassword)}
                        text={translate(lngKey.ForgotPassword)}
                        fontFamily={FontsVariant.FigtreeMedium}
                        fontSize={getResponsiveValue(
                            textSize.small_4x,
                            textSize.small_1xl,
                            textSize.small_3x,
                            textSize.small_1x,
                        )}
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
                    // titleSize={isPortrait ? SizeType.small_5x : SizeType.medium_4x}
                    titleSize={getResponsiveValue(
                        textSize.small_5x,
                        textSize.small_5x,
                        textSize.large_1x,
                        textSize.large_1x,
                    )}
                    height={getResponsiveValue(
                        scaleHeight(6.5),
                        scaleWidth(6.5),
                        scaleHeight(6.5),
                        scaleWidth(6.5),
                    )}
                    width={scaleWidth(90)}
                    title={translate(lngKey.SignIn)}
                    onPress={() => handleSubmit()}
                    variant={ButtonVariant.defaultBackground}
                />
            </>
        );
    };

    const loginWithGoogle = () => {
        console.log('call the login with google function.');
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
                        .then((userInfo: any) => {
                            console.log(JSON.stringify(userInfo));
                        })
                        .catch(e => {
                            console.log(JSON.stringify(e));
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
        const credentialState = await appleAuth.getCredentialStateForUser(
            appleAuthRequestResponse.user,
        );

        console.log(
            'user is authenticated ... 1',
            appleAuthRequestResponse,
            credentialState,
        );

        // const { email, email_verified, is_private_email, sub } = jwtDecode(appleAuthRequestResponse.identityToken)
        // console.log('jwtDecode.......',jwtDecode(appleAuthRequestResponse.identityToken))

        const { email } = jwtDecode<MyJwtPayload>(
            appleAuthRequestResponse.identityToken ?? '',
        );

        // use credentialState response to ensure the user is authenticated
        if (credentialState === appleAuth.State.AUTHORIZED) {
            // user is authenticated

            const emailId = email ?? appleAuthRequestResponse?.email ?? null;
            const fastName = appleAuthRequestResponse?.fullName?.givenName ?? '';
            const lastName = appleAuthRequestResponse?.fullName?.familyName ?? '';
            const user = appleAuthRequestResponse?.user ?? '';
            if (email) setFieldValueForRegister('email', email);
            if (fastName) setFieldValueForRegister('first_name', fastName);
            if (lastName) setFieldValueForRegister('last_name', lastName);
            if (user) setFieldValueForRegister('apple_user_id', user);

            checkUserExistMutate({
                provider: 'apple',
                token: appleAuthRequestResponse?.identityToken ?? '',
                email: emailId,
                apple_user_id: appleAuthRequestResponse?.user ?? '',
                first_name: fastName,
                last_name: lastName,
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
                <></>
            </RBSheetWrapper>
        );
    };

    const renderSocialIcons = () => {
        return (
            <>
                <View style={{ flexDirection: 'row', alignSelf: 'center' }}>
                    {Platform.OS === 'ios' && (
                        <>
                            <TouchableOpacity
                                onPress={() => handleAppleLogin()}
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
                        </>
                    )}
                    <TouchableOpacity
                        style={{
                            borderRadius: wp(50),
                            borderWidth: getResponsiveValue(wp(0.3), wp(0.1), wp(0.1), wp(0.1)),
                            borderColor: Colors.secondary_012,
                            height: getResponsiveValue(
                                scaleHeight(7),
                                scaleWidth(7),
                                scaleHeight(7),
                                scaleWidth(7),
                            ),
                            width: getResponsiveValue(
                                scaleHeight(7),
                                scaleWidth(7),
                                scaleHeight(7),
                                scaleWidth(7),
                            ),
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                        <CustomImage
                            onPress={() => loginWithGoogle()}
                            source={images.googlelogo}
                            resizeMode="contain"
                            height={getResponsiveValue(
                                scaleHeight(4),
                                scaleWidth(4),
                                scaleHeight(4),
                                scaleWidth(4),
                            )}
                            width={getResponsiveValue(
                                scaleHeight(4),
                                scaleWidth(4),
                                scaleHeight(4),
                                scaleWidth(4),
                            )}
                        />
                    </TouchableOpacity>
                </View>
            </>
        );
    };

    if (isTablet && !isPortrait) {
        return (
            <Background isFullWidthEnabled>
                <StatusBar
                    backgroundColor={Colors.secondary_001}
                    barStyle="dark-content"
                />
                <View style={{ flex: 1, flexDirection: 'row' }}>
                    <View
                        style={{
                            flex: 1,
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}>
                        <Image
                            source={images.logo}
                            style={{ width: wp(30), height: hp(30) }}
                            resizeMode="contain"
                        />
                    </View>
                    <View
                        style={{
                            width: 1,
                            backgroundColor: Colors.secondary_011,
                            marginVertical: hp(10),
                        }}
                    />
                    <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: scaleSize(20) }}>
                        <KeyboardAvoidingView
                            style={{ flex: 1 }}
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
                            <ScrollView
                                contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                                keyboardShouldPersistTaps="handled"
                                showsVerticalScrollIndicator={false}>
                                {renderTitle()}
                                {renderInputFields()}
                                <BlankSpace height={hp(4)} />
                                {renderButton()}
                                <BlankSpace height={hp(4)} />
                                <View style={{ flexDirection: 'row', alignSelf: 'center' }}>
                                    <CustomText
                                        text={translate(lngKey.Donthaveanaccount)}
                                        fontFamily={FontsVariant.FigtreeRegular}
                                        fontSize={getResponsiveValue(
                                            textSize.small_4x,
                                            textSize.small_1xl,
                                            textSize.small_3x,
                                            textSize.small_1x,
                                        )}
                                        color={Colors.secondary_003}
                                    />
                                    <BlankSpace width={wp(1)} />
                                    <CustomText
                                        onPress={() => navigation.navigate(Screens.SignUp)}
                                        text={translate(lngKey.signUp)}
                                        fontFamily={FontsVariant.FigtreeSemiBold}
                                        fontSize={getResponsiveValue(
                                            textSize.small_4x,
                                            textSize.small_1xl,
                                            textSize.small_3x,
                                            textSize.small_1x,
                                        )}
                                        color={Colors.secondary_009}
                                    />
                                </View>
                                <BlankSpace height={hp(2)} />
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        alignSelf: 'center',
                                    }}>
                                    <View
                                        style={{
                                            height: 1,
                                            backgroundColor: Colors.secondary_011,
                                            flex: 1,
                                        }}
                                    />
                                    <CustomText
                                        text={`  ${translate(lngKey.OR)}  `}
                                        fontFamily={FontsVariant.FigtreeRegular}
                                        fontSize={getResponsiveValue(
                                            textSize.small_3x,
                                            textSize.small_1x,
                                            textSize.small_3x,
                                            textSize.small_1x,
                                        )}
                                        color={Colors.secondary_003}
                                    />
                                    <View
                                        style={{
                                            height: 1,
                                            backgroundColor: Colors.secondary_011,
                                            flex: 1,
                                        }}
                                    />
                                </View>
                                <BlankSpace height={hp(2)} />
                                {renderSocialIcons()}
                            </ScrollView>
                        </KeyboardAvoidingView>
                    </View>
                </View>
                {renderSocialSignupModal()}
            </Background>
        );
    }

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
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
                    <ScrollView
                        style={{
                            flex: 1,
                            paddingHorizontal: scaleSize(20),
                            paddingTop: scaleVerticalSize(20),
                            paddingBottom: scaleVerticalSize(100),
                        }}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}>
                        <>
                            {renderInputFields()}
                            <BlankSpace height={hp(4)} />
                            {renderButton()}
                            <BlankSpace
                                height={getResponsiveValue(hp(3.5), hp(8), hp(3.5), hp(9))}
                            />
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
                                    fontSize={getResponsiveValue(
                                        textSize.small_3xl,
                                        textSize.small_1x,
                                        textSize.small_2x,
                                        textSize.small_1x,
                                    )}
                                    color={Colors.secondary_010}
                                />
                                <BlankSpace width={wp(3)} />
                                <BlankSpace
                                    height={wp(0.3)}
                                    backgroundColor={Colors.secondary_011}
                                    width={wp(40)}
                                />
                            </View>
                            <BlankSpace
                                height={getResponsiveValue(hp(2), hp(5), hp(2), hp(4))}
                            />
                            <CustomText
                                text={translate(lngKey.Youcanloginvia)}
                                fontFamily={FontsVariant.FigtreeRegular}
                                fontSize={getResponsiveValue(
                                    textSize.small_3x,
                                    textSize.small_1x,
                                    textSize.small_3x,
                                    textSize.small_1x,
                                )}
                                color={Colors.secondary_003}
                                style={{ alignSelf: 'center' }}
                            />
                            <BlankSpace
                                height={getResponsiveValue(hp(2), hp(5), hp(2), hp(5.1))}
                            />
                            {renderSocialIcons()}
                            <BlankSpace height={hp(2)} />
                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                <CustomText
                                    text={translate(lngKey.Donthaveanaccount)}
                                    fontFamily={FontsVariant.FigtreeRegular}
                                    fontSize={getResponsiveValue(
                                        textSize.small_3xl,
                                        textSize.small_1x,
                                        textSize.small_2xl,
                                        textSize.small_1x,
                                    )}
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
                        </>
                    </ScrollView>
                </KeyboardAvoidingView>
                {renderSocialSignupModal()}
            </Background>
        </>
    );
};

export default SignInV2;
