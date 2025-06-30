import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import Defaultbackground from '../../Components/Defaultbackground';
import CommonHeader from '../../Components/CommonHeader';
import { CustomText } from '../../Components/CustomText';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { BlankSpace } from '../../Components/BlankSpace';
import GeneralComp from './GeneralComp';
import ComplianceForm from './ComplianceForm';
import JobPostComp from './JobPostComp';

const Notification = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { getSize } = useSize();
  const [selectedTab, setselectedTab] = useState<
    'General' | 'Complaince Form' | 'Job Post'
  >('General');

  const styles = StyleSheet.create({
    tabContainer: {
      marginTop: hp(4),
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
      //  if doesn't work replace the styles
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
    tabName: 'General' | 'Complaince Form' | 'Job Post',
  ) => {
    setselectedTab(tabName);
  };

  const renderHeader = () => {
    return (
      <>
        <CommonHeader title={'Notification'} isBack={true} />
      </>
    );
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
          onPress={() => handleTabPress('Complaince Form')}
          style={[
            styles.tabButton,
            selectedTab === 'Complaince Form' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'Complaince Form'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Complaince Form' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>

        {/* <TouchableOpacity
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
        </TouchableOpacity> */}
      </View>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'General':
        return <GeneralComp />;
      case 'Complaince Form':
        return <ComplianceForm />;
      // case 'Job Post':
      //   return <JobPostComp />;
      default:
        return null;
    }
  };

  return (
    <Defaultbackground isFullWidthEnabled={true}>
      {/* <BlankSpace height={Platform.OS === 'ios' ? hp(2) : hp(0)} /> */}
      {renderHeader()}
      <BlankSpace height={hp(2)} />
      {renderTopTab()}
      <BlankSpace height={hp(3)} />
      <View style={styles.contentContainer}>{renderContent()}</View>
    </Defaultbackground>
  );
};

export default Notification;
