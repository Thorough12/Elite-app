import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useLayoutEffect, useState} from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {SizeType, useSize} from '../../../Utils/useSize';
import {BlankSpace} from '../../Components/BlankSpace';
import {CustomImage} from '../../Components/CustomImage';
import {images} from '../../../Utils/ImagePath';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {Button, ButtonVariant} from '../../Components/Button';
import {AppointmentData} from '../../Components/Const';
import {useNavigation} from '@react-navigation/native';
import {Screen} from 'react-native-screens';
import {Screens} from '../../../Adapter/Navigation/screenTypes';
import OngoingComp from '../../Components/OngoingComp';

const Ongoing = () => {
  const navigation = useNavigation();
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const [showDetails, setShowDetails] = useState<boolean>(false);

  //   useLayoutEffect(() => {
  //     navigation.getParent()?.setOptions({
  //       tabBarStyle: {display: showDetails ? 'none' : 'flex'},
  //     });
  //   }, [showDetails]);
  const styles = StyleSheet.create({});

  const renderCard = () => {
    return (
      <>
        <OngoingComp/>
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

export default Ongoing;
