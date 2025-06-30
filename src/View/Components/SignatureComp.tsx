import React, { useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useResponsive } from '../../Controller/Styles/useResponsive';
import { useColor } from '../../Model/Color/useColor';
import { useSize } from '../../Utils/useSize';
import { FontsVariant } from '../../Utils/fontsVariant';
import { textSize } from '../../Utils/textSize';
import LinearGradient from 'react-native-linear-gradient';

const SignatureComp = ({onPress}:{onPress:(type:string)=>void}) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();

  const [activeTab, setActiveTab] = useState<'Draw' | 'Upload'>('');

  const tabs = [
    // {key: 'Type', label: 'Type'},
    { key: 'Draw', label: 'Draw' },
    { key: 'Upload', label: 'Upload' },
  ];

  const styles = StyleSheet.create({
    wrapper: {
      //   backgroundColor: Colors.secondary_001,
      padding: wp(0.1),
      borderRadius: wp(4),
      shadowColor: Colors.secondary_003,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    tabContainer: {
      flexDirection: 'row',
      //   backgroundColor: Colors.secondary_001,
      borderRadius: wp(4),
      padding: wp(2),
    },
    tab: {
      flex: 1,
      paddingVertical: hp(1),
      alignItems: 'center',
      borderRadius: wp(2),
    },
    activeTab: {
      backgroundColor: Colors.default_001,
      borderRadius: wp(2),
      height: wp(12),
      //   width:wp(15)

    },
    tabText: {
      fontFamily: FontsVariant.FigtreeSemiBold,
      fontSize: textSize.small_4x,
      color: Colors.default_001,
      marginTop: hp(0.5)
    },
    activeTabText: {
      color: Colors.secondary_001,
      fontFamily: FontsVariant.FigtreeSemiBold,
    },
  });

  return (
    <LinearGradient colors={['#F7F2FF', '#F1E9FF']} style={styles.wrapper}>
      <View style={styles.tabContainer}>
        {tabs.map(tab => (
          <TouchableOpacity

            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => {
              onPress(tab?.key)
              setActiveTab(tab.key as any)
            }}>
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.activeTabText,
              ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </LinearGradient>
  );
};

export default SignatureComp;
