import {
  Keyboard,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import Background from '../../Components/Background';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { BlankSpace } from '../../Components/BlankSpace';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import { Button, ButtonVariant } from '../../Components/Button';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { END_POINTS } from '../../../Utils/constants';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { useMutation } from '@tanstack/react-query';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { colorLog } from '../../../Utils/colorLog';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { errorTypes, NavigationProp } from '../../../Model/Types/types';
import { verifyUserBody } from '../../../Types/AuthTypes';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { TPinInput } from '../../Components/TPinInput';
import { useNavigation } from '@react-navigation/native';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';



const ForgetPassVerification = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const {translate}=useTranslate();
  const navigation = useNavigation<NavigationProp>();

  // ✅ Extract only the session string correctly
  const session = useAppSelector(state => state.AuthSlice.SESSION_ID);
  const [pin, setPin] = useState('');

  const { mutate, isPending } = useMutation({
    mutationKey: [END_POINTS.VERIFY_OTP],
    mutationFn: async (body: verifyUserBody): Promise<any> => {
      return await apiServices.postCall(END_POINTS.VERIFY_OTP, body);
    },
    onSuccess: (data: any) => {
      console.log('API Success:', data);
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      colorLog.green(data.data);
      navigation.replace(Screens.ResetPassword);
    },
    onError: (error: errorTypes) => {
      console.log('Verification error:', error);
      ErrorMethods.errorHandler(error);
    },
  });

  const renderTitle = () => (
    <View>
      <CustomText
        text={'Enter \nverification code'}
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
    </View>
  );

  const renderButton = () => (
    <Button
      isButtonDisabled={isPending}
      isButtonLoading={isPending}
      titleSize={getSize(SizeType.small_5x)}
      height={hp(6.9)}
      width={wp(90)}
      title={'Verify'}
      onPress={() => {
        if (pin.length === 6) {
          if (!session) {
            ToastMessage.TOAST_LONG_BOTTOM(
              'Session expired. Please try again.',
            );
            return;
          }
          mutate({
            session: session,
            otp: Number(pin),
          });
        } else {
          ToastMessage.TOAST_LONG_BOTTOM('Please enter the 6-digit code.');
        }
      }}
      variant={ButtonVariant.defaultBackground}
    />
  );

  return (
    <Background>
      <Pressable
        onPress={() => {
          Keyboard.dismiss();
        }}>
        <BlankSpace height={hp(8)} />
        {renderTitle()}
        <BlankSpace height={hp(5)} />
        <CustomText
          text={'Verification code'}
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.FigtreeSemiBold}
          color={Colors.secondary_003}
        />

        <BlankSpace height={hp(1)} />
        <TPinInput
          inputCount={6}
          disabled={false}
          onChange={pin => {
            setPin(pin.join(''));
          }}
        />
        <BlankSpace height={hp(3)} />
        {renderButton()}
        <BlankSpace height={hp(5)} />
        <TouchableOpacity 
        onPress={() => navigation.goBack()}
        style={{ flexDirection: 'row', alignSelf: 'center' }}>
          <CustomImage
            source={images.backicon}
            resizeMode="contain"
            height={wp(5)}
            width={wp(5)}
          />
          <BlankSpace width={wp(2)} />

          <CustomText
            onPress={() => navigation.goBack()}
            text={translate(lngKey.Backtosignin)}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_003}
            fontSize={textSize.small_4x}
          />
        </TouchableOpacity>
      </Pressable>
    </Background>
  );
};

export default ForgetPassVerification;
