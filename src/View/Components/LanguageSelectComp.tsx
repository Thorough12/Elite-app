import {View, Text, StyleSheet, FlatList} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useColor} from '../../Model/Color/useColor';
import Background from './Background';
import {LanguageSelectionData} from './Const';
import {BlankSpace} from './BlankSpace';
import {CustomImage} from './CustomImage';
import {CustomText} from './CustomText';
import {textSize} from '../../Utils/textSize';
import {FontsVariant} from '../../Utils/fontsVariant';

const LanguageSelectComp = () => {
  const {wp, hp} = useResponsive();
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const Colors = useColor();
  const styles = StyleSheet.create({
    itemContainer: {
      alignItems: 'center',
      // margin: 23,
      width: wp(33),

      //   backgroundColor: 'red',
      marginTop: hp(3.5),
    },
    imageContainer: {
      width: wp(25),
      height: wp(25),
      borderRadius: wp(8),
      borderWidth: wp(0.2),
      borderBottomColor: Colors.secondary_013,
      backgroundColor: Colors.secondary_007,
      justifyContent: 'center',
      borderColor: Colors.secondary_013,
      borderBottomWidth: wp(1),
      alignItems: 'center',
      //   right: wp(3),
    },
  });
  return (
    <>
      <FlatList
        showsVerticalScrollIndicator={false}
        numColumns={3}
        data={LanguageSelectionData}
        // ListFooterComponent={() => {
        //   return <BlankSpace height={hp(10)} />;
        // }}
        renderItem={({item}) => (
          <View style={{paddingHorizontal: wp(0.2)}}>
            <View style={styles.itemContainer}>
              <View style={styles.imageContainer}>
                <CustomImage
                  source={item.img}
                  height={wp(9.5)}
                  width={wp(9.5)}
                  style={{borderRadius: wp(50)}}
                />
                <BlankSpace height={hp(1)} />
                <CustomText
                  text={item.language}
                  fontSize={textSize.small_4x}
                  fontFamily={FontsVariant.FigtreeSemiBold}
                  color={Colors.secondary_014}
                />
              </View>
            </View>
          </View>
        )}
      />
    </>
  );
};

export default LanguageSelectComp;
