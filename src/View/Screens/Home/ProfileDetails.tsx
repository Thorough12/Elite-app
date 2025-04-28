import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import Background from '../../Components/Background';
import CommonHeader from '../../Components/CommonHeader';
import {BlankSpace} from '../../Components/BlankSpace';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';
import {Button, ButtonVariant} from '../../Components/Button';

type Props = NativeStackScreenProps<ScreenParamList, Screens.ProfileDetails>;
const ProfileDetails = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({
    profileImageMainView: {
      backgroundColor: Colors.secondary_001,
      borderRadius: wp(50),
      height: wp(35),
      width: wp(35),
      bottom: hp(9.5),
      alignSelf: 'center',
      borderWidth: wp(0.2),
      borderColor: Colors.default_001,
      justifyContent: 'center',
      alignItems: 'center',
    },
    img: {
      borderRadius: wp(50),
      resizeMode: 'contain',
    },
    cameraView: {
      backgroundColor: Colors.default_001,
      borderRadius: wp(50),
      height: wp(10),
      width: wp(10),
      borderWidth: wp(0.5),
      borderColor: Colors.secondary_001,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'absolute',
      bottom: 0,
      right: 0,
    },
  });

  const renderHeader = () => {
    return <CommonHeader title={'Profile'} isBack={true} isEdit={true} />;
  };

  const renderProfileBodySection = () => {
    return (
      <>
        <View
          style={{
            backgroundColor: Colors.default_001,
            borderRadius: wp(5),
            height: wp(55),
            width: wp(90),
            alignSelf: 'center',
          }}>
          <View style={styles.profileImageMainView}>
            <CustomImage
              source={images.staticuser4}
              height={wp(32)}
              width={wp(32)}
              style={styles.img}
            />
            <TouchableOpacity style={styles.cameraView}>
              <CustomImage
                source={images.camera}
                height={wp(5)}
                width={wp(5)}
              />
            </TouchableOpacity>
          </View>
          <CustomText
            text={'Jane Doe'}
            fontFamily={FontsVariant.FigtreeBold}
            fontSize={textSize.medium_3x}
            color={Colors.secondary_001}
            style={{textAlign: 'center', bottom: hp(6)}}
          />
          <View
            style={{
              borderColor: Colors.secondary_020,
              borderWidth: wp(0.3),
              backgroundColor: Colors.secondary_019,
              height: wp(12),
              width: wp(60),
              borderRadius: wp(8),
              alignSelf: 'center',
              bottom: hp(4),
              flexDirection: 'row',
              alignItems: 'center',
            }}>
            <View
              style={{
                borderRadius: wp(50),
                backgroundColor: Colors.secondary_021,
                height: wp(10),
                width: wp(10),
                alignItems: 'center',
                justifyContent: 'center',
                // top: hp(0.3),
                marginLeft: wp(1),
              }}>
              <CustomImage
                source={images.email}
                resizeMode="contain"
                height={wp(5)}
                width={wp(5)}
              />
            </View>
            <BlankSpace width={wp(5)} />
            <CustomText
              text={'janedoe@gmail.con'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_001}
            />
          </View>
        </View>
      </>
    );
  };

  const renderProfileDetailsSection = () => {
    return (
      <>
        <View
          style={{
            backgroundColor: Colors.secondary_007,
            width: wp(90),
            height: wp(125),
            borderRadius: wp(5),
            borderWidth: wp(0.3),
            borderColor: Colors.secondary_022,
            alignSelf: 'center',
          }}>
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Gender'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'Female'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />

          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Date of Birth'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'28/01/2002'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Location'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'Indore, Madhya pradesh'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Primary Language'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'English'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Medical conditions'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'None listed'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <BlankSpace
            height={wp(0.3)}
            backgroundColor={Colors.secondary_018}
            width={wp(89.4)}
          />
          <View style={{paddingHorizontal: wp(5), marginTop: hp(2)}}>
            <CustomText
              text={'Medical Notes'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_3x}
              color={Colors.secondary_004}
            />
            <BlankSpace height={hp(1.5)} />
            <CustomText
              text={'None listed'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_003}
            />
          </View>
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <>
        <View
          style={{position: 'absolute', bottom: hp(1), alignSelf: 'center'}}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(90)}
            title={'Delete Account'}
            onPress={() => console.log('test1')}
            variant={ButtonVariant.defaultBackground}
          />
        </View>
      </>
    );
  };

  return (
    <Background isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(15)} />
      {renderProfileBodySection()}
      <BlankSpace height={hp(2.5)} />
      <ScrollView
        contentContainerStyle={{paddingHorizontal: wp(5)}}
        showsVerticalScrollIndicator={false}>
        {renderProfileDetailsSection()}
        <BlankSpace height={hp(11)} />
        {renderButton()}
      </ScrollView>
    </Background>
  );
};

export default ProfileDetails;
