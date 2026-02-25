/* eslint-disable react-native/no-inline-styles */
// LanguageSelectComp.tsx
import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ListRenderItem,
  ViewStyle,
} from 'react-native';

import { getOrientationValue, getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import Background from './Background';
import { LanguageSelectionData } from './Const';
import { BlankSpace } from './BlankSpace';
import { CustomImage } from './CustomImage';
import { CustomText } from './CustomText';
import { textSize } from '../../Utils/textSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { LanguageType } from '../../Types/types';
import { useAppSelector } from '../../Adapter/Redux/Store/useAppSelector';
import { useDimensions } from '../../Hooks/responsive';
import { WWAnimatedView } from './atoms';

interface LanguageSelectCompProps {
  onPress: (item: LanguageType) => void;
}

const LanguageSelectComp: React.FC<LanguageSelectCompProps> = ({ onPress }) => {

  const language = useAppSelector(state => state.AuthSlice.LANGUAGE);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageType | null>(
    language,
  );
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { isPortrait, isTablet } = useDimensions();

  const isSelected = (item: LanguageType): boolean => {
    return selectedLanguage?.value === item.value;
  };

  const handlePress = (item: LanguageType) => {
    setSelectedLanguage(item);
    onPress(item);
  };

  const renderItem: ListRenderItem<LanguageType> = ({ item, index }) => {
    const selected = isSelected(item);

    return (
      <WWAnimatedView type="slideScale" duration={150} delay={index * 40}>
        <TouchableOpacity
          onPress={() => handlePress(item)}
          style={styles.itemContainer(wp, hp) as ViewStyle}>
          <View style={styles.imageContainer(wp, Colors, selected, hp) as ViewStyle}>
            <View
              style={{
                height: getResponsiveValue(wp(11), wp(11), wp(11), wp(11)),
                width: wp(11),
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(150, 103, 224, 0.17)',
                borderRadius: wp(11) / 2,
                position: 'relative',
              }}>
              {/* Language Flag */}
              <CustomImage
                source={item.img}
                height={wp(9.5)}
                width={wp(9.5)}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  margin: 'auto',
                  borderRadius: wp(9.5) / 2,
                }}
              />

              {selected && (
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    right: 0,
                    borderRadius: wp(11) / 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(92, 45, 165, 0.8)',
                  }}>
                  <CustomImage
                    source={require('../../Assets/Images/check.png')}
                    height={wp(4)}
                    width={wp(4)}
                  />
                </View>
              )}
            </View>

            <BlankSpace height={hp(0.5)} />
            <CustomText
              text={item.language}
              fontSize={isPortrait ? textSize.small_4x : textSize.small_1xl}
              fontFamily={FontsVariant.FigtreeSemiBold}
              color={selected ? Colors.secondary_001 : Colors.secondary_014}
              style={{
                textAlign: 'center',
              }}
            />
            <BlankSpace height={hp(0.5)} />
          </View>
        </TouchableOpacity>
      </WWAnimatedView>
    );
  };

  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      numColumns={3}
      data={LanguageSelectionData}
      renderItem={renderItem}
      keyExtractor={item => item.id.toString()}
    />
  );
};

// Dynamic styles
const styles = {
  itemContainer: (
    wp: (val: number) => number,
    hp: (val: number) => number,
  ) => ({
    alignItems: 'center',
    width: wp(33),
    marginTop: hp(2.5),
  }),
  imageContainer: (
    wp: (val: number) => number,
    Colors: ReturnType<typeof useColor>,
    isSelected: boolean,
    hp: (val: number) => number,
  ) => ({
    width: getResponsiveValue(wp(25), wp(21), wp(29), wp(22)),
    height: getResponsiveValue(wp(25), wp(21), wp(26), wp(20)),
    borderRadius: getResponsiveValue(wp(6), wp(5), wp(5), wp(4)),
    borderWidth: wp(0.2),
    backgroundColor: isSelected
      ? Colors.default_001
      : 'rgba(150, 103, 224, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: Colors.secondary_013,
    borderBottomWidth: isSelected ? 0 : wp(1),
  }),
};

export default LanguageSelectComp;
