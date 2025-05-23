import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import Background from '../../Components/Background';
import CommonHeader from '../../Components/CommonHeader';
import {BlankSpace} from '../../Components/BlankSpace';
import {InputField, InputVariant} from '../../Components/InputField';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {images} from '../../../Utils/ImagePath';
import {Button, ButtonVariant} from '../../Components/Button';
import {useFormik} from 'formik';
import {initialFormValues, Schemas} from '../../../Adapter/Yup/Schemas';
import {
  ChangePasswordResponse,
  ChangePasswordTypes,
} from '../../../Model/Types/AuthTypes';
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {useAppDispatch} from '../../../Adapter/Redux/Store/useAppDispatch';
import {useMutation} from '@tanstack/react-query';
import {END_POINTS} from '../../../Utils/constants';
import {apiServices} from '../../../Adapter/Axios/axiosService';
import {colorLog} from '../../../Utils/colorLog';
import {ToastMessage} from '../../../Adapter/Alert/ToastMessage';
import {errorTypes} from '../../../Model/Types/types';
import {ErrorMethods} from '../../../Utils/ErrorHandler';
import {setSessionId} from '../../../Model/Auth/authSlice';
import {CustomText} from '../../Components/CustomText';

type Props = NativeStackScreenProps<ScreenParamList, Screens.ChangePassword>;
const ChangePassword = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const sessionId = useAppSelector(state => state.AuthSlice.SESSION_ID);
  const dispatch = useAppDispatch();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const {values, handleSubmit, handleBlur, errors, touched, handleChange} =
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

  const {mutate, isPending} = useMutation<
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
      colorLog.green(data.data);
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      // dispatch(setSessionId(data.data));
      // navigation.goBack();
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  const renderHeader = () => {
    return <CommonHeader title={'Change Password'} isBack={true} />;
  };

  const renderInputFields = () => {
    return (
      <>
        <View style={{paddingHorizontal: wp(5)}}>
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'Enter old password'}
            keyboardType="default"
            label={'Old Password'}
            leftIcon={true}
            value={values.old_password}
            onChangeText={handleChange('old_password')}
            onBlur={handleBlur('old_password')}
            isEnableError={!!(errors.old_password && touched.old_password)}
            showPasswordEye={true}
            leftImage={images.lock}
          />
          {!!(errors.old_password && touched.old_password) && (
            <CustomText
              text={errors.old_password}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color="red"
              style={{marginLeft: 4, bottom: hp(1)}}
            />
          )}
          <BlankSpace height={hp(2.5)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'Enter new password'}
            keyboardType="default"
            label={'New Password'}
            leftIcon={true}
            value={values.new_password}
            onChangeText={handleChange('new_password')}
            onBlur={handleBlur('new_password')}
            isEnableError={!!(errors.new_password && touched.new_password)}
            showPasswordEye={true}
            leftImage={images.lock}
          />
          {!!(errors.new_password && touched.new_password) && (
            <CustomText
              text={errors.new_password}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color="red"
              style={{marginLeft: 4, bottom: hp(1)}}
            />
          )}
          <BlankSpace height={hp(2.5)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'Re-enter password'}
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
          />
          {!!(errors.confirm_password && touched.confirm_password) && (
            <CustomText
              text={errors.confirm_password}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color="red"
              style={{marginLeft: 4, bottom: hp(1)}}
            />
          )}
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <View
          style={{position: 'absolute', bottom: wp(8), alignSelf: 'center'}}>
          <Button
            isButtonDisabled={isPending}
            isButtonLoading={isPending}
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(90)}
            title={'Save'}
            onPress={() => handleSubmit()}
            variant={ButtonVariant.defaultBackground}
          />
        </View>
      </>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(8)} />
      {renderInputFields()}
      {renderButton()}
    </Background>
  );
};

export default ChangePassword;
