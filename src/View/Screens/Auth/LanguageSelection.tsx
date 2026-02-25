import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import React, { JSX, useState } from 'react';
import Background from '../../Components/Background';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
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
import LanguageSelectComp from '../../Components/LanguageSelectComp';
import { Button, ButtonVariant } from '../../Components/Button';
import { errorTypes, LanguageType } from '../../../Types/types';
import { lngKey } from '../../../i18n/lngKey';
import { useTranslation } from 'react-i18next';
import { useTranslate } from '../../../i18n/useTranslate';
import { useAppDispatch } from '../../../Adapter/Redux/Store/useAppDispatch';
import { setLanguage, AuthSlice, setUser } from '../../../Model/Auth/authSlice';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../../../Adapter/AsyncStorage/AsyncStorageController';
import CommonHeader from '../../Components/CommonHeader';
import i18n from '../../../i18n/config';
import { useMutation } from '@tanstack/react-query';
import { END_POINTS } from '../../../Utils/constants';
import { apiServices } from '../../../Adapter/Axios/axiosService';
import { ToastMessage } from '../../../Adapter/Alert/ToastMessage';
import { ErrorMethods } from '../../../Utils/ErrorHandler';
import { colorLog } from '../../../Utils/colorLog';
import { t } from 'i18next';
import { useDimensions } from '../../../Hooks/responsive';
import { WWAnimatedView } from '../../Components/atoms';

type Props = NativeStackScreenProps<ScreenParamList, Screens.LanguageSelection>;
const LanguageSelection = ({ navigation }: Props): JSX.Element => {
  const { translate, changeLanguage } = useTranslate();
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { isTablet, isPortrait } = useDimensions();
  const { getSize } = useSize();
  const styles = StyleSheet.create({});
  const dispatch = useAppDispatch();

  const language: LanguageType = useAppSelector(
    state => state.AuthSlice.LANGUAGE,
  );
  const token = useAppSelector(state => state.AuthSlice.TOKEN);
  const userDetails = useAppSelector(state => state.AuthSlice.USER);

  const setSelectedLanguage = async (item: LanguageType) => {
    console.log('select language', item);
    const lng = {
      language: item.language,
      value: item.value,
    };
    // await AsyncStorageController.SET_DATA(PersistanceStorageKey.LANGUAGE, lng);
    dispatch(setLanguage(lng));
    // i18n.changeLanguage(lng.value)
    console.log('change language to', lng.value);
  };

  const {
    mutateAsync: mutedLanguageChange, // this returns a Promise
    isPending: isPendingLanguageChange,
  } = useMutation({
    mutationKey: [END_POINTS.CHANGE_LANGUAGE],
    mutationFn: async ({ body }: { body: { language: string } }): Promise<any> => {
      console.log('Language in body:', body.language);
      console.log('Request body:', body);
      return await apiServices.patchCall(
        END_POINTS.CHANGE_LANGUAGE,
        body,
        {},
        {
          Authorization: `Bearer ${token}`,
        },
      );
    },
    onSuccess: async (data: any) => {
      colorLog.green(data?.data);
      ToastMessage.TOAST_LONG_BOTTOM(t(lngKey.ChangeLanguage));

      await AsyncStorageController.SET_DATA(
        PersistanceStorageKey.LANGUAGE,
        language,
      );
      i18n.changeLanguage(language.value);
      dispatch(setUser({ ...userDetails, language: language.value }));
      navigation.goBack();
    },
    onError: (error: errorTypes) => {
      ErrorMethods.errorHandler(error);
      console.error('Schedule accept or reject failed', error);
    },
  });

  const renderTitle = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={400} delay={100}>
        <View style={{
          paddingHorizontal: wp(5),
          paddingTop: getResponsiveValue(hp(1), hp(4), hp(2), hp(2))
        }}>
          <CustomText
            text={translate(lngKey.selectLanguage)}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={getResponsiveValue(textSize.extraLarge_1x, textSize.small_5x, textSize.large_3x, textSize.medium_2x)}
            color={Colors.secondary_006}

          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={getOrientationValue(translate(lngKey.pleaseChooseYourPreferred), translate(lngKey.pleaseChooseYourPreferredOneLine))}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={getResponsiveValue(textSize.small_5xl, textSize.small_1xl, textSize.small_4x, textSize.small_1xl)}
            // fontSize={isPortrait ? textSize.small_3x : textSize.small_4x}
            color={Colors.secondary_003}
          />
          <BlankSpace height={hp(1)} />
        </View>
      </WWAnimatedView>
    );
  };

  const renderButton = () => {
    return (
      <WWAnimatedView type="zoomIn" delay={300}>
        <View style={{ paddingHorizontal: wp(5) }}>
          <Button
            isButtonDisabled={language.value == '' && language.language == ''}
            titleSize={getResponsiveValue(
              SizeType.small_5x,
              SizeType.medium_2x,
              SizeType.medium_4x,
              SizeType.medium_5x
            )}
            height={getResponsiveValue(hp(6.9), hp(13), hp(6.9), hp(10))}
            width={wp(90)}
            title={translate(lngKey.Continue)}
            onPress={async () => {
              await AsyncStorageController.SET_DATA(
                PersistanceStorageKey.LANGUAGE,
                language,
              );
              i18n.changeLanguage(language.value);
              navigation.replace(Screens.SignUp);
            }}
            variant={ButtonVariant.defaultBackground}
          />
        </View>
      </WWAnimatedView>
    );
  };

  const renderButtonForChange = () => {
    return (
      <WWAnimatedView type="zoomIn" delay={300}>
        <View style={{ paddingHorizontal: wp(5) }}>
          <Button
            isButtonDisabled={language.value == '' && language.language == ''}
            titleSize={isPortrait ? getSize(SizeType.small_5x) : getSize(SizeType.medium_2x)}
            height={hp(6.9)}
            width={wp(90)}
            title={translate(lngKey.saveChange)}
            onPress={() =>
              mutedLanguageChange({ body: { language: language.value } })
            }
            variant={ButtonVariant.defaultBackground}
          />
        </View>
      </WWAnimatedView>
    );
  };

  return (
    <Background isFullWidthEnabled={true} isFullHeightEnabled>
      <StatusBar
        backgroundColor={Colors.secondary_001}
        barStyle="dark-content"
      />
      {token != '' && (
        <WWAnimatedView type="zoomIn" duration={400} delay={100}>
          <CommonHeader title={translate(lngKey.ChangeLanguage)} isBack={true} />
        </WWAnimatedView>
      )}
      <BlankSpace height={hp(4)} />
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: hp(5) }}>
        {token == '' && renderTitle()}
        <LanguageSelectComp
          onPress={(item: LanguageType) => setSelectedLanguage(item)}
        />
      </ScrollView>
      {token == '' ? renderButton() : renderButtonForChange()}
      <BlankSpace height={hp(2)} />
    </Background>
  );
};

export default LanguageSelection;
