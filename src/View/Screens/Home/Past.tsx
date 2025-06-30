import { FlatList, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { useColor } from '../../../Model/Color/useColor';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useSize } from '../../../Utils/useSize';
import { PastAppointmentData } from '../../Components/Const';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomText } from '../../Components/CustomText';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';

const Past = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();

  const styles = StyleSheet.create({});

  return (
    <View>
      <FlatList
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: hp(45) }}
        data={PastAppointmentData}
        renderItem={({ item }) => {
          return (
            <>
              {/* <CustomText text={'Recent Complete Service'}/> */}
              <View
                style={{
                  width: wp(90),
                  height: wp(50),
                  backgroundColor: '#F4EEFD',
                  borderRadius: wp(5),
                  marginTop: hp(3),
                  borderWidth: wp(0.1),
                  borderColor: Colors.default_001,
                }}>
                {(item.isCompleted || item.isCancel) && (
                  <View
                    style={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      backgroundColor: item.isCompleted ? '#4CAF50' : '#F44336',
                      paddingHorizontal: wp(4),
                      paddingVertical: hp(0.5),
                      borderTopRightRadius: wp(5),
                      borderBottomLeftRadius: wp(5),
                      zIndex: 1,
                    }}>
                    <CustomText
                      text={item.isCompleted ? 'Completed' : 'Cancel'}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={textSize.small_2x}
                      color={'white'}
                    />
                  </View>
                )}

                <View style={{ flexDirection: 'row' }}>
                  <View
                    style={{
                      borderRadius: wp(50),
                      height: wp(10),
                      width: wp(10),
                      marginTop: hp(2),
                      marginLeft: wp(5),
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <CustomImage
                      source={item.icon}
                      resizeMode="contain"
                      height={wp(9)}
                      width={wp(9)}
                      style={{ borderRadius: wp(50) }}
                    />
                  </View>
                  <BlankSpace width={wp(3)} />
                  <CustomText
                    text={item.name}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.small_4x}
                    color={Colors.secondary_003}
                    style={{ marginTop: hp(2) }}
                  />
                </View>
                <CustomText
                  text={'Home Health Aide'}
                  fontFamily={FontsVariant.FigtreeRegular}
                  fontSize={textSize.small_2xl}
                  color={Colors.secondary_003}
                  style={{ bottom: hp(2), marginLeft: wp(18) }}
                />

                <View
                  style={{
                    width: wp(85),
                    alignSelf: 'center',
                    height: wp(20),
                    borderRadius: wp(4),
                    backgroundColor: '#F1EAFD',
                  }}>
                  <View style={{ flexDirection: 'row' }}>
                    <CustomText
                      text={'Start Treatment'}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={textSize.small_2x}
                      color={Colors.secondary_003}
                      style={{ paddingHorizontal: wp(5), marginTop: hp(2) }}
                    />
                    <BlankSpace width={wp(5)} />
                    <CustomText
                      text={'End Treatment'}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={textSize.small_2x}
                      color={Colors.secondary_003}
                      style={{ paddingHorizontal: wp(10), marginTop: hp(2) }}
                    />
                  </View>
                  <BlankSpace height={hp(2)} />
                  <View style={{ flexDirection: 'row' }}>
                    <CustomImage
                      source={images.whitecalender}
                      // tintColor={Colors.default_001}
                      resizeMode="contain"
                      height={wp(5.5)}
                      width={wp(5.5)}
                      style={{ marginLeft: wp(8), marginBottom: hp(2) }}
                    />
                    <BlankSpace width={wp(6)} />
                    <CustomText
                      text={item.startdate}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={textSize.small_4x}
                      color={Colors.secondary_004}
                      style={{ bottom: hp(0.5) }}
                    />
                    <View
                      style={{
                        backgroundColor: Colors.secondary_004,
                        height: wp(0.5),
                        width: wp(3),
                        marginLeft: wp(3),
                      }}
                    />
                    <BlankSpace width={wp(5)} />
                    <CustomImage
                      source={images.whitecalender}
                      // tintColor={Colors.default_001}
                      resizeMode="contain"
                      height={wp(5.5)}
                      width={wp(5.5)}
                      style={{ marginBottom: hp(2), paddingHorizontal: wp(4) }}
                    />
                    <BlankSpace width={wp(7)} />
                    <CustomText
                      text={item.enddate}
                      fontFamily={FontsVariant.FigtreeSemiBold}
                      fontSize={textSize.small_4x}
                      color={Colors.secondary_004}
                      style={{ bottom: hp(0.5), right: wp(7) }}
                    />
                  </View>
                </View>
                <BlankSpace height={hp(1.5)} />
                <View style={{ flexDirection: 'row', paddingHorizontal: wp(5) }}>
                  <CustomText
                    text={'Service Type: '}
                    fontFamily={FontsVariant.FigtreeRegular}
                    fontSize={textSize.small_4x}
                    color={Colors.secondary_003}
                  />
                  <BlankSpace width={wp(2)} />
                  <CustomText
                    text={item.servicetype}
                    fontFamily={FontsVariant.FigtreeSemiBold}
                    fontSize={textSize.small_4x}
                    color={Colors.secondary_003}
                  />
                </View>
              </View>
            </>
          );
        }}
      />
    </View>
  );
};

export default Past;
