import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import Background from '../../Components/Background';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import {BlankSpace} from '../../Components/BlankSpace';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {InputField, InputVariant} from '../../Components/InputField';
import {images} from '../../../Utils/ImagePath';
import {Button, ButtonVariant} from '../../Components/Button';
import {CustomImage} from '../../Components/CustomImage';
import {produce} from 'immer';
import {useFormik} from 'formik';
import {initialFormValues, Schemas} from '../../../Adapter/Yup/Schemas';
import {ForgotPasswordtypes} from '../../../Model/Types/AuthTypes';
import {colorLog} from '../../../Utils/colorLog';
import {END_POINTS} from '../../../Utils/constants';
import {apiServices} from '../../../Adapter/Axios/axiosService';
import {useMutation} from '@tanstack/react-query';
import {ToastMessage} from '../../../Adapter/Alert/ToastMessage';
import {errorTypes} from '../../../Model/Types/types';
import {ErrorMethods} from '../../../Utils/ErrorHandler';
import {useAppDispatch} from '../../../Adapter/Redux/Store/useAppDispatch';
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {setSessionId} from '../../../Model/Auth/authSlice';

type Props = NativeStackScreenProps<ScreenParamList, Screens.ForgotPassword>;
const ForgotPassword = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const dispatch = useAppDispatch();
  const {getSize} = useSize();
  const sessionId = useAppSelector(state => state.AuthSlice.SESSION_ID);
  const [ForgotPasswordDetails, setForgotPasswordDetails] = useState<{
    email: string;
  }>({
    email: '',
  });
  const styles = StyleSheet.create({});

  const formik = useFormik({
    initialValues: initialFormValues.forgotPasswordInitialValues,
    validationSchema: Schemas.forgotPasswordSchema,
    onSubmit: (values: ForgotPasswordtypes) => {
      colorLog.cyan('values', values);
      mutateResendOTP({
        email: values.email,
      });
    },
  });

  const renderTitle = () => {
    return (
      <>
        <View>
          <CustomText
            text={'Forgot password?'}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={'No worries, we’ll send you reset instructions.'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_003}
          />
          <BlankSpace height={hp(5)} />
          <InputField
            inputTextFont={FontsVariant.FigtreeRegular}
            inputTextSize={textSize.small_2xl}
            variant={InputVariant.SECONDARY}
            placeHolder={'Enter Email addresss'}
            keyboardType="default"
            label={'Email Address'}
            leftIcon={true}
            onChangeText={formik.handleChange('email')}
            onBlur={formik.handleBlur('email')}
            value={formik.values.email}
            isEnableError={!!(formik.errors.email && formik.touched.email)}
            error={formik.errors.email}
            leftImage={images.email1}
          />
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <Button
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          isButtonLoading={isPending}
          isButtonDisabled={isPending}
          title={'Reset Password'}
          onPress={() => formik.handleSubmit()}
          variant={ButtonVariant.defaultBackground}
        />
      </>
    );
  };
  //resend email otp------------
  const {mutate: mutateResendOTP, isPending} = useMutation({
    mutationKey: [END_POINTS.FORGOT_PASSWORD],
    mutationFn: async (body: {email: string}): Promise<any> => {
      return await apiServices.postCall(END_POINTS.FORGOT_PASSWORD, body, {
        'Content-Type': 'application/json',
      });
    },
    onSuccess: (data: any) => {
      colorLog.green(data);
      console.log(data);
      // dispatch(sessionId(data.data))
      // dispatch(setSessionId(data.data));
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      navigation.navigate(Screens.Verification);
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });
  return (
    <Background>
      <BlankSpace height={hp(9)} />
      {renderTitle()}
      <BlankSpace height={hp(3)} />
      {renderButton()}
      <BlankSpace height={hp(5)} />
      <TouchableOpacity style={{flexDirection: 'row', alignSelf: 'center'}}>
        <CustomImage
          source={images.backicon}
          resizeMode="contain"
          height={wp(5)}
          width={wp(5)}
        />
        <BlankSpace width={wp(2)} />
        <CustomText
          onPress={() => navigation.replace(Screens.SignIn)}
          text={'Back to sign in'}
          fontFamily={FontsVariant.FigtreeRegular}
          color={Colors.secondary_003}
          fontSize={textSize.small_4x}
        />
      </TouchableOpacity>
    </Background>
  );
};

export default ForgotPassword;
