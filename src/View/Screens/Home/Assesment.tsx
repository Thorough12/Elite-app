import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import CommonHeader from '../../Components/CommonHeader';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { CustomText } from '../../Components/CustomText';
import AssesmentOngoing from './AssesmentOngoing';
import AssesmentUpcomming from './AssesmentUpcomming';
import AssesmentCompleted from './AssesmentCompleted';
import { useSafeArea } from '../../../Adapter/SafeAreaView/useSafeArea';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ColorName } from '../../../Model/Color/ColorName';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';
import { getResponsiveValue } from '../../../Controller/Styles/useResponsive';
import { WWAnimatedView } from '../../Components/atoms';

const Assesment = () => {
  const { wp, hp } = useResponsive();
  const { hasNotch } = useSafeArea();
  const insets = useSafeAreaInsets();
  const { translate } = useTranslate();
  const [selectedTab, setselectedTab] = useState<
    'On going' | 'Upcomming' | 'Completed'
  >('Upcomming');
  const Colors = useColor();
  const { getSize } = useSize();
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
      fontSize: getResponsiveValue(textSize.small_3x, textSize.small_3x, textSize.small_3x, textSize.medium_5x),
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

  const handleTabPress = (tabName: 'On going' | 'Upcomming' | 'Completed') => {
    setselectedTab(tabName);
  };

  const renderTopTab = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={300} delay={200}>
        <View style={styles.tabContainer}>
          {/* <TouchableOpacity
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
        </TouchableOpacity> */}

          <TouchableOpacity
            onPress={() => handleTabPress('Upcomming')}
            style={[
              styles.tabButton,
              selectedTab === 'Upcomming' && styles.activeTabButton,
            ]}>
            <WWAnimatedView key={`upcoming-${selectedTab === 'Upcomming'}`} type={selectedTab === 'Upcomming' ? 'zoomIn' : 'fadeIn'} duration={200}>
              <CustomText
                text={translate(lngKey.Upcomming)}
                fontSize={textSize.small_3x}
                style={[
                  styles.tabText,
                  selectedTab === 'Upcomming' && styles.activeTabText,
                ]}
              />
            </WWAnimatedView>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleTabPress('Completed')}
            style={[
              styles.tabButton,
              selectedTab === 'Completed' && styles.activeTabButton,
            ]}>
            <WWAnimatedView key={`completed-${selectedTab === 'Completed'}`} type={selectedTab === 'Completed' ? 'zoomIn' : 'fadeIn'} duration={200}>
              <CustomText
                text={translate(lngKey.Completed)}
                fontSize={textSize.small_3x}
                style={[
                  styles.tabText,
                  selectedTab === 'Completed' && styles.activeTabText,
                ]}
              />
            </WWAnimatedView>
          </TouchableOpacity>
        </View>
      </WWAnimatedView>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      // case 'On going':
      //   return <AssesmentOngoing />;
      case 'Upcomming':
        return (
          <View style={styles.contentContainer}><AssesmentUpcomming /></View>
        );
      case 'Completed':
        return (
          <View style={styles.contentContainer}><AssesmentCompleted /></View>
        );
      default:
        return null;
    }
  };

  const renderHeader = () => {
    return (
      <WWAnimatedView type="zoomIn" duration={400} delay={100}>
        <CommonHeader title={translate(lngKey.Assesments)} isBack={true} />
      </WWAnimatedView>
    );
  };

  return (
    <View
      style={{
        flex: 1,
        paddingTop: hasNotch() ? insets.top / 2 : 0,
        backgroundColor: Colors?.[ColorName.secondary_001],
      }}>
      {renderHeader()}
      {renderTopTab()}
      {renderContent()}
    </View>
  );
};

export default Assesment;
