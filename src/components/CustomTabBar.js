import React, { useEffect, useRef, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions, Animated, Keyboard, Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Activity, MessageCircle, Scan, Stethoscope, UserCircle } from 'lucide-react-native';

const { width } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 65;
const TABS_COUNT = 5;

const PILL_WIDTH = width - 40;
const PILL_TAB_WIDTH = PILL_WIDTH / TABS_COUNT;

const CURVE_DEPTH = 46;
const CURVE_WIDTH = 100;

const HUGE_WIDTH = width * 3;
const CX = HUGE_WIDTH / 2;
const p1 = CX - (CURVE_WIDTH / 2);
const p4 = CX + (CURVE_WIDTH / 2);

const fillPathData = `
  M 0 0
  L ${p1} 0
  C ${p1 + 16} 0, ${CX - 32} ${CURVE_DEPTH}, ${CX} ${CURVE_DEPTH}
  C ${CX + 32} ${CURVE_DEPTH}, ${p4 - 16} 0, ${p4} 0
  L ${HUGE_WIDTH} 0
  L ${HUGE_WIDTH} ${TAB_BAR_HEIGHT + 10}
  L 0 ${TAB_BAR_HEIGHT + 10}
  Z
`;

const strokePathData = `
  M ${p1} 0
  C ${p1 + 16} 0, ${CX - 32} ${CURVE_DEPTH}, ${CX} ${CURVE_DEPTH}
  C ${CX + 32} ${CURVE_DEPTH}, ${p4 - 16} 0, ${p4} 0
`;

const getIconForRoute = (routeName) => {
  switch (routeName) {
    case 'Dashboard': return Activity;
    case 'Chat': return MessageCircle;
    case 'Scan': return Scan;
    case 'Doctor': return Stethoscope;
    case 'Profile': return UserCircle;
    default: return Activity;
  }
};

const AnimatedIcon = ({ isActive, IconComponent }) => {
  const animatedValue = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: isActive ? 1 : 0,
      useNativeDriver: true,
      tension: 60,
      friction: 7,
    }).start();
  }, [isActive]);

  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -28], 
  });

  const opacityActive = animatedValue;
  const opacityInactive = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });

  return (
    <Animated.View style={[styles.iconWrapper, { transform: [{ translateY }] }]}>
      <Animated.View style={[styles.iconCircle, { position: 'absolute', opacity: opacityInactive }]}>
        <IconComponent size={24} color="#94a3b8" />
      </Animated.View>

      <Animated.View style={[styles.iconCircle, { position: 'absolute', opacity: opacityActive }]}>
        <IconComponent size={24} color="#ffffff" />
      </Animated.View>
    </Animated.View>
  );
};

export default function CustomTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const animatedX = useRef(new Animated.Value(0)).current;
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const keyboardWillHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardWillHideListener.remove();
      keyboardWillShowListener.remove();
    };
  }, []);

  useEffect(() => {
    const activeTabIndex = state.index;
    const targetX = (PILL_TAB_WIDTH * activeTabIndex) + (PILL_TAB_WIDTH / 2); 

    Animated.spring(animatedX, {
      toValue: targetX,
      useNativeDriver: true,
      tension: 50,
      friction: 8,
    }).start();
  }, [state.index]);

  if (isKeyboardVisible) return null;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 20 }]}>
      
      {/* The Shadow Caster (iOS only, no backgroundColor so it wraps the clipped shape perfectly) */}
      <View style={[styles.shadowCaster, { bottom: insets.bottom + 20 }]}>
        
        {/* Layer 2: The Clipped Transparent Pill (Shows the true cutout) */}
        <View style={styles.pillBackground}>
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: animatedX }] }]}>
          
          <Svg 
            width={HUGE_WIDTH} 
            height={TAB_BAR_HEIGHT + 10} 
            style={{ position: 'absolute', left: -CX, top: 0 }}
          >
            <Path 
              d={fillPathData} 
              fill="#ffffff" 
            />
            <Path 
              d={strokePathData} 
              fill="none" 
              stroke="#14b8a6" 
              strokeWidth="3" 
            />
          </Svg>

        </Animated.View>
      </View>
    </View>

      {/* Layer 3: The Floating Teal Circle */}
      <Animated.View style={[styles.slidingContainer, { transform: [{ translateX: animatedX }] }]}>
        <View style={styles.slidingTealCircle} />
      </Animated.View>

      {/* Layer 4: Tab Buttons & Icons */}
      <View style={styles.tabButtonsContainer}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const IconComponent = getIconForRoute(route.name);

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
              activeOpacity={1}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              style={styles.tabButton}
            >
              <AnimatedIcon isActive={isFocused} IconComponent={IconComponent} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: 'transparent',
    paddingTop: 10,
    elevation: 0, 
  },
  shadowCaster: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: TAB_BAR_HEIGHT,
    shadowColor: '#14b8a6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    zIndex: 3,
  },
  pillBackground: {
    flex: 1,
    backgroundColor: 'transparent',
    borderRadius: 35, 
    overflow: 'hidden',
  },
  strokeCircle: {
    position: 'absolute',
    left: -42, 
    top: -30,  
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#14b8a6', 
  },
  maskCircle: {
    position: 'absolute',
    left: -39, 
    top: -27,  
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'transparent', 
  },
  slidingContainer: {
    position: 'absolute',
    top: 10,
    left: 20, 
    width: 0, 
    height: 0,
    elevation: 5, 
    zIndex: 5,
  },
  slidingTealCircle: {
    position: 'absolute',
    left: -28, 
    top: -24, 
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#14b8a6',
    elevation: 6,
    shadowColor: '#14b8a6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  tabButtonsContainer: {
    flexDirection: 'row',
    height: TAB_BAR_HEIGHT,
    marginLeft: 20,
    marginRight: 20,
    elevation: 7, 
    zIndex: 7,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 56,
  },
  iconCircle: {
    width: 56, 
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  }
});
