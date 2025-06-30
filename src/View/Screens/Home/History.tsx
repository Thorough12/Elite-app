import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { CustomText } from '../../Components/CustomText';
import Ongoing from './Ongoing';
import Past from './Past';
import { BlankSpace } from '../../Components/BlankSpace';

const History = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const [selectedTab, setselectedTab] = useState<'On going' | 'Past'>(
    'On going',
  );

  const styles = StyleSheet.create({
    tabContainer: {
      marginTop: hp(4),
      flexDirection: 'row',
      backgroundColor: '#F4EEFD',
      borderColor: Colors.secondary_043,
      borderRadius: wp(8),
      paddingVertical: hp(0.8),
      alignSelf: 'center',
      width: wp(90),
      borderWidth: wp(0.4),
      elevation: 5,
      //   shadowColor: Colors.default_001,
    },
    tabButton: {
      flex: 1,
      paddingVertical: wp(3.5),
      borderRadius: wp(7),
      alignItems: 'center',
      justifyContent: 'center',
    },
    activeTabButton: {
      backgroundColor: '#a879ee',
      width: wp(20),
      marginLeft: wp(2),
      marginRight: wp(2),
      borderRadius: wp(7),
      alignSelf: 'center',
    },
    tabText: {
      color: Colors.default_001,
      fontSize: textSize.small_4x,
      fontFamily: FontsVariant.FigtreeSemiBold,
    },
    activeTabText: {
      color: 'white',
    },
    contentContainer: {
      paddingHorizontal: wp(5),
      //   marginTop: hp(5),
    },
  });

  const handleTabPress = (tabName: 'On going' | 'Past') => {
    setselectedTab(tabName);
  };

  const renderTopTab = () => {
    return (
      <View style={styles.tabContainer}>
        <TouchableOpacity
          onPress={() => handleTabPress('On going')}
          style={[
            styles.tabButton,
            selectedTab === 'On going' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'On going'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'On going' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleTabPress('Past')}
          style={[
            styles.tabButton,
            selectedTab === 'Past' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'Past'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Past' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'On going':
        return <Ongoing />;
      case 'Past':
        return <Past />;
      default:
        return null;
    }
  };

  const renderHeader = () => {
    return (
      <>
        <CommonHeader title={'Appointment History'} isBack={true} />
      </>
    );
  };

  return (
    <View>
      <BlankSpace height={Platform.OS === 'ios' ? hp(4) : hp(0)} />
      {renderHeader()}
      <BlankSpace height={hp(1)} />
      {renderTopTab()}
      <View style={styles.contentContainer}>{renderContent()}</View>
    </View>
  );
};

export default History;
