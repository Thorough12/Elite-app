/* eslint-disable react-native/no-inline-styles */
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { JSX, useState } from 'react';
import Background from '../../Components/Background';
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import CommonHeader from '../../Components/CommonHeader';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { BlankSpace } from '../../Components/BlankSpace';
import { SupportData } from '../../Components/Const';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { useDimensions } from '../../../Hooks/responsive';
import { ScrollView } from 'react-native-gesture-handler';
import { WWAnimatedView } from '../../Components/atoms';

type Props = NativeStackScreenProps<ScreenParamList, Screens.Support>;
const Support = ({ navigation }: Props): JSX.Element => {
  const { wp, hp } = useResponsive();
  const { scaleSize, scaleVerticalSize, scaleFont, scaleWidth } = useDimensions();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return <WWAnimatedView type="zoomIn" duration={400} delay={100}><CommonHeader title={translate(lngKey.Support1)} isBack={true} /></WWAnimatedView>;
  };
  const renderTitle = () => {
    return (
      <View style={{ paddingHorizontal: wp(5) }}>
        <WWAnimatedView type="slideScale" duration={300} delay={0}>
          <CustomText
            text={translate(lngKey.Helpwithqueries)}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={getResponsiveValue(textSize.small_4x, textSize.small_4x, textSize.small_4x, textSize.small_2xl)}
            color={Colors.secondary_003}
          />
        </WWAnimatedView>
      </View>
    );
  };

  // const renderListItem = (): React.JSX.Element => {
  //   return (
  //     <View
  //       style={{
  //         backgroundColor: Colors.secondary_001,
  //         width: wp(90),
  //         // height: wp(70),
  //         borderRadius: wp(5),
  //         borderWidth: wp(0.3),
  //         borderColor: Colors.secondary_017,
  //         alignSelf: 'center',
  //         elevation: 2,
  //         shadowColor: Colors.secondary_009,
  //         shadowOffset: { width: 0, height: 1 },
  //         shadowOpacity: 0.25,
  //         shadowRadius: 2,
  //       }}>
  //       <View
  //         style={{
  //           flexDirection: 'row',
  //           paddingHorizontal: wp(5),
  //           marginTop: hp(2),
  //           alignItems: 'center',
  //         }}>
  //         <CustomImage
  //           source={images.question}
  //           resizeMode="contain"
  //           height={wp(8)}
  //           width={wp(8)}
  //         />
  //         <BlankSpace width={wp(3)} />
  //         <CustomText
  //           text={translate(lngKey.TermsConditions)}
  //           fontFamily={FontsVariant.FigtreeRegular}
  //           fontSize={textSize.small_4x}
  //           color={Colors.secondary_003}
  //         />
  //         <TouchableOpacity
  //           onPress={() => navigation.navigate(Screens.TermsAndCondition)}
  //           style={{
  //             backgroundColor: Colors.secondary_007,
  //             borderRadius: wp(50),
  //             height: wp(10),
  //             width: wp(10),
  //             alignItems: 'center',
  //             justifyContent: 'center',
  //             position: 'absolute',
  //             right: wp(4),
  //             borderWidth: wp(0.2),
  //             borderColor: Colors.default_001,
  //           }}>
  //           <CustomImage
  //             source={images.sidearrow}
  //             resizeMode="contain"
  //             height={wp(4.5)}
  //             width={wp(4.5)}
  //           />
  //         </TouchableOpacity>
  //       </View>
  //       <BlankSpace height={hp(2.5)} />

  //       <BlankSpace
  //         height={wp(0.3)}
  //         backgroundColor={Colors.secondary_018}
  //         width={wp(90)}
  //       />
  //       {/* <BlankSpace height={hp(3)}/> */}
  //       <View
  //         style={{
  //           flexDirection: 'row',
  //           paddingHorizontal: wp(5),
  //           marginTop: hp(2),
  //           alignItems: 'center',
  //         }}>
  //         <CustomImage
  //           source={images.privacyshield}
  //           resizeMode="contain"
  //           height={wp(8)}
  //           width={wp(8)}
  //         />
  //         <BlankSpace width={wp(3)} />
  //         <CustomText
  //           text={translate(lngKey.PrivacyPolicy)}
  //           fontFamily={FontsVariant.FigtreeRegular}
  //           fontSize={textSize.small_4x}
  //           color={Colors.secondary_003}
  //         />
  //         <TouchableOpacity
  //           onPress={() => navigation.navigate(Screens.PrivacyPolicy)}
  //           style={{
  //             backgroundColor: Colors.secondary_007,
  //             borderRadius: wp(50),
  //             height: wp(10),
  //             width: wp(10),
  //             alignItems: 'center',
  //             justifyContent: 'center',
  //             position: 'absolute',
  //             right: wp(4),
  //             borderWidth: wp(0.2),
  //             borderColor: Colors.default_001,
  //           }}>
  //           <CustomImage
  //             source={images.sidearrow}
  //             resizeMode="contain"
  //             height={wp(4.5)}
  //             width={wp(4.5)}
  //           />
  //         </TouchableOpacity>
  //       </View>

  //       <BlankSpace height={hp(2.5)} />
  //       <BlankSpace
  //         height={wp(0.3)}
  //         backgroundColor={Colors.secondary_018}
  //         width={wp(90)}
  //       />

  //       <View
  //         style={{
  //           flexDirection: 'row',
  //           paddingHorizontal: wp(5),
  //           marginTop: hp(2),
  //           alignItems: 'center',
  //         }}>
  //         <CustomImage
  //           source={images.questionhelp}
  //           resizeMode="contain"
  //           height={wp(8)}
  //           width={wp(8)}
  //         />
  //         <BlankSpace width={wp(3)} />
  //         <CustomText
  //           text={translate(lngKey.Help)}
  //           fontFamily={FontsVariant.FigtreeRegular}
  //           fontSize={textSize.small_4x}
  //           color={Colors.secondary_003}
  //         />
  //         <TouchableOpacity
  //           onPress={() => navigation.navigate(Screens.Help)}
  //           style={{
  //             backgroundColor: Colors.secondary_007,
  //             borderRadius: wp(50),
  //             height: wp(10),
  //             width: wp(10),
  //             alignItems: 'center',
  //             justifyContent: 'center',
  //             position: 'absolute',
  //             right: wp(4),
  //             borderWidth: wp(0.2),
  //             borderColor: Colors.default_001,
  //           }}>
  //           <CustomImage
  //             source={images.sidearrow}
  //             resizeMode="contain"
  //             height={wp(4.5)}
  //             width={wp(4.5)}
  //           />
  //         </TouchableOpacity>
  //       </View>
  //       <BlankSpace height={hp(2.5)} />
  //     </View>
  //   );
  // };


  const renderListItem = (): React.JSX.Element => {

    const containerWidth = scaleWidth(90);

    const containerBorderRadius = getResponsiveValue(
      scaleSize(20),  // phone portrait
      scaleSize(18),  // phone landscape
      scaleSize(24),  // tablet portrait
      // scaleSize(22)   // tablet landscape
      scaleSize(12)   // tablet landscape
    );

    const containerBorderWidth = getOrientationValue(
      scaleSize(0.3),
      scaleSize(0.4)
    );

    const containerElevation = 2;

    // Responsive values for menu items
    const itemPaddingHorizontal = getResponsiveValue(
      scaleSize(20),  // phone portrait
      scaleSize(24),  // phone landscape
      scaleSize(28),  // tablet portrait
      // scaleSize(32)   // tablet landscape
      scaleSize(20)   // tablet landscape
    );

    const itemMarginTop = getOrientationValue(
      scaleVerticalSize(20),  // portrait
      scaleVerticalSize(16)   // landscape
    );

    const iconSize = getResponsiveValue(
      scaleSize(32),  // phone portrait
      scaleSize(36),  // phone landscape
      scaleSize(40),  // tablet portrait
      // scaleSize(44)   // tablet landscape
      scaleSize(20)
    );

    const iconSpacing = getResponsiveValue(
      scaleSize(12),  // phone portrait
      scaleSize(14),  // phone landscape
      scaleSize(16),  // tablet portrait
      scaleSize(18)   // tablet landscape
    );

    const textFontSize = getResponsiveValue(
      textSize.small_4x,
      textSize.small_2xl,
      textSize.small_3xl,
      textSize.small_2x
    );

    // Responsive button values
    const buttonSize = getResponsiveValue(
      scaleSize(40),  // phone portrait
      scaleSize(25),  // phone landscape
      scaleSize(40),  // tablet portrait
      scaleSize(18)   // tablet landscape
      // scaleSize(25)   // tablet landscape
    );

    const buttonBorderRadius = getResponsiveValue(
      scaleSize(50),  // phone portrait
      scaleSize(50),  // phone landscape
      scaleSize(50),  // tablet portrait
      scaleSize(50)   // tablet landscape
    );

    const buttonBorderWidth = getOrientationValue(
      scaleSize(0.2),  // portrait
      scaleSize(0.3)   // landscape
    );

    const buttonRight = getResponsiveValue(
      scaleSize(16),  // phone portrait
      scaleSize(20),  // phone landscape
      scaleSize(24),  // tablet portrait
      scaleSize(28)   // tablet landscape
    );

    const arrowIconSize = getResponsiveValue(
      scaleSize(18),  // phone portrait
      scaleSize(12),  // phone landscape
      scaleSize(16),  // tablet portrait
      scaleSize(10)   // tablet landscape
    );

    // Responsive spacing
    const itemBottomSpacing = getOrientationValue(
      scaleVerticalSize(25),  // portrait
      scaleVerticalSize(20)   // landscape
    );

    const dividerHeight = getOrientationValue(
      scaleSize(0.3),  // portrait
      scaleSize(0.4)   // landscape
    );

    // Menu items configuration
    const menuItems = [
      {
        icon: images.question,
        text: translate(lngKey.TermsConditions),
        screen: Screens.TermsAndCondition,
      },
      {
        icon: images.privacyshield,
        text: translate(lngKey.PrivacyPolicy),
        screen: Screens.PrivacyPolicy,
      },
      {
        icon: images.questionhelp,
        text: translate(lngKey.Help),
        screen: Screens.Help,
      },
    ];

    return (
      <View
        style={{
          backgroundColor: Colors.secondary_001,
          width: containerWidth,
          borderRadius: containerBorderRadius,
          borderWidth: containerBorderWidth,
          borderColor: Colors.secondary_017,
          alignSelf: 'center',
          elevation: containerElevation,
          shadowColor: Colors.secondary_009,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.25,
          shadowRadius: 2,
        }}>
        {menuItems.map((item, index) => (
          <React.Fragment key={index}>
            <WWAnimatedView type="slideScale" duration={200} delay={(index + 1) * 50}>
              <View
                style={{
                  flexDirection: 'row',
                  paddingHorizontal: itemPaddingHorizontal,
                  marginTop: itemMarginTop,
                  alignItems: 'center',
                }}>
                <CustomImage
                  source={item.icon}
                  resizeMode="contain"
                  height={iconSize}
                  width={iconSize}
                />
                <BlankSpace width={iconSpacing} />
                <CustomText
                  text={item.text}
                  fontFamily={FontsVariant.FigtreeRegular}
                  fontSize={textFontSize}
                  color={Colors.secondary_003}
                />
                <TouchableOpacity
                  onPress={() => navigation.navigate(item.screen)}
                  style={{
                    backgroundColor: Colors.secondary_007,
                    borderRadius: buttonBorderRadius,
                    height: buttonSize,
                    width: buttonSize,
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'absolute',
                    right: buttonRight,
                    borderWidth: buttonBorderWidth,
                    borderColor: Colors.default_001,
                  }}>
                  <CustomImage
                    source={images.sidearrow}
                    resizeMode="contain"
                    height={arrowIconSize}
                    width={arrowIconSize}
                  />
                </TouchableOpacity>
              </View>
            </WWAnimatedView>
            <BlankSpace height={itemBottomSpacing} />

            {index < menuItems.length - 1 && (
              <BlankSpace
                height={dividerHeight}
                backgroundColor={Colors.secondary_018}
                width={containerWidth}
              />
            )}
          </React.Fragment>
        ))}
      </View>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: getOrientationValue(hp(8), wp(8)) }}>
        {renderHeader()}
        <BlankSpace height={hp(4)} />
        {renderTitle()}
        <BlankSpace height={hp(3)} />
        {renderListItem()}
      </ScrollView>
    </Background>
  );
};

export default Support;
