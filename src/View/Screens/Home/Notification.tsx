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
import RBSheetWrapper from '../../../Adapter/BottomSheet/RBSheetWraper';
import { JobItem } from '../../../Types/ComplainsFormType';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { ScrollView } from 'react-native';
import { WWAnimatedView } from '../../Components/atoms';

const Notification = () => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { translate } = useTranslate();
  const { getSize } = useSize();
  const [selectedTab, setselectedTab] = useState<
    'General' | 'Complaince Form' | 'Job Post'
  >('General');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);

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
      fontSize: getResponsiveValue(textSize.small_2xl, textSize.small_2xl, textSize.medium_1x, textSize.medium_2x),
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
      <WWAnimatedView type="zoomIn" duration={400} delay={100}>
        <CommonHeader title={translate(lngKey.Notification)} isBack={true} />
      </WWAnimatedView>
    );
  };

  const renderTopTab = () => {
    return (
      <WWAnimatedView type="slideScale" duration={300} delay={200}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            onPress={() => handleTabPress('General')}
            style={[
              styles.tabButton,
              selectedTab === 'General' && styles.activeTabButton,
            ]}>
            <WWAnimatedView key={`general-${selectedTab === 'General'}`} type={selectedTab === 'General' ? 'zoomIn' : 'fadeIn'} duration={200}>
              <CustomText
                text={translate(lngKey.General)}
                fontSize={textSize.small_3x}
                style={[
                  styles.tabText,
                  selectedTab === 'General' && styles.activeTabText,
                ]}
              />
            </WWAnimatedView>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleTabPress('Complaince Form')}
            style={[
              styles.tabButton,
              selectedTab === 'Complaince Form' && styles.activeTabButton,
            ]}>
            <WWAnimatedView key={`compliance-${selectedTab === 'Complaince Form'}`} type={selectedTab === 'Complaince Form' ? 'zoomIn' : 'fadeIn'} duration={200}>
              <CustomText
                text={translate(lngKey.ComplainceForm)}
                fontSize={textSize.small_3x}
                style={[
                  styles.tabText,
                  selectedTab === 'Complaince Form' && styles.activeTabText,
                ]}
              />
            </WWAnimatedView>
          </TouchableOpacity>

          {isCaregiver(userDetails?.role) && (
            <TouchableOpacity
              onPress={() => handleTabPress('Job Post')}
              style={[
                styles.tabButton,
                selectedTab === 'Job Post' && styles.activeTabButton,
              ]}>
              <WWAnimatedView key={`job-${selectedTab === 'Job Post'}`} type={selectedTab === 'Job Post' ? 'zoomIn' : 'fadeIn'} duration={200}>
                <CustomText
                  text={translate(lngKey.JobPost)}
                  fontSize={textSize.small_3x}
                  style={[
                    styles.tabText,
                    selectedTab === 'Job Post' && styles.activeTabText,
                  ]}
                />
              </WWAnimatedView>
            </TouchableOpacity>
          )}
        </View>
      </WWAnimatedView>
    );
  };

  const renderModal = () => {
    if (!selectedJob) return null;
    return (
      <RBSheetWrapper
        height={getResponsiveValue(hp(36), wp(42), hp(42), wp(36))}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}>
        <ScrollView
          style={{
            flex: 1,
            paddingBottom: hp(8),
            top: getResponsiveValue(hp(2), hp(2), hp(0), hp(0)),
          }}>
          <TouchableOpacity
            onPress={() => setModalVisible(false)}
            style={{
              backgroundColor: '#F4EEFD',
              height: getResponsiveValue(wp(10), wp(10), wp(10), wp(5)),
              width: getResponsiveValue(wp(10), wp(10), wp(10), wp(5)),
              position: 'absolute',
              top: hp(0),
              right: wp(5),
              zIndex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: wp(50),
            }}>
            <CustomImage
              source={images.cross}
              resizeMode="contain"
              height={getResponsiveValue(hp(3.5), hp(3.5), hp(3.5), hp(3))}
              width={getResponsiveValue(wp(3.5), wp(3.5), wp(3.5), wp(3))}
            />
          </TouchableOpacity>
          <BlankSpace height={hp(2)} />
          <CustomText
            text={selectedJob.title}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_003}
            style={{ textAlign: 'center', marginHorizontal: wp(5) }}
          />
          <BlankSpace height={hp(1)} />
          <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
            <CustomImage
              source={images.marker}
              resizeMode="contain"
              height={wp(4.5)}
              width={wp(4.5)}
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text={
                selectedJob?.street_address +
                ', ' +
                selectedJob?.city +
                ', ' +
                selectedJob?.state
              }
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_2x}
              color={Colors.secondary_004}
            />
          </View>
          <BlankSpace height={hp(2)} />
          <View style={{ paddingHorizontal: wp(5) }}>
            <CustomText
              text={'Description'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_3x}
              color={Colors.secondary_003}
            />
            <BlankSpace height={hp(1)} />
            <CustomText
              text={selectedJob.job_description}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_2x}
              color={Colors.secondary_004}
              style={{ lineHeight: wp(5) }}
            />
          </View>
          <BlankSpace height={hp(4)} />
        </ScrollView>
      </RBSheetWrapper>
    );
  };

  const renderContent = () => {
    let content = null;
    switch (selectedTab) {
      case 'General':
        content = (
          <General />
        );
        break;
      case 'Complaince Form':
        content = (
          <ComplianceForm />
        );
        break;
      case 'Job Post':
        content = (
          <JobPost
            onJobPress={item => {
              setSelectedJob(item);
              setModalVisible(true);
            }}
          />
        );
        break;
      default:
        content = null;
    }

    return (
      <WWAnimatedView key={selectedTab} type="fadeIn" duration={400} style={{ flex: 1 }}>
        {content}
      </WWAnimatedView>
    );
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
      {renderModal()}
    </View>
  );
};

export default Notification;
