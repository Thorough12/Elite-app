import {View, Text, StyleSheet, FlatList} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import Background from './Background';
import {AllServiceData, DashboardServiceData, LanguageSelectionData} from './Const';
import {BlankSpace} from './BlankSpace';
import {CustomImage} from './CustomImage';
import {CustomText} from './CustomText';
import {textSize} from '../../Utils/textSize';
import {FontsVariant} from '../../Utils/fontsVariant';

const Dashboardlisting = () => {
  const {wp, hp} = useResponsive();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const Colors = useColor();
  const styles = StyleSheet.create({
    itemContainer: {
      alignItems: 'center',
      // margin: 23,
      width: wp(20),
        marginRight:wp(3),
      //   backgroundColor: 'red',
      marginTop: hp(3.5),
    },
    imageContainer: {
      width: wp(20),
      height: wp(25),
      borderRadius: wp(6),
      borderWidth: wp(0.2),
      borderBottomColor: Colors.secondary_013,
      backgroundColor: Colors.secondary_001,
      justifyContent: 'center',
      borderColor: Colors.secondary_013,
    //   borderBottomWidth: wp(1),
      alignItems: 'center',
      shadowColor: Colors.default_001,
    //   shadowOffset: {width: 0, height: 5},
    //   shadowOpacity: 0.1,
    //   shadowRadius: 4,
      elevation: 6,
    // borderBottomWidth:wp(0.5)
      //   right: wp(3),
    },
  });
  return (
    <>
      <FlatList
        showsVerticalScrollIndicator={false}
        numColumns={4}
        data={DashboardServiceData}
        // ListFooterComponent={() => {
        //   return <BlankSpace height={hp(10)} />;
        // }}
        renderItem={({item}) => (
          <View>
            <View style={styles.itemContainer}>
              <View style={styles.imageContainer}>
                <CustomImage
                  source={item.img}
                  height={wp(8)}
                  width={wp(8)}
                  resizeMode='contain'
               
                />
                <BlankSpace height={hp(1)} />
                <CustomText
                  text={item.title}
                  fontSize={textSize.small_2x}
                  fontFamily={FontsVariant.FigtreeMedium}
                  color={Colors.secondary_014}
                  style={{textAlign:'center'}}
                />
              </View>
            </View>
          </View>
        )}
      />
    </>
  );
};

export default Dashboardlisting;
