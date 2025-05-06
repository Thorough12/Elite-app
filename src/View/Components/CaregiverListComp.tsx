/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-native/no-inline-styles */
import {FlatList, StyleSheet, TouchableOpacity, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import {useSize} from '../../Utils/useSize';
import {CaregiverData1} from './Const';
import {CustomImage} from './CustomImage';
import {images} from '../../Utils/ImagePath';
import {CustomText} from './CustomText';
import {FontsVariant} from '../../Utils/fontsVariant';
import {textSize} from '../../Utils/textSize';
import {BlankSpace} from './BlankSpace';
import {useNavigation} from '@react-navigation/native';
import {Screens} from '../../Adapter/Navigation/screenTypes';

const CaregiverListComp = () => {
  const {wp, hp} = useResponsive();
  const nav = useNavigation();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});
  return (
    <View style={{alignSelf: 'center'}}>
      <FlatList
      contentContainerStyle={{paddingBottom:hp(35)}}
        showsVerticalScrollIndicator={false}
        data={CaregiverData1}
        renderItem={({item}) => {
          return (
            <>
              <TouchableOpacity
                onPress={() => nav.navigate(Screens.CaregiverAboutDetails)}
                style={{
                  backgroundColor: Colors.secondary_007,
                  width: wp(90),
                  height: wp(35),
                  borderRadius: wp(5),
                  marginTop: hp(1),
                  borderWidth: wp(0.1),
                  borderColor: Colors.default_001,
                  elevation: 5,
                  shadowColor: Colors.default_001,
                }}>
                <View style={{flexDirection: 'row'}}>
                  <CustomImage
                    source={item.img}
                    resizeMode="contain"
                    height={wp(30)}
                    width={wp(30)}
                    style={{marginTop: hp(2)}}
                  />
                  <BlankSpace width={wp(2)} />
                  <CustomText
                    text={item.name}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.small_4x}
                    color={Colors.secondary_003}
                    style={{marginTop: hp(2)}}
                  />
                  <BlankSpace height={hp(2)} />
                  <View
                    style={{
                      backgroundColor: Colors.secondary_026,
                      width: wp(30),
                      height: wp(8.5),
                      marginTop: hp(6),
                      borderWidth: wp(0.4),
                      borderColor: Colors.secondary_027,
                      borderRadius: wp(5),
                      right: wp(18),
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <CustomText
                      text={item.expertise}
                      fontFamily={FontsVariant.FigtreeRegular}
                      fontSize={textSize.small_2x}
                      color={Colors.default_001}
                    />
                  </View>
                  <BlankSpace height={hp(2)} />
                  <CustomText
                    text={item.title}
                    fontFamily={FontsVariant.FigtreeRegular}
                    fontSize={textSize.small_2xl}
                    color={Colors.secondary_003}
                    style={{
                      marginTop: hp(11.5),
                      right: wp(48),
                      maxWidth: wp(50),
                    }}
                  />
                </View>
              </TouchableOpacity>
            </>
          );
        }}
      />
    </View>
  );
};

export default CaregiverListComp;
