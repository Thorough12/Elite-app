import React, { useState, useCallback } from 'react';
import { StyleSheet, View, Text, ImageSourcePropType, TouchableOpacity, Image } from 'react-native';
import { Dropdown, MultiSelect } from 'react-native-element-dropdown';
import { getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { useSize } from '../../Utils/useSize';
import { useColor } from '../../Model/Color/useColor';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { CustomText } from './CustomText';
import { BlankSpace } from './BlankSpace';
import { Dropdowndata } from './Const';
import { t } from 'i18next';
import { CustomImage } from './CustomImage';
import { images } from '../../Utils/ImagePath';
import { boolean } from 'yup';
import { useDimensions } from '../../Hooks/responsive';

type DropDownProp = {
  label: string;
  placeholder: string;
  data: { label: string; value: string }[];
  isRequired?: boolean;
  leftIcon?: any;
  values?: string | string[] | null; // allow array for multi
  onSelect?: (value: string | string[]) => void;
  isEnableError?: boolean;
  error?: string;
  multiSelector?: boolean;
  dropdownPosition?: 'auto' | 'bottom' | 'top';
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
  isEnableError,
  error,
  multiSelector = false,
  dropdownPosition = 'bottom'
}) => {
  const { wp, hp } = useResponsive();
  const { getSize } = useSize();
  const { isPortrait, isTablet } = useDimensions();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const Colors = useColor();

  const handleFocus = useCallback(() => {
    setIsDropdownOpen(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsDropdownOpen(false);
  }, []);

  const handleChange = useCallback((item: any) => {
    if (multiSelector) {
      onSelect?.(item);
    } else {
      onSelect?.(item.value);
    }
  }, [multiSelector, onSelect]);

  const renderLeftIcon = useCallback(() => {
    return leftIcon ? (
      <CustomImage
        source={leftIcon}
        height={getResponsiveValue(wp(5), wp(5), wp(5), wp(2))}
        width={getResponsiveValue(wp(5), wp(5), wp(5), wp(2))}
        resizeMode="contain"
        style={{ marginRight: wp(2) }}
      />
    ) : null;
  }, [leftIcon, wp]);

  const renderRightIcon = useCallback(() => {
    return (
      <CustomImage
        source={isDropdownOpen ? images.uparrow : images.downarrow}
        height={getResponsiveValue(wp(3.5), wp(5), wp(3), wp(2))}
        width={getResponsiveValue(wp(3.5), wp(5), wp(3), wp(2))}
        resizeMode="contain"
        style={{
          marginRight: wp(0.1),
        }}
      />
    );
  }, [isDropdownOpen, wp]);

  const renderSelectedItem = useCallback((item: any, unSelect: any) => (
    <View style={{ opacity: 0, height: 1, width: 1, position: 'absolute' }} />
  ), []);

  const styles = StyleSheet.create({
    dropdown: {
      height: getResponsiveValue(hp(6.5), hp(6.5), hp(6.5), hp(9)),
      // backgroundColor: Colors.secondary_001,
      borderRadius: wp(8),
      borderColor: isEnableError ? Colors.secondary_055 : Colors.secondary_005,
      borderWidth: 0.8,
      paddingHorizontal: wp(5),
      paddingVertical: isPortrait ? hp(0) : hp(2),
      width: wp(90),
    },
    icon: {
      marginRight: wp(1),
    },

    placeholderStyle: {
      fontSize: getResponsiveValue(textSize.small_4x, textSize.medium_1x, textSize.medium_3x, textSize.medium_4x),
      color: Colors.secondary_004,
      fontFamily: FontsVariant.FigtreeRegular,
      paddingLeft: wp(2),

    },
    selectedTextStyle: {
      fontSize: getResponsiveValue(
        textSize.small_4x,
        textSize.small_3x,
        textSize.medium_3x,
        textSize.medium_4x
      ),
      color: Colors.secondary_003,
      fontFamily: FontsVariant.FigtreeRegular,
      paddingLeft: wp(2),
      borderRadius: wp(10),
    },
    itemtextstyle: {
      fontFamily: FontsVariant.FigtreeRegular,
      color: Colors.secondary_003,
      fontSize: getResponsiveValue(wp(4), wp(2.5), wp(3.3), wp(2.5)),
    },
  });

  return (
    <>
      <View style={{ flexDirection: 'row' }}>
        <CustomText
          text={label}
          fontSize={getResponsiveValue(textSize.small_4x, textSize.small_2x, textSize.small_2x, textSize.small_1x)}
          fontFamily={FontsVariant.FigtreeSemiBold}
          color={Colors.secondary_003}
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
      {multiSelector ? (
        <>
          <View>
            <MultiSelect
              inside
              dropdownPosition={dropdownPosition}
              style={[
                styles.dropdown,
                {
                  height: 'auto',
                  minHeight: hp(6.5)
                }]}
              data={data ? data : Dropdowndata}
              value={Array.isArray(values) ? values : values ? [values] : []}
              itemTextStyle={styles.itemtextstyle}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              placeholder={placeholder}
              labelField="name"
              valueField="id"
              onFocus={handleFocus}
              onBlur={handleBlur}
              onChange={handleChange}
              renderLeftIcon={renderLeftIcon}
              visibleSelectedItem={false}
              renderSelectedItem={renderSelectedItem}
              renderRightIcon={renderRightIcon}
            />
            {values && Array.isArray(values) && values.length > 0 && (
              <View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: wp(5),
                  },
                ]}>
                {leftIcon && (
                  <View
                    style={{
                      width: getResponsiveValue(wp(5), wp(3.1), wp(5), wp(2.5)),
                      marginRight: wp(2),
                    }}
                  />
                )}
                <Text style={styles.placeholderStyle}>{placeholder}</Text>
              </View>
            )}
          </View>
          <SelectedChips
            data={data}
            values={values}
            onSelect={onSelect}
            Colors={Colors}
            wp={wp}
            hp={hp}
          />
        </>
      ) : (
        <Dropdown
          dropdownPosition={dropdownPosition}
          style={styles.dropdown}
          data={data ? data : Dropdowndata}
          value={values}
          itemTextStyle={styles.itemtextstyle}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          placeholder={placeholder}
          labelField="label"
          valueField="value"
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          renderLeftIcon={renderLeftIcon}
          renderRightIcon={renderRightIcon}
        />
      )}
      {isEnableError && (
        <CustomText
          text={error || ''}
          fontSize={isPortrait ? textSize.small_2x : textSize.small_1xl}
          fontFamily={FontsVariant.FigtreeRegular}
          color={Colors.secondary_055}
          style={{ marginTop: 3, marginLeft: 5 }}
        />
      )}
    </>
  );
};

type SelectedChipsProps = {
  data: any;
  values: string | string[] | null | undefined;
  onSelect?: (value: string | string[]) => void;
  Colors: any;
  wp: any;
  hp: any;
};

const SelectedChips = ({
  data,
  values,
  onSelect,
  Colors,
  wp,
  hp,
}: SelectedChipsProps) => {
  if (!values || !Array.isArray(values) || values.length === 0) return null;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: hp(1) }}>
      {values.map((item, index) => {
        const selectedItem = data?.find((d: any) => d.id === item);
        return (
          <View
            key={index}
            style={{
              backgroundColor: Colors.secondary_001,
              borderRadius: wp(5),
              paddingHorizontal: wp(3),
              paddingVertical: hp(0.6),
              marginRight: wp(2),
              marginBottom: hp(1),
              borderWidth: 1,
              borderColor: Colors.secondary_005,
              flexDirection: 'row',
              alignItems: 'center',
            }}>
            <CustomText
              text={selectedItem ? (selectedItem as any).name : item}
              fontSize={textSize.small_3x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_003}
            />
            <TouchableOpacity
              hitSlop={{ top: 5, bottom: 5, left: 20, right: 5 }}
              onPress={() => {
                const newValues = values.filter(v => v !== item);
                onSelect?.(newValues);
              }}
              style={{ marginLeft: wp(2) }}>
              <Image
                source={images.cross}
                resizeMode="contain"
                style={{
                  height: getResponsiveValue(wp(3), wp(3), wp(3), wp(2)),
                  width: getResponsiveValue(wp(3), wp(3), wp(3), wp(2)),
                }}
                tintColor={Colors.secondary_003}
              />
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};
