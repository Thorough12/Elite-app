import {StatusBar, View} from 'react-native';
import Defaultbackground from '../../../Components/Defaultbackground';
import {BlankSpace} from '../../../Components/BlankSpace';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import CommonHeader from '../../../Components/CommonHeader';
import {CustomImage} from '../../../Components/CustomImage';
import {useColor} from '../../../../Model/Color/useColor';
import LinearGradient from 'react-native-linear-gradient';
import {CustomText} from '../../../Components/CustomText';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';

const CaregiverEmergencyScreen = () => {
  const {hp, wp} = useResponsive();
  const Colors = useColor();
  console.log(hp(9.4));
  return (
    <Defaultbackground isFullWidthEnabled>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      <BlankSpace height={hp(2)} />
      <CommonHeader title={'Emergency'} isBack mainContainerStyle={{top: 0}} />
      <BlankSpace height={hp(3)} />
      <View
        style={{
          alignItems: 'center',
          width: '100%',
          height: '100%',
          paddingHorizontal: wp(4.5),
        }}>
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            height: 90,
            width: 90,
            borderRadius: 45,

            // iOS Shadow
            shadowColor: 'rgba(180, 146, 234, 0.9)',
            shadowOffset: {width: 0, height: 4},
            shadowOpacity: 1,
            shadowRadius: 10,

            // Android Shadow
            elevation: 20,
            backgroundColor: '#fff',
          }}>
          <CustomImage
            source={require('../../../../Assets/Images/emergency_fill.png')}
            height={wp(12)}
            width={wp(12)}
            resizeMode="contain"
            onPress={() => {}}
          />
        </View>
        <BlankSpace height={hp(9.4)} />
        <LinearGradient
          colors={[Colors.secondary_031, Colors.secondary_032]}
          style={{
            height: hp(34),
            width: '100%',
            borderRadius: 20,
            alignItems: 'center',
          }}>
          <CustomImage
            source={require('../../../../Assets/Images/staticuser.png')}
            height={hp(9.4)}
            width={hp(9.4)}
            resizeMode="cover"
            onPress={() => {}}
            style={{borderRadius: hp(9.4) / 2}}
            containerStyle={{position:'absolute', top:-hp(9.4)/2}}
          />
          <BlankSpace height={hp(7)} />
          <CustomText
            text="Denim Zain"
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_001}
          />
        </LinearGradient>
      </View>
    </Defaultbackground>
  );
};
export default CaregiverEmergencyScreen;
