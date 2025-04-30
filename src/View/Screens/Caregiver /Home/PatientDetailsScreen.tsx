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
import {Button, ButtonVariant} from '../../../Components/Button';
import {SizeType, useSize} from '../../../../Utils/useSize';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '../../../../Type/CommonTypes';
import BlurWrapper from '../../../../Adapter/Blur/BlurWrapper';

const PatientDetails = () => {
  const {hp, wp} = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const {getSize} = useSize();
  const navigation = useNavigation<NavigationProp>();
  return (
    <ScrollView contentContainerStyle={{flexGrow: 1}}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <View style={styles.imageContainer}>
        <Image
          source={require('../../../../Assets/Images/patient.png')}
          style={styles.patientImage}
        />
        <BlurWrapper
          containerStyle={styles.blurWrapper}
          blurStyle={styles.blurContainer}>
          <CustomText
            text="Jenifer Doe"
            fontSize={textSize.medium_3x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_001}
            style={styles.patientName}
          />
        </BlurWrapper>

        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}>
          <CustomImage
            source={require('../../../../Assets/Images/backarrow.png')}
            height={wp(5)}
            width={wp(5)}
            resizeMode="contain"
            onPress={() => navigation.goBack()}
            style={{alignSelf: 'center'}}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.mainContainer}>
        <View style={styles.homeLabel}>
          <CustomText
            text="Home"
            fontSize={textSize.small_2x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_001}
          />
        </View>

        <View style={styles.innerContent}>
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

          <View style={styles.infoBox}>
            {[
              {label: 'Phone No.', value: '2136549854'},
              {label: 'Address', value: 'Indore, Madhya pradesh'},
              {label: 'Pay Rate', value: '$18.00/hr'},
            ].map((item, index) => (
              <View key={index}>
                <View style={styles.infoRow}>
                  <CustomText
                    text={item.label}
                    fontSize={textSize.small_3x}
                    fontFamily={FontsVariant.FigtreeRegular}
                    color={Colors.secondary_004}
                  />
                  <BlankSpace height={hp(1)} />
                  <CustomText
                    text={item.value}
                    fontSize={textSize.small_4x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.secondary_006}
                  />
                </View>
                {index < 2 && <View style={styles.divider} />}
              </View>
            ))}
          </View>

          <BlankSpace height={hp(2)} />
          <CarePlans disable />
          <BlankSpace height={hp(2)} />

          <View style={styles.notesContainer}>
            <CustomText
              text="Special Notes"
              fontSize={textSize.small_5x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_045}
            />
            <BlankSpace height={hp(1)} />
            <CustomText
              text="It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout."
              fontSize={textSize.small_3x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_045}
              style={{textAlign: 'center'}}
            />
          </View>

          <BlankSpace height={hp(2)} />
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.3)}
            width={'100%'}
            title={'Hospitalized'}
            variant={ButtonVariant.defaultBackground}
            onPress={() => {}}
          />
          <BlankSpace height={hp(1)} />
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.3)}
            width={'100%'}
            title={'Cancel'}
            variant={ButtonVariant.grayBackground1}
            onPress={() => {}}
          />
        </View>
      </View>
    </ScrollView>
  );
};

export default PatientDetails;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    imageContainer: {
      height: hp(60),
      position: 'relative',
    },
    patientImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    blurWrapper: {
      borderRadius: 9,
      borderTopRightRadius: 30,
      borderTopLeftRadius: 30,
      overflow: 'hidden',
      flex: 1,
      width: '100%',
      backgroundColor: 'transparent',
      position: 'absolute',
      bottom: 0,
    },
    blurContainer: {
      width: '100%',
      height: hp(20),
      backgroundColor: 'rgba(32, 31, 33, 0.01)',
    },
    patientName: {
      paddingHorizontal: wp(5),
      paddingVertical: hp(3.8),
    },
    backButton: {
      borderRadius: wp(11) / 2,
      height: wp(11),
      width: wp(11),
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute',
      top: hp(6),
      left: wp(4),
      backgroundColor: 'white',
      zIndex: 10,
    },
    mainContainer: {
      backgroundColor: '#FCFAFF',
      flex: 1,
      borderRadius: 30,
      marginTop: -hp(8.5),
      overflow: 'hidden',
    },
    homeLabel: {
      position: 'absolute',
      right: 0,
      backgroundColor: Colors.default_001,
      height: hp(4),
      width: wp(25),
      borderBottomLeftRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    innerContent: {
      padding: 20,
    },
    dateTimeContainer: {
      backgroundColor: '#F1EAFD',
      borderRadius: 12,
      flexDirection: 'row',
      padding: 15,
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    middleDivider: {
      flex: 0.6,
      justifyContent: 'center',
      alignItems: 'center',
      height: 1,
      backgroundColor: 'red',
      width: 15,
    },
    infoBox: {
      backgroundColor: Colors.secondary_046,
      borderRadius: 20,
      borderColor: Colors.secondary_047,
      borderWidth: 1,
    },
    infoRow: {
      padding: 20,
    },
    divider: {
      backgroundColor: Colors.secondary_023,
      height: 1,
      width: '100%',
    },
    notesContainer: {
      backgroundColor: Colors.secondary_046,
      borderWidth: 1,
      borderRadius: 20,
      borderColor: Colors.secondary_048,
      padding: 20,
      alignItems: 'center',
    },
  });
