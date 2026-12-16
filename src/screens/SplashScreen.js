import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/fonts';

const MASCOTE_IMG = require('../../assets/images/mascote-paelito.png');

const LOADING_MESSAGES = [
  'Aquecendo os tachos solidários...',
  'Separando os temperos e frutos do mar...',
  'Preparando seu QR Code de retirada...',
];

export default function SplashScreen() {
  const [msgIndex, setMsgIndex] = useState(0);

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(16)).current;
  const mascotFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(200),
        Animated.parallel([
          Animated.timing(contentOpacity, {
            toValue: 1,
            duration: 480,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(contentTranslateY, {
            toValue: 0,
            duration: 480,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]);

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(mascotFloat, {
          toValue: -5,
          duration: 800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(mascotFloat, {
          toValue: 0,
          duration: 800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    entrance.start(() => {
      floatLoop.start();
    });

    const msgTimer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1400);

    return () => {
      entrance.stop();
      floatLoop.stop();
      clearInterval(msgTimer);
    };
  }, [logoOpacity, logoScale, contentOpacity, contentTranslateY, mascotFloat]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.tomate} />

      <View style={styles.centerContent}>
        {/* Círculo creme sem borda */}
        <Animated.View
          style={[
            styles.logoCircle,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <Animated.Image
            source={MASCOTE_IMG}
            style={[
              styles.mascotImg,
              { transform: [{ translateY: mascotFloat }] },
            ]}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Marca Paelito + Selo ABADEUS */}
        <Animated.View
          style={[
            styles.textBlock,
            {
              opacity: contentOpacity,
              transform: [{ translateY: contentTranslateY }],
            },
          ]}
        >
          <Text style={styles.brandTitle}>Paelito</Text>
          <Text style={styles.brandTagline}>
            Paella feita para compartilhar{'\n'}Sabor que transforma vidas!
          </Text>

          <View style={styles.abadeusBadge}>
            <Ionicons name="heart" size={14} color={COLORS.tomate} />
            <Text style={styles.abadeusBadgeText}>
              100% beneficente • ABADEUS Criciúma/SC
            </Text>
          </View>
        </Animated.View>
      </View>

      {/* Rodapé de carregamento */}
      <Animated.View style={[styles.footer, { opacity: contentOpacity }]}>
        <ActivityIndicator size="small" color={COLORS.acafrao} />
        <Text style={styles.loadingText}>{LOADING_MESSAGES[msgIndex]}</Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.tomate,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 24,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCircle: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: COLORS.creme,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    elevation: 5,
  },
  mascotImg: {
    width: 106,
    height: 106,
  },
  textBlock: {
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 46,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.branco,
    lineHeight: 54,
    includeFontPadding: false,
  },
  brandTagline: {
    fontSize: 14,
    fontFamily: FONTS.bodyMedium,
    color: '#FFE4E1',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 22,
    includeFontPadding: false,
  },
  abadeusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.creme,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    gap: 7,
  },
  abadeusBadgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  footer: {
    alignItems: 'center',
    gap: 8,
    minHeight: 42,
  },
  loadingText: {
    color: COLORS.creme,
    fontSize: 12,
    lineHeight: 16,
    fontFamily: FONTS.bodySemiBold,
    textAlign: 'center',
    includeFontPadding: false,
  },
});