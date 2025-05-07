import React from 'react';
import {View, ScrollView, FlatList, TouchableOpacity} from 'react-native';
import VideoPlayer from '../../../Components/Caregiver/VideoPlayer';
import {CustomText} from '../../../Components/CustomText';
import {textSize} from '../../../../Utils/textSize';
import {FontsVariant} from '../../../../Utils/fontsVariant';
import {useColor} from '../../../../Model/Color/useColor';
import {CustomImage} from '../../../Components/CustomImage';
import {useResponsive} from '../../../../Controller/Styles/useResponsive';
import {BlankSpace} from '../../../Components/BlankSpace';
import ContentPlayCard from '../../../Components/Caregiver/ContentPlayCard';
import CategoryHeader from '../../../Components/CategoryHeader';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '../../../../Type/CommonTypes';

const TrainingDetailsScreen = () => {
  const Colors = useColor();
  const {wp, hp} = useResponsive();
  const navigation = useNavigation<NavigationProp>();
  return (
    <View style={{flex: 1, backgroundColor: 'white'}}>
      <VideoPlayer
        source={{
          uri: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        }}
      />
      <View
        style={{
          flex: 1,
          backgroundColor: 'white',
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          marginTop: -50,
        }}>
        <View style={{padding: 23}}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <View style={{flex: 3}}>
              <CustomText
                text="An Introduction to motion"
                fontSize={textSize.small_2xl}
                fontFamily={FontsVariant.FigtreeMedium}
                color={Colors.default_001}
              />
            </View>
            <View
              style={{flex: 1, flexDirection: 'row', justifyContent: 'center'}}>
              <CustomImage
                source={require('../../../../Assets/Images/share_details.png')}
                height={wp(6)}
                width={wp(6)}
                resizeMode="contain"
                onPress={() => {}}
              />
              <BlankSpace width={wp(5)} />
              <CustomImage
                source={require('../../../../Assets/Images/bookmark.png')}
                height={wp(6)}
                width={wp(6)}
                resizeMode="contain"
                onPress={() => {}}
              />
            </View>
          </View>
          <BlankSpace height={hp(1)} />
          <CustomText
            text="Motion and measurements of Distances"
            fontSize={textSize.small_5x}
            fontFamily={FontsVariant.FigtreeMedium}
            color={Colors.secondary_006}
          />
          <BlankSpace height={hp(1)} />
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <CustomImage
              source={require('../../../../Assets/Images/clock_gray.png')}
              height={wp(2.5)}
              width={wp(2.5)}
              resizeMode="contain"
              tintColor={Colors.secondary_054}
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text="3h 30mins"
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_054}
            />
            <BlankSpace width={wp(5)} />
            <CustomImage
              source={require('../../../../Assets/Images/youtube.png')}
              height={wp(3)}
              width={wp(3)}
              resizeMode="contain"
              tintColor={Colors.secondary_054}
            />
            <BlankSpace width={wp(1)} />
            <CustomText
              text="10 Videos"
              fontSize={textSize.small_2x}
              fontFamily={FontsVariant.FigtreeRegular}
              color={Colors.secondary_054}
            />
          </View>
        </View>

        <CategoryHeader
          topContainerStyle={{paddingHorizontal: wp(4)}}
          headText={'Videos'}
          hideViewAllBtn
          renderComponent={
            <FlatList
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: hp(20),
              }}
              data={[1, 2, 3, 4, 5, 6]}
              renderItem={({item}) => <ContentPlayCard />}
            />
          }
        />
      </View>
      <TouchableOpacity
        style={{
          borderRadius: wp(11) / 2,
          height: wp(11),
          width: wp(11),
          alignItems: 'center',
          justifyContent: 'center',
          position: 'absolute',
          top: hp(6),
          left: wp(4),
          backgroundColor: 'rgba(255, 255, 255, 0.5)',
          zIndex: 10,
          borderWidth:1,
          borderColor:'rgba(255, 255, 255, 0.23)'
        }}
        activeOpacity={0.7}
        onPress={() => navigation.goBack()}>
        <CustomImage
          source={require('../../../../Assets/Images/backarrow.png')}
          height={wp(5)}
          width={wp(5)}
          resizeMode="contain"
          onPress={() => navigation.goBack()}
        />
      </TouchableOpacity>
    </View>
  );
};

export default TrainingDetailsScreen;
