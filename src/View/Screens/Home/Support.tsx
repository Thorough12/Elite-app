/* eslint-disable react-native/no-inline-styles */
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import Background from '../../Components/Background';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {useSize} from '../../../Utils/useSize';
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
import {SupportData} from '../../Components/Const';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';
import {useTranslate} from '../../../i18n/useTranslate';
import {lngKey} from '../../../i18n/lngKey';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Support>;
const Support = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {translate} = useTranslate();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return <CommonHeader title={translate(lngKey.Support1)} isBack={true} />;
  };
  const renderTitle = () => {
    return (
      <View style={{paddingHorizontal: wp(5)}}>
        <CustomText
          text={translate(lngKey.Helpwithqueries)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          fontSize={textSize.small_4x}
          color={Colors.secondary_003}
        />
      </View>
    );
  };

  const renderListItem = () => {
    return (
      <View
        style={{
          backgroundColor: Colors.secondary_001,
          width: wp(90),
          // height: wp(70),
          borderRadius: wp(5),
          borderWidth: wp(0.3),
          borderColor: Colors.secondary_017,
          alignSelf: 'center',
          elevation: 2,
          shadowColor: Colors.secondary_009,
          shadowOffset: {width: 0, height: 1},
          shadowOpacity: 0.25,
          shadowRadius: 2,
        }}>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: wp(5),
            marginTop: hp(2),
            alignItems: 'center',
          }}>
          <CustomImage
            source={images.question}
            resizeMode="contain"
            height={wp(8)}
            width={wp(8)}
          />
          <BlankSpace width={wp(3)} />
          <CustomText
            text={translate(lngKey.TermsConditions)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
          />
          <TouchableOpacity
            onPress={() => navigation.navigate(Screens.TermsAndCondition)}
            style={{
              backgroundColor: Colors.secondary_007,
              borderRadius: wp(50),
              height: wp(10),
              width: wp(10),
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              right: wp(4),
              borderWidth: wp(0.2),
              borderColor: Colors.default_001,
            }}>
            <CustomImage
              source={images.sidearrow}
              resizeMode="contain"
              height={wp(4.5)}
              width={wp(4.5)}
            />
          </TouchableOpacity>
        </View>
        <BlankSpace height={hp(2.5)} />
        {/* <BlankSpace
          height={wp(0.3)}
          backgroundColor={Colors.secondary_018}
          width={wp(90)}
        /> */}
        {/* <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: wp(5),
            marginTop: hp(2),
            alignItems: 'center',
          }}>
          <CustomImage
            source={images.chat}
            resizeMode="contain"
            height={wp(8)}
            width={wp(8)}
          />
          <BlankSpace width={wp(3)} />
          <CustomText
            text={translate(lngKey.Contactwithus)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
          />
          <TouchableOpacity
            onPress={() => navigation.navigate(Screens.Chat)}
            style={{
              backgroundColor: Colors.secondary_007,
              borderRadius: wp(50),
              height: wp(10),
              width: wp(10),
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              right: wp(4),
              borderWidth: wp(0.2),
              borderColor: Colors.default_001,
            }}>
            <CustomImage
              source={images.sidearrow}
              resizeMode="contain"
              height={wp(4.5)}
              width={wp(4.5)}
            />
          </TouchableOpacity>
        </View>
        <BlankSpace height={hp(2.5)} /> */}
        <BlankSpace
          height={wp(0.3)}
          backgroundColor={Colors.secondary_018}
          width={wp(90)}
        />
        {/* <BlankSpace height={hp(3)}/> */}
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: wp(5),
            marginTop: hp(2),
            alignItems: 'center',
          }}>
          <CustomImage
            source={images.privacyshield}
            resizeMode="contain"
            height={wp(8)}
            width={wp(8)}
          />
          <BlankSpace width={wp(3)} />
          <CustomText
            text={translate(lngKey.PrivacyPolicy)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
          />
          <TouchableOpacity
            onPress={() => navigation.navigate(Screens.PrivacyPolicy)}
            style={{
              backgroundColor: Colors.secondary_007,
              borderRadius: wp(50),
              height: wp(10),
              width: wp(10),
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              right: wp(4),
              borderWidth: wp(0.2),
              borderColor: Colors.default_001,
            }}>
            <CustomImage
              source={images.sidearrow}
              resizeMode="contain"
              height={wp(4.5)}
              width={wp(4.5)}
            />
          </TouchableOpacity>
        </View>

        <BlankSpace height={hp(2.5)} />
        <BlankSpace
          height={wp(0.3)}
          backgroundColor={Colors.secondary_018}
          width={wp(90)}
        />

        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: wp(5),
            marginTop: hp(2),
            alignItems: 'center',
          }}>
          <CustomImage
            source={images.questionhelp}
            resizeMode="contain"
            height={wp(8)}
            width={wp(8)}
          />
          <BlankSpace width={wp(3)} />
          <CustomText
            text={translate(lngKey.Help)}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
          />
          <TouchableOpacity
            onPress={() => navigation.navigate(Screens.Help)}
            style={{
              backgroundColor: Colors.secondary_007,
              borderRadius: wp(50),
              height: wp(10),
              width: wp(10),
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              right: wp(4),
              borderWidth: wp(0.2),
              borderColor: Colors.default_001,
            }}>
            <CustomImage
              source={images.sidearrow}
              resizeMode="contain"
              height={wp(4.5)}
              width={wp(4.5)}
            />
          </TouchableOpacity>
        </View>
        <BlankSpace height={hp(2.5)} />
      </View>
    );
  };
  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(4)} />
      {renderTitle()}
      <BlankSpace height={hp(3)} />
      {renderListItem()}
    </Background>
  );
};

export default Support;
