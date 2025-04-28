import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  ScreenParamList,
  Screens,
} from '../../../Adapter/Navigation/screenTypes';
import CommonHeader from '../../Components/CommonHeader';
import ChatBackground from '../../Components/ChatBackground';
import {BlankSpace} from '../../Components/BlankSpace';
import {Button, ButtonVariant} from '../../Components/Button';
import AllServiceListing from '../../Components/AllServiceListing';
import Defaultbackground from '../../Components/Defaultbackground';

type Props = NativeStackScreenProps<ScreenParamList, Screens.CategoryListing>;
const CategoryListing = ({navigation}: Props): JSX.Element => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return (
      <CommonHeader title={'All Services'} isBack={true} isSearch={true} />
    );
  };

  const renderButton = () => {
    return (
      <>
        <View
          style={{
            position: 'absolute',
            bottom: wp(3),
            alignSelf: 'center',
          }}>
          <Button
            titleSize={getSize(SizeType.small_4x)}
            height={hp(6.9)}
            width={wp(90)}
            title={'Continue'}
            onPress={() => navigation.navigate(Screens.CaregiverListing)}
            variant={ButtonVariant.defaultBackground}
          />
        </View>
      </>
    );
  };
  return (
    <Defaultbackground isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(13)} />
      <AllServiceListing />
      {renderButton()}
    </Defaultbackground>
  );
};

export default CategoryListing;
