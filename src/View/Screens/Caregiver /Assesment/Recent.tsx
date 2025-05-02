import { ScrollView, StyleSheet, View } from 'react-native';
import React from 'react';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { useSize } from '../../../../Utils/useSize';
import CareGiverAssesmentComp from '../../../Components/CareGiverAssesmentComp';

const Recent = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();

  return (
    <View>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: hp(45),
          paddingHorizontal: wp(5),
        }}
        showsVerticalScrollIndicator={false}
      >
        <CareGiverAssesmentComp title={'Annual Competency Evaluation'} isButtonhave={false}/>
        <CareGiverAssesmentComp title={'Annual Competency Evaluation'} isButtonhave={false} />
        <CareGiverAssesmentComp title={'Annual Competency Evaluation'} isButtonhave={false}/>
        <CareGiverAssesmentComp title={'Annual Competency Evaluation'} isButtonhave={false}/>
      
      </ScrollView>
    </View>
  );
};

export default Recent;
