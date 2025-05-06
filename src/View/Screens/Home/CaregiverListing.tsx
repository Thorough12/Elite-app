/* eslint-disable @typescript-eslint/no-unused-vars */
import {FlatList, StyleSheet, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {useColor} from '../../../Model/Color/useColor';
import {useSize} from '../../../Utils/useSize';
import Defaultbackground from '../../Components/Defaultbackground';
import CommonHeader from '../../Components/CommonHeader';
import {CustomText} from '../../Components/CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {textSize} from '../../../Utils/textSize';
import {FilterData} from '../../Components/Const';
import {BlankSpace} from '../../Components/BlankSpace';
import CaregiverListComp from '../../Components/CaregiverListComp';
import CategoryListing from './CategoryListing';

const CaregiverListing = () => {
  const {wp, hp} = useResponsive();
  const Colors = useColor();
  const {getSize} = useSize();
  const [SelectedValue, setSelectedValue] = useState<number | null>(null);
  const styles = StyleSheet.create({});

  const renderHeader = () => {
    return (
      <>
        <CommonHeader
          title={'Caregiver listing'}
          isBack={true}
          isSearch={true}
        />
      </>
    );
  };
  const renderFilterCategory = () => {
    return (
      <View style={{height:hp(7)}}>
        <FlatList
          showsHorizontalScrollIndicator={false}
          data={FilterData}
          horizontal
          renderItem={({item, index}) => {
            const isSelected = SelectedValue === item.id;
            return (
              <>
                <TouchableOpacity
                  onPress={() => setSelectedValue(item.id)}
                  style={{
                    marginLeft: wp(3),
                    borderWidth: wp(0.3),
                    backgroundColor: isSelected
                      ? Colors.default_001
                      : 'transparent',
                    borderRadius: wp(10),
                    marginRight: index === FilterData.length - 1 ? wp(5) : 0,
                    height: wp(10),
                    width: [2, 3, 4, 5, 6, 7].includes(item.id)
                      ? wp(40)
                      : wp(12),
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderColor: Colors.secondary_013,
                  }}>
                  <CustomText
                    text={item.title}
                    fontFamily={FontsVariant.FigtreeMedium}
                    fontSize={textSize.small_2xl}
                    color={
                      isSelected ? Colors.secondary_001 : Colors.secondary_003
                    }
                  />
                </TouchableOpacity>
              </>
            );
          }}
        />
      </View>
    );
  };

  return (
    <Defaultbackground isFullWidthEnabled={true}>
      {renderHeader()}
      <BlankSpace height={hp(17)} />
      {renderFilterCategory()}
      {/* <BlankSpace height={hp(2)} /> */}
      {/* -------- {due to this the category is getting hidde}------ */}
      <CaregiverListComp />
      {/* <BlankSpace height={hp(25)} /> */}
    </Defaultbackground>
  );
};

export default CaregiverListing;
