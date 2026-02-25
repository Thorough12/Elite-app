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
import { getOrientationValue, getResponsiveValue, useResponsive } from '../../Controller/Styles/useResponsive';
import { Screens } from './screenTypes';
import { images } from '../../Utils/ImagePath';
import { useColor } from '../../Model/Color/useColor';
import { WWAnimatedView } from '../../View/Components/atoms';

import { FontsVariant } from '../../Utils/fontsVariant';
import Dashboard from '../../View/Screens/Home/Dashboard';
import Emergency from '../../View/Screens/Home/Emergency';
import Settings from '../../View/Screens/Home/Settings';
import { useTranslation } from 'react-i18next';

const Bottom = createBottomTabNavigator();

// Custom TabBar component
const CustomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const { wp, hp } = useResponsive();
  const Colors = useColor();
  const { t } = useTranslation();
  const [pressCount, setPressCount] = useState<Record<string, number>>({});

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: Colors.secondary_001,
          height: getResponsiveValue(hp(9), hp(10), hp(7), hp(11)),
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
          // [Screens.History]: isFocused
          //   ? images.activeHistory
          //   : images.inactiveHistory,
          [Screens.Emergency]: isFocused
            ? images.activeEmergency
            : images.inactiveEmergency,
          // [Screens.Assesment]: isFocused
          //   ? images.activeassesment
          //   : images.inactiveassesment,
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
                style={[
                  styles.label,
                  {
                    color: isFocused ? Colors.default_001 : Colors.secondary_004,
                  },
                ]}>
                {t(label)}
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
    paddingBottom: 11,

    // borderTopWidth: 1,
    elevation: 0,
    justifyContent: 'space-around',
    alignItems: 'center',
    // height: '2100%',
    // backgroundColor: 'red',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    // elevation:0.1,
    // elevation:2,
    borderTopColor: '#E3E3E3',
  },
  indicatorContainer: {
    height: Platform.OS === 'ios' ? 4 : 4,
    width: 30,
    marginBottom: 1,
  },
  indicator: {
    height: 3,
    borderRadius: 2,
    width: 50,
    alignSelf: 'center',
  },
  label: {
    fontSize: getResponsiveValue(12, 12, 16, 16),
    fontWeight: '500',
    fontFamily: FontsVariant.FigtreeMedium,
    marginTop: 3,
    bottom: 2,
  },
});

const TabNavigation = () => {
  const Colors = useColor();

  return (
    <>
      <StatusBar
        backgroundColor={Colors.secondary_001}
        barStyle="light-content"

      />

      <Bottom.Navigator
        tabBar={props => <CustomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarShowLabel: true,
          animation: 'shift',
        }}>
        <Bottom.Screen name={Screens.Dashboard} component={Dashboard} />
        {/* <Bottom.Screen name={Screens.History} component={History} /> */}
        <Bottom.Screen name={Screens.Emergency} component={Emergency} />
        {/* <Bottom.Screen name={Screens.Assesment} component={Assesment} /> */}
        <Bottom.Screen name={Screens.Settings} component={Settings} />
      </Bottom.Navigator>
    </>
  );
};

export default TabNavigation;
