import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {useSize} from '../../../Utils/useSize';
import Background from '../../Components/Background';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import CommonHeader from '../../Components/CommonHeader';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {BlankSpace} from '../../Components/BlankSpace';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

type Props = NativeStackScreenProps<ScreenParamList, Screens.TermsAndCondition>;
const TermsAndCondition = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {translate} = useTranslate();
  const {getSize} = useSize();

  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return <CommonHeader title={translate(lngKey.TermsConditions)} isBack={true} />;
  };

  const renderBody = () => {
    return (
      <>
        <CustomText
          style={{maxWidth: wp(90), textAlign: 'center', alignSelf: 'center'}}
          text={translate(lngKey.Lorem)}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_3x}
          color={Colors.secondary_004}
        />
        <BlankSpace height={hp(2)} />
        <CustomText
          style={{maxWidth: wp(90), textAlign: 'center', alignSelf: 'center'}}
          text={translate(lngKey.Lorem)}
          fontFamily={FontsVariant.FigtreeRegular}
          fontSize={textSize.small_3x}
          color={Colors.secondary_004}
        />
      </>
    );
  };
  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(6)} />
      {renderBody()}
    </Background>
  );
};

export default TermsAndCondition;
