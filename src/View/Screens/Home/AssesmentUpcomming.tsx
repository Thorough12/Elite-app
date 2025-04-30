import {ScrollView, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {useSize} from '../../../Utils/useSize';
import {BlankSpace} from '../../Components/BlankSpace';
import AssesmentComp from '../../Components/AssesmentComp';

const AssesmentUpcomming = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});
  return (
    <View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: hp(25)}}>
        {/* <BlankSpace height={hp(3)} /> */}
        <AssesmentComp title={'Fall Risk Assessment'} />
        <AssesmentComp title={'Cognitive Function Test'} />
        <AssesmentComp title={'Nutritional Status Screening'} />
        <AssesmentComp title={'Fall Risk Assessment'} />
      </ScrollView>
    </View>
  );
};

export default AssesmentUpcomming;
