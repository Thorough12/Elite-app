import {StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {BlankSpace} from '../../Components/BlankSpace';
import {Button, ButtonVariant} from '../../Components/Button';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';

const ComplianceForm = ({navigation}: any) => {
  const {wp, hp} = useResponsive();
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const Colors = useColor();
  const {getSize} = useSize();

  const styles = StyleSheet.create({});

  const renderHomeHealthService = () => {
    return (
      <>
        <View
          style={{
            borderRadius: wp(5),
            height: wp(71),
            width: wp(90),
            backgroundColor: '#F4EEFD',
            borderWidth: wp(0.1),
            borderColor: Colors.default_001,
          }}>
          <CustomText
            text={'Home health services of care'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_5x}
            color={Colors.secondary_006}
            style={{marginTop: hp(1.5), paddingHorizontal: wp(5)}}
          />
          <BlankSpace height={hp(2)} />
          <View
            style={{
              width: wp(80),
              borderRadius: wp(5),
              height: wp(40),
              marginLeft: wp(5),
              backgroundColor: '#E9E5F3',
            }}>
            <View
              style={{
                paddingHorizontal: wp(5),
                marginTop: hp(2),
                flexDirection: 'row',
              }}>
              <CustomText
                text={'Contact: '}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={'5465985465'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
            </View>

            <View
              style={{
                paddingHorizontal: wp(5),
                marginTop: hp(2),
                flexDirection: 'row',
              }}>
              <CustomText
                text={'Title: '}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={'Indore, Madhya pradesh'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
            </View>

            <View
              style={{
                paddingHorizontal: wp(5),
                marginTop: hp(2),
                flexDirection: 'row',
              }}>
              <CustomText
                text={'Phone: '}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={'5215695487'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
            </View>

            <View
              style={{
                paddingHorizontal: wp(5),
                marginTop: hp(2),
                flexDirection: 'row',
              }}>
              <CustomText
                text={'Follow-up Requested:: '}
                fontFamily={FontsVariant.FigtreeRegular}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
              <BlankSpace width={wp(2)} />
              <CustomText
                text={'23/10/1970'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_4x}
                color={Colors.secondary_003}
              />
            </View>
          </View>
          <BlankSpace height={hp(1.5)} />
          <View style={{alignSelf: 'center'}}>
            <Button
              titleSize={getSize(SizeType.small_4x)}
              height={hp(5.5)}
              width={wp(85)}
              title={'View'}
              onPress={() => setShowDetails(true)}
              variant={ButtonVariant.defaultBackground}
            />
          </View>
        </View>
      </>
    );
  };

  const renderViewDetails = () => {
    return (
      <>
        <View
          style={{
            borderRadius: wp(5),
            width: wp(90),
            paddingVertical: hp(5),
            borderWidth: wp(0.1),
            borderColor: Colors.default_001,
          }}>
          <View
            style={{
              backgroundColor: '#F4EEFD',
              height: wp(40),
              width: wp(80),
              alignSelf: 'center',
              borderRadius: wp(5),
              bottom: hp(3),
            }}>
            <View
              style={{flexDirection: 'row', justifyContent: 'space-between'}}>
              <CustomText
                text={'Date'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_003}
                style={{paddingHorizontal: wp(5), marginTop: hp(2)}}
              />
              <CustomText
                text={'Time'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_003}
                style={{right: wp(25), marginTop: hp(2)}}
              />
            </View>
            
          </View>
        </View>
      </>
    );
  };
  return (
    <View>{showDetails ? renderViewDetails() : renderHomeHealthService()}</View>
  );
};

export default ComplianceForm;
