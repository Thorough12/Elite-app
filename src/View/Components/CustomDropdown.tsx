import React, {useState} from 'react';
import {StyleSheet, View, Text, ImageSourcePropType} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {useSize} from '../../Utils/useSize';
import {useColor} from '../../Model/Color/useColor';
import {textSize} from '../../Utils/textSize';
import {FontsVariant} from '../../Utils/fontsVariant';
import {CustomText} from './CustomText';
import {BlankSpace} from './BlankSpace';
import {Dropdowndata} from './Const';
import {t} from 'i18next';
import {CustomImage} from './CustomImage';
import {images} from '../../Utils/ImagePath';

type DropDownProp = {
  label: string;
  placeholder: string;
  data: {label: string; value: string}[];
  isRequired?: boolean;
  leftIcon?: any;
  values?: string | null; // current selected value from outside (Formik)
  onSelect?: (value: string) => void;
};

// export const CustomDropdown: React.FC<InputProp>=({
//   label,
// })

export const CustomDropdown: React.FC<DropDownProp> = ({
  label,
  placeholder,
  data,
  isRequired,
  leftIcon,
  values,
  onSelect,
}) => {
  const {wp, hp} = useResponsive();
  const {getSize} = useSize();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const Colors = useColor();
  const [value, setValue] = useState(null);

  const styles = StyleSheet.create({
    dropdown: {
      // margin: wp(5),
      height: hp(6),
      // backgroundColor: 'red',
      backgroundColor: Colors.secondary_001,
      borderRadius: wp(8),
      borderColor: '#D2CEDA',
      borderWidth: wp(0.1),
      // borderBottomWidth: wp(0.3),
      // borderBottomColor: Colors.secondary_003,
      paddingHorizontal: wp(5),
      //   borderWidth: wp(0.3),
      //   borderColor: Colors.secondary_012,
      width: wp(90),
      // alignSelf: 'center',
    },
    icon: {
      marginRight: wp(1),
    },
    // item: {
    //   padding: 17,
    //   flexDirection: 'row',
    //   justifyContent: 'space-between',
    //   alignItems: 'center',
    // },
    // textItem: {
    //   flex: 1,
    //   fontSize: 16,
    // },
    placeholderStyle: {
      fontSize: textSize.small_4x,
      color: '#A1A1A1',
      fontFamily: FontsVariant.FigtreeRegular,
      paddingLeft: wp(2),
    },
    selectedTextStyle: {
      fontSize: textSize.small_4x,
      color: Colors.secondary_002,
      fontFamily: FontsVariant.FigtreeRegular,
      paddingLeft: wp(2),
      borderRadius: wp(10),
    },
    itemtextstyle: {
      fontFamily: FontsVariant.FigtreeRegular,
      color: Colors.secondary_003,
      fontSize: wp(4),
    },
    // iconStyle: {
    //   width: wp(7),
    //   height: wp(7),
    //   marginRight: wp(-2),
    //   tintColor: Colors.secondary_002,
    // },
    // inputSearchStyle: {
    //   height: 40,
    //   fontSize: 16,
    // },
    // container:{
    //   flex:1
    // }
  });

  // const renderItem = item => {
  //   return (
  //     <View style={styles.item}>
  //       <Text style={styles.textItem}>{item.label}</Text>
  //     </View>
  //   );
  // };

  return (
    // <View style={styles.container}>
    <>
      <View style={{flexDirection: 'row'}}>
        <CustomText
          text={label}
          fontSize={textSize.small_4x}
          fontFamily={FontsVariant.FigtreeSemiBold}
          color={Colors.secondary_003}
          // style={{marginRight: wp(70)}}
          // style={{
          //   paddingHorizontal: wp(2),
          // }}
        />
        <BlankSpace width={wp(1)} />
        {isRequired && (
          <CustomText
            text={'*'}
            fontSize={textSize.small_4x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_003}
          />
        )}
      </View>

      <BlankSpace height={hp(1)} />
      <Dropdown
        style={styles.dropdown}
        // placeholderStyle={styles.placeholderStyle}
        // selectedTextStyle={styles.selectedTextStyle}
        // inputSearchStyle={styles.inputSearchStyle}
        // iconStyle={styles.iconStyle}
        data={data ? data : Dropdowndata}
        // data={Dropdowndata}
        value={values}     
        // label={lngKey.SelectyourbusinessforAgriculture}
        itemTextStyle={styles.itemtextstyle}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        placeholder={placeholder}
        labelField="label"
        valueField="value"
        onFocus={() => setIsDropdownOpen(true)}
        onBlur={() => setIsDropdownOpen(false)}
        onChange={item => {
          onSelect?.(item.values); // notify parent of selection
        }}
        renderLeftIcon={() =>
          leftIcon ? (
            <CustomImage
              source={leftIcon}
              height={wp(5)}
              width={wp(5)}
              resizeMode="contain"
              style={{marginRight: wp(2)}}
            />
          ) : null
        }
        renderRightIcon={() => (
          <CustomImage
            source={isDropdownOpen ? images.uparrow : images.downarrow}
            height={wp(3)}
            width={wp(3)}
            resizeMode="contain"
            style={{
              marginRight: wp(0.1),
            }}
          />
        )}
      />
    </>

    // </View>
  );
};

// export default CustomDropdown;
