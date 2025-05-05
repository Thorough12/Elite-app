import {FlatList, ScrollView, StatusBar, StyleSheet, View} from 'react-native';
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
import {ColorObject} from '../../../../Model/Color/ColorName';
import {Button, ButtonVariant} from '../../../Components/Button';
import {SizeType, useSize} from '../../../../Utils/useSize';

const EvvDetailsScreen = () => {
  const {hp, wp} = useResponsive();
  const Colors = useColor();
  const styles = makeStyles(Colors, hp, wp);
  const {getSize} = useSize();
  console.log(hp(6.3));
  return (
    <View style={{backgroundColor: Colors.secondary_050, flex: 1}}>
      <StatusBar
        backgroundColor={Colors.secondary_050}
        barStyle="dark-content"
      />
      <BlankSpace height={hp(2)} />
      <View style={styles.headerWrapper}>
        <CommonHeader
          title={'EVV Details'}
          isBack
          mainContainerStyle={{top: 0}}
        />
      </View>
      <BlankSpace height={hp(3)} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View
          style={{
            height: hp(8),
            width: '100%',
            borderRadius: 15,
            borderWidth: 1,
            borderColor: Colors.secondary_040,
            shadowColor: Colors.default_001,
            shadowOffset: {width: 0, height: 6},
            shadowOpacity: 1,
            shadowRadius: 5,
            elevation: 5,
            backgroundColor: Colors.secondary_050,
            flexDirection: 'row',
            alignItems: 'center',
            padding: 15,
          }}>
          <View style={{flexDirection: 'row', flex: 0.6}}>
            <CustomImage
              source={require('../../../../Assets/Images/backarrow.png')}
              resizeMode="contain"
              height={wp(5)}
              width={wp(5)}
            />
            <BlankSpace width={wp(2)} />
            <CustomImage
              source={require('../../../../Assets/Images/calender.png')}
              resizeMode="contain"
              height={wp(5)}
              width={wp(5)}
            />
            <BlankSpace width={wp(2)} />
            <CustomImage
              source={require('../../../../Assets/Images/rightarrow.png')}
              resizeMode="contain"
              height={wp(5)}
              width={wp(5)}
            />
          </View>
          <View
            style={{
              flexDirection: 'row',
              flex: 1.4,
            }}>
            <CustomText
              text={`${'8th Jan, 2025'}   -   ${'23rd Jan, 2025'}`}
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_006}
            />
          </View>
        </View>
        <BlankSpace height={hp(1)} />
        <View
          style={{
            height: hp(6.3),
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          <View style={{flex: 0.3}}>
            <CustomText
              text={'Sun'}
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_006}
            />
            <CustomText
              text={'07'}
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_006}
            />
          </View>
          <View
            style={{
              flex: 1.8,
              borderRadius: 15,
              borderWidth: 1,
              borderColor: Colors.secondary_040,
              height: hp(6.3),
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <CustomText
              text={'Off'}
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_006}
            />
          </View>
        </View>
        <View
          style={{
            height: hp(6.3),
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          <View style={{flex: 0.3}}>
            <CustomText
              text={'Mon'}
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_006}
            />
            <CustomText
              text={'07'}
              fontSize={textSize.small_4x}
              fontFamily={FontsVariant.FigtreeMedium}
              color={Colors.secondary_006}
            />
          </View>
          <View
            style={{
              flex: 1.8,
              height: hp(6.3),
              flexDirection: 'row',
              // padding:10
            }}>
            <View
              style={{
                flex: 1,
                borderWidth: 1,
                flexDirection: 'row',
                borderRadius: 15,
                borderColor: Colors.secondary_040,
                padding: 10,
              }}>
              <View style={{flex: 1}}>
                <CustomText
                  text={'02:00'}
                  fontSize={textSize.small_2x}
                  fontFamily={FontsVariant.FigtreeMedium}
                  color={Colors.secondary_003}
                />
                <CustomText
                  text={'Start'}
                  fontSize={textSize.small_2x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </View>
              <View
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <View
                  style={{
                    width: wp(5),
                    height: 1,
                    backgroundColor: 'black',
                    marginRight: wp(5),
                  }}
                />
              </View>
              <View style={{flex: 1}}>
                <CustomText
                  text={'02:00'}
                  fontSize={textSize.small_2x}
                  fontFamily={FontsVariant.FigtreeMedium}
                  color={Colors.secondary_003}
                />
                <CustomText
                  text={'Start'}
                  fontSize={textSize.small_2x}
                  fontFamily={FontsVariant.FigtreeRegular}
                  color={Colors.secondary_004}
                />
              </View>
            </View>
            <BlankSpace width={wp(2)} />
            <View style={{flex: 0.8, borderWidth: 1}}></View>
            <BlankSpace width={wp(2)} />
            <View style={{flex: 0.2, borderWidth: 1}}></View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default EvvDetailsScreen;

const makeStyles = (Colors: ColorObject, hp: any, wp: any) =>
  StyleSheet.create({
    scrollContent: {
      flexGrow: 1,
      alignItems: 'center',
      width: '100%',
      paddingHorizontal: wp(4.5),
    },
    headerWrapper: {
      marginTop: 0,
    },
  });
