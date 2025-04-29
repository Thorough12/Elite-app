import {BlurView} from '@react-native-community/blur';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  StatusBar,
} from 'react-native';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {CustomText} from '../../../Components/CustomText';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {useColor} from '../../../../Model/Color/useColor';
import {CustomImage} from '../../../Components/CustomImage';

const PatientDetails = () => {
  const {hp, wp} = useResponsive();
  const Colors = useColor();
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
              style={{paddingHorizontal: wp(5), paddingVertical: hp(3.8 ),}}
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
          backgroundColor: 'white',
          flex: 1,
          borderRadius: 30,
          marginTop: -hp(8.5),
          overflow:'hidden'
        }}>
        <View style={{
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
      </View>
    </ScrollView>
  );
};

export default PatientDetails;
