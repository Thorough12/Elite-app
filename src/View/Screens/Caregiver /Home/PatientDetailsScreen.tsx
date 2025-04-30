import {BlurView} from '@react-native-community/blur';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  StatusBar,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {CustomText} from '../../../Components/CustomText';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {useColor} from '../../../../Model/Color/useColor';
import {CustomImage} from '../../../Components/CustomImage';
import {BlankSpace} from '../../../Components/BlankSpace';
import {ColorObject} from '../../../../Model/Color/ColorName';
import Background from '../../../Components/Background';
import RoundCheckBox from '../../../Components/RoundCheckBox';
import CarePlans from '../../../Components/Caregiver/CarePlanes';

const PatientDetails = () => {
  const {hp, wp} = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  return (
    <ScrollView contentContainerStyle={{flexGrow: 1}}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={{height: hp(60), position: 'relative'}}>
        <Image
          source={require('../../../../Assets/Images/patient.png')}
          style={{
            width: '100%',
            height: '100%',
            resizeMode: 'cover',
          }}
        />

        <View
          style={{
            borderRadius: 9,

            borderTopRightRadius: 30,
            borderTopLeftRadius: 30,
            overflow: 'hidden',
            flex: 1,
            width: '100%',
            backgroundColor: 'transparent',
            position: 'absolute',
            bottom: 0,
          }}>
          <BlurView
            blurType={'light'}
            blurAmount={20}
            reducedTransparencyFallbackColor="rgba(32, 31, 33, 0.01)"
            style={[
              {
                width: '100%',
                height: hp(20),
                backgroundColor: 'rgba(32, 31, 33, 0.01)',
              },
            ]}>
            <CustomText
              text="Jenifer Doe"
              fontSize={textSize.medium_3x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_001}
              style={{paddingHorizontal: wp(5), paddingVertical: hp(3.8)}}
            />
          </BlurView>
        </View>

        <View
          style={{
            borderRadius: wp(11) / 2,
            height: wp(11),
            width: wp(11),
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
            top: hp(6), // adjust for status bar
            left: wp(4),
            backgroundColor: 'white',
            zIndex: 10, // ensures it's above the image
          }}>
          <CustomImage
            source={require('../../../../Assets/Images/backarrow.png')}
            height={wp(5)}
            width={wp(5)}
            resizeMode="contain"
            onPress={() => {}}
            style={{alignSelf: 'center'}}
          />
        </View>
      </View>
      <View
        style={{
          backgroundColor: '#FCFAFF',
          flex: 1,
          borderRadius: 30,
          marginTop: -hp(8.5),
          overflow: 'hidden',
        }}>
        <View
          style={{
            position: 'absolute',
            right: 0,
            backgroundColor: Colors.default_001,
            height: hp(4),
            width: wp(25),
            borderBottomLeftRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <CustomText
            text="Home"
            fontSize={textSize.small_2x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_001}
          />
        </View>
        <View style={{padding: 20}}>
          <CustomText
            text="Treatment Schedule"
            fontSize={textSize.small_5x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <View style={styles.dateTimeContainer}>
            <View style={{flex: 1}}>
              <CustomText
                text="Start Treatment"
                fontSize={textSize.small_2x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_003}
              />
              <BlankSpace height={hp(1)} />
              <View style={styles.dateRow}>
                <CustomImage
                  source={require('../../../../Assets/Images/calender.png')}
                  height={wp(5.1)}
                  width={wp(5.1)}
                  resizeMode="contain"
                />
                <BlankSpace width={wp(2)} />
                <CustomText
                  text="23/03/2025"
                  fontSize={textSize.small_4x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </View>
              <BlankSpace height={hp(1)} />
              <View style={styles.dateRow}>
                <CustomImage
                  source={require('../../../../Assets/Images/clock.png')}
                  height={wp(5.1)}
                  width={wp(5.1)}
                  resizeMode="contain"
                />
                <BlankSpace width={wp(2)} />
                <CustomText
                  text="2:00 PM"
                  fontSize={textSize.small_4x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </View>
            </View>
            <View
              style={{
                flex: 0.6,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <View
                style={{
                  backgroundColor: Colors.secondary_004,
                  height: 1,
                  width: 15,
                }}
              />
            </View>
            <View style={{flex: 1}}>
              <CustomText
                text="Start Treatment"
                fontSize={textSize.small_2x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_003}
              />
              <BlankSpace height={hp(1)} />
              <View style={styles.timeRow}>
                <CustomImage
                  source={require('../../../../Assets/Images/calender.png')}
                  height={wp(5.1)}
                  width={wp(5.1)}
                  resizeMode="contain"
                />
                <BlankSpace width={wp(2)} />
                <CustomText
                  text="23/03/2025"
                  fontSize={textSize.small_4x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </View>
              <BlankSpace height={hp(1)} />
              <View style={styles.timeRow}>
                <CustomImage
                  source={require('../../../../Assets/Images/clock.png')}
                  height={wp(5.1)}
                  width={wp(5.1)}
                  resizeMode="contain"
                />
                <BlankSpace width={wp(2)} />
                <CustomText
                  text="2:00 PM"
                  fontSize={textSize.small_4x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </View>
            </View>
          </View>
          <BlankSpace height={hp(2)} />
          <CustomText
            text="Patient Information:"
            fontSize={textSize.small_5x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <CustomText
            text="It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout."
            fontSize={textSize.small_3x}
            fontFamily={FontsVariant.FigtreeRegular}
            color={Colors.secondary_004}
          />
          <BlankSpace height={hp(2)} />
          <View
            style={{
              backgroundColor: '#F1E9FF66',
              borderRadius: 20,
              borderColor: 'rgba(150, 103, 224, 0.31)',
              borderWidth: 1,
            }}>
            <View style={{padding: 20}}>
              <CustomText
                text="Phone No."
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_004}
              />
              <BlankSpace height={hp(1)} />
              <CustomText
                text="2136549854"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_006}
              />
            </View>
            <View
              style={{
                backgroundColor: Colors.secondary_023,
                height: 1,
                width: '100%',
              }}
            />
            <View style={{padding: 20}}>
              <CustomText
                text="Address"
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_004}
              />
              <BlankSpace height={hp(1)} />
              <CustomText
                text="Indore, Madhya pradesh"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_006}
              />
            </View>
            <View
              style={{
                backgroundColor: Colors.secondary_023,
                height: 1,
                width: '100%',
              }}
            />
            <View style={{padding: 20}}>
              <CustomText
                text="Pay Rate"
                fontSize={textSize.small_3x}
                fontFamily={FontsVariant.FigtreeRegular}
                color={Colors.secondary_004}
              />
              <BlankSpace height={hp(1)} />
              <CustomText
                text="$18.00/hr"
                fontSize={textSize.small_4x}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.secondary_006}
              />
            </View>
          </View>
          <BlankSpace height={hp(2)} />
          <CarePlans disable/>
        </View>
      </View>
    </ScrollView>
  );
};

export default PatientDetails;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    dateTimeContainer: {
      // height: hp(7),
      backgroundColor: '#F1EAFD',
      // marginHorizontal: 15,
      borderRadius: 12,
      flexDirection: 'row',
      padding: 15,
    },
    dateRow: {
      // flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },
    timeRow: {
      // flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },
  });
