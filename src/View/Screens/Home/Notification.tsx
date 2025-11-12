import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import { getResponsiveValue, useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { useSize } from '../../../Utils/useSize';
import Defaultbackground from '../../Components/Defaultbackground';
import CommonHeader from '../../Components/CommonHeader';
import { CustomText } from '../../Components/CustomText';
import { textSize } from '../../../Utils/textSize';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { BlankSpace } from '../../Components/BlankSpace';
import ComplianceForm from '../Caregiver /Notification/ComplianceForm';
import { useSafeArea } from '../../../Adapter/SafeAreaView/useSafeArea';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import General from '../Caregiver /Notification/General';
import JobPost from '../Caregiver /Notification/JobPost';
import { isCaregiver } from '../../../Utils/utilsMethods';
import { UserType } from '../../../Types/AuthTypes';
import { useAppSelector } from '../../../Adapter/Redux/Store/useAppSelector';
import { useTranslate } from '../../../i18n/useTranslate';
import { lngKey } from '../../../i18n/lngKey';

const Notification = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();
  const [selectedTab, setselectedTab] = useState<
    'General' | 'Complaince Form' | 'Job Post'
  >('General');

  const { hasNotch } = useSafeArea();
  const insets = useSafeAreaInsets();
  const userDetails: UserType = useAppSelector(state => state.AuthSlice.USER);

  const styles = StyleSheet.create({
    tabContainer: {
      marginTop: hp(1),
      flexDirection: 'row',
      backgroundColor: '#F4EEFD',
      borderColor: Colors.secondary_043,
      borderRadius: wp(8),
      paddingVertical: getResponsiveValue(hp(0.8), hp(1.2), hp(0.6), hp(1.2)),
      alignSelf: 'center',
      width: wp(95),
      borderWidth: wp(0.4),
      elevation: 5,

      //   shadowColor: Colors.default_001,
    },
    tabButton: {
      flex: 1,
      paddingVertical: getResponsiveValue(wp(3.5), wp(2.4), wp(2.4), wp(1.8)),
      borderRadius: wp(7),
      alignItems: 'center',
      justifyContent: 'center',
    },
    activeTabButton: {
      backgroundColor: '#a879ee',
      //  if doesn't work replace the styles
      width: wp(20),
      marginLeft: getResponsiveValue(wp(2), wp(1), wp(1.1), wp(0.8)),
      marginRight: getResponsiveValue(wp(2), wp(1), wp(1.1), wp(0.8)),
      borderRadius: wp(7),
      alignSelf: 'center',
    },
    tabText: {
      color: Colors.default_001,
      fontSize: getResponsiveValue(textSize.small_3x, textSize.small_5x, textSize.medium_1x, textSize.medium_2x),
      fontFamily: FontsVariant.FigtreeSemiBold,
    },
    activeTabText: {
      color: 'white',
    },
    contentContainer: {

      flex: 1,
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
        <CommonHeader title={translate(lngKey.Notification)} isBack={true} />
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
            text={translate(lngKey.General)}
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
            text={translate(lngKey.ComplainceForm)}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Complaince Form' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>

        {isCaregiver(userDetails?.role) && (
          <TouchableOpacity
            onPress={() => handleTabPress('Job Post')}
            style={[
              styles.tabButton,
              selectedTab === 'Job Post' && styles.activeTabButton,
            ]}>
            <CustomText
              text={translate(lngKey.JobPost)}
              fontSize={textSize.small_3x}
              style={[
                styles.tabText,
                selectedTab === 'Job Post' && styles.activeTabText,
              ]}
            />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'General':
        return <General />;
      case 'Complaince Form':
        return <ComplianceForm />;
      case 'Job Post':
        return <JobPost />;
      default:
        return null;
    }
  };

  return (
    <View
      style={{
        flex: 1,
        paddingTop: hasNotch() ? insets.top / 2 : 0,
        backgroundColor: 'white',
      }}>
      {renderHeader()}
      {renderTopTab()}
      <BlankSpace height={hp(1.5)} />
      <View style={styles.contentContainer}>{renderContent()}</View>
    </View>
  );
};

export default Notification;
