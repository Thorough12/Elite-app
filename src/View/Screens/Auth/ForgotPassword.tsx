import { Keyboard, StyleSheet, TouchableOpacity, View } from 'react-native';
import React from 'react';
import Background from '../../Components/Background';
import { getDeviceValue, getOrientationValue, getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { InputField, InputVariant } from '../../Components/InputField';
import { images } from '../../../Utils/ImagePath';
import { Button, ButtonVariant } from '../../Components/Button';
import { CustomImage } from '../../Components/CustomImage';
import { useFormik } from 'formik';
import { initialFormValues, Schemas } from '../../../Adapter/Yup/Schemas';
import { ForgotPasswordtypes } from '../../../Types/AuthTypes';
import { colorLog } from '../../../Utils/colorLog';
import { END_POINTS } from '../../../Utils/constants';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { useMutation } from '@tanstack/react-query';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { errorTypes } from '../../../Model/Types/types';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { setSessionId } from '../../../Model/Auth/authSlice';
import { NavigationProp } from '../../../Model/Types/CommonTypes';
import { useNavigation } from '@react-navigation/native';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { useDimensions } from '../../../Hooks/responsive';
import { ScrollView } from 'react-native-gesture-handler';
import { WWAnimatedView } from '../../Components/atoms';

const ForgotPassword = () => {
  const { wp, hp } = useResponsive();
  const { scaleWidth, scaleHeight, scaleVerticalSize } = useDimensions()
  const Colors = useColor();
  const { getSize } = useSize();
  const { isPortrait, isTablet } = useDimensions();
  const dispatch = useAppDispatch();
  const { translate } = useTranslate();
  const navigation = useNavigation<NavigationProp>();

  const formik = useFormik<ForgotPasswordtypes>({
    initialValues: initialFormValues.forgotPasswordInitialValues,
    validationSchema: Schemas.forgotPasswordSchema,
    onSubmit: values => {
      Keyboard.dismiss();
      colorLog.cyan('Submitting forgot password with:', values);
      mutateResendOTP({ email: values.email.trim() });
    },
  });

  // Mutation to request forgot password and receive session ID
  const { mutate: mutateResendOTP, isPending } = useMutation({
    mutationKey: [END_POINTS.FORGOT_PASSWORD],
    mutationFn: async (body: { email: string }) =>
      await apiServices.postCall(END_POINTS.FORGOT_PASSWORD, body, {
        'Content-Type': 'application/json',
      }),
    onSuccess: (data: any) => {
      colorLog.green('Forgot password API response:', data);

      const session = data?.data?.session ?? data?.session;

      if (data?.data?.session) {
        dispatch(setSessionId(data.data.session));
      } else {
        console.warn('Session missing in forgot password response.');
      }

      ToastMessage.TOAST_LONG_BOTTOM(data?.message ?? 'OTP sent successfully');
      navigation.replace(Screens.ForgetPassVerification);
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  const renderTitle = () => (
    <View>
      <WWAnimatedView type="zoomIn" duration={400} delay={100}>
        <CustomText
          text={translate(lngKey.ForgotPassword)}
          fontFamily={FontsVariant.FigtreeBold}
          fontSize={getOrientationValue(textSize.extraLarge_1x, textSize.small_5x)}
          color={Colors.secondary_006}
        />
        <BlankSpace height={hp(1)} />
        <CustomText
          text={translate(lngKey.Noworrieswellsend)}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={getResponsiveValue(textSize.small_3x, textSize.small_2x, textSize.small_3x, textSize.extraSmall_4x)}
          color={Colors.secondary_003}
        />
      </WWAnimatedView>
      <BlankSpace height={hp(5)} />
      <WWAnimatedView type="slideScale" duration={300} delay={200}>
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.enterEmailAddress)}
          keyboardType="email-address"
          label={translate(lngKey.emailAddress)}
          leftIcon
          onChangeText={formik.handleChange('email')}
          onBlur={formik.handleBlur('email')}
          value={formik.values.email}
          isEnableError={!!(formik.errors.email && formik.touched.email)}
          error={formik.errors.email}
          leftImage={images.email1}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </WWAnimatedView>
    </View>
  );

  const renderButton = () => (
    <WWAnimatedView type="slideScale" duration={300} delay={300}>
      <Button
        isButtonDisabled={isPending}
        isButtonLoading={isPending}
        // titleSize={SizeType.small_5x}
        titleSize={getResponsiveValue(scaleHeight(2), scaleWidth(2), scaleHeight(2), scaleWidth(2))}
        height={getResponsiveValue(scaleHeight(6.5), scaleWidth(6.5), scaleHeight(6.5), scaleWidth(6.5))}
        // width={scaleWidth(90)}
        title={translate(lngKey.ResetPassword)}
        onPress={() => formik.handleSubmit()}
        variant={ButtonVariant.defaultBackground}
      />
    </WWAnimatedView>
  );

  return (
    <Background>
      <ScrollView
        style={{ flex: 1, padding: getOrientationValue(wp(4), hp(4)), }}
        contentContainerStyle={{ paddingBottom: scaleVerticalSize(45) }}
        showsVerticalScrollIndicator={false} >
        <BlankSpace height={hp(9)} />
        {renderTitle()}
        <BlankSpace height={hp(3)} />
        {renderButton()}
        <BlankSpace height={hp(5)} />
        <WWAnimatedView type="slideScale" duration={300} delay={400}>
          <View style={{ alignSelf: 'center' }}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <CustomImage
                source={images.backicon}
                resizeMode="contain"
                height={getResponsiveValue(wp(5), hp(5), wp(5), hp(5))}
                width={getResponsiveValue(wp(5), hp(5), wp(5), hp(5))}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                onPress={() => navigation.goBack()}
                text={translate(lngKey.Backtosignin)}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_003}
                fontSize={getResponsiveValue(textSize.small_4x, textSize.small_3x, textSize.small_3xl, textSize.small_1x)}
              />
            </TouchableOpacity>
          </View>
        </WWAnimatedView>
      </ScrollView>
    </Background>
  );
};

export default ForgotPassword;
