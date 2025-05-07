import {FlatList, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {useSize} from '../../../../Utils/useSize';
import CareGiverJobPostComp from '../../../Components/CareGiverJobPostComp';
import {BlankSpace} from '../../../Components/BlankSpace';

const JobPost = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const styles = StyleSheet.create({});

  const renderList = () => {
    return (
      <View>
        <FlatList
          contentContainerStyle={{paddingBottom: hp(45)}}
          showsVerticalScrollIndicator={false}
          data={[1, 2, 3, 4, 5, 6, 7]}
          renderItem={({item}) => (
            <>
              <CareGiverJobPostComp cardWidth={wp(90)} />
              <BlankSpace height={hp(1.5)} />
            </>
          )}
        />
      </View>
    );
  };
  return (
    <View>
      <BlankSpace height={hp(2)} />
      {renderList()}
    </View>
  );
};

export default JobPost;
