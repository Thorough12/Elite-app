import {
  Image,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';
import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useResponsive} from '../../Controller/Styles/useResponsive';
import {Screens} from './screenTypes';
import {images} from '../../Utils/ImagePath';
import {useColor} from '../../Model/Color/useColor';

import {FontsVariant} from '../../Utils/fontsVariant';
import {HomeScreen} from '../../View/Screens/Caregiver /Home/HomeScreen';
import CaregiverEmergencyScreen from '../../View/Screens/Caregiver /Emergency/CaregiverEmergencyScreen';
import Settings from '../../View/Screens/Home/Settings';
import EvvDetailsScreen from '../../View/Screens/Caregiver /EVV/EvvDetailsScreen';
import TrainingScreen from '../../View/Screens/Caregiver /Training/TrainingScreen';
import {useTranslate} from '../../i18n/useTranslate';

const Bottom = createBottomTabNavigator();

// Custom TabBar component
const CustomTabBar = ({state, descriptors, navigation}: any) => {
  const {wp, hp} = useResponsive();
  const {translate} = useTranslate();
  const Colors = useColor();
  console.log(wp(5.3));
  return (
    <View
      style={[
        styles.tabBar,
        {backgroundColor: Colors.secondary_001, height: hp(9)},
      ]}>
      {state.routes.map((route: any, index: number) => {
        const {options} = descriptors[route.key];
        const label = options.tabBarLabel || route.name;
        const isFocused = state.index === index;

        const icons: any = {
          [Screens.Dashboard]: isFocused
            ? images.activeHome
            : images.inactiveHome,
          //   [Screens.History]: isFocused
          //     ? images.activeHistory
          //     : images.inactiveHistory,
          [Screens.Emergency]: isFocused
            ? images.activeEmergency
            : images.inactiveEmergency,
          [Screens.EVV]: isFocused
            ? require('../../Assets/Images/clock_purple.png')
            : require('../../Assets/Images/clock_gray.png'),
          //   [Screens.Assessment]: isFocused
          //     ? require('../../Assets/../Assets/Images/assessment_purple.png')
          //     : require('../../Assets/../Assets/Images/assessment_gray.png'),
          [Screens.Training]: isFocused
            ? require('../../Assets/../Assets/Images/training_purple.png')
            : require('../../Assets/../Assets/Images/training_gray.png'),
          [Screens.Settings]: isFocused
            ? images.activeSetting
            : images.inactiveSetting,
        };

        const source = icons[route.name];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={styles.tabItem}>
            <Image
              source={source}
              style={{
                width: wp(5.3),
                height: wp(5.3),

                resizeMode: 'contain',
                alignSelf: 'center',
              }}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: isFocused ? Colors.default_001 : Colors.secondary_004,
                },
              ]}>
              {translate(label)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    width: '100%',
    paddingHorizontal: 5,
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: {width: 0, height: -3},
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorContainer: {
    height: Platform.OS === 'ios' ? 4 : 4,
    // width: 30,
    marginBottom: 3,
  },
  indicator: {
    height: 3,
    borderRadius: 2,
    width: 50,
    alignSelf: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    fontFamily: FontsVariant.FigtreeRegular,
    marginTop: 6,
  },
});

const CaregiverBottomTab = () => {
  const Colors = useColor();
  return (
    <>
      <StatusBar
        backgroundColor={Colors.secondary_001}
        barStyle="dark-content"
      />
      <Bottom.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarShowLabel: true,
        }}>
        <Bottom.Screen name={Screens.Dashboard} component={HomeScreen} />
        {/* <Bottom.Screen name={Screens.History} component={HomeScreen} /> */}
        <Bottom.Screen
          name={Screens.Emergency}
          component={CaregiverEmergencyScreen}
        />
        <Bottom.Screen name={Screens.EVV} component={EvvDetailsScreen} />
        {/* <Bottom.Screen name={Screens.Assessment} component={HomeScreen} /> */}
        <Bottom.Screen name={Screens.Training} component={TrainingScreen} />
        <Bottom.Screen name={Screens.Settings} component={Settings} />
      </Bottom.Navigator>
    </>
  );
};

export default CaregiverBottomTab;
