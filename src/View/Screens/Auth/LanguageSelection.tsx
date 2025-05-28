import {ScrollView, StatusBar, StyleSheet, Text, View} from 'react-native';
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
import LanguageSelectComp from '../../Components/LanguageSelectComp';
import {Button, ButtonVariant} from '../../Components/Button';
import {LanguageType} from '../../../Model/Types/types';
import {lngKey} from '../../../i18n/lngKey';
import {useTranslation} from 'react-i18next';
import {useTranslate} from '../../../i18n/useTranslate';
import {useAppDispatch} from '../../../Adapter/Redux/Store/useAppDispatch';
import {setLanguage, AuthSlice} from '../../../Model/Auth/authSlice';
import {useAppSelector} from '../../../Adapter/Redux/Store/useAppSelector';
import {
  AsyncStorageController,
  PersistanceStorageKey,
} from '../../../Adapter/AsyncStorage/AsyncStorageController';
import CommonHeader from '../../Components/CommonHeader';

type Props = NativeStackScreenProps<ScreenParamList, Screens.LanguageSelection>;
const LanguageSelection = ({navigation}: Props): JSX.Element => {
  const {translate, changeLanguage} = useTranslate();
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});
  const dispatch = useAppDispatch();

  const language: LanguageType = useAppSelector(
    state => state.AuthSlice.LANGUAGE,
  );
  const token = useAppSelector(state => state.AuthSlice.TOKEN);

  const setSelectedLanguage = async (item: LanguageType) => {
    const lng = {
      language: item.language,
      value: item.value,
    };
    await AsyncStorageController.SET_DATA(PersistanceStorageKey.LANGUAGE, lng);
    dispatch(setLanguage(lng));
  };
  const renderTitle = () => {
    return (
      <>
        <View style={{paddingHorizontal: wp(5)}}>
          <CustomText
            text={translate(lngKey.selectLanguage)}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={translate(lngKey.pleaseChooseYourPreferred)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_003}
          />
          <BlankSpace height={hp(1)} />
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <View style={{paddingHorizontal: wp(5)}}>
        <Button
          isButtonDisabled={language.value == '' && language.language == ''}
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          title={translate(lngKey.Continue)}
          onPress={() => navigation.replace(Screens.SignUp)}
          variant={ButtonVariant.defaultBackground}
        />
      </View>
    );
  };

  const renderButtonForChange = () => {
    return (
      <View style={{paddingHorizontal: wp(5)}}>
        <Button
          isButtonDisabled={language.value == '' && language.language == ''}
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          title={translate(lngKey.saveChange)}
          onPress={() =>{navigation.goBack()}}
          variant={ButtonVariant.defaultBackground}
        />
      </View>
    );
  };

  return (
    <Background isFullWidthEnabled={true} isFullHeightEnabled>
      <StatusBar
        backgroundColor={Colors.secondary_001}
        barStyle="dark-content"
      />
      {token != '' && <CommonHeader title={'Change language'} isBack={true} />}
      <BlankSpace height={hp(4)} />
      <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>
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
