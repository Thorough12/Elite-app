import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {createRef, useState} from 'react';
import Background from '../../Components/Background';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {BlankSpace} from '../../Components/BlankSpace';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import {produce} from 'immer';
import {Button, ButtonVariant} from '../../Components/Button';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';
import {END_POINTS} from '../../../Utils/constants';
import {apiServices} from '../../../Adapter/Axios/axiosService';
import {useMutation} from '@tanstack/react-query';
import {ToastMessage} from '../../../Adapter/Alert/ToastMessage';
import {colorLog} from '../../../Utils/colorLog';
import {ErrorMethods} from '../../../Utils/ErrorHandler';
import {errorTypes} from '../../../Model/Types/types';
import {verifyUserBody} from '../../../Model/Types/AuthTypes';
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {AuthSlice} from '../../../Model/Auth/authSlice';
import {TPinInput} from '../../Components/TPinInput';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Verification>;
const Verification = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const sessionId = useAppSelector(state => state.AuthSlice.SESSION_ID);
  const [pin, setPin] = useState('');
  console.log('pin', pin);
  const renderTitle = () => {
    return (
      <>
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
      </>
    );
  };

  const renderButton = () => {
    return (
      <Button
        isButtonDisabled={isPending}
        isButtonLoading={isPending}
        titleSize={getSize(SizeType.small_5x)}
        height={hp(6.9)}
        width={wp(90)}
        title={'Verify'}
        onPress={() => {
          mutate({
            session: sessionId.session,
            otp: Number(pin),
          });
        }}
        variant={ButtonVariant.defaultBackground}
      />
    );
  };

  const {mutate, isPending} = useMutation({
    mutationKey: [END_POINTS.VERIFY_USER],
    mutationFn: async (body: verifyUserBody): Promise<any> => {
      return await apiServices.postCall(END_POINTS.VERIFY_USER, body);
    },
    onSuccess: (data: any) => {
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      colorLog.green(data.data);
      navigation.reset({
        index: 0,
        routes: [{name: Screens.SignIn}],
      });
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  return (
    <Background>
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
      {/* {renderTPINInput(false)} */}
      <TPinInput
        inputCount={6}
        disabled={false}
        onChange={pin => {
          console.log('TPIN:', pin.join(''));
          setPin(pin.join(''));
        }}
      />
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

export default Verification;
