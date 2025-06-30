import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import CommonHeader from '../../Components/CommonHeader';
import { useResponsive } from '../../../Controller/Styles/useResponsive';
import { useColor } from '../../../Model/Color/useColor';
import { SizeType, useSize } from '../../../Utils/useSize';
import { BlankSpace } from '../../Components/BlankSpace';
import { CustomImage } from '../../Components/CustomImage';
import { images } from '../../../Utils/ImagePath';
import { CustomText } from '../../Components/CustomText';
import { FontsVariant } from '../../../Utils/fontsVariant';
import { textSize } from '../../../Utils/textSize';
import { CarePlansdata } from '../../Components/Const';
import { Button, ButtonVariant } from '../../Components/Button';
import VoiceNoteComp from '../Caregiver /CareGiverHistory/VoiceNoteComp';
import WrittenNoteComp from '../Caregiver /CareGiverHistory/WrittenNoteComp';

type VoiceAndNotePropTypes = {
  isShowTab?: boolean;
};

const AppointmentDetails = ({ isShowTab }: VoiceAndNotePropTypes) => {
  const { wp, hp } = useResponsive();
  const [selectedTab, setselectedTab] = useState<'Voice Note' | 'Written Note'>(
    'Voice Note',
  );
  const Colors = useColor();
  const { getSize } = useSize();
  const styles = StyleSheet.create({
    tabContainer: {
      marginTop: hp(4),
      flexDirection: 'row',
      backgroundColor: '#F4EEFD',
      borderColor: Colors.secondary_043,
      borderRadius: wp(8),
      paddingVertical: hp(0.2),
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

  const renderHeader = () => {
    return (
      <>
        <CommonHeader title={'Appointment History'} isBack={true} />
      </>
    );
  };

  const renderProfileSection = () => {
    return (
      <>
        <BlankSpace height={hp(6)} />
        <View
          style={{
            width: wp(90),
            backgroundColor: '#F4EEFD',
            height: wp(80),
            borderRadius: wp(8),
            alignSelf: 'center',
          }}>
          <View
            style={{
              borderRadius: wp(50),
              height: wp(22),
              alignItems: 'center',
              justifyContent: 'center',
              width: wp(22),
              bottom: hp(3),
              left: wp(33),
              backgroundColor: Colors.secondary_001,
            }}>
            <CustomImage
              source={images.staticuser6}
              resizeMode="contain"
              height={wp(20)}
              width={wp(20)}
            />
          </View>
          <View style={{ bottom: hp(2) }}>
            <CustomText
              text={'Lucy Zain'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_006}
              style={{ textAlign: 'center' }}
            />
            <BlankSpace height={hp(0.5)} />
            <CustomText
              text={'Home Health Aide'}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_2x}
              color={Colors.secondary_006}
              style={{ textAlign: 'center' }}
            />
          </View>
          <View
            style={{
              width: wp(80),
              alignSelf: 'center',
              height: wp(20),
              borderRadius: wp(4),
              backgroundColor: Colors.secondary_044,
            }}>
            <View style={{ flexDirection: 'row' }}>
              <CustomText
                text={'Start Treatment'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_006}
                style={{ paddingHorizontal: wp(5), marginTop: hp(2) }}
              />
              <BlankSpace width={wp(12)} />
              <CustomText
                text={'End Treatment'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_006}
                style={{ paddingHorizontal: wp(5), marginTop: hp(2) }}
              />
            </View>
            <BlankSpace height={hp(2)} />
            <View style={{ flexDirection: 'row' }}>
              <CustomImage
                source={images.whitecalender}
                // tintColor={Colors.default_001}
                resizeMode="contain"
                height={wp(5.5)}
                width={wp(5.5)}
                style={{ marginLeft: wp(8), marginBottom: hp(2) }}
              />
              <BlankSpace width={wp(6)} />
              <CustomText
                text={'8th Jan, 2025'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_006}
                style={{ bottom: hp(0.5) }}
              />
              <View
                style={{
                  backgroundColor: Colors.secondary_006,
                  height: wp(0.3),
                  width: wp(5),
                  marginLeft: wp(8),
                }}
              />
              <BlankSpace width={wp(5)} />
              <CustomImage
                source={images.whitecalender}
                resizeMode="contain"
                // tintColor={Colors.default_001}
                height={wp(5.5)}
                width={wp(5.5)}
                style={{ marginBottom: hp(2), marginRight: wp(1) }}
              />
              <BlankSpace width={wp(7)} />
              <CustomText
                text={'23rd Jan, 2025'}
                fontFamily={FontsVariant.FigtreeSemiBold}
                fontSize={textSize.small_2x}
                color={Colors.secondary_006}
                style={{ bottom: hp(0.5), right: wp(5) }}
              />
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              paddingHorizontal: wp(5),
              marginTop: hp(2),
            }}>
            <CustomText
              text={'Service Type: '}
              fontFamily={FontsVariant.FigtreeRegular}
              fontSize={textSize.small_4x}
              color={Colors.secondary_006}
            />
            <BlankSpace width={wp(2)} />
            <CustomText
              text={'Home Therapy'}
              fontFamily={FontsVariant.FigtreeSemiBold}
              fontSize={textSize.small_4x}
              color={Colors.secondary_006}
            />
          </View>
          <BlankSpace height={hp(1)} />
          <CustomText
            text={
              'It is a long established fact that a reader will be distracted. It is a long established fact that a reader will be distracted.'
            }
            fontFamily={FontsVariant.FigtreeRegular}
            fontSize={textSize.small_3x}
            color={Colors.secondary_004}
            style={{ width: wp(85), paddingHorizontal: wp(5) }}
          />
        </View>
      </>
    );
  };

  const renderProfileBody = () => {
    return (
      <>
        <View
          style={{
            width: wp(90),
            height: wp(90),
            backgroundColor: '#F4EEFD',
            alignSelf: 'center',
            borderTopWidth: wp(12),
            borderTopLeftRadius: wp(4),
            borderTopRightRadius: wp(4),
            borderColor: Colors.default_001,
          }}>
          <CustomText
            text={'Care plans'}
            fontFamily={FontsVariant.FigtreeSemiBold}
            fontSize={textSize.small_4x}
            color={Colors.secondary_001}
            style={{ paddingHorizontal: wp(5), bottom: hp(4) }}
          />
          <View style={{ alignSelf: 'center', marginRight: wp(2) }}>
            <FlatList
              data={CarePlansdata}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                return (
                  <>
                    <View
                      style={{
                        width: wp(40),
                        marginLeft: wp(2),
                        height: wp(12),
                        marginTop: hp(1),
                        borderRadius: wp(2),
                        borderWidth: wp(0.5),
                        borderColor: '#EAE2F9',
                        // paddingHorizontal:wp(5)
                      }}>
                      <View
                        style={{
                          backgroundColor: Colors.default_001,
                          width: wp(2),
                          height: wp(2),
                          borderRadius: wp(50),
                          left: wp(1),
                          top: hp(1.4),
                        }}
                      />
                      <CustomText
                        text={item.title}
                        fontFamily={FontsVariant.FigtreeRegular}
                        fontSize={textSize.small_2x}
                        color={Colors.secondary_006}
                        style={{ paddingHorizontal: wp(4) }}
                      />
                      <CustomText
                        text={item.day}
                        fontFamily={FontsVariant.FigtreeRegular}
                        fontSize={textSize.extraSmall_4x}
                        color={Colors.secondary_004}
                        style={{ marginTop: hp(0.5), paddingHorizontal: wp(4) }}
                      />
                    </View>
                  </>
                );
              }}
            />
          </View>
        </View>
      </>
    );
  };

  const renderButton = () => {
    return (
      <View style={{ alignSelf: 'center' }}>
        <Button
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6)}
          width={wp(90)}
          title={'Cancel'}
          onPress={() => console.log('testw2e')}
          variant={ButtonVariant.defaultBackground}
        />
        <BlankSpace height={hp(2)} />
        <Button
          titleSize={getSize(SizeType.small_5x)}
          height={hp(6)}
          width={wp(90)}
          title={'Reschedule'}
          onPress={() => console.log('testw2e')}
          variant={ButtonVariant.grayBackground1}
        />
      </View>
    );
  };

  const handleTabPress = (tabName: 'Voice Note' | 'Written Note') => {
    setselectedTab(tabName);
  };

  const renderTopTab = () => {
    return (
      <View style={styles.tabContainer}>
        <TouchableOpacity
          onPress={() => handleTabPress('Voice Note')}
          style={[
            styles.tabButton,
            selectedTab === 'Voice Note' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'Voice Note'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Voice Note' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleTabPress('Written Note')}
          style={[
            styles.tabButton,
            selectedTab === 'Written Note' && styles.activeTabButton,
          ]}>
          <CustomText
            text={'Written Note'}
            fontSize={textSize.small_3x}
            style={[
              styles.tabText,
              selectedTab === 'Written Note' && styles.activeTabText,
            ]}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderContent = () => {
    switch (selectedTab) {
      case 'Voice Note':
        return <VoiceNoteComp />;
      case 'Written Note':
        return <WrittenNoteComp />;
      default:
        return null;
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {renderHeader()}
      <BlankSpace height={hp(2)} />
      {renderProfileSection()}
      <BlankSpace height={hp(2)} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {isShowTab ? (
          <>
            {renderTopTab()}
            <BlankSpace height={hp(2)} />
            {renderContent()}
          </>
        ) : (
          renderProfileBody()
        )}
        {renderButton()}

        {/* {renderTopTab()}
        <BlankSpace height={hp(2)} />
        {renderContent()} */}
        <BlankSpace height={hp(5)} />
      </ScrollView>
    </View>
  );
};

export default AppointmentDetails;
