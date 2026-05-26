import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated, Dimensions, Easing, Image, Platform, Pressable,
  SafeAreaView, ScrollView, StyleSheet, Text, View
} from 'react-native';
import { useFonts, Oxygen_400Regular, Oxygen_700Bold } from '@expo-google-fonts/oxygen';
import { Inter_700Bold, Inter_600SemiBold } from '@expo-google-fonts/inter';

// ══════════════════════════════════════════════════════════
// TYPOGRAPHY — Oxygen font family
// ══════════════════════════════════════════════════════════
const FONTS = {
  regular: 'Oxygen_400Regular',
  bold: 'Oxygen_700Bold',
  interBold: 'Inter_700Bold',
  interSemi: 'Inter_600SemiBold',
};

const { width, height } = Dimensions.get('window');

// ══════════════════════════════════════════════════════════
// COLORS & CONSTANTS
// ══════════════════════════════════════════════════════════
const COLORS = {
  black: '#000000',
  darkCard: '#1A1A1A',
  gold: '#FFB800',
  goldLight: '#FFD700',
  white: '#FFFFFF',
  gray: '#999999',
  grayDark: '#666666',
  green: '#4CAF50',
  greenLight: '#66BB6A',
  blue: '#5B9FFF',
  purple: '#9B6DFF',
  red: '#FF6B6B',
  orange: '#FF8C00',
};

const delay = ms => new Promise(r => setTimeout(r, ms));

async function haptic(style = 'Light') {
  try {
    const styles = {
      'Light': Haptics.ImpactFeedbackStyle.Light,
      'Medium': Haptics.ImpactFeedbackStyle.Medium,
      'Heavy': Haptics.ImpactFeedbackStyle.Heavy,
    };
    await Haptics.impactAsync(styles[style] || Haptics.ImpactFeedbackStyle.Light);
  } catch(e) {}
}

// ══════════════════════════════════════════════════════════
// NOTIFICATIONS SETUP
// ══════════════════════════════════════════════════════════
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

// ══════════════════════════════════════════════════════════
// VISUAL COMPONENTS
// ══════════════════════════════════════════════════════════

function FloatingParticles() {
  const particles = useRef(
    Array.from({ length: 30 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      opacity: new Animated.Value(Math.random() * 0.5),
      translateY: new Animated.Value(0),
      size: Math.random() * 3 + 1,
      color: i % 3 === 0 ? COLORS.gold : i % 3 === 1 ? COLORS.purple : COLORS.blue,
      duration: 3000 + Math.random() * 3000,
    }))
  ).current;

  useEffect(() => {
    particles.forEach((p) => {
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(p.opacity, { toValue: 0.8, duration: p.duration, useNativeDriver: true }),
            Animated.timing(p.opacity, { toValue: 0.2, duration: p.duration, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(p.translateY, { toValue: -100, duration: p.duration * 1.5, useNativeDriver: true }),
            Animated.timing(p.translateY, { toValue: 0, duration: 0, useNativeDriver: true }),
          ]),
        ])
      ).start();
    });
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p, i) => (
        <Animated.View key={i} style={{
          position: 'absolute',
          left: p.x,
          top: p.y,
          width: p.size,
          height: p.size,
          borderRadius: p.size / 2,
          backgroundColor: p.color,
          opacity: p.opacity,
          transform: [{ translateY: p.translateY }],
          shadowColor: p.color,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.8,
          shadowRadius: 4,
        }} />
      ))}
    </View>
  );
}

function GradientMesh() {
  const anim1 = useRef(new Animated.Value(0)).current;
  const anim2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(anim1, { toValue: 1, duration: 8000, useNativeDriver: true }),
      Animated.timing(anim1, { toValue: 0, duration: 8000, useNativeDriver: true }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(anim2, { toValue: 1, duration: 10000, useNativeDriver: true }),
      Animated.timing(anim2, { toValue: 0, duration: 10000, useNativeDriver: true }),
    ])).start();
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={{
        position: 'absolute',
        top: -100,
        left: -100,
        width: 400,
        height: 400,
        borderRadius: 200,
        backgroundColor: COLORS.purple,
        opacity: anim1.interpolate({ inputRange: [0, 1], outputRange: [0.03, 0.08] }),
        transform: [
          { scale: anim1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] }) }
        ],
      }} />
      
      <Animated.View style={{
        position: 'absolute',
        bottom: -150,
        right: -100,
        width: 450,
        height: 450,
        borderRadius: 225,
        backgroundColor: COLORS.blue,
        opacity: anim2.interpolate({ inputRange: [0, 1], outputRange: [0.04, 0.09] }),
        transform: [
          { scale: anim2.interpolate({ inputRange: [0, 1], outputRange: [1.1, 0.9] }) }
        ],
      }} />
    </View>
  );
}

function GlassCard({ children, style }) {
  return (
    <View style={[{
      backgroundColor: 'rgba(26,26,26,0.8)',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.08)',
      overflow: 'hidden',
      shadowColor: COLORS.gold,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 5,
    }, style]}>
      {children}
    </View>
  );
}

function PulsingGlowRing({ size = 140, children }) {
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      borderWidth: 3,
      borderColor: COLORS.gold,
      borderStyle: 'dashed',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 8,
      shadowColor: COLORS.gold,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.9] }),
      shadowRadius: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 30] }),
      elevation: 10,
    }}>
      {children}
    </Animated.View>
  );
}

// ══════════════════════════════════════════════════════════
// BUTTON COMPONENTS
// ══════════════════════════════════════════════════════════

function PillButton({ title, selected, onPress }) {
  return (
    <Pressable
      onPress={() => { haptic('Light'); onPress?.(); }}
      style={{
        backgroundColor: selected ? COLORS.gold : COLORS.white,
        borderRadius: 25,
        paddingVertical: 12,
        paddingHorizontal: 24,
        marginVertical: 6,
      }}
    >
      <Text style={{
        color: COLORS.black,
        fontSize: 15,
        fontWeight: '500',
        textAlign: 'center',
      }}>
        {title}
      </Text>
    </Pressable>
  );
}

function GoldButton({ title, onPress, style, disabled }) {
  const scale = useRef(new Animated.Value(1)).current;
  
  const handlePress = () => {
    if (disabled) return;
    haptic('Medium');
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 50, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 400, friction: 10, useNativeDriver: true }),
    ]).start();
    onPress?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        style={[{
          backgroundColor: disabled ? COLORS.grayDark : COLORS.gold,
          borderRadius: 25,
          paddingVertical: 16,
          alignItems: 'center',
          shadowColor: COLORS.gold,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.4,
          shadowRadius: 12,
          elevation: 8,
          opacity: disabled ? 0.5 : 1,
        }, style]}
      >
        <Text style={{ color: COLORS.black, fontSize: 16, fontWeight: '600' }}>
          {title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ══════════════════════════════════════════════════════════
// QUICK ACTION BUTTONS
// ══════════════════════════════════════════════════════════

function QuickActionButton({ icon, label, onPress, value, color = COLORS.gold }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    haptic('Light');
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.9, duration: 40, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 500, friction: 10, useNativeDriver: true }),
    ]).start();
    onPress?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={handlePress}
        style={{
          alignItems: 'center',
          gap: 8,
          padding: 12,
          borderRadius: 16,
          backgroundColor: 'rgba(255,184,0,0.1)',
          borderWidth: 1,
          borderColor: 'rgba(255,184,0,0.3)',
          minWidth: 90,
        }}
      >
        <Text style={{ fontSize: 28 }}>{icon}</Text>
        <Text style={{ fontSize: 11, color: COLORS.white, fontWeight: '600', textAlign: 'center' }}>
          {label}
        </Text>
        {value && (
          <Text style={{ fontSize: 12, color: color, fontWeight: '700' }}>
            {value}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

// ══════════════════════════════════════════════════════════
// REWARD POPUP COMPONENT
// ══════════════════════════════════════════════════════════

function RewardPopup({ visible, reward, onClose }) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();

      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(scale, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]).start(() => onClose?.());
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      marginLeft: -80,
      marginTop: -80,
      width: 160,
      height: 160,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      opacity,
      transform: [{ scale }],
    }}>
      <View style={{
        backgroundColor: COLORS.gold,
        borderRadius: 80,
        width: 160,
        height: 160,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Text style={{ fontSize: 60 }}>✨</Text>
        <Text style={{ fontSize: 24, fontWeight: '800', color: COLORS.black, marginTop: 8 }}>
          {reward}
        </Text>
      </View>
    </Animated.View>
  );
}

// ══════════════════════════════════════════════════════════
// ENERGY TRACKER COMPONENT
// ══════════════════════════════════════════════════════════

function EnergyBar({ energy, label }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: COLORS.white }}>
          {label || 'ENERGY SCORE'}
        </Text>
        <Text style={{ fontSize: 20, fontWeight: '800', color: COLORS.gold }}>
          {Math.round(energy)}%
        </Text>
      </View>
      <View style={{ height: 8, backgroundColor: COLORS.grayDark, borderRadius: 4, overflow: 'hidden' }}>
        <View style={{
          height: '100%',
          backgroundColor: energy >= 80 ? COLORS.greenLight : energy >= 60 ? COLORS.gold : COLORS.red,
          width: `${Math.min(energy, 100)}%`,
          borderRadius: 4,
        }} />
      </View>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// STEPPER — +/- number input
// ══════════════════════════════════════════════════════════
function Stepper({ value, onChange, min = 0, max = 100, step = 1, unit = '' }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Pressable
        onPress={() => { onChange(Math.max(min, parseFloat((value - step).toFixed(1)))); haptic('Light'); }}
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ fontSize: 24, color: COLORS.white, lineHeight: 28 }}>−</Text>
      </Pressable>
      <Text style={{ fontSize: 34, fontWeight: '800', color: COLORS.white, minWidth: 110, textAlign: 'center' }}>
        {value}{unit}
      </Text>
      <Pressable
        onPress={() => { onChange(Math.min(max, parseFloat((value + step).toFixed(1)))); haptic('Light'); }}
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ fontSize: 24, color: COLORS.white, lineHeight: 28 }}>+</Text>
      </Pressable>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// SCORE COUNTER — animated number count-up
// ══════════════════════════════════════════════════════════
function ScoreCounter({ target, color }) {
  const [displayed, setDisplayed] = useState(0);
  useEffect(() => {
    let cur = 0;
    const stepSize = target / 40;
    const iv = setInterval(() => {
      cur += stepSize;
      if (cur >= target) { setDisplayed(target); clearInterval(iv); }
      else setDisplayed(Math.floor(cur));
    }, 30);
    return () => clearInterval(iv);
  }, [target]);
  return <Text style={{ fontSize: 52, fontWeight: '900', color, lineHeight: 58 }}>{displayed}%</Text>;
}

// ══════════════════════════════════════════════════════════
// SCREEN 1 — WELCOME / LANDING
// ══════════════════════════════════════════════════════════
function SunLogo({ size = 88 }) {
  return (
    <Image
      source={require('./assets/sun.png')}
      style={{ width: size, height: size, resizeMode: 'contain' }}
    />
  );
}

function GoogleGlyph({ size = 22 }) {
  // Inline Google "G" mark composed of four arc sectors using View masking.
  // Keeps things dependency-free; uses brand colors.
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
      overflow: 'hidden',
    }}>
      <View style={{
        position: 'absolute', top: 0, left: 0,
        width: size, height: size,
        borderTopWidth: size * 0.18, borderRightWidth: size * 0.18,
        borderBottomWidth: size * 0.18, borderLeftWidth: size * 0.18,
        borderTopColor: '#EA4335',
        borderRightColor: '#4285F4',
        borderBottomColor: '#34A853',
        borderLeftColor: '#FBBC05',
        borderRadius: size / 2,
      }} />
      <Text style={{
        fontSize: size * 0.62, fontWeight: '700',
        color: '#4285F4', fontFamily: FONTS.bold,
        lineHeight: size * 0.7,
      }}>G</Text>
    </View>
  );
}

function AppleGlyph({ size = 20 }) {
  // Use the Apple character — renders the real glyph on iOS, falls back gracefully.
  return (
    <Text style={{
      fontSize: size, color: COLORS.black,
      lineHeight: size + 2,
    }}>{Platform.OS === 'ios' ? '\uF8FF' : ''}</Text>
  );
}

function SocialAuthButton({ provider, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const handlePress = () => {
    haptic('Light');
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.97, duration: 60, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 380, friction: 10, useNativeDriver: true }),
    ]).start();
    onPress?.();
  };

  const isApple = provider === 'apple';

  return (
    <Animated.View style={{ transform: [{ scale }], width: '100%' }}>
      <Pressable
        onPress={handlePress}
        style={{
          backgroundColor: '#EDEDED',
          borderRadius: 30,
          paddingVertical: 14,
          paddingHorizontal: 24,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
        }}
      >
        {isApple ? (
          // Apple logo built from simple shapes — leaf + body
          <View style={{ width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 22, color: COLORS.black, lineHeight: 24, marginTop: -2 }}>
              {'\uF8FF'}
            </Text>
          </View>
        ) : (
          <GoogleGlyph size={22} />
        )}
        <Text style={{
          color: COLORS.black,
          fontSize: 16,
          fontFamily: FONTS.regular,
          fontWeight: '500',
        }}>
          {isApple ? 'Sign up with Apple' : 'Sign up with Google'}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function WelcomeScreen({ onNext, onSignIn }) {
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const sunSlide   = useRef(new Animated.Value(-20)).current;
  const sunRotate  = useRef(new Animated.Value(0)).current;
  const glowAnim   = useRef(new Animated.Value(0)).current;

  // Typewriter for "morning.ai"
  const FULL = 'morning.ai';
  const [typed, setTyped] = useState('');
  const caretOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.spring(sunSlide,  { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.timing(sunRotate, {
        toValue: 1, duration: 60000, easing: Easing.linear, useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 3500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 3500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    // Caret blink — loops while typing, then fades
    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(caretOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(caretOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ])
    );
    blink.start();

    // Typewriter (160ms per char, after a small delay)
    let idx = 0;
    const startDelay = setTimeout(() => {
      const iv = setInterval(() => {
        idx += 1;
        setTyped(FULL.slice(0, idx));
        if (idx >= FULL.length) {
          clearInterval(iv);
          // Stop blinking + fade caret 1.2s after typing completes
          setTimeout(() => {
            blink.stop();
            Animated.timing(caretOpacity, {
              toValue: 0, duration: 500, useNativeDriver: true,
            }).start();
          }, 1200);
        }
      }, 160);
    }, 500);

    return () => clearTimeout(startDelay);
  }, []);

  const spin = sunRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const glowOpacityTop = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.75] });
  const glowOpacityBot = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.9] });

  // Split typed string into "morning" white part and ".ai" gold part
  const whitePart = typed.slice(0, Math.min(typed.length, 7));
  const goldPart  = typed.length > 7 ? typed.slice(7) : '';

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      {/* Top golden glow line */}
      <Animated.View style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 4,
        backgroundColor: COLORS.gold,
        opacity: glowOpacityTop,
        shadowColor: COLORS.gold,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.9,
        shadowRadius: 18,
      }} />

      {/* Bottom golden aurora */}
      <Animated.View style={{
        position: 'absolute', bottom: -120, left: -40, right: -40, height: 280,
        borderRadius: 200,
        backgroundColor: COLORS.gold,
        opacity: glowOpacityBot,
        transform: [{ scaleX: 1.6 }],
      }} pointerEvents="none" />
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 220,
        backgroundColor: 'transparent',
      }} pointerEvents="none">
        {/* Soft layered shadow over the gold to fade it into black */}
        <View style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 120,
          backgroundColor: COLORS.black, opacity: 0.55,
        }} />
      </View>

      <SafeAreaView style={{ flex: 1 }}>
        <Animated.View style={{
          flex: 1,
          opacity: fadeAnim,
          paddingHorizontal: 32,
          justifyContent: 'space-between',
        }}>
          {/* ── Brand block ─────────────────────────── */}
          <Animated.View style={{
            alignItems: 'center',
            paddingTop: 32,
            transform: [{ translateY: sunSlide }],
          }}>
            <Animated.View style={{ transform: [{ rotate: spin }], marginBottom: 18 }}>
              <SunLogo size={84} />
            </Animated.View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={{
                fontSize: 38,
                color: COLORS.white,
                fontFamily: FONTS.regular,
                fontWeight: '400',
                letterSpacing: -0.5,
              }}>
                {whitePart}
              </Text>
              <Text style={{
                fontSize: 38,
                color: COLORS.gold,
                fontFamily: FONTS.regular,
                fontWeight: '400',
                letterSpacing: -0.5,
              }}>
                {goldPart}
              </Text>
              <Animated.View style={{
                width: 3,
                height: 32,
                marginLeft: 4,
                backgroundColor: COLORS.gold,
                borderRadius: 1,
                opacity: caretOpacity,
                shadowColor: COLORS.gold,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.85,
                shadowRadius: 6,
                alignSelf: 'center',
              }} />
            </View>
          </Animated.View>

          {/* ── Headline ────────────────────────────── */}
          <View style={{ alignItems: 'center', paddingHorizontal: 8 }}>
            <Text style={{
              fontSize: 30,
              lineHeight: 40,
              color: COLORS.white,
              fontFamily: FONTS.regular,
              fontWeight: '400',
              textAlign: 'center',
              letterSpacing: 0.2,
            }}>
              The first ai powered{'\n'}burnout prevention{'\n'}system
            </Text>
          </View>

          {/* ── Auth block ──────────────────────────── */}
          {/* Extra bottom padding keeps "Sign in here" clear of the home indicator swipe zone */}
          <View style={{ width: '100%', gap: 14, paddingBottom: 48 }}>
            <SocialAuthButton provider="google" onPress={onNext} />
            <SocialAuthButton provider="apple"  onPress={onNext} />

            <View style={{ alignItems: 'center', marginTop: 8, gap: 6 }}>
              <Text style={{
                fontSize: 13,
                color: COLORS.white,
                fontFamily: FONTS.regular,
                opacity: 0.85,
              }}>
                Already have an account?
              </Text>
              <Pressable onPress={() => { haptic('Light'); (onSignIn || onNext)?.(); }}>
                <Text style={{
                  fontSize: 14,
                  color: COLORS.white,
                  fontFamily: FONTS.bold,
                  fontWeight: '700',
                  textDecorationLine: 'underline',
                }}>
                  Sign in here
                </Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// SCREEN 2 — ONBOARDING INTRO ("Teach me about yourself")
// ══════════════════════════════════════════════════════════
function OnboardingIntroScreen({ onNext }) {
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const sunRotate  = useRef(new Animated.Value(0)).current;
  const glowAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();

    // Continuous sun rotation
    Animated.loop(
      Animated.timing(sunRotate, {
        toValue: 1, duration: 18000, easing: Easing.linear, useNativeDriver: true,
      })
    ).start();

    // Diagonal glow breathing
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const spin = sunRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.32, 0.55] });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      {/* Top golden hairline */}
      <View style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        backgroundColor: COLORS.gold,
        shadowColor: COLORS.gold,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 14,
        zIndex: 5,
      }} />

      {/* Diagonal glow starting from bottom-left */}
      <Animated.View style={{
        position: 'absolute',
        bottom: -180,
        left: -160,
        width: 540,
        height: 540,
        borderRadius: 270,
        backgroundColor: COLORS.gold,
        opacity: glowOpacity,
        transform: [{ scaleX: 1.4 }, { rotate: '-18deg' }],
      }} pointerEvents="none" />
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 200,
        backgroundColor: 'transparent',
      }} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1, zIndex: 2 }}>
        <Animated.View style={{
          flex: 1,
          opacity: fadeAnim,
          paddingHorizontal: 32,
          paddingTop: 24,
          paddingBottom: 36,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          {/* Sun + title */}
          <View style={{ alignItems: 'center', paddingTop: 18 }}>
            <Animated.View style={{ transform: [{ rotate: spin }], marginBottom: 22 }}>
              <Image
                source={require('./assets/sun.png')}
                style={{ width: 96, height: 96, resizeMode: 'contain' }}
              />
            </Animated.View>
            <Text style={{
              fontSize: 36,
              lineHeight: 46,
              color: COLORS.white,
              fontFamily: FONTS.regular,
              fontWeight: '400',
              textAlign: 'center',
              letterSpacing: -0.2,
            }}>
              Teach me a little{'\n'}bit about{'\n'}yourself...
            </Text>
          </View>

          {/* Subtitle */}
          <Text style={{
            fontSize: 14,
            color: 'rgba(255,255,255,0.62)',
            fontFamily: FONTS.regular,
            textAlign: 'center',
            lineHeight: 22,
            maxWidth: 260,
          }}>
            This helps us create your personalised{'\n'}interface
          </Text>

          {/* Button + dots + privacy line */}
          <View style={{ width: '100%', alignItems: 'center', gap: 16 }}>
            <Pressable
              onPress={() => { haptic('Medium'); onNext?.(); }}
              style={({ pressed }) => ({
                backgroundColor: '#FFEEB3',
                borderRadius: 32,
                paddingVertical: 16,
                paddingHorizontal: 64,
                transform: [{ scale: pressed ? 0.97 : 1 }],
                shadowColor: COLORS.gold,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.35,
                shadowRadius: 18,
                elevation: 8,
              })}
            >
              <Text style={{
                color: '#0A0A0A',
                fontSize: 17,
                fontFamily: FONTS.interBold,
                fontWeight: '700',
                letterSpacing: 0.1,
              }}>
                I am ready
              </Text>
            </Pressable>

            {/* Progress dots */}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
              <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#FFFFFF' }} />
              <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: 'rgba(255,255,255,0.35)' }} />
            </View>

            <Text style={{
              fontSize: 12,
              color: 'rgba(255,255,255,0.55)',
              fontFamily: FONTS.regular,
              marginTop: 4,
            }}>
              100% Privacy. Morning.ai
            </Text>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// SCREEN 2b — ONBOARDING QUESTIONS
// ══════════════════════════════════════════════════════════
const ONBOARDING_QUESTIONS = [
  {
    title: 'What time do you usually\ngo to sleep?',
    options: ['Before 10pm', '10pm – 12am', '12am – 2am', 'It changes a lot'],
    multi: false,
  },
  {
    title: 'How full do your days\nusually feel?',
    options: ['Pretty chill', 'Busy, but okay', 'Almost too much', 'Way too much'],
    multi: false,
  },
  {
    title: "What's wearing you out\nright now?",
    options: ['My job or daily tasks', 'My phone and screens', 'People around me', 'Money worries', 'No time for myself'],
    multi: true,
  },
  {
    title: 'How do you feel\nwhen you wake up?',
    options: ['Fresh and ready', 'Slow but fine', 'Still tired', "I don't want to get up"],
    multi: false,
  },
  {
    title: 'When did you last\nhave a full day off?',
    options: ['This past week', 'A week or two ago', 'Three or four weeks ago', "I can't remember"],
    multi: false,
  },
  {
    title: 'Have you felt any\nof these lately?',
    options: ['Headaches or tight shoulders', 'Hard to focus or remember', 'Getting annoyed easily', 'Feeling kind of empty', 'None of these'],
    multi: true,
  },
];

function QuestionOption({ label, selected, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const handlePress = () => {
    haptic('Light');
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.98, duration: 50, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 400, friction: 10, useNativeDriver: true }),
    ]).start();
    onPress?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={handlePress}
        style={{
          backgroundColor: selected ? '#FFEEB3' : 'rgba(255,255,255,0.04)',
          borderRadius: 28,
          borderWidth: 1,
          borderColor: selected ? '#FFEEB3' : 'rgba(255,255,255,0.14)',
          paddingVertical: 14,
          paddingHorizontal: 22,
          alignItems: 'center',
          marginBottom: 10,
          shadowColor: selected ? COLORS.gold : 'transparent',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: selected ? 0.28 : 0,
          shadowRadius: 16,
        }}
      >
        <Text style={{
          color: selected ? '#0A0A0A' : '#FFFFFF',
          fontSize: 15,
          fontFamily: selected ? FONTS.interSemi : FONTS.regular,
          fontWeight: selected ? '600' : '400',
        }}>
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function OnboardingScreen({ onNext }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const sunRotate = useRef(new Animated.Value(0)).current;
  const glowAnim  = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(sunRotate, {
        toValue: 1, duration: 18000, easing: Easing.linear, useNativeDriver: true,
      })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Fade between steps
  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, [step]);

  const spin = sunRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.32, 0.55] });

  const currentQ = ONBOARDING_QUESTIONS[step];
  const currentAnswer = answers[step];

  const advance = () => {
    if (step < ONBOARDING_QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      onNext?.();
    }
  };

  const handleAnswer = (i) => {
    if (currentQ.multi) {
      const cur = Array.isArray(currentAnswer) ? currentAnswer : [];
      const next = cur.includes(i) ? cur.filter(x => x !== i) : [...cur, i];
      setAnswers({ ...answers, [step]: next });
    } else {
      setAnswers({ ...answers, [step]: i });
      setTimeout(advance, 220);
    }
  };

  const isSelected = (i) => {
    if (currentQ.multi) {
      return Array.isArray(currentAnswer) && currentAnswer.includes(i);
    }
    return currentAnswer === i;
  };

  const continueDisabled = currentQ.multi && (!Array.isArray(currentAnswer) || currentAnswer.length === 0);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      {/* Top hairline */}
      <View style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        backgroundColor: COLORS.gold,
        shadowColor: COLORS.gold,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 14,
        zIndex: 5,
      }} />

      {/* Diagonal glow from bottom-left */}
      <Animated.View style={{
        position: 'absolute',
        bottom: -220, left: -200,
        width: 520, height: 520,
        borderRadius: 260,
        backgroundColor: COLORS.gold,
        opacity: glowOpacity,
        transform: [{ scaleX: 1.35 }, { rotate: '-18deg' }],
      }} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1, zIndex: 2 }}>
        <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 32 }}>

          {/* Header: spinning sun + question hint + title */}
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <Animated.View style={{ transform: [{ rotate: spin }], marginBottom: 14 }}>
              <Image
                source={require('./assets/sun.png')}
                style={{ width: 60, height: 60, resizeMode: 'contain' }}
              />
            </Animated.View>
            <Text style={{
              fontSize: 11, color: 'rgba(255,255,255,0.45)',
              fontFamily: FONTS.regular,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              marginBottom: 12,
            }}>
              Question {step + 1} of {ONBOARDING_QUESTIONS.length}{currentQ.multi ? '  ·  pick any' : ''}
            </Text>
          </View>

          <Animated.View style={{ opacity: fadeAnim, flex: 1, justifyContent: 'space-between' }}>
            <Text style={{
              fontSize: 28,
              lineHeight: 36,
              color: COLORS.white,
              fontFamily: FONTS.regular,
              fontWeight: '400',
              textAlign: 'center',
              letterSpacing: -0.2,
              marginBottom: 28,
            }}>
              {currentQ.title}
            </Text>

            {/* Options */}
            <View style={{ flex: 1 }}>
              {currentQ.options.map((opt, i) => (
                <QuestionOption
                  key={i}
                  label={opt}
                  selected={isSelected(i)}
                  onPress={() => handleAnswer(i)}
                />
              ))}
            </View>

            {/* Continue (multi-select) */}
            {currentQ.multi && (
              <Pressable
                onPress={() => { if (!continueDisabled) { haptic('Medium'); advance(); } }}
                disabled={continueDisabled}
                style={{
                  backgroundColor: continueDisabled ? 'rgba(255,238,179,0.35)' : '#FFEEB3',
                  borderRadius: 32,
                  paddingVertical: 16,
                  alignItems: 'center',
                  marginTop: 6,
                  opacity: continueDisabled ? 0.55 : 1,
                  shadowColor: COLORS.gold,
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: continueDisabled ? 0 : 0.32,
                  shadowRadius: 16,
                }}
              >
                <Text style={{
                  color: '#0A0A0A',
                  fontSize: 16,
                  fontFamily: FONTS.interBold,
                  fontWeight: '700',
                }}>
                  Continue
                </Text>
              </Pressable>
            )}

            {/* Progress dots + privacy */}
            <View style={{ alignItems: 'center', gap: 10, marginTop: 18 }}>
              <View style={{ flexDirection: 'row', gap: 7 }}>
                {ONBOARDING_QUESTIONS.map((_, i) => (
                  <View key={i} style={{
                    width: 7, height: 7, borderRadius: 3.5,
                    backgroundColor: i === step
                      ? '#FFFFFF'
                      : i < step
                        ? 'rgba(255,238,179,0.7)'
                        : 'rgba(255,255,255,0.25)',
                  }} />
                ))}
              </View>
              <Text style={{
                fontSize: 11,
                color: 'rgba(255,255,255,0.5)',
                fontFamily: FONTS.regular,
              }}>
                100% Privacy. Morning.ai
              </Text>
            </View>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════
// SCREEN 2c — PRE-PLAN ("Here's how I'll help you")
// ══════════════════════════════════════════════════════════

// Tiny icon glyphs built from simple Views (no svg dep)
function EyeGlyph() {
  return (
    <View style={{ width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{
        width: 22, height: 14, borderRadius: 11,
        borderWidth: 2.2, borderColor: '#1A1300',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#1A1300' }} />
      </View>
    </View>
  );
}
function CheckGlyph() {
  return (
    <Text style={{
      fontSize: 22, color: '#1A1300',
      fontFamily: FONTS.interBold,
      fontWeight: '900',
      lineHeight: 24,
    }}>✓</Text>
  );
}
function SparkGlyph() {
  return (
    <View style={{ width: 22, height: 22, position: 'relative' }}>
      {/* Diagonal up arrow drawn with two bars */}
      <View style={{
        position: 'absolute', left: 0, bottom: 3,
        width: 22, height: 3, borderRadius: 2,
        backgroundColor: '#1A1300',
        transform: [{ rotate: '-38deg' }],
      }} />
      <View style={{
        position: 'absolute', right: 0, top: 0,
        width: 9, height: 3, borderRadius: 2,
        backgroundColor: '#1A1300',
      }} />
      <View style={{
        position: 'absolute', right: 0, top: 0,
        width: 3, height: 9, borderRadius: 2,
        backgroundColor: '#1A1300',
      }} />
    </View>
  );
}

const PREPLAN_ITEMS = [
  { Icon: EyeGlyph,   title: 'Spot burnout early',     sub: "I'll see the warning signs before you do." },
  { Icon: CheckGlyph, title: 'Quick daily check-ins',  sub: "A few taps a day. That's all." },
  { Icon: SparkGlyph, title: 'Small fixes that work',  sub: 'Tiny tips, made for your day.' },
];

function PrePlanScreen({ onNext }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const sunRotate = useRef(new Animated.Value(0)).current;
  const glowAnim  = useRef(new Animated.Value(0)).current;
  const itemAnims = useRef(PREPLAN_ITEMS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    Animated.loop(
      Animated.timing(sunRotate, {
        toValue: 1, duration: 18000, easing: Easing.linear, useNativeDriver: true,
      })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    Animated.stagger(120,
      itemAnims.map(a =>
        Animated.spring(a, { toValue: 1, tension: 60, friction: 9, useNativeDriver: true })
      )
    ).start();
  }, []);

  const spin = sunRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.32, 0.55] });

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        backgroundColor: COLORS.gold,
        shadowColor: COLORS.gold,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 14,
        zIndex: 5,
      }} />

      <Animated.View style={{
        position: 'absolute',
        bottom: -220, left: -200,
        width: 520, height: 520,
        borderRadius: 260,
        backgroundColor: COLORS.gold,
        opacity: glowOpacity,
        transform: [{ scaleX: 1.35 }, { rotate: '-18deg' }],
      }} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1, zIndex: 2 }}>
        <Animated.View style={{ flex: 1, opacity: fadeAnim, paddingHorizontal: 22, paddingTop: 16, paddingBottom: 28 }}>

          <View style={{ alignItems: 'center', marginBottom: 4 }}>
            <Animated.View style={{ transform: [{ rotate: spin }], marginBottom: 12 }}>
              <Image source={require('./assets/sun.png')} style={{ width: 52, height: 52, resizeMode: 'contain' }} />
            </Animated.View>
            <Text style={{
              fontSize: 11, color: 'rgba(255,255,255,0.45)',
              fontFamily: FONTS.regular,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              marginBottom: 8,
            }}>All set</Text>
            <Text style={{
              fontSize: 26, lineHeight: 32,
              color: COLORS.white,
              fontFamily: FONTS.regular,
              fontWeight: '400',
              textAlign: 'center',
              letterSpacing: -0.2,
            }}>
              Here's how I'll help <Text style={{ color: '#FFEEB3' }}>you</Text>
            </Text>
          </View>

          <View style={{ paddingTop: 22, paddingBottom: 18, gap: 12 }}>
            {PREPLAN_ITEMS.map((it, i) => {
              const translateY = itemAnims[i].interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
              const Icon = it.Icon;
              return (
                <Animated.View key={i} style={{
                  flexDirection: 'row',
                  gap: 14,
                  alignItems: 'center',
                  padding: 14,
                  paddingHorizontal: 16,
                  borderRadius: 18,
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.09)',
                  opacity: itemAnims[i],
                  transform: [{ translateY }],
                }}>
                  <View style={{
                    width: 44, height: 44, borderRadius: 22,
                    backgroundColor: '#FFEEB3',
                    alignItems: 'center', justifyContent: 'center',
                    shadowColor: '#FFD66B',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.4,
                    shadowRadius: 12,
                  }}>
                    <Icon />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{
                      color: COLORS.white,
                      fontFamily: FONTS.bold,
                      fontWeight: '700',
                      fontSize: 15,
                      lineHeight: 20,
                      marginBottom: 2,
                    }}>{it.title}</Text>
                    <Text style={{
                      color: 'rgba(255,255,255,0.6)',
                      fontFamily: FONTS.regular,
                      fontSize: 12.5,
                      lineHeight: 17,
                    }}>{it.sub}</Text>
                  </View>
                </Animated.View>
              );
            })}
          </View>

          <View style={{ flex: 1 }} />

          <View style={{ alignItems: 'center', gap: 12 }}>
            <Pressable
              onPress={() => { haptic('Medium'); onNext?.(); }}
              style={({ pressed }) => ({
                backgroundColor: '#FFEEB3',
                borderRadius: 32,
                paddingVertical: 16,
                paddingHorizontal: 56,
                transform: [{ scale: pressed ? 0.97 : 1 }],
                shadowColor: COLORS.gold,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.35,
                shadowRadius: 18,
                elevation: 8,
              })}
            >
              <Text style={{
                color: '#0A0A0A',
                fontSize: 17,
                fontFamily: FONTS.interBold,
                fontWeight: '700',
              }}>Show me my plan</Text>
            </Pressable>
            <Text style={{
              fontSize: 11,
              color: 'rgba(255,255,255,0.5)',
              fontFamily: FONTS.regular,
            }}>100% Privacy. Morning.ai</Text>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// SCREEN 2d — PLANS / PAYWALL
// ══════════════════════════════════════════════════════════
const PLAN_OPTIONS = [
  { id: 'trial',   name: '7-Day Free Trial', tag: 'Start here', meta: 'Full access · then £15/month',  price: '£0',    unit: 'for 7 days' },
  { id: 'pro',     name: 'Pro',              tag: null,         meta: 'Billed monthly',                  price: '£15',   unit: '/ month'   },
  { id: 'max',     name: 'Max',              tag: 'Save 50%',   meta: '£89.99 billed yearly',            price: '£7.50', unit: '/ month'   },
];

function PlansScreen({ onContinue }) {
  const [selected, setSelected] = useState('trial');
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const sunRotate = useRef(new Animated.Value(0)).current;
  const glowAnim  = useRef(new Animated.Value(0)).current;
  const cardAnims = useRef(PLAN_OPTIONS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    Animated.loop(
      Animated.timing(sunRotate, {
        toValue: 1, duration: 18000, easing: Easing.linear, useNativeDriver: true,
      })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
    Animated.stagger(110,
      cardAnims.map(a =>
        Animated.spring(a, { toValue: 1, tension: 60, friction: 9, useNativeDriver: true })
      )
    ).start();
  }, []);

  const spin = sunRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.32, 0.55] });

  const selectedPlan = PLAN_OPTIONS.find(p => p.id === selected);
  const ctaLabel = selectedPlan.id === 'trial'
    ? 'Start 7-day free trial'
    : selectedPlan.id === 'pro'
      ? 'Start Pro'
      : 'Start Max';

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <View style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        backgroundColor: COLORS.gold,
        shadowColor: COLORS.gold,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.85,
        shadowRadius: 14,
        zIndex: 5,
      }} />

      <Animated.View style={{
        position: 'absolute',
        bottom: -220, left: -200,
        width: 520, height: 520,
        borderRadius: 260,
        backgroundColor: COLORS.gold,
        opacity: glowOpacity,
        transform: [{ scaleX: 1.35 }, { rotate: '-18deg' }],
      }} pointerEvents="none" />

      <SafeAreaView style={{ flex: 1, zIndex: 2 }}>
        <Animated.View style={{ flex: 1, opacity: fadeAnim, paddingHorizontal: 22, paddingTop: 14, paddingBottom: 26 }}>

          {/* Close X — lets users skip the paywall */}
          <Pressable
            onPress={() => { haptic('Light'); onContinue?.('skip'); }}
            style={({ pressed }) => ({
              position: 'absolute',
              top: 8, right: 8,
              width: 36, height: 36,
              borderRadius: 18,
              backgroundColor: 'rgba(255,255,255,0.06)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.10)',
              alignItems: 'center', justifyContent: 'center',
              opacity: pressed ? 0.6 : 1,
              zIndex: 5,
            })}
          >
            <Text style={{
              color: 'rgba(255,255,255,0.65)',
              fontFamily: FONTS.interBold,
              fontWeight: '700',
              fontSize: 16,
              lineHeight: 18,
            }}>✕</Text>
          </Pressable>

          {/* Header */}
          <View style={{ alignItems: 'center' }}>
            <Animated.View style={{ transform: [{ rotate: spin }], marginBottom: 10 }}>
              <Image source={require('./assets/sun.png')} style={{ width: 48, height: 48, resizeMode: 'contain' }} />
            </Animated.View>
            <Text style={{
              fontSize: 11, color: 'rgba(255,255,255,0.45)',
              fontFamily: FONTS.regular,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              marginBottom: 8,
            }}>Pick what works for you</Text>
            <Text style={{
              fontSize: 26, lineHeight: 32,
              color: COLORS.white,
              fontFamily: FONTS.regular,
              textAlign: 'center',
              letterSpacing: -0.2,
            }}>Choose your plan</Text>
            <Text style={{
              fontSize: 13,
              color: 'rgba(255,255,255,0.55)',
              fontFamily: FONTS.regular,
              textAlign: 'center',
              marginTop: 6,
            }}>Cancel anytime — no fuss</Text>
          </View>

          {/* Plan cards */}
          <View style={{ paddingTop: 22, paddingBottom: 14, gap: 10 }}>
            {PLAN_OPTIONS.map((p, i) => {
              const isSel = selected === p.id;
              const translateY = cardAnims[i].interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
              return (
                <Animated.View key={p.id} style={{
                  opacity: cardAnims[i],
                  transform: [{ translateY }],
                }}>
                  <Pressable
                    onPress={() => { haptic('Light'); setSelected(p.id); }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 14,
                      padding: 14,
                      paddingHorizontal: 16,
                      borderRadius: 18,
                      backgroundColor: isSel ? 'rgba(255,238,179,0.10)' : 'rgba(255,255,255,0.04)',
                      borderWidth: 1,
                      borderColor: isSel ? '#FFEEB3' : 'rgba(255,255,255,0.10)',
                      shadowColor: isSel ? COLORS.gold : 'transparent',
                      shadowOffset: { width: 0, height: 4 },
                      shadowOpacity: isSel ? 0.20 : 0,
                      shadowRadius: 22,
                    }}
                  >
                    {/* Radio */}
                    <View style={{
                      width: 22, height: 22, borderRadius: 11,
                      borderWidth: 2,
                      borderColor: isSel ? '#FFEEB3' : 'rgba(255,255,255,0.35)',
                      backgroundColor: isSel ? '#FFEEB3' : 'transparent',
                      alignItems: 'center', justifyContent: 'center',
                    }}>
                      {isSel && <View style={{ width: 9, height: 9, borderRadius: 4.5, backgroundColor: '#1A1300' }} />}
                    </View>

                    {/* Body */}
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                        <Text style={{
                          color: COLORS.white,
                          fontFamily: FONTS.bold,
                          fontWeight: '700',
                          fontSize: 16,
                        }}>{p.name}</Text>
                        {p.tag && (
                          <View style={{
                            paddingHorizontal: 8,
                            paddingVertical: 2.5,
                            borderRadius: 999,
                            backgroundColor: p.id === 'max' ? 'rgba(255,238,179,0.18)' : '#FFEEB3',
                          }}>
                            <Text style={{
                              fontSize: 10,
                              fontFamily: FONTS.interBold,
                              fontWeight: '700',
                              color: p.id === 'max' ? '#FFEEB3' : '#1A1300',
                              letterSpacing: 0.5,
                              textTransform: 'uppercase',
                            }}>{p.tag}</Text>
                          </View>
                        )}
                      </View>
                      <Text style={{
                        color: 'rgba(255,255,255,0.62)',
                        fontFamily: FONTS.regular,
                        fontSize: 13,
                        lineHeight: 18,
                      }}>{p.meta}</Text>
                    </View>

                    {/* Price */}
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{
                        color: isSel ? '#FFEEB3' : COLORS.white,
                        fontFamily: FONTS.interBold,
                        fontWeight: '700',
                        fontSize: 16,
                        lineHeight: 20,
                      }}>{p.price}</Text>
                      <Text style={{
                        color: 'rgba(255,255,255,0.5)',
                        fontFamily: FONTS.regular,
                        fontSize: 11,
                        marginTop: 2,
                      }}>{p.unit}</Text>
                    </View>
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>

          <View style={{ flex: 1 }} />

          {/* CTA */}
          <View style={{ alignItems: 'center', gap: 10 }}>
            <Pressable
              onPress={() => { haptic('Medium'); onContinue?.(selected); }}
              style={({ pressed }) => ({
                backgroundColor: '#FFEEB3',
                borderRadius: 32,
                paddingVertical: 16,
                paddingHorizontal: 36,
                width: '100%',
                alignItems: 'center',
                transform: [{ scale: pressed ? 0.97 : 1 }],
                shadowColor: COLORS.gold,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.35,
                shadowRadius: 18,
                elevation: 8,
              })}
            >
              <Text style={{
                color: '#0A0A0A',
                fontSize: 17,
                fontFamily: FONTS.interBold,
                fontWeight: '700',
              }}>{ctaLabel}</Text>
            </Pressable>
            <Text style={{
              fontSize: 11,
              color: 'rgba(255,255,255,0.5)',
              fontFamily: FONTS.regular,
              textAlign: 'center',
              maxWidth: 260,
            }}>
              {selected === 'trial'
                ? "No payment now. We'll remind you 5 days before it ends."
                : 'Charged today. Cancel anytime in Settings.'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              {['Restore', 'Terms', 'Privacy'].map((t, i) => (
                <Pressable key={i} onPress={() => haptic('Light')}>
                  <Text style={{
                    color: 'rgba(255,255,255,0.4)',
                    fontFamily: FONTS.regular,
                    fontSize: 11,
                    textDecorationLine: 'underline',
                  }}>{t}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// SCREEN 2e — WELCOME TO MORNING.AI (cinematic)
// ══════════════════════════════════════════════════════════
function WelcomeCinematicScreen({ onContinue }) {
  const pulse1   = useRef(new Animated.Value(0)).current;
  const pulse2   = useRef(new Animated.Value(0)).current;
  const pulse3   = useRef(new Animated.Value(0)).current;
  const breathe  = useRef(new Animated.Value(0)).current;
  const sunSpin  = useRef(new Animated.Value(0)).current;
  const rayRot   = useRef(new Animated.Value(0)).current;
  const textRise = useRef(new Animated.Value(0)).current;
  const ctaRise  = useRef(new Animated.Value(0)).current;

  // Eruption state
  const [erupting, setErupting] = useState(false);
  const eruptScale   = useRef(new Animated.Value(0)).current;
  const eruptOpacity = useRef(new Animated.Value(0)).current;
  const btnScale     = useRef(new Animated.Value(1)).current;
  const btnGlow      = useRef(new Animated.Value(0)).current;
  const contentFade  = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Sun rotation + breathe
    Animated.loop(
      Animated.timing(sunSpin, { toValue: 1, duration: 28000, easing: Easing.linear, useNativeDriver: true })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 2100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 2100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    // Ray rotation
    Animated.loop(
      Animated.timing(rayRot, { toValue: 1, duration: 30000, easing: Easing.linear, useNativeDriver: true })
    ).start();

    // Three glow layers, offset
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse1, { toValue: 1, duration: 2100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse1, { toValue: 0, duration: 2100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse2, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse2, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse3, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse3, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    // Text + CTA delayed reveal
    Animated.sequence([
      Animated.delay(500),
      Animated.spring(textRise, { toValue: 1, tension: 50, friction: 9, useNativeDriver: true }),
    ]).start();
    Animated.sequence([
      Animated.delay(1400),
      Animated.spring(ctaRise, { toValue: 1, tension: 55, friction: 9, useNativeDriver: true }),
    ]).start();
  }, []);

  const spin    = sunSpin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const rayDeg  = rayRot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const sunScale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  const g1Scale = pulse1.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.06] });
  const g1Op    = pulse1.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.0] });
  const g2Scale = pulse2.interpolate({ inputRange: [0, 1], outputRange: [1.02, 0.92] });
  const g2Op    = pulse2.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0.95] });
  const g3Scale = pulse3.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.10] });
  const g3Op    = pulse3.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.85] });

  const textTY = textRise.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
  const ctaTY  = ctaRise.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  const { width: scrW, height: scrH } = Dimensions.get('window');
  const glowSize = Math.max(scrW, scrH) * 1.5;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black, alignItems: 'center', justifyContent: 'center' }}>

      {/* Outermost faint halo */}
      <Animated.View style={{
        position: 'absolute',
        width: glowSize, height: glowSize, borderRadius: glowSize / 2,
        backgroundColor: 'rgba(255,184,0,0.18)',
        opacity: g3Op,
        transform: [{ scale: g3Scale }],
      }} pointerEvents="none" />

      {/* Mid halo */}
      <Animated.View style={{
        position: 'absolute',
        width: glowSize * 0.75, height: glowSize * 0.75, borderRadius: (glowSize * 0.75) / 2,
        backgroundColor: 'rgba(255,184,0,0.30)',
        opacity: g2Op,
        transform: [{ scale: g2Scale }],
      }} pointerEvents="none" />

      {/* Inner hot core */}
      <Animated.View style={{
        position: 'absolute',
        width: glowSize * 0.45, height: glowSize * 0.45, borderRadius: (glowSize * 0.45) / 2,
        backgroundColor: '#FFEEB3',
        opacity: g1Op,
        transform: [{ scale: g1Scale }],
      }} pointerEvents="none" />

      {/* Sun (with sustained breathe + slow spin) */}
      <Animated.View style={{
        transform: [{ scale: sunScale }, { rotate: spin }],
        shadowColor: '#FFD66B',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.95,
        shadowRadius: 40,
        zIndex: 3,
      }}>
        <Image
          source={require('./assets/sun.png')}
          style={{ width: 168, height: 168, resizeMode: 'contain' }}
        />
      </Animated.View>

      {/* Text */}
      <Animated.View style={{
        position: 'absolute',
        top: '58%',
        opacity: textRise,
        transform: [{ translateY: textTY }],
        alignItems: 'center',
        paddingHorizontal: 24,
        zIndex: 3,
      }}>
        <Text style={{
          fontSize: 12,
          color: 'rgba(255,255,255,0.7)',
          fontFamily: FONTS.regular,
          letterSpacing: 2.2,
          textTransform: 'uppercase',
          marginBottom: 12,
        }}>
          You're in
        </Text>
        <Text style={{
          fontSize: 32, lineHeight: 40,
          color: COLORS.white,
          fontFamily: FONTS.regular,
          fontWeight: '400',
          textAlign: 'center',
          letterSpacing: -0.4,
        }}>
          Welcome to <Text style={{ color: '#FFEEB3' }}>morning.ai</Text>
        </Text>
        <Text style={{
          fontSize: 14,
          color: 'rgba(255,255,255,0.75)',
          fontFamily: FONTS.regular,
          marginTop: 10,
          textAlign: 'center',
        }}>
          Let's start your first morning together.
        </Text>
      </Animated.View>

      {/* CTA */}
      <Animated.View style={{
        position: 'absolute',
        bottom: 56,
        opacity: ctaRise,
        transform: [{ translateY: ctaTY }],
        zIndex: 3,
      }}>
        <Animated.View style={{
          transform: [{ scale: btnScale }],
          shadowColor: '#FFEEB3',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: btnGlow,
          shadowRadius: btnGlow.interpolate({ inputRange: [0, 1], outputRange: [22, 60] }),
        }}>
          <Pressable
            onPress={() => {
              if (erupting) return;
              haptic('Heavy');
              setErupting(true);

              // Charge the button: scale up + ramp glow
              Animated.parallel([
                Animated.spring(btnScale, { toValue: 1.06, tension: 280, friction: 8, useNativeDriver: true }),
                Animated.timing(btnGlow,  { toValue: 1, duration: 180, useNativeDriver: true }),
              ]).start();

              // Eruption: bloom scale + opacity, sustain to fill screen
              Animated.sequence([
                Animated.delay(180),
                Animated.parallel([
                  Animated.timing(eruptOpacity, {
                    toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true,
                  }),
                  Animated.timing(eruptScale, {
                    toValue: 28, duration: 900, easing: Easing.bezier(0.16, 0.84, 0.28, 1), useNativeDriver: true,
                  }),
                  Animated.sequence([
                    Animated.delay(500),
                    Animated.timing(contentFade, { toValue: 0, duration: 400, useNativeDriver: true }),
                  ]),
                ]),
              ]).start(() => {
                onContinue?.();
              });
            }}
            style={({ pressed }) => ({
              backgroundColor: '#FFEEB3',
              borderRadius: 32,
              paddingVertical: 16,
              paddingHorizontal: 64,
              transform: [{ scale: pressed ? 0.97 : 1 }],
              shadowColor: COLORS.gold,
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.6,
              shadowRadius: 22,
              elevation: 12,
            })}
          >
            <Text style={{
              color: '#0A0A0A',
              fontSize: 17,
              fontFamily: FONTS.interBold,
              fontWeight: '700',
            }}>Let's go</Text>
          </Pressable>
        </Animated.View>
      </Animated.View>

      {/* ERUPTION — bright bloom that expands to cover the screen */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: 80,
          left: '50%',
          marginLeft: -40,
          width: 80, height: 80,
          borderRadius: 40,
          backgroundColor: '#FFFFFF',
          opacity: eruptOpacity,
          transform: [{ scale: eruptScale }],
          shadowColor: '#FFEEB3',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 1,
          shadowRadius: 80,
          zIndex: 50,
        }}
      />
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: 80,
          left: '50%',
          marginLeft: -40,
          width: 80, height: 80,
          borderRadius: 40,
          backgroundColor: '#FFEEB3',
          opacity: eruptOpacity.interpolate({ inputRange: [0, 1], outputRange: [0, 0.85] }),
          transform: [{ scale: eruptScale.interpolate({ inputRange: [0, 28], outputRange: [0, 22] }) }],
          zIndex: 49,
        }}
      />
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// BURNOUT RISK SCREEN — primary feature
// ══════════════════════════════════════════════════════════
function BurnoutScreen() {
  const [hoursWorked, setHoursWorked]     = useState(8);
  const [sleepHours, setSleepHours]       = useState(7);
  const [stressLevel, setStressLevel]     = useState(5);
  const [daysSinceBreak, setDaysSinceBreak] = useState(7);
  const [phase, setPhase]                 = useState('input');
  const [result, setResult]               = useState(null);
  const [checksToday, setChecksToday]     = useState(0);
  const [history, setHistory]             = useState([
    { day: 'Mon', score: 42 }, { day: 'Tue', score: 51 },
    { day: 'Wed', score: 47 }, { day: 'Thu', score: 63 },
    { day: 'Fri', score: 58 }, { day: 'Sat', score: 55 },
  ]);

  const calcAnim   = useRef(new Animated.Value(0)).current;
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const scaleAnim  = useRef(new Animated.Value(0.7)).current;
  const pulseAnim  = useRef(new Animated.Value(1)).current;

  function riskColor(s) { return s >= 67 ? COLORS.red : s >= 34 ? COLORS.orange : COLORS.green; }
  function riskLabel(s) { return s >= 67 ? '🔴  HIGH RISK' : s >= 34 ? '🟡  MODERATE RISK' : '🟢  LOW RISK'; }

  function calculate() {
    const workF   = Math.min(hoursWorked / 12, 1) * 35;
    const sleepF  = Math.max((8 - sleepHours) / 8, 0) * 25;
    const stressF = (stressLevel / 10) * 25;
    const breakF  = Math.min(daysSinceBreak / 30, 1) * 15;
    const score   = Math.round(Math.min(workF + sleepF + stressF + breakF, 100));

    const factors = [
      { icon: '💼', label: 'Work Hours',   value: `${hoursWorked}h today`,      pct: Math.round((workF / 35) * 100),   color: hoursWorked > 10 ? COLORS.red : hoursWorked > 8 ? COLORS.orange : COLORS.green,  note: hoursWorked > 10 ? 'Critically high' : hoursWorked > 8 ? 'Above healthy limit' : 'Within range' },
      { icon: '😴', label: 'Sleep',        value: `${sleepHours}h last night`,   pct: Math.round((sleepF / 25) * 100),  color: sleepHours < 6 ? COLORS.red : sleepHours < 7 ? COLORS.orange : COLORS.green,    note: sleepHours < 6 ? 'Severely deprived' : sleepHours < 7 ? 'Below optimal' : 'Good sleep' },
      { icon: '🧠', label: 'Stress Level', value: `${stressLevel}/10`,           pct: Math.round((stressF / 25) * 100), color: stressLevel >= 8 ? COLORS.red : stressLevel >= 6 ? COLORS.orange : COLORS.green,  note: stressLevel >= 8 ? 'Dangerously high' : stressLevel >= 6 ? 'Elevated' : 'Manageable' },
      { icon: '🏖️', label: 'Recovery',     value: `${daysSinceBreak}d no break`, pct: Math.round((breakF / 15) * 100),  color: daysSinceBreak > 21 ? COLORS.red : daysSinceBreak > 14 ? COLORS.orange : COLORS.green, note: daysSinceBreak > 21 ? 'Urgent rest needed' : daysSinceBreak > 14 ? 'Plan a break' : 'Balanced' },
    ];

    let intervention;
    if (score >= 67) {
      if (hoursWorked > 10) intervention = `Cut to 6h/day for 3 days. Output quality drops ${Math.round((hoursWorked - 8) * 12)}% beyond 8h anyway.`;
      else if (sleepHours < 6) intervention = 'Stop non-critical work by 9 PM tonight. Your cognitive performance is at ~60% right now.';
      else if (daysSinceBreak > 14) intervention = `Take 2 full days off this week. You've been running ${daysSinceBreak} days straight — your body is signalling.`;
      else intervention = `High stress is blocking recovery. Block 30 min of zero-screen time this afternoon.`;
    } else if (score >= 34) {
      if (stressLevel >= 7) intervention = 'Take a 10-min walk at lunch. Movement resets cortisol faster than any supplement.';
      else if (sleepHours < 7) intervention = 'Set your alarm 45 min earlier tonight to wind down. One good night cuts this score by ~12 points.';
      else intervention = "You're OK, but the trend matters. Check in again this evening to catch buildup early.";
    } else {
      intervention = "Your burnout risk is low today. Consistency beats intensity — keep this rhythm.";
    }

    const allScores  = [...history.map(h => h.score), score];
    const recent3    = allScores.slice(-3);
    const trendDir   = recent3[2] > recent3[0] ? 'worsening' : 'improving';
    const trendDelta = Math.abs(recent3[2] - recent3[0]);
    const crashDays  = score >= 50 && trendDir === 'worsening' && trendDelta > 0
      ? Math.max(1, Math.round((85 - score) / Math.max(trendDelta / 2, 1))) : null;

    return { score, factors, intervention, trendDir, trendDelta, crashDays };
  }

  function handleCalculate() {
    haptic('Medium');
    setPhase('calculating');
    setChecksToday(c => c + 1);
    Animated.loop(Animated.sequence([
      Animated.timing(calcAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(calcAnim, { toValue: 0.3, duration: 600, useNativeDriver: true }),
    ])).start();

    setTimeout(() => {
      const res = calculate();
      setResult(res);
      setHistory(prev => {
        const next = [...prev];
        if (next[next.length - 1]?.day === 'Today') next[next.length - 1] = { day: 'Today', score: res.score };
        else next.push({ day: 'Today', score: res.score });
        return next.slice(-7);
      });
      setPhase('result');
      fadeAnim.setValue(0); scaleAnim.setValue(0.7); pulseAnim.setValue(1);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
      ]).start();
      if (res.score >= 67) {
        Animated.loop(Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.06, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])).start();
      }
      haptic(res.score >= 67 ? 'Heavy' : 'Medium');
    }, 1400);
  }

  function handleReset() {
    haptic('Light');
    setPhase('input'); setResult(null);
    fadeAnim.setValue(0); pulseAnim.setValue(1);
  }

  const col = result ? riskColor(result.score) : COLORS.gold;
  const displayHistory = result
    ? [...history.slice(0, -1), { day: 'Today', score: result.score }]
    : history;

  // ── INPUT ─────────────────────────────────────────────────
  if (phase === 'input') {
    const warnings = [
      hoursWorked > 10 ? '⚠️ Above 10h significantly raises risk' : hoursWorked > 8 ? '⚡ Slightly above healthy limit' : null,
      sleepHours < 6 ? '🔴 Severe sleep debt accumulating' : sleepHours < 7 ? '⚠️ Below optimal (aim 7–9h)' : null,
      stressLevel >= 8 ? '🆘 Critical — watch for physical symptoms' : stressLevel >= 6 ? '⚠️ Elevated stress building' : null,
      daysSinceBreak > 21 ? '🔴 Urgent — rest this week' : daysSinceBreak > 14 ? '⚠️ Getting too long without recovery' : null,
    ];
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.black }}>
        <GradientMesh /><FloatingParticles />
        <SafeAreaView style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}>
            <View style={{ paddingTop: 20, paddingBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                <Text style={{ fontSize: 36 }}>🔥</Text>
                <View>
                  <Text style={{ fontSize: 22, fontWeight: '800', color: COLORS.white }}>Burnout Risk Check</Text>
                  <Text style={{ fontSize: 13, color: COLORS.gray }}>Know your risk before you crash.</Text>
                </View>
              </View>
              {checksToday > 0 && (
                <View style={{ backgroundColor: 'rgba(255,184,0,0.1)', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, alignSelf: 'flex-start', marginTop: 8, borderWidth: 1, borderColor: 'rgba(255,184,0,0.25)' }}>
                  <Text style={{ fontSize: 12, color: COLORS.gold }}>✓  Checked {checksToday}× today</Text>
                </View>
              )}
            </View>

            {[
              { icon: '⏱️', title: 'Hours worked today',        sub: 'Meetings, deep work, emails — all count', input: <Stepper value={hoursWorked} onChange={setHoursWorked} min={0} max={20} unit="h" />, warn: warnings[0] },
              { icon: '😴', title: 'Sleep last night',          sub: 'Hours of actual sleep (not just in bed)',  input: <Stepper value={sleepHours} onChange={setSleepHours} min={0} max={12} step={0.5} unit="h" />, warn: warnings[1] },
              { icon: '🧠', title: 'Current stress level',      sub: '1 = calm   ·   10 = overwhelmed',
                input: (
                  <View>
                    <View style={{ flexDirection: 'row', gap: 4, marginBottom: 10 }}>
                      {Array.from({ length: 10 }, (_, i) => i + 1).map(n => {
                        const on = n <= stressLevel;
                        const c  = n >= 8 ? COLORS.red : n >= 5 ? COLORS.orange : COLORS.green;
                        return (
                          <Pressable key={n} onPress={() => { setStressLevel(n); haptic('Light'); }}
                            style={{ flex: 1, height: 38, borderRadius: 7, backgroundColor: on ? c : 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: on ? c : 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                            {n === stressLevel && <Text style={{ fontSize: 10, color: COLORS.black, fontWeight: '800' }}>{n}</Text>}
                          </Pressable>
                        );
                      })}
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 10, color: COLORS.gray }}>Calm</Text>
                      <Text style={{ fontSize: 14, fontWeight: '800', color: stressLevel >= 8 ? COLORS.red : stressLevel >= 5 ? COLORS.orange : COLORS.green }}>{stressLevel}/10</Text>
                      <Text style={{ fontSize: 10, color: COLORS.gray }}>Overwhelmed</Text>
                    </View>
                  </View>
                ), warn: warnings[2] },
              { icon: '🏖️', title: 'Days since last real break', sub: 'Full day — no work, no emails, no calls',  input: <Stepper value={daysSinceBreak} onChange={setDaysSinceBreak} min={0} max={90} unit=" days" />, warn: warnings[3] },
            ].map((item, idx) => (
              <GlassCard key={idx} style={{ padding: 20, marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                  <Text style={{ fontSize: 26 }}>{item.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.white }}>{item.title}</Text>
                    <Text style={{ fontSize: 12, color: COLORS.gray, marginTop: 2 }}>{item.sub}</Text>
                  </View>
                </View>
                {item.input}
                {item.warn && (
                  <View style={{ marginTop: 14, backgroundColor: 'rgba(255,107,107,0.08)', borderRadius: 10, padding: 10, borderLeftWidth: 3, borderLeftColor: COLORS.red }}>
                    <Text style={{ fontSize: 12, color: COLORS.red }}>{item.warn}</Text>
                  </View>
                )}
              </GlassCard>
            ))}

            <GoldButton title="Calculate My Risk  →" onPress={handleCalculate} style={{ marginTop: 4 }} />
            <Text style={{ fontSize: 11, color: COLORS.gray, textAlign: 'center', marginTop: 12 }}>
              🔒 All data stays on your device. No servers.
            </Text>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // ── CALCULATING ───────────────────────────────────────────
  if (phase === 'calculating') {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.black, alignItems: 'center', justifyContent: 'center' }}>
        <GradientMesh /><FloatingParticles />
        <Animated.View style={{ opacity: calcAnim, alignItems: 'center', gap: 24 }}>
          <View style={{ width: 130, height: 130, borderRadius: 65, borderWidth: 3, borderColor: COLORS.gold, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 52 }}>🔥</Text>
          </View>
          <Text style={{ fontSize: 22, fontWeight: '700', color: COLORS.white }}>Analysing your risk...</Text>
          <Text style={{ fontSize: 14, color: COLORS.gray }}>4 factors  ·  AI assessment</Text>
        </Animated.View>
      </View>
    );
  }

  // ── RESULT ────────────────────────────────────────────────
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <GradientMesh /><FloatingParticles />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: COLORS.white }}>Risk Report</Text>
            <Pressable onPress={handleReset} style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.05)' }}>
              <Text style={{ fontSize: 13, color: COLORS.white }}>Check Again</Text>
            </Pressable>
          </View>

          <Animated.View style={{ opacity: fadeAnim, gap: 14 }}>

            {/* Score ring */}
            <GlassCard style={{ padding: 28, alignItems: 'center', borderWidth: 1, borderColor: col + '50' }}>
              <Text style={{ fontSize: 11, color: COLORS.gray, fontWeight: '700', letterSpacing: 1.5, marginBottom: 20, textTransform: 'uppercase' }}>
                Burnout Risk Score
              </Text>
              <Animated.View style={{ transform: [{ scale: Animated.multiply(scaleAnim, pulseAnim) }], width: 168, height: 168, borderRadius: 84, borderWidth: 5, borderColor: col, alignItems: 'center', justifyContent: 'center', shadowColor: col, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 28, elevation: 14, marginBottom: 20 }}>
                <View style={{ width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center' }}>
                  <ScoreCounter target={result.score} color={col} />
                  <Text style={{ fontSize: 10, color: COLORS.gray, letterSpacing: 1.5 }}>RISK</Text>
                </View>
              </Animated.View>
              <View style={{ backgroundColor: col + '22', borderRadius: 20, paddingHorizontal: 22, paddingVertical: 9, borderWidth: 1, borderColor: col + '55' }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: col }}>{riskLabel(result.score)}</Text>
              </View>
              {result.crashDays && (
                <Text style={{ fontSize: 12, color: COLORS.red, marginTop: 12, textAlign: 'center' }}>
                  ⚡ At this rate — crash in ~{result.crashDays} days
                </Text>
              )}
              <Text style={{ fontSize: 12, color: result.trendDir === 'worsening' ? COLORS.orange : COLORS.green, marginTop: 8, textAlign: 'center' }}>
                {result.trendDir === 'worsening' ? `📈 Getting worse (+${result.trendDelta}pts this week)` : `📉 Improving (−${result.trendDelta}pts this week)`}
              </Text>
            </GlassCard>

            {/* What's causing it */}
            <GlassCard style={{ padding: 16 }}>
              <Text style={{ fontSize: 11, color: COLORS.gray, fontWeight: '700', letterSpacing: 1.5, marginBottom: 16, textTransform: 'uppercase' }}>
                What's Causing It
              </Text>
              {result.factors.map((f, i) => (
                <View key={i} style={{ marginBottom: i < 3 ? 18 : 0 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Text style={{ fontSize: 20 }}>{f.icon}</Text>
                      <View>
                        <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.white }}>{f.label}</Text>
                        <Text style={{ fontSize: 11, color: f.color }}>{f.note}</Text>
                      </View>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontSize: 16, fontWeight: '900', color: f.color }}>{f.pct}%</Text>
                      <Text style={{ fontSize: 10, color: COLORS.gray }}>{f.value}</Text>
                    </View>
                  </View>
                  <View style={{ height: 5, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 3, overflow: 'hidden' }}>
                    <View style={{ height: '100%', width: `${f.pct}%`, backgroundColor: f.color, borderRadius: 3 }} />
                  </View>
                </View>
              ))}
            </GlassCard>

            {/* Intervention */}
            <GlassCard style={{ padding: 20, borderLeftWidth: 4, borderLeftColor: col }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Text style={{ fontSize: 26 }}>{result.score >= 67 ? '🆘' : result.score >= 34 ? '⚠️' : '✅'}</Text>
                <Text style={{ fontSize: 16, fontWeight: '800', color: COLORS.white }}>
                  {result.score >= 67 ? 'Act Now' : result.score >= 34 ? 'Watch Out' : "You're Good"}
                </Text>
              </View>
              <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.88)', lineHeight: 24 }}>
                {result.intervention}
              </Text>
            </GlassCard>

            {/* 7-Day Trend */}
            <GlassCard style={{ padding: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <Text style={{ fontSize: 11, color: COLORS.gray, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase' }}>7-Day Trend</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: result.trendDir === 'worsening' ? COLORS.red : COLORS.green }}>
                  {result.trendDir === 'worsening' ? '📈 Worsening' : '📉 Improving'}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 80 }}>
                {displayHistory.map((d, i) => {
                  const barH  = Math.max(4, (d.score / 100) * 64);
                  const barC  = d.score >= 67 ? COLORS.red : d.score >= 34 ? COLORS.orange : COLORS.green;
                  const today = d.day === 'Today';
                  return (
                    <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: 80 }}>
                      <View style={{ width: '100%', height: barH, backgroundColor: barC, borderRadius: 4, opacity: today ? 1 : 0.45, shadowColor: today ? barC : 'transparent', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.9, shadowRadius: 8 }} />
                      <Text style={{ fontSize: 8, color: today ? COLORS.white : COLORS.gray, marginTop: 5, fontWeight: today ? '800' : '400' }}>{d.day.slice(0, 3)}</Text>
                    </View>
                  );
                })}
              </View>
            </GlassCard>

            {/* Quick stats */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {[
                { icon: '🔄', label: 'Checks Today', val: `${checksToday}`,                             sub: 'of 3 planned' },
                { icon: '📈', label: 'Weekly Peak',  val: `${Math.max(...displayHistory.map(h=>h.score))}%`, sub: 'highest risk' },
                { icon: '⏰', label: 'Next Check',   val: 'Lunch',                                      sub: '12:00 PM' },
              ].map((st, i) => (
                <GlassCard key={i} style={{ flex: 1, padding: 14, alignItems: 'center', gap: 4 }}>
                  <Text style={{ fontSize: 22 }}>{st.icon}</Text>
                  <Text style={{ fontSize: 18, fontWeight: '900', color: COLORS.gold }}>{st.val}</Text>
                  <Text style={{ fontSize: 9, color: COLORS.gray, textAlign: 'center' }}>{st.label}</Text>
                  <Text style={{ fontSize: 9, color: COLORS.grayDark, textAlign: 'center' }}>{st.sub}</Text>
                </GlassCard>
              ))}
            </View>

            {/* When to check again */}
            <GlassCard style={{ padding: 16, borderColor: 'rgba(255,184,0,0.25)', borderWidth: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.gold, marginBottom: 12 }}>
                📅  When to check again
              </Text>
              {[
                { time: 'Morning', note: 'Am I starting the day worse?', icon: '🌅' },
                { time: 'Lunch',   note: 'Is work stress building up?',  icon: '☀️' },
                { time: 'Evening', note: 'Should I take action today?',  icon: '🌙' },
              ].map((t, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: 'rgba(255,255,255,0.06)' }}>
                  <Text style={{ fontSize: 18 }}>{t.icon}</Text>
                  <View>
                    <Text style={{ fontSize: 13, color: COLORS.white, fontWeight: '600' }}>{t.time}</Text>
                    <Text style={{ fontSize: 11, color: COLORS.gray }}>{t.note}</Text>
                  </View>
                </View>
              ))}
            </GlassCard>

            <GoldButton title="Check Again  →" onPress={handleReset} />
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// SCREEN 3 — MAIN DASHBOARD (WITH ALL FEATURES)
// ══════════════════════════════════════════════════════════
function DashboardScreen({ energyScore = 78, userName = 'Masoud', onScan, streak = 7 }) {
  const [currentEnergy, setCurrentEnergy] = useState(energyScore);
  const [water, setWater] = useState(2);
  const [walked, setWalked] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);
  const [reward, setReward] = useState(null);
  const [showReward, setShowReward] = useState(false);
  const [tasks, setTasks] = useState({
    water: false,
    walk: false,
    checkin: false,
    focus: false,
    sleep: false,
  });

  const getEnergyColor = (score) => {
    if (score >= 80) return COLORS.greenLight;
    if (score >= 60) return COLORS.gold;
    return COLORS.red;
  };

  const energyColor = getEnergyColor(currentEnergy);
  const energyLabel = currentEnergy >= 80 ? 'High Energy' : currentEnergy >= 60 ? 'Moderate Energy' : 'Low Energy';

  const completeAction = (action, boost = 5) => {
    const newEnergy = Math.min(currentEnergy + boost, 100);
    setCurrentEnergy(newEnergy);
    setReward(`+${boost}%`);
    setShowReward(true);
    setTasks({ ...tasks, [action]: true });
  };

  const logWater = () => {
    const newWater = water + 1;
    setWater(newWater);
    completeAction('water', 3);
  };

  const startWalk = () => {
    setWalked(true);
    completeAction('walk', 8);
  };

  const quickCheckin = () => {
    setCheckedIn(true);
    completeAction('checkin', 2);
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.black }}>
      <GradientMesh />
      <FloatingParticles />
      <RewardPopup visible={showReward} reward={reward} onClose={() => setShowReward(false)} />
      
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 }}>
            <Pressable onPress={() => haptic('Light')}>
              <Text style={{ fontSize: 28, color: COLORS.white }}>☰</Text>
            </Pressable>
            
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 24 }}>☀️</Text>
              <Text style={{ fontSize: 18, color: COLORS.white, fontWeight: '400', fontStyle: 'italic' }}>
                morning.ai
              </Text>
            </View>
            
            <Pressable onPress={() => haptic('Light')}>
              <View style={{ position: 'relative' }}>
                <Text style={{ fontSize: 24 }}>🔔</Text>
                <View style={{ position: 'absolute', top: -2, right: -4, width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.red }} />
              </View>
            </Pressable>
          </View>

          {/* Streak & Greeting */}
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 32, color: COLORS.white, fontWeight: '400' }}>Good Morning,</Text>
                <Text style={{ fontSize: 32, color: COLORS.gold, fontWeight: '600' }}>{userName} 👋</Text>
                <Text style={{ fontSize: 13, color: COLORS.gray, marginTop: 4 }}>Here's your AI-powered briefing</Text>
              </View>
              
              <GlassCard style={{ padding: 12, alignItems: 'center' }}>
                <Text style={{ fontSize: 28 }}>🔥</Text>
                <Text style={{ fontSize: 16, fontWeight: '800', color: COLORS.gold }}>{streak}</Text>
                <Text style={{ fontSize: 10, color: COLORS.gray }}>day streak</Text>
              </GlassCard>
            </View>
          </View>

          {/* Energy Score Card */}
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <GlassCard style={{ padding: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                {/* Left: Score */}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: COLORS.gray, fontWeight: '600', marginBottom: 10 }}>
                    ENERGY SCORE
                  </Text>
                  <Text style={{ fontSize: 56, color: COLORS.white, fontWeight: '700' }}>
                    {Math.round(currentEnergy)}%
                  </Text>
                  <Text style={{ fontSize: 15, color: energyColor, fontWeight: '600', marginTop: 4 }}>
                    {energyLabel}
                  </Text>
                  <View style={{ height: 6, backgroundColor: COLORS.grayDark, borderRadius: 3, marginTop: 10, overflow: 'hidden' }}>
                    <View style={{
                      height: '100%',
                      backgroundColor: energyColor,
                      width: `${Math.min(currentEnergy, 100)}%`
                    }} />
                  </View>
                  <Text style={{ fontSize: 11, color: COLORS.gray, marginTop: 12, lineHeight: 18 }}>
                    AI detected: Slight fatigue.{'\n'}Slower start recommended.
                  </Text>
                </View>

                {/* Center: Ring */}
                <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                  <PulsingGlowRing size={130}>
                    <View style={{
                      width: 110,
                      height: 110,
                      borderRadius: 55,
                      backgroundColor: COLORS.grayDark,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Text style={{ fontSize: 45 }}>👤</Text>
                    </View>
                  </PulsingGlowRing>
                </View>

                {/* Right: Metrics */}
                <View style={{ flex: 1, justifyContent: 'space-around', gap: 8 }}>
                  <View>
                    <Text style={{ fontSize: 10, color: COLORS.gray }}>Sleep Quality</Text>
                    <Text style={{ fontSize: 18, color: COLORS.white, fontWeight: '700' }}>82%</Text>
                    <Text style={{ fontSize: 10, color: COLORS.gold }}>Good</Text>
                  </View>
                  <View>
                    <Text style={{ fontSize: 10, color: COLORS.gray }}>Mood</Text>
                    <Text style={{ fontSize: 18, color: COLORS.white, fontWeight: '700' }}>68%</Text>
                    <Text style={{ fontSize: 10, color: COLORS.gold }}>Calm</Text>
                  </View>
                  <View>
                    <Text style={{ fontSize: 10, color: COLORS.gray }}>Focus</Text>
                    <Text style={{ fontSize: 18, color: COLORS.white, fontWeight: '700' }}>91%</Text>
                    <Text style={{ fontSize: 10, color: COLORS.greenLight }}>High</Text>
                  </View>
                </View>
              </View>
            </GlassCard>
          </View>

          {/* Quick Actions */}
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <Text style={{ fontSize: 13, color: COLORS.gray, fontWeight: '600', marginBottom: 12, textTransform: 'uppercase' }}>
              Quick Actions
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <QuickActionButton
                icon="💧"
                label="Log Water"
                value={`${water}/8`}
                onPress={logWater}
                color={water >= 8 ? COLORS.greenLight : COLORS.gold}
              />
              <QuickActionButton
                icon="🚶"
                label="Take Walk"
                value={walked ? "✓" : "Start"}
                onPress={startWalk}
              />
              <QuickActionButton
                icon="😊"
                label="Check-In"
                value={checkedIn ? "✓" : "Tap"}
                onPress={quickCheckin}
              />
              <QuickActionButton
                icon="⚡"
                label="Focus Mode"
                value="90m"
                onPress={() => { haptic('Medium'); }}
              />
            </View>
          </View>

          {/* Next Focus Card */}
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <GlassCard style={{ padding: 20 }}>
              <Text style={{ fontSize: 16, color: COLORS.white, fontWeight: '600', marginBottom: 12 }}>
                Next Focus
              </Text>
              
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <View style={{ width: 60, height: 60, borderRadius: 16, backgroundColor: COLORS.gold + '30', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 32 }}>💼</Text>
                </View>
                
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 22, color: COLORS.white, fontWeight: '600' }}>Work</Text>
                  <Text style={{ fontSize: 12, color: COLORS.gray }}>🕐 10:00 AM (in 15 min)</Text>
                  <Text style={{ fontSize: 11, color: COLORS.gold, marginTop: 4 }}>✨ Prep for deep work</Text>
                </View>
              </View>
              
              <GoldButton title="Start Focus Mode ⚡" onPress={() => haptic('Heavy')} />
            </GlassCard>
          </View>

          {/* Insights */}
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <Text style={{ fontSize: 13, color: COLORS.gray, fontWeight: '600', marginBottom: 12, textTransform: 'uppercase' }}>
              AI Insights
            </Text>
            <GlassCard style={{ padding: 16 }}>
              {[
                { icon: '😴', title: 'Sleep debt detected', desc: '1h 18m less than optimal' },
                { icon: '⚡', title: 'Peak focus time', desc: '9:00 AM – 11:30 AM' },
                { icon: '☀️', title: 'Mood boost tip', desc: '5–10 min sunlight needed' },
              ].map((item, i) => (
                <Pressable
                  key={i}
                  style={{
                    backgroundColor: COLORS.darkCard,
                    borderRadius: 12,
                    padding: 12,
                    marginBottom: i < 2 ? 8 : 0,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                  }}
                  onPress={() => haptic('Light')}
                >
                  <Text style={{ fontSize: 24 }}>{item.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, color: COLORS.white, fontWeight: '600' }}>
                      {item.title}
                    </Text>
                    <Text style={{ fontSize: 11, color: COLORS.gray, marginTop: 2 }}>
                      {item.desc}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 16, color: COLORS.gray }}>›</Text>
                </Pressable>
              ))}
            </GlassCard>
          </View>

          {/* Hydration Tracker */}
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <GlassCard style={{ padding: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontSize: 24 }}>💧</Text>
                  <View>
                    <Text style={{ fontSize: 13, color: COLORS.white, fontWeight: '600' }}>Hydration</Text>
                    <Text style={{ fontSize: 11, color: COLORS.gray }}>{water}/8 glasses</Text>
                  </View>
                </View>
                <Pressable onPress={logWater} style={{ padding: 8 }}>
                  <Text style={{ fontSize: 24, color: COLORS.gold }}>+</Text>
                </Pressable>
              </View>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <View
                    key={i}
                    style={{
                      flex: 1,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: i < water ? COLORS.blue : COLORS.grayDark,
                    }}
                  />
                ))}
              </View>
            </GlassCard>
          </View>

          {/* Scan Button */}
          <View style={{ paddingHorizontal: 20 }}>
            <GoldButton title="📸 Take New Scan" onPress={onScan} />
          </View>
        </ScrollView>

      </SafeAreaView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// SCREEN 4 — CAMERA SCAN
// ══════════════════════════════════════════════════════════
function CameraScanScreen({ onComplete }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [phase, setPhase] = useState('permission');
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Position your face');
  const [faceDetected, setFaceDetected] = useState(false);
  const scanningRef = useRef(false);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const ringPulse = useRef(new Animated.Value(1)).current;

  const handleFaces = useCallback(({ faces }) => {
    const detected = faces && faces.length > 0;
    setFaceDetected(detected);
    if (detected && phase === 'live' && !scanningRef.current) {
      runScan();
    }
  }, [phase]);

  async function requestCameraAccess() {
    const res = await requestPermission();
    if (res.granted) setPhase('live');
    else setPhase('denied');
  }

  async function runScan() {
    if (scanningRef.current) return;
    scanningRef.current = true;
    setPhase('scanning');

    Animated.loop(
      Animated.sequence([
        Animated.timing(ringPulse, { toValue: 1.05, duration: 800, useNativeDriver: true }),
        Animated.timing(ringPulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();

    const steps = [
      { pct: 15, msg: 'Detecting face...' },
      { pct: 35, msg: 'Analyzing features...' },
      { pct: 55, msg: 'Reading markers...' },
      { pct: 75, msg: 'Processing data...' },
      { pct: 95, msg: 'Calculating score...' },
      { pct: 100, msg: 'Complete!' },
    ];

    for (const step of steps) {
      await delay(500);
      setProgress(step.pct);
      setStatus(step.msg);
      Animated.timing(progressAnim, { toValue: step.pct / 100, duration: 300, useNativeDriver: false }).start();
    }

    await delay(400);
    const newScore = Math.floor(Math.random() * 30) + 65;
    onComplete(newScore);
  }

  if (phase === 'permission' || phase === 'denied') {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.black }}>
        <GradientMesh />
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ flex: 1, padding: 24, justifyContent: 'space-between' }}>
            <View>
              <Text style={{ fontSize: 28, fontWeight: '600', color: COLORS.white, marginBottom: 12 }}>
                Camera Permission
              </Text>
              <Text style={{ fontSize: 16, color: COLORS.gray, lineHeight: 24 }}>
                We need camera access to scan your face and calculate your energy score.
              </Text>
            </View>

            <View style={{ gap: 12 }}>
              <GoldButton title="Allow Camera" onPress={requestCameraAccess} />
              <Pressable onPress={() => onComplete(75)} style={{ paddingVertical: 16, alignItems: 'center' }}>
                <Text style={{ color: COLORS.white, fontSize: 16 }}>Skip for now</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar style="light" />
      
      {(phase === 'live' || phase === 'scanning') && (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="front"
          onFacesDetected={phase === 'live' ? handleFaces : undefined}
          faceDetectorSettings={{
            mode: 'fast',
            detectLandmarks: 'none',
            runClassifications: 'none',
            minDetectionInterval: 300,
            tracking: true,
          }}
        />
      )}

      <View style={{ ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' }} pointerEvents="none" />

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} pointerEvents="none">
        <Animated.View style={{
          width: 280,
          height: 280,
          borderRadius: 140,
          borderWidth: 4,
          borderColor: faceDetected ? COLORS.gold : COLORS.white,
          transform: [{ scale: ringPulse }],
          shadowColor: faceDetected ? COLORS.gold : COLORS.white,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.8,
          shadowRadius: 20,
        }} />
      </View>

      <SafeAreaView style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        <View style={{ padding: 24 }}>
          <GlassCard style={{ padding: 16, alignItems: 'center' }}>
            <Text style={{ fontSize: 16, fontWeight: '600', color: COLORS.white, marginBottom: 12 }}>
              {status}
            </Text>
            
            <View style={{ width: '100%', height: 6, backgroundColor: COLORS.grayDark, borderRadius: 3, overflow: 'hidden' }}>
              <Animated.View style={{
                height: '100%',
                backgroundColor: COLORS.gold,
                width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
              }} />
            </View>
            
            <Text style={{ fontSize: 14, color: COLORS.gray, marginTop: 8 }}>{progress}%</Text>
          </GlassCard>
        </View>
      </SafeAreaView>

      <SafeAreaView style={{ position: 'absolute', top: 0, right: 0 }}>
        <Pressable onPress={() => onComplete(75)} style={{ margin: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 20, color: COLORS.white }}>✕</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// BOTTOM NAV BAR — shared across main tabs
// ══════════════════════════════════════════════════════════
function BottomNavBar({ active, onChange, onScan }) {
  const TABS = [
    { id: 'home',    icon: '🏠', label: 'Home' },
    { id: 'burnout', icon: '🔥', label: 'Risk Check' },
    { id: 'scan',    icon: '📸', label: 'Scan',    fn: onScan },
    { id: 'profile', icon: '👤', label: 'Profile' },
  ];
  return (
    <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.95)', borderTopWidth: 1, borderTopColor: COLORS.grayDark, paddingBottom: Platform.OS === 'ios' ? 20 : 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingTop: 12 }}>
        {TABS.map(tab => (
          <Pressable key={tab.id} onPress={() => { haptic('Light'); tab.fn ? tab.fn() : onChange(tab.id); }} style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 24 }}>{tab.icon}</Text>
            <Text style={{ fontSize: 11, fontWeight: active === tab.id ? '700' : '400', color: active === tab.id ? COLORS.gold : COLORS.gray }}>
              {tab.label}
            </Text>
            {active === tab.id && <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.gold }} />}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ══════════════════════════════════════════════════════════
// ROOT APP
// ══════════════════════════════════════════════════════════
export default function App() {
  const [fontsLoaded] = useFonts({
    Oxygen_400Regular,
    Oxygen_700Bold,
    Inter_700Bold,
    Inter_600SemiBold,
  });
                                                                                                                                                                      

  const [screen,    setScreen]    = useState('welcome');
  const [activeTab, setActiveTab] = useState('burnout');
  const [energyScore, setEnergyScore] = useState(78);

  const goScan = () => setScreen('scan');
  const goMain = () => setScreen('main');

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.black }}>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      {screen === 'welcome'    && <WelcomeScreen onNext={() => setScreen('intro')} onSignIn={() => setScreen('intro')} />}
      {screen === 'intro'      && <OnboardingIntroScreen onNext={() => setScreen('onboarding')} />}
      {screen === 'onboarding' && <OnboardingScreen onNext={() => setScreen('preplan')} />}
      {screen === 'preplan'    && <PrePlanScreen onNext={() => setScreen('plans')} />}
      {screen === 'plans'      && <PlansScreen onContinue={() => setScreen('welcomeApp')} />}
      {screen === 'welcomeApp' && <WelcomeCinematicScreen onContinue={goMain} />}
      {screen === 'scan'       && (
        <CameraScanScreen onComplete={(score) => { setEnergyScore(score); setScreen('main'); setActiveTab('home'); }} />
      )}
      {screen === 'main' && (
        <View style={{ flex: 1, backgroundColor: COLORS.black }}>
          {activeTab === 'home'    && <DashboardScreen energyScore={energyScore} userName="Masoud" streak={7} onScan={goScan} />}
          {activeTab === 'burnout' && <BurnoutScreen />}
          {activeTab === 'profile' && (
            <View style={{ flex: 1, backgroundColor: COLORS.black, alignItems: 'center', justifyContent: 'center' }}>
              <GradientMesh />
              <Text style={{ fontSize: 48, marginBottom: 16 }}>👤</Text>
              <Text style={{ fontSize: 20, color: COLORS.white, fontWeight: '700' }}>Profile</Text>
              <Text style={{ fontSize: 14, color: COLORS.gray, marginTop: 8 }}>Coming soon</Text>
            </View>
          )}
          <BottomNavBar active={activeTab} onChange={setActiveTab} onScan={goScan} />
        </View>
      )}
    </>
  );
}