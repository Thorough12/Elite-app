import {View, StyleSheet, FlatList} from 'react-native';
import React from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';

import {AllServiceData} from './Const';
import {BlankSpace} from './BlankSpace';
import {CustomImage} from './CustomImage';
import {CustomText} from './CustomText';
import {textSize} from '../../Utils/textSize';
import {FontsVariant} from '../../Utils/fontsVariant';
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { images } from '../../Utils/ImagePath';

const AllServiceListing = () => {
  const {wp, hp} = useResponsive();
  
  const carePlans = useAppSelector((state) => state.DashboardSlice.CARE_PLAN);

  const { careplans: careServiceList, pagination } = carePlans

  const Colors = useColor();
  const styles = StyleSheet.create({
    itemContainer: {
      alignItems: 'center',
      width: wp(33),
      marginTop: hp(3.5),
    },
    imageContainer: {
      width: wp(27),
      height: wp(30),
      borderRadius: wp(6),
      borderWidth: wp(0.2),
      borderBottomColor: Colors.secondary_013,
      backgroundColor: Colors.secondary_001,
      justifyContent: 'center',
      borderColor: Colors.secondary_013,
      alignItems: 'center',
      shadowColor: Colors.default_001,
      elevation: 6,
    },
  });
  return (
    <>
      <FlatList
        showsVerticalScrollIndicator={false}
        numColumns={3}
        data={careServiceList}
       
        renderItem={({item}) => (
          <View style={{paddingHorizontal: wp(0.2)}}>
            <View style={styles.itemContainer}>
              <View style={styles.imageContainer}>
                <CustomImage
                source={images.homedoctor}
                  height={wp(8)}
                  width={wp(8)}
                  resizeMode="contain"
                  //   style={{borderRadius: wp(50)}}
                />
                <BlankSpace height={hp(1)} />
                <CustomText
                   text={item.care_plan}
                  fontSize={textSize.small_2xl}
                  fontFamily={FontsVariant.FigtreeMedium}
                  color={Colors.secondary_014}
                  style={{textAlign: 'center'}}
                />
              </View>
            </View>
          </View>
        )}
      />
    </>
  );
};

export default AllServiceListing;
