import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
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

type Props = NativeStackScreenProps<ScreenParamList, Screens.LanguageSelection>;
const LanguageSelection = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderTitle = () => {
    return (
      <>
        <View style={{paddingHorizontal: wp(5)}}>
          <CustomText
            text={'Select language'}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.extraLarge_1x}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text={
              'Please choose your preferred language for\na personalized experience.'
            }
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
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6.9)}
          width={wp(90)}
          title={'Continue'}
          onPress={() => navigation.navigate(Screens.Welcome)}
          variant={ButtonVariant.defaultBackground}
        />
      </View>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      <BlankSpace height={hp(8)} />
      {renderTitle()}
      <LanguageSelectComp />
      {renderButton()}
      <BlankSpace height={hp(2)} />
    </Background>
  );
};

export default LanguageSelection;
