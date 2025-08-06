import {
  Keyboard,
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
import {
  SigninUserResponseType,
  UserType,
  verifyUserBody,
} from '../../../Types/AuthTypes';
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {
  AuthSlice,
  setRefreshToken,
  setToken,
  setUser,
} from '../../../Model/Auth/authSlice';
import {TPinInput} from '../../Components/TPinInput';
import {useAppDispatch} from '../../../Adapter/Redux/Store/useAppDispatch';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../../../Adapter/AsyncStorage/AsyncStorageController';
import {
  getAndSetFcmToken,
  isCaregiver,
  setTokenLocalStorage,
} from '../../../Utils/utilsMethods';
import {useFetchUserProfile} from '../../../Utils/apiCommonMethods';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Verification>;
const Verification = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const {translate} = useTranslate();

  const dispatch = useAppDispatch();

  const sessionId = useAppSelector(state => state.AuthSlice.SESSION_ID);
  const [pin, setPin] = useState('');

  const renderTitle = () => {
    return (
      <>
        <View>
          <CustomText
            text={translate(lngKey.Enternverificationcode)}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={translate(lngKey.Noworrieswellsend)}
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
        isButtonDisabled={isPending || isFetchingUser}
        isButtonLoading={isPending || isFetchingUser}
        titleSize={getSize(SizeType.small_5x)}
        height={hp(6.9)}
        width={wp(90)}
        title={translate(lngKey.Verify)}
        onPress={() => {
          Keyboard.dismiss();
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
    onSuccess: async (data: SigninUserResponseType) => {
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      colorLog.green(data.data);
      const {refresh_token, access_token} = data.data;

      AsyncStorageController.SET_DATA(
        PersistanceStorageKey.REMEMBER_ME,
        'true',
      );

      setTokenLocalStorage({
        refresh_token: refresh_token,
        access_token: access_token,
      });

      //Set details to reducer
      dispatch(setToken(access_token));
      dispatch(setRefreshToken(refresh_token));

      //Fetch user
      fetchUserProfile(access_token);
      //get and set fcm token
      getAndSetFcmToken(access_token);
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
    },
  });

  const {mutate: fetchUserProfile, isPending: isFetchingUser} =
    useFetchUserProfile(async (userDetails: UserType) => {
      isCaregiver(userDetails?.role)
        ? navigation.reset({
            index: 0,
            routes: [{name: Screens.CaregiverBottomTab}],
          })
        : navigation.reset({
            index: 0,
            routes: [{name: Screens.TabScreen}],
          });
    });

  return (
    <Background>
      <BlankSpace height={hp(8)} />
      {renderTitle()}
      <BlankSpace height={hp(5)} />
      <CustomText
        text={translate(lngKey.Verificationcode)}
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
          text={translate(lngKey.Backtosignin)}
          fontFamily={FontsVariant.FigtreeRegular}
          color={Colors.secondary_003}
          fontSize={textSize.small_4x}
        />
      </TouchableOpacity>
    </Background>
  );
};

export default Verification;
