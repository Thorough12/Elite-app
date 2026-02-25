import {
  Image,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';
import React, { useState } from 'react';
import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { Screens } from './screenTypes';
import { images } from '../../Utils/ImagePath';
import { useColor } from '../../Model/Color/useColor';
import { WWAnimatedView } from '../../View/Components/atoms';

import { FontsVariant } from '../../Utils/fontsVariant';
import { HomeScreen } from '../../View/Screens/Caregiver /Home/HomeScreen';
import CaregiverEmergencyScreen from '../../View/Screens/Caregiver /Emergency/CaregiverEmergencyScreen';
import Settings from '../../View/Screens/Home/Settings';
import EvvDetailsScreen from '../../View/Screens/Caregiver /EVV/EvvDetailsScreen';
import TrainingScreen from '../../View/Screens/Caregiver /Training/TrainingScreen';
import { useTranslate } from '../../i18n/useTranslate';

const Bottom = createBottomTabNavigator();

// Custom TabBar component
const CustomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const { wp, hp } = useResponsive();
  const { translate } = useTranslate();
  const Colors = useColor();
  const [pressCount, setPressCount] = useState<Record<string, number>>({});
  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: Colors.secondary_001,
          // backgroundColor: 'red',
          height: getResponsiveValue(hp(9), wp(9), hp(7), hp(11)),
        },
      ]}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel || route.name;
        const isFocused = state.index === index;

        const icons: any = {
          [Screens.Dashboard]: isFocused
            ? images.activeHome
            : images.inactiveHome,
          [Screens.Emergency]: isFocused
            ? images.activeEmergency
            : images.inactiveEmergency,
          [Screens.EVV]: isFocused
            ? require('../../Assets/Images/clock_purple.png')
            : require('../../Assets/Images/clock_gray.png'),
          [Screens.Training]: isFocused
            ? require('../../Assets/../Assets/Images/training_purple.png')
            : require('../../Assets/../Assets/Images/training_gray.png'),
          [Screens.Settings]: isFocused
            ? images.activeSetting
            : images.inactiveSetting,
        };

        const source = icons[route.name];

        const onPress = () => {
          setPressCount(prev => ({
            ...prev,
            [route.key]: (prev[route.key] || 0) + 1,
          }));

          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const animKey = pressCount[route.key] || 0;

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={styles.tabItem}>
            {/* Indicator above the icon */}
            <View style={styles.indicatorContainer}>
              {isFocused && <View style={[styles.indicator, {}]} />}
            </View>
            {/* Animated Icon + Label */}
            <WWAnimatedView
              key={`tab-${route.key}-${animKey}`}
              type="zoomIn"
              duration={400}
              style={{ alignItems: 'center' }}
            >
              <Image
                source={source}
                style={{
                  width: getResponsiveValue(wp(5.3), hp(5.3), hp(3.3), wp(3.3)),
                  height: getResponsiveValue(wp(5.3), hp(5.3), hp(3.3), wp(3.3)),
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
            </WWAnimatedView>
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
    shadowColor: 'gray',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.13,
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
    fontSize: getResponsiveValue(11, 11, 16, 16),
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
          animation: 'shift',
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
