import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useState} from 'react';
import {getDeviceValue, getOrientationValue, getResponsiveValue, useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import Background from '../../Components/Background';
import {CustomText} from '../../Components/CustomText';
import {BlankSpace} from '../../Components/BlankSpace';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {InputField, InputVariant} from '../../Components/InputField';
import {images} from '../../../Utils/ImagePath';
import {Button, ButtonVariant} from '../../Components/Button';
import {CustomImage} from '../../Components/CustomImage';
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';
import {useFormik} from 'formik';
import {initialFormValues, Schemas} from '../../../Adapter/Yup/Schemas';
import {
  createAccountInformationTypes,
  ResetPasswordResponse,
  ResetPasswordTypes,
} from '../../../Types/AuthTypes';
import {useAppDispatch} from '../../../Adapter/Redux/Store/useAppDispatch';
import {useMutation} from '@tanstack/react-query';
import {END_POINTS} from '../../../Utils/constants';
import {apiServices} from '../../../Adapter/Axios/axiosService';
import {colorLog} from '../../../Utils/colorLog';
import {ToastMessage} from '../../../Adapter/Alert/ToastMessage';
import {setSessionId} from '../../../Model/Auth/authSlice';
import {ErrorMethods} from '../../../Utils/ErrorHandler';
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';
import { useDimensions } from '../../../Hooks/responsive';
import { errorTypes } from '../../../Types/types';

type Props = NativeStackScreenProps<ScreenParamList, Screens.ResetPassword>;
const ResetPassword = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const { scaleSize , scaleFont ,scaleWidth ,scaleHeight } = useDimensions();
  const [showResetModal, setShowresetModal] = useState<boolean>(false);
  const Colors = useColor();
  const sessionId = useAppSelector(state => state.AuthSlice.SESSION_ID);
  const dispatch = useAppDispatch();
  const {translate} = useTranslate();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});
  const {values, handleSubmit, handleBlur, errors, touched, handleChange} =
    useFormik({
      initialValues: initialFormValues.resetPasswordInitialValues,
      validationSchema: Schemas.resetPasswordSchema,
      onSubmit: (values: ResetPasswordTypes) => {
        Keyboard.dismiss();
        console.log('asycn problem', values);
        console.log('values', values);
        mutate({
          session: sessionId,
          new_password: values.new_password,
          confirm_password: values.confirm_password,
        });
      },
    });

  const renderTitle = () => {

    return (
      <>
        <View style={{
          // padding: getOrientationValue(wp(5),hp(5))
          }}>
          <CustomText
            text={getOrientationValue(translate(lngKey.Resetyournpassword),translate(lngKey.ResetyourpasswordOneLine))}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={getResponsiveValue(textSize.extraLarge_1x,textSize.large_2x,textSize.large_4x,textSize.large_1x)}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={getOrientationValue(translate(lngKey.Yournewpasswordmust),translate(lngKey.YournewpasswordmustOneLine))}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={getResponsiveValue(textSize.small_3x,textSize.small_2x,textSize.small_2xl,textSize.small_1xl)}
            color={Colors.secondary_003}
          />
        </View>
      </>
    );
  };

  const renderInputFields = () => {
    return (
      <>
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Enterpassword)}
          keyboardType="default"
          label={translate(lngKey.Password)}
          leftIcon={true}
          value={values.new_password}
          onChangeText={handleChange('new_password')}
          onBlur={handleBlur('new_password')}
          isEnableError={!!(errors.new_password && touched.new_password)}
          showPasswordEye={true}
          leftImage={images.lock}
          error={errors.new_password}
        />

        <BlankSpace height={getOrientationValue(hp(3),wp(3))} />
        <InputField
          inputTextFont={FontsVariant.FigtreeRegular}
          inputTextSize={textSize.small_2xl}
          variant={InputVariant.SECONDARY}
          placeHolder={translate(lngKey.Enterconfirmpassword)}
          keyboardType="default"
          label={translate(lngKey.Confirmpassword)}
          leftIcon={true}
          value={values.confirm_password}
          onChangeText={handleChange('confirm_password')}
          onBlur={handleBlur('confirm_password')}
          isEnableError={
            !!(errors.confirm_password && touched.confirm_password)
          }
          showPasswordEye={true}
          leftImage={images.lock}
          error={errors.confirm_password}
        />
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <Button
          isButtonDisabled={isPending}
          isButtonLoading={isPending}
          titleSize={SizeType.small_5x}
          height={getResponsiveValue(scaleHeight(6.5), scaleWidth(6.5), scaleHeight(6.5), scaleWidth(6.5))}
          width={getOrientationValue('100%','100%')}
          title={translate(lngKey.ResetPassword)}
          onPress={handleSubmit}
          variant={ButtonVariant.defaultBackground}
        />
      </>
    );
  };

  const {mutate, isPending} = useMutation({
    mutationKey: [END_POINTS.RESET_PASS],
    mutationFn: async (body: ResetPasswordResponse): Promise<any> => {
      return await apiServices.postCall(END_POINTS.RESET_PASS, body);
    },
    onSuccess: (data: any) => {
      colorLog.green(data.data);
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      // dispatch(setSessionId(data.data));
      // setShowresetModal(true);
      navigation.goBack();
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });
  return (
    <>
      <Background isFullWidthEnabled>
        <ScrollView
          style={{flex: 1, padding: getOrientationValue(wp(5),hp(5))}}
          contentContainerStyle={{paddingBottom  : getOrientationValue(hp(12),wp(12))}}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <BlankSpace height={getOrientationValue(hp(8), wp(2))} />
          {renderTitle()}
          <BlankSpace height={getOrientationValue(hp(4), wp(4))} />
          {renderInputFields()}
          <BlankSpace height={getOrientationValue(hp(3),wp(3))} />
          {renderButton()}
          <BlankSpace height={getOrientationValue(hp(5),wp(5))} />
          <View style={{flex : 1, justifyContent : 'center' , alignItems :  'center'}}>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }}>
              <CustomImage
                source={images.backicon}
                resizeMode="contain"
                height={getOrientationValue(wp(5),hp(5))}
                width={getOrientationValue(wp(5),hp(5))}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                onPress={() => navigation.goBack()}
                text={translate(lngKey.Backtosignin)}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_003}
                fontSize={getResponsiveValue(textSize.small_4x,textSize.small_2xl,textSize.small_4x,textSize.small_2xl)}
              />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Background>
      {/* <RBSheetWrapper
        height={hp(30)}
        visible={showResetModal}
        onClose={() => setShowresetModal(false)}>
        <>
          <View
            style={{
              backgroundColor: Colors.secondary_001,
              height: wp(20),
              width: wp(20),
              borderWidth: wp(1),
              borderColor: Colors.default_001,
              alignSelf: 'center',
              marginTop: hp(4),
              borderRadius: wp(50),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View
              style={{
                width: wp(16),
                height: wp(16),
                borderRadius: wp(9),
                backgroundColor: Colors.default_001,
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: hp(2),
                bottom: hp(1),
              }}>
              <CustomImage
                source={images.tick}
                resizeMode="contain"
                tintColor={Colors.secondary_001}
                width={wp(8)}
                height={wp(8)}
              />
            </View>
          </View>
          <BlankSpace height={hp(2)} />
          <CustomText
            text={'Password updated'}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.medium_4x}
            color={Colors.secondary_003}
            style={{textAlign: 'center'}}
          />
          <BlankSpace height={hp(2)} />
          <CustomText
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_003}
            style={{textAlign: 'center'}}>
            {'You have successfully reset your password.\n'}
            Please{' '}
            <Text
              onPress={() => navigation.replace(Screens.SignIn)}
              style={{
                color: Colors.default_001,
              }}>
              login
            </Text>{' '}
            now
          </CustomText>
        </>
      </RBSheetWrapper> */}
    </>
  );
};

export default ResetPassword;
