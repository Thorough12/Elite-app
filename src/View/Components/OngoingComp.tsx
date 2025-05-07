import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {PropsWithChildren, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import {SizeType, useSize} from '../../Utils/useSize';
import {CustomImage} from './CustomImage';
import {images} from '../../Utils/ImagePath';
import {BlankSpace} from './BlankSpace';
import {CustomText} from './CustomText';
import {FontsVariant} from '../../Utils/fontsVariant';
import {textSize} from '../../Utils/textSize';
import {Button, ButtonVariant} from './Button';
import {AppointmentData} from './Const';
import {Screens} from '../../Adapter/Navigation/screenTypes';

type CareGiverServiceHistory = {
  islocation?: boolean;
};

const OngoingComp: React.FC<PropsWithChildren<CareGiverServiceHistory>> = ({
  islocation,
}) => {
  const navigation = useNavigation();
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const [showDetails, setShowDetails] = useState<boolean>(false);

  const renderCard = () => {
    return (
      <>
        <View
          style={{
            width: wp(90),
            height: islocation ? wp(75) : wp(70),
            backgroundColor: Colors.default_001,
            borderRadius: wp(5),
          }}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <View style={{flexDirection: 'row'}}>
              <View
                style={{
                  borderRadius: wp(50),
                  backgroundColor: Colors.secondary_001,
                  height: wp(10),
                  width: wp(10),
                  marginTop: hp(2),
                  marginLeft: wp(5),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <CustomImage
                  source={images.staticuser6}
                  resizeMode="contain"
                  height={wp(9)}
                  width={wp(9)}
                  style={{borderRadius: wp(50)}}
                />
              </View>
              <BlankSpace width={wp(3)} />
              <CustomText
                text={'Lucy Zain'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_001}
                style={{marginTop: hp(2)}}
              />
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate(Screens.AppointmentDetails)}
              style={{
                borderRadius: wp(50),
                height: wp(9),
                width: wp(9),
                backgroundColor: '#fff',
                borderWidth: wp(0.2),
                borderColor: Colors.secondary_043,
                marginTop: hp(1.8),
                marginRight: wp(3),
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <CustomImage
                source={images.rightarrow1}
                resizeMode="contain"
                height={wp(5)}
                width={wp(5)}
              />
            </TouchableOpacity>
          </View>

          <CustomText
            text={'Home Health Aide'}
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_2xl}
            color={Colors.secondary_001}
            style={{bottom: hp(2), marginLeft: wp(18)}}
          />

          <View
            style={{
              width: wp(80),
              alignSelf: 'center',
              height: wp(20),
              borderRadius: wp(4),
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
            }}>
            <View style={{flexDirection: 'row'}}>
              <CustomText
                text={'Start Treatment'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_001}
                style={{paddingHorizontal: wp(5), marginTop: hp(2)}}
              />
              <BlankSpace width={wp(5)} />
              <CustomText
                text={'End Treatment'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_001}
                style={{paddingHorizontal: wp(5), marginTop: hp(2)}}
              />
            </View>
            <BlankSpace height={hp(2)} />
            <View style={{flexDirection: 'row'}}>
              <CustomImage
                source={images.whitecalender}
                resizeMode="contain"
                height={wp(5.5)}
                width={wp(5.5)}
                style={{marginLeft: wp(8), marginBottom: hp(2)}}
              />
              <BlankSpace width={wp(6)} />
              <CustomText
                text={'8th Jan, 2025'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_001}
                style={{bottom: hp(0.5)}}
              />
              <View
                style={{
                  backgroundColor: Colors.secondary_001,
                  height: wp(0.5),
                  width: wp(5),
                  marginLeft: wp(3),
                }}
              />
              <BlankSpace width={wp(5)} />
              <CustomImage
                source={images.whitecalender}
                resizeMode="contain"
                height={wp(5.5)}
                width={wp(5.5)}
                style={{marginBottom: hp(2), marginRight: wp(5)}}
              />
              <BlankSpace width={wp(7)} />
              <CustomText
                text={'23rd Jan, 2025'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_001}
                style={{bottom: hp(0.5), right: wp(7)}}
              />
            </View>
          </View>

          <BlankSpace height={hp(2)} />
          {islocation ? (
            <>
              <View style={{flexDirection: 'row', paddingHorizontal: wp(5)}}>
                <CustomText
                  text={'Service Type: '}
                  fontFamily={FontsVariant.FigtreeRegular}
                  fontSize={textSize.small_4x}
                  color={Colors.secondary_001}
                />
                <CustomText
                  text={'Home Therapy'}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  fontSize={textSize.small_4x}
                  color={Colors.secondary_001}
                />
              </View>
              <BlankSpace height={hp(1)} />
              <View style={{flexDirection: 'row', paddingHorizontal: wp(5)}}>
                <CustomImage
                  source={images.whitelocation}
                  resizeMode="contain"
                  height={wp(5)}
                  width={wp(5)}
                />
                <BlankSpace width={wp(0.5)} />
                <CustomText
                  text={'Indore, Madhya pradesh'}
                  fontFamily={FontsVariant.FigtreeRegular}
                  fontSize={textSize.small_3x}
                  color={Colors.secondary_001}
                />
              </View>
            </>
          ) : (
            <View style={{flexDirection: 'row', paddingHorizontal: wp(5)}}>
              <CustomText
                text={'Service Type: '}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_4x}
                color={Colors.secondary_001}
              />
              <CustomText
                text={'Home Therapy'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_001}
              />
            </View>
          )}

          <BlankSpace height={hp(2)} />
          {islocation ? (
            <View style={{alignSelf: 'center'}}>
              <Button
                titleSize={getSize(SizeType.small_4x)}
                height={hp(6)}
                width={wp(85)}
                title={'Cancel'}
                onPress={() => console.log('test1')}
                variant={ButtonVariant.grayBackground}
              />
            </View>
          ) : (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: wp(3),
              }}>
              <Button
                titleSize={getSize(SizeType.small_4x)}
                height={hp(6)}
                width={wp(40)}
                title={'Cancel'}
                onPress={() => console.log('test1')}
                variant={ButtonVariant.grayBackground}
              />
              <BlankSpace width={wp(1)} />
              <Button
                titleSize={getSize(SizeType.small_4x)}
                height={hp(6)}
                width={wp(40)}
                title={'Reschedule'}
                onPress={() => console.log('test1')}
                variant={ButtonVariant.Transparent}
              />
            </View>
          )}

          <BlankSpace height={hp(5)} />
          <View
            style={{
              backgroundColor: '#F4EEFD',
              width: wp(90),
              height: wp(72),
              borderRadius: wp(5),
            }}>
            <CustomText
              text={'Treatment Schedule'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
              style={{paddingHorizontal: wp(5), marginTop: hp(3)}}
            />
            <FlatList
              data={AppointmentData}
              keyExtractor={(item, index) => index.toString()}
              showsVerticalScrollIndicator={false}
              renderItem={({item}) => (
                <View style={{paddingHorizontal: wp(5)}}>
                  <View
                    style={{
                      backgroundColor: Colors.secondary_001,
                      width: wp(80),
                      height: wp(12),
                      borderRadius: wp(3),
                      marginTop: hp(1),
                      justifyContent: 'center',
                      paddingHorizontal: wp(4),
                    }}>
                    <View style={{flexDirection: 'row'}}>
                      <CustomText
                        text={item.date}
                        fontFamily={FontsVariant.FigtreeRegular}
                        fontSize={textSize.small_3x}
                        color={Colors.secondary_006}
                      />
                      <BlankSpace width={wp(12)} />
                      <View
                        style={{
                          backgroundColor: Colors.secondary_006,
                          height: wp(4),
                          width: wp(0.3),
                        }}
                      />
                      <BlankSpace width={wp(8)} />
                      <CustomText
                        text={item.time}
                        fontFamily={FontsVariant.FigtreeRegular}
                        fontSize={textSize.small_3x}
                        color={Colors.secondary_006}
                      />
                    </View>
                  </View>
                </View>
              )}
            />
          </View>
        </View>
      </>
    );
  };

  return (
    <View>
      <BlankSpace height={hp(2)} />
      {renderCard()}
    </View>
  );
};

export default OngoingComp;
