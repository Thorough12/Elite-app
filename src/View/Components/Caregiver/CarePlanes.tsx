import React from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';

import {textSize} from '../../../Utils/textSize';
import {CustomText} from '../CustomText';
import {FontsVariant} from '../../../Utils/fontsVariant';
import {useColor} from '../../../Model/Color/useColor';
import RoundCheckBox from '../RoundCheckBox';
import {BlankSpace} from '../BlankSpace';
import {useResponsive} from '../../../Controller/Styles/useResponsive';
import {ColorObject} from '../../../Model/Color/ColorName';
import { CarePlan } from '../../../Types/CommonTypes';
import { getCarePlanSchedule } from '../../../Utils/utilsMethods';

const data = [
  {id: 1, title: 'Bathing & Grooming', day: 'Monday & Friday'},
  {id: 2, title: 'Light Housekeeping', day: 'Monday & Friday'},
  {id: 3, title: 'Dressing', day: 'Monday & Friday'},
  {id: 4, title: 'Ambulatory Assistance', day: 'Monday & Friday'},
  {id: 5, title: 'Transfer', day: 'Daily'},
  {id: 6, title: 'Meal Prep', day: 'Monday & Friday'},
  {id: 7, title: 'Bathing & Grooming', day: 'Monday & Friday'},
];

const CarePlans = ({disable = false, plans}: {disable?: boolean, plans?: CarePlan[]}) => {
  const Colors = useColor();
  const {wp, hp} = useResponsive();
  const styles = makeStyleSheet(Colors, wp, hp);
 

  return (
    <View style={styles.cardWrapper}>
      <View style={styles.cardHeader}>
        <CustomText
          text="Care plans"
          fontSize={textSize.small_5x}
          fontFamily={FontsVariant.FigtreeMedium}
          color={Colors.secondary_001}
        />
      </View>

      <View style={styles.cardBody}>
        <FlatList
          data={plans}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          renderItem={({item}: {item: CarePlan}) => (
            <TouchableOpacity style={styles.cardItem}>
              {!disable && (
                <RoundCheckBox
                  selected={item?.is_completed}
                  onPress={() => {}}
                  style={styles.checkBox}
                />
              )}
              <View style={styles.itemContent}>
                {disable && <View style={styles.dot} />}
                <View>
                  <CustomText
                    text={item.careplan_name}
                    fontFamily={FontsVariant.FigtreeRegular}
                    fontSize={textSize.small_2x}
                    color={Colors.secondary_006}
                  />
                  <BlankSpace height={hp(0.5)} />
                  <CustomText
                    text={getCarePlanSchedule(item)}
                    fontFamily={FontsVariant.FigtreeRegular}
                    fontSize={textSize.extraSmall_4x}
                    color={Colors.secondary_004}
                  />
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
};

const makeStyleSheet = (
  Colors: ColorObject,
  wp: (i: number) => number,
  hp: (i: number) => number,
) =>
  StyleSheet.create({
    cardWrapper: {
      borderRadius: 10,
      overflow: 'hidden',
    },
    cardHeader: {
      backgroundColor: Colors.default_001,
      paddingHorizontal: 18,
      paddingVertical: 15,
    },
    cardBody: {
      backgroundColor: '#F1E9FF',
      paddingHorizontal: 6,
      paddingVertical: 5,
    },
    columnWrapper: {
      justifyContent: 'space-between',
    },
    cardItem: {
      width: wp(85) / 2, // Adjusted for padding/margins
      borderRadius: wp(2),
      borderWidth: 1,
      borderColor: '#EAE2F9',
      margin: 3,
      padding: 10,
      position: 'relative',
    },
    checkBox: {
      position: 'absolute',
      top: -5,
      right: -5,
    },
    itemContent: {
      flexDirection: 'row',
    },
    dot: {
      backgroundColor: Colors.default_001,
      width: wp(2),
      height: wp(2),
      borderRadius: wp(2) / 2,
      marginRight: 5,
      marginTop: 3,
    },
  });

export default CarePlans;
