import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {useColor} from '../../../../Model/Color/useColor';
import {useSize} from '../../../../Utils/useSize';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {CustomText} from '../../../Components/CustomText';
import CommonHeader from '../../../Components/CommonHeader';
import {BlankSpace} from '../../../Components/BlankSpace';
import Completed from './Completed';
import Upcomming from './Upcomming';
import Recent from './Recent';
import {useTranslate} from '../../../../i18n/useTranslate';
import {lngKey} from '../../../../i18n/lngKey';

const CareGiverAssesment = () => {
  const {wp, hp} = useResponsive();
  const {translate} = useTranslate();
  const Colors = useColor();
  const {getSize} = useSize();
  const [selectedTab, setSelectedTab] = useState<
    'Recent' | 'Upcoming' | 'Completed'
  >('Recent');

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

  const handleTabPress = (tabName: 'Recent' | 'Upcomming' | 'Completed') => {
    setSelectedTab(tabName);
  };

  const renderTopTab = () => {
    return (
      <View style={styles.tabContainer}>
        <TouchableOpacity
          onPress={() => handleTabPress('Recent')}
          style={[
            styles.tabButton,
            selectedTab === 'Recent' && styles.activeTabButton,
          ]}>
          <CustomText
            text={translate(lngKey.Recent)}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Recent' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleTabPress('Upcomming')}
          style={[
            styles.tabButton,
            selectedTab === 'Upcomming' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'Upcomming'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Upcomming' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleTabPress('Completed')}
          style={[
            styles.tabButton,
            selectedTab === 'Completed' && styles.activeTabButton,
          ]}>
          <CustomText
            text={translate(lngKey.Completed)}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Completed' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'Recent':
        return <Recent />;
      case 'Upcomming':
        return <Upcomming />;
      case 'Completed':
        return <Completed />;
      default:
        return null;
    }
  };

  const renderHeader = () => {
    return (
      <>
        <CommonHeader title={translate(lngKey.Assesments)} isBack={true} />
      </>
    );
  };

  return (
    <View>
      {renderHeader()}
      <BlankSpace height={hp(2)} />
      {renderTopTab()}
      <View style={styles.contentContainer}>{renderContent()}</View>
    </View>
  );
};

export default CareGiverAssesment;
