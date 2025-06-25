/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-native/no-inline-styles */
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import React from 'react';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { useSize } from '../../Utils/useSize';
import { CaregiverData1 } from './Const';
import { CustomImage } from './CustomImage';
import { images } from '../../Utils/ImagePath';
import { CustomText } from './CustomText';
import { FontsVariant } from '../../Utils/fontsVariant';
import { textSize } from '../../Utils/textSize';
import { BlankSpace } from './BlankSpace';
import { useNavigation } from '@react-navigation/native';
import { Screens } from '../../Adapter/Navigation/screenTypes';
import { CaregiverCardForClient } from './CaregiverCardForClient';
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { NavigationProp } from '../../Types/types';
import { useAppDispatch } from '../../Adapter/Redux/Store/useAppDispatch';
import { setTheCaregiverId } from '../../Model/Client/dashboardSlice';

const CaregiverListComp = ({ onScroll }: { onScroll?: (...args: any[]) => void; }) => {
  const { hp } = useResponsive();
const navigation = useNavigation<NavigationProp>()
const dispatch = useAppDispatch()

  const caregiverData = useAppSelector((state) => state.DashboardSlice.CAREGIVER);
  const { caregivers: caregiversList, pagination: paginationOfCaregiver } = caregiverData
  return (
    <View style={{ alignSelf: 'center' }}>
      <FlatList
        onScroll={onScroll}
        contentContainerStyle={{ paddingBottom: hp(35) }}
        showsVerticalScrollIndicator={false}
        data={caregiversList}
        renderItem={({ item }) => {
          return (
            <CaregiverCardForClient
            onPress={()=>{
              dispatch(setTheCaregiverId(item?.others?.profile_id))
              navigation.navigate(Screens.CaregiverAboutDetails)}}
             item={item} />
          );
        }}
      />
    </View>
  );
};

export default CaregiverListComp;
