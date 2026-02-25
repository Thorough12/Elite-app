import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { JSX } from 'react';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import Background from '../../Components/Background';
import CommonHeader from '../../Components/CommonHeader';
import { BlankSpace } from '../../Components/BlankSpace';
import { InputField, InputVariant } from '../../Components/InputField';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { images } from '../../../Utils/ImagePath';
import { Button, ButtonVariant } from '../../Components/Button';
import { useFormik } from 'formik';
import { initialFormValues, Schemas } from '../../../Adapter/Yup/Schemas';
import {
  ChangePasswordResponse,
  ChangePasswordTypes,
} from '../../../Types/AuthTypes';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { useMutation } from '@tanstack/react-query';
import { END_POINTS } from '../../../Utils/constants';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { colorLog } from '../../../Utils/colorLog';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { setSessionId } from '../../../Model/Auth/authSlice';
import { CustomText } from '../../Components/CustomText';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { useDimensions } from '../../../Hooks/responsive';
import { errorTypes } from '../../../Types/types';
import { WWAnimatedView } from '../../Components/atoms';

type Props = NativeStackScreenProps<ScreenParamList, Screens.ChangePassword>;
const ChangePassword = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const { scaleHeight, scaleWidth } = useDimensions();
  const Colors = useColor();
  const { translate } = useTranslate();
  const sessionId = useAppSelector(state => state.AuthSlice.SESSION_ID);
  const dispatch = useAppDispatch();
  const { getSize } = useSize();
  const styles = StyleSheet.create({});

  const { values, handleSubmit, handleBlur, errors, touched, handleChange } =
    useFormik({
      initialValues: initialFormValues.changePasswordInitialValues,
      validationSchema: Schemas.changePasswordSchema,
      onSubmit: (values: ChangePasswordTypes) => {
        console.log('asycn problem', values);
        console.log('values', values);
        mutate({
          // session: sessionId,
          old_password: values.old_password,
          new_password: values.new_password,
          confirm_password: values.confirm_password,
        });
      },
    });

  // -----------API CALL FOR CHANGE PASSWORD------------

  const { mutate, isPending } = useMutation<
    ChangePasswordResponse,
    errorTypes,
    ChangePasswordTypes
  >({
    mutationKey: [END_POINTS.CHANGE_PASSWORD],
    mutationFn: async (
      body: ChangePasswordTypes,
    ): Promise<ChangePasswordResponse> => {
      return await apiServices.postCall(END_POINTS.CHANGE_PASSWORD, body);
    },
    onSuccess: (data: ChangePasswordResponse) => {
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      navigation.goBack();
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  const renderHeader = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={400} delay={100}><CommonHeader title={translate(lngKey.ChangePassword)} isBack={true} /></WWAnimatedView>
    );
  };

  const renderInputFields = () => {
    return (
      <>
        <View style={{ paddingHorizontal: getOrientationValue(wp(5), hp(5)) }}>
          <WWAnimatedView type="slideScale" duration={300} delay={0}>
            <InputField
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.Enteroldpassword)}
              keyboardType="default"
              label={translate(lngKey.OldPassword)}
              leftIcon={true}
              value={values.old_password}
              onChangeText={handleChange('old_password')}
              onBlur={handleBlur('old_password')}
              isEnableError={!!(errors.old_password && touched.old_password)}
              showPasswordEye={true}
              leftImage={images.lock}
              secureTextEntry={true}
              error={errors.old_password}
            />
          </WWAnimatedView>

          <BlankSpace height={hp(2.5)} />
          <WWAnimatedView type="slideScale" duration={300} delay={100}>
            <InputField
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.Enternewpassword)}
              keyboardType="default"
              label={translate(lngKey.NewPassword)}
              leftIcon={true}
              value={values.new_password}
              onChangeText={handleChange('new_password')}
              onBlur={handleBlur('new_password')}
              isEnableError={!!(errors.new_password && touched.new_password)}
              showPasswordEye={true}
              leftImage={images.lock}
              secureTextEntry={true}
              error={errors.new_password}
            />
          </WWAnimatedView>

          <BlankSpace height={hp(2.5)} />
          <WWAnimatedView type="slideScale" duration={300} delay={200}>
            <InputField
              inputTextFont={FontsVariant.FigtreeRegular}
              inputTextSize={textSize.small_2xl}
              variant={InputVariant.SECONDARY}
              placeHolder={translate(lngKey.Reenterpassword)}
              keyboardType="default"
              label={'Confirm Password'}
              leftIcon={true}
              value={values.confirm_password}
              onChangeText={handleChange('confirm_password')}
              onBlur={handleBlur('confirm_password')}
              isEnableError={
                !!(errors.confirm_password && touched.confirm_password)
              }
              showPasswordEye={true}
              leftImage={images.lock}
              secureTextEntry={true}
              error={errors.confirm_password}
            />
          </WWAnimatedView>
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <WWAnimatedView type="slideScale" delay={300}>
          <View style={{ paddingHorizontal: getOrientationValue(wp(5), hp(5)) }}>
            <Button
              isButtonDisabled={isPending}
              isButtonLoading={isPending}
              titleSize={getResponsiveValue(SizeType.small_5x, SizeType.small_5x, SizeType.medium_4x, SizeType.medium_5x)}
              height={getResponsiveValue(scaleHeight(6.5), scaleWidth(6.5), scaleHeight(6.5), scaleWidth(6.5))}
              // width={scaleWidth(90)}
              title={translate(lngKey.Save)}
              onPress={() => handleSubmit()}
              variant={ButtonVariant.defaultBackground}
            />
          </View>
        </WWAnimatedView>
      </>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(2)} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}>
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: hp(3) }}
          showsVerticalScrollIndicator={false}>
          {renderInputFields()}
          <BlankSpace height={hp(4)} />
          {renderButton()}
          <BlankSpace height={hp(4)} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Background>
  );
};

export default ChangePassword;
