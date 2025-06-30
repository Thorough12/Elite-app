import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import { useResponsive } from '../../../../Controller/Styles/useResponsive';
import { useColor } from '../../../../Model/Color/useColor';
import { useSize } from '../../../../Utils/useSize';
import { textSize } from '../../../../Utils/textSize';
import { FontsVariant } from '../../../../Utils/fontsVariant';
import { CustomText } from '../../../Components/CustomText';
import CommonHeader from '../../../Components/CommonHeader';
import JobPost from './JobPost';
import ComplianceForm from './ComplianceForm';
import General from './General';
import { BlankSpace } from '../../../Components/BlankSpace';
import { useSafeArea } from '../../../../Adapter/SafeAreaView/useSafeArea';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CareGiverNotification = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const { hasNotch } = useSafeArea();
  const insets = useSafeAreaInsets();
  const [selectedTab, setselectedTab] = useState<
    'General' | 'Compliance Form' | 'Job Post'
  >('General');

  const styles = StyleSheet.create({
    tabContainer: {
      marginTop: hp(1),
      flexDirection: 'row',
      backgroundColor: '#F4EEFD',
      borderColor: Colors.secondary_043,
      borderRadius: wp(8),
      paddingVertical: hp(0.8),
      alignSelf: 'center',
      width: wp(95),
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
      fontSize: textSize.small_3x,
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

  const handleTabPress = (
    tabName: 'General' | 'Compliance Form' | 'Job Post',
  ) => {
    setselectedTab(tabName);
  };

  const renderTopTab = () => {
    return (
      <View style={styles.tabContainer}>
        <TouchableOpacity
          onPress={() => handleTabPress('General')}
          style={[
            styles.tabButton,
            selectedTab === 'General' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'General'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'General' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleTabPress('Compliance Form')}
          style={[
            styles.tabButton,
            selectedTab === 'Compliance Form' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'Compliance Form'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Compliance Form' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleTabPress('Job Post')}
          style={[
            styles.tabButton,
            selectedTab === 'Job Post' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'Job Post'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Job Post' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'General':
        return <General />;
      case 'Compliance Form':
        return <ComplianceForm />;
      case 'Job Post':
        return <JobPost />;
      default:
        return null;
    }
  };

  const renderHeader = () => {
    return (
      <>
        <CommonHeader title={'Notification'} isBack={true} />
      </>
    );
  };

  return (
    <View style={{flex:1 ,  paddingTop: hasNotch() ? insets.top / 2 : 0}}>
      {renderHeader()}
      {renderTopTab()}
      <View style={styles.contentContainer}>{renderContent()}</View>
    </View>
  );
};

export default CareGiverNotification;
