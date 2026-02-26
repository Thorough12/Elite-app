import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { createRef, useState } from 'react';
import Background from '../../Components/Background';
import { getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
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
import { produce } from 'immer';
import { Button, ButtonVariant } from '../../Components/Button';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { END_POINTS } from '../../../Utils/constants';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { useMutation } from '@tanstack/react-query';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { colorLog } from '../../../Utils/colorLog';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { errorTypes } from '../../../Types/types';
import {
  SigninUserResponseType,
  UserType,
  verifyUserBody,
} from '../../../Types/AuthTypes';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import {
  AuthSlice,
  setRefreshToken,
  setToken,
  setUser,
} from '../../../Model/Auth/authSlice';
import { TPinInput } from '../../Components/TPinInput';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../../../Adapter/AsyncStorage/AsyncStorageController';
import {
  getAndSetFcmToken,
  isCaregiver,
  setTokenLocalStorage,
} from '../../../Utils/utilsMethods';
import { useFetchUserProfile } from '../../../Utils/apiCommonMethods';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { ScrollView } from 'react-native-gesture-handler';
import { useDimensions } from '../../../Hooks/responsive';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Verification>;
const Verification = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const { isPortrait, scaleHeight, scaleWidth } = useDimensions();
  const Colors = useColor();
  const { getSize } = useSize();
  const { translate } = useTranslate();

  const dispatch = useAppDispatch();

  const sessionId = useAppSelector(state => state.AuthSlice.SESSION_ID);
  const [pin, setPin] = useState('');

  const renderTitle = () => {
    return (
      <>
        <View>
          <CustomText
            text={isPortrait ? translate(lngKey.Enternverificationcode) : translate(lngKey.EnternverificationcodeOneline)}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={getResponsiveValue(
              textSize.extraLarge_1x, // 📱 phone portrait
              textSize.large_2x,      // 📱 phone landscape
              textSize.large_5x, // 💻 tablet portrait
              textSize.large_3x  // 💻 tablet landscape
            )}
            color={Colors.secondary_006}
          />

          <BlankSpace height={hp(1)} />

          <CustomText
            text={translate(lngKey.Noworrieswellsend)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={getResponsiveValue(
              textSize.small_3x,   // 📱 phone portrait
              textSize.small_2x,   // 📱 phone landscape
              textSize.small_1x,  // 💻 tablet portrait
              textSize.small_1xl   // 💻 tablet landscape
            )}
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
        titleSize={getResponsiveValue(textSize.small_5x, textSize.small_5x, textSize.medium_5x, textSize.large_1x)}
        height={getResponsiveValue(scaleHeight(6.5), scaleWidth(6.5), scaleHeight(6.5), scaleWidth(6.5))}
        width={scaleWidth(90)}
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

  const { mutate, isPending } = useMutation({
    mutationKey: [END_POINTS.VERIFY_USER],
    mutationFn: async (body: verifyUserBody): Promise<any> => {
      return await apiServices.postCall(END_POINTS.VERIFY_USER, body);
    },
    onSuccess: async (data: SigninUserResponseType) => {
      ToastMessage.TOAST_LONG_BOTTOM(data?.message);
      colorLog.green(data.data);
      const { refresh_token, access_token } = data.data;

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

  const { mutate: fetchUserProfile, isPending: isFetchingUser } =
    useFetchUserProfile(async (userDetails: UserType) => {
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

  return (
    <Background styleFrmProp={{ width: wp(100) }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: wp(5), justifyContent: 'center' }}
        style={{ flex: 1, }} showsVerticalScrollIndicator={false}>
        <BlankSpace height={hp(8)} />
        {renderTitle()}
        <BlankSpace height={hp(5)} />
        <CustomText
          text={translate(lngKey.Verificationcode)}
          fontSize={getResponsiveValue(
            textSize.small_4x,   // phone portrait
            textSize.small_3x,   // phone landscape
            textSize.small_2x,  // tablet portrait
            textSize.small_1xl,  // tablet landscape
          )}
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
        <TouchableOpacity style={{ flexDirection: 'row', alignSelf: 'center', justifyContent: 'center' }}>
          <View>
            <CustomImage
              source={images.backicon}
              resizeMode="contain"
              height={getResponsiveValue(wp(5), hp(5), wp(5), hp(5))}
              width={getResponsiveValue(wp(5), hp(5), wp(5), hp(5))}
            />
          </View>
          <BlankSpace width={wp(2)} />
          <CustomText
            onPress={() => navigation.replace(Screens.SignIn)}
            text={translate(lngKey.Backtosignin)}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_003}
            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_3x, textSize.small_3xl, textSize.small_2xl)}
          />
        </TouchableOpacity>
      </ScrollView>
    </Background>
  );
};

export default Verification;
