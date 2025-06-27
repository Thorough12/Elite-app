import {View, Text, StyleSheet, FlatList, TouchableOpacity} from 'react-native';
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
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { images } from '../../Utils/ImagePath';

const Dashboardlisting = () => {
  const {wp, hp} = useResponsive();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const Colors = useColor();

  const carePlans = useAppSelector((state) => state.DashboardSlice.CARE_PLAN);

  const { careplans: careServiceList, pagination } = carePlans


  const styles = StyleSheet.create({
    itemContainer: {
      alignItems: 'center',
      width: wp(20),
        marginRight:wp(3),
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
      alignItems: 'center',
      shadowColor: Colors.default_001,
      elevation: 6,
    },
  });
  return (
    <>
        <FlatList
        contentContainerStyle={{marginBottom:hp(2)}}
          showsVerticalScrollIndicator={false}
          numColumns={4}
          data={careServiceList}
          renderItem={({item}) => (
            <TouchableOpacity 
activeOpacity={0.8}
            onPress={()=>{

            }}>
              <View style={styles.itemContainer}>
                <View style={styles.imageContainer}>
                  <CustomImage
                    source={
                      item?.service_logo && item?.service_logo !== ''
                        ? { uri: item?.service_logo }
                        : images.defultPlaceholder
                    }
                    height={wp(8)}
                    width={wp(8)}
                    resizeMode='contain'
                  />
                  <BlankSpace height={hp(1)} />
                  <CustomText
                    text={item.service_name}
                    fontSize={textSize.small_2x}
                    fontFamily={FontsVariant.FigtreeMedium}
                    color={Colors.secondary_014}
                    style={{textAlign:'center'}}
                  />
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
    
    </>
  );
};

export default Dashboardlisting;
