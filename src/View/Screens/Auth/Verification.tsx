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
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { AuthSlice } from '../../../Model/Auth/authSlice';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Verification>;
const Verification = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();

  const sessionId = useAppSelector(state => state.AuthSlice.SESSION_ID)

  const TPIN_INPUTSIZE = 6;

  const [tpin, setTpin] = useState<string[]>(Array(TPIN_INPUTSIZE).fill(''));
  const [confirmTpin, setConfirmTpin] = useState<string[]>(
    Array(TPIN_INPUTSIZE).fill(''),
  );

  const [inputRefs, setInputRefs] = useState(
    Array(TPIN_INPUTSIZE * 2)
      .fill('')
      .map(() => createRef<TextInput>()),
  );

  const renderTPINInput = (isRetype: boolean) => {
    const input_JSX: JSX.Element[] = [];

    let curr_index = 0;
    let max_limit: number = TPIN_INPUTSIZE;

    //if retype tpin continue than
    if (isRetype) {
      curr_index = TPIN_INPUTSIZE;
      max_limit = TPIN_INPUTSIZE * 2;
    }

    for (let i = curr_index; i < max_limit; i++) {
      input_JSX.push(
        <TextInput
          // caretHidden={true}
          ref={inputRefs[i]}
          key={i}
          maxLength={1}
          value={!isRetype ? tpin[i] : confirmTpin[i - TPIN_INPUTSIZE]}
          keyboardType="numeric"
          placeholder="0"
          textAlign="center"
          multiline={true}
          placeholderTextColor={Colors.secondary_004}
          style={{
            width: wp(13.5),
            height: wp(15),
            borderWidth: wp(0.2),
            borderColor: Colors.secondary_005,
            borderRadius: wp(5),
            backgroundColor: Colors.secondary_001,
            color: Colors.secondary_002,
            textAlign: 'center',
            fontSize: textSize.medium_1x,
            fontFamily: FontsVariant.FigtreeRegular,
            marginLeft: i === 6 ? 0 : wp(2),
            right: wp(6),
          }}
          onKeyPress={({nativeEvent: {key}}) => {
            // update tpin
            !isRetype
              ? setTpin(
                  produce(draft => {
                    draft[i] = key === 'Backspace' ? '' : key;
                    return draft;
                  }),
                )
              : setConfirmTpin(
                  produce(draft => {
                    draft[i - TPIN_INPUTSIZE] = key === 'Backspace' ? '' : key;
                    return draft;
                  }),
                );

            //change focus of tpin
            if (key === 'Backspace') {
              inputRefs[i - 1]?.current?.focus();
            } else {
              inputRefs[i + 1]?.current?.focus();
            }
          }}
        />,
      );
    }
    return (
      <View
        style={{
          width: wp(60),
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingHorizontal: wp(5),
        }}>
        {input_JSX}
      </View>
    );
  };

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
    const code = tpin.join('');
    const isCodeComplete = code.length === TPIN_INPUTSIZE && !code.includes('');

    return (
      <Button
        isButtonDisabled={isPending}
        isButtonLoading={isPending}
        titleSize={getSize(SizeType.small_5x)}
        height={hp(6.9)}
        width={wp(90)}
        title={'Verify'}
        onPress={() => {
          // Example usage: verify or pass to mutation
          mutate({  
            session: sessionId.session,
            otp: Number(code) }); 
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
      {renderTPINInput(true)}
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
