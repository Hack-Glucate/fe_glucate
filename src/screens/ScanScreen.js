import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  X,
  Zap,
  ZapOff,
  ScanLine,
  ChevronRight,
  CheckCircle,
  BarChart2,
  RefreshCw,
} from 'lucide-react-native';
import api from '../services/api';
import { Alert, ActivityIndicator } from 'react-native';

// ─── Color Tokens (matches Glucate design system) ──────────────────────────
const C = {
  bg: '#f8fafc',
  white: '#ffffff',
  teal: '#14b8a6',
  tealLight: '#ccfbf1',
  tealMid: '#0d9488',
  tealFaint: '#f0fdfa',
  navy: '#0f172a',
  text: '#0f172a',
  muted: '#64748b',
  pale: '#94a3b8',
  border: '#e2e8f0',
  surface: '#f1f5f9',
  red: '#ef4444',
  redLight: '#fee2e2',
};

const CORNER = 24;
const CORNER_THICK = 3;

export default function ScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [torchOn, setTorchOn] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [scannedCode, setScannedCode] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isHandlingRef = useRef(false);

  // Animated scan line (bounce up & down inside the frame)
  const scanAnim = useRef(new Animated.Value(0)).current;
  const scanLoop = useRef(null);

  // Fade-in for result card
  const resultFade = useRef(new Animated.Value(0)).current;
  const resultSlide = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    if (!permission) return;
    if (!permission.granted) {
      requestPermission();
    } else {
      // Auto-start scanning once permission is confirmed
      setIsScanning(true);
    }
  }, [permission]);

  // Start/stop scan line animation
  useEffect(() => {
    if (isScanning) {
      scanAnim.setValue(0);
      scanLoop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, {
            toValue: 1,
            duration: 1600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scanAnim, {
            toValue: 0,
            duration: 1600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      );
      scanLoop.current.start();
    } else {
      scanLoop.current?.stop();
    }
    return () => scanLoop.current?.stop();
  }, [isScanning]);

  // Animate result card in
  useEffect(() => {
    if (scannedCode) {
      resultFade.setValue(0);
      resultSlide.setValue(24);
      Animated.parallel([
        Animated.timing(resultFade, { toValue: 1, duration: 320, useNativeDriver: true }),
        Animated.spring(resultSlide, { toValue: 0, tension: 80, friction: 10, useNativeDriver: true }),
      ]).start();
    }
  }, [scannedCode]);

  const handleBarcodeScanned = useCallback(
    ({ type, data }) => {
      if (isHandlingRef.current || !isScanning) return;
      isHandlingRef.current = true;
      setIsScanning(false);
      setScannedCode({ code: data, symbology: type });
    },
    [isScanning],
  );

  const handleScanAgain = () => {
    setScannedCode(null);
    isHandlingRef.current = false;
    setIsScanning(true);
  };

  const handleClose = () => {
    setIsScanning(false);
    navigation?.goBack?.();
  };

  const submitLog = async () => {
    setIsSubmitting(true);
    try {
      await api.post('/logs', {
        barcode: scannedCode.code,
        portion_grams: 100, // Default for now
        meal_type: 'snack'  // Default for now
      });
      Alert.alert('Success', 'Food logged successfully!', [
        { text: 'OK', onPress: () => {
           navigation.navigate('BloodSugarLogs');
           handleScanAgain();
        }}
      ]);
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to log food');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Permission loading ───────────────────────────────────────────────────
  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <View style={styles.permIcon}>
            <ScanLine size={32} color={C.teal} />
          </View>
          <Text style={styles.permTitle}>Loading camera…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Permission denied ────────────────────────────────────────────────────
  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <View style={[styles.permIcon, { backgroundColor: C.redLight }]}>
            <ScanLine size={32} color={C.red} />
          </View>
          <Text style={styles.permTitle}>Camera Access Required</Text>
          <Text style={styles.permSub}>Please allow camera access to use the barcode scanner.</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={requestPermission} activeOpacity={0.85}>
            <Text style={styles.primaryBtnText}>Grant Camera Access</Text>
            <ChevronRight size={18} color={C.white} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Scan line translateY interpolation ──────────────────────────────────
  // Frame height ≈ (screen width * 0.76) ≈ approximately 300 dp for square
  const scanTranslateY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-130, 130],
  });

  // ─── Main UI ──────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>

      {/* ── Top accent blobs (mirror LoginScreen) ── */}
      <View style={styles.blobTR} />
      <View style={styles.blobBL} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Scan Product</Text>
        </View>

        <TouchableOpacity
          style={[styles.headerBtn, torchOn && styles.headerBtnActive]}
          onPress={() => setTorchOn(p => !p)}
          activeOpacity={0.75}
        >
          {torchOn
            ? <Zap size={20} color={C.teal} />
            : <ZapOff size={20} color={C.muted} />
          }
        </TouchableOpacity>
      </View>

      {/* ── Camera Card ── */}
      <View style={styles.cameraCard}>

        {/* Camera live view */}
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          enableTorch={torchOn}
          barcodeScannerSettings={{
            barcodeTypes: ['upc_a', 'upc_e'],
          }}
          onBarcodeScanned={isScanning ? handleBarcodeScanned : undefined}
        />

        {/* Dark vignette overlay */}
        <View style={styles.vignette} />

        {/* Scan frame */}
        <View style={styles.frameWrapper}>
          <View style={styles.frame}>
            {/* Corners */}
            <View style={[styles.corner, styles.cTL]} />
            <View style={[styles.corner, styles.cTR]} />
            <View style={[styles.corner, styles.cBL]} />
            <View style={[styles.corner, styles.cBR]} />

            {/* Animated scan line */}
            {isScanning && (
              <Animated.View
                style={[styles.scanLine, { transform: [{ translateY: scanTranslateY }] }]}
              />
            )}

            {/* Success overlay when scanned */}
            {scannedCode && (
              <View style={styles.successOverlay}>
                <CheckCircle size={40} color={C.teal} />
              </View>
            )}
          </View>

          {/* Hint label below frame */}
          <View style={styles.hintPill}>
            <Text style={styles.hintText}>
              {scannedCode
                ? 'Barcode detected!'
                : isScanning
                  ? 'Point camera at a barcode…'
                  : 'Press the button to scan'}
            </Text>
          </View>
        </View>

        {/* Supported types badge */}
        <View style={styles.typesBadge}>
          <BarChart2 size={12} color={C.tealLight} />
          <Text style={styles.typesText}>EAN-13 · QR · Code128 · and more</Text>
        </View>
      </View>

      {/* ── Bottom Panel ── */}
      <View style={styles.bottomPanel}>

        {/* Scanned Result Card (appears after scan) */}
        {scannedCode ? (
          <Animated.View style={[styles.resultCard, { opacity: resultFade, transform: [{ translateY: resultSlide }] }]}>
            <View style={styles.resultIconWrap}>
              <CheckCircle size={22} color={C.teal} />
            </View>
            <View style={styles.resultText}>
              <Text style={styles.resultLabel}>Barcode Detected</Text>
              <Text style={styles.resultCode} numberOfLines={1}>{scannedCode.code}</Text>
              <Text style={styles.resultType}>{scannedCode.symbology}</Text>
            </View>
          </Animated.View>
        ) : (
          <View style={styles.tipCard}>
            <View style={styles.tipIconWrap}>
              <ScanLine size={20} color={C.teal} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tipTitle}>How to Use</Text>
              <Text style={styles.tipDesc}>
                Point the camera at a food product barcode to automatically view its nutrition information.
              </Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        {scannedCode ? (
          <View style={styles.actions}>
            <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.88} onPress={submitLog} disabled={isSubmitting}>
              {isSubmitting ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Text style={styles.primaryBtnText}>Log Food (100g Snack)</Text>
                  <ChevronRight size={18} color={C.white} />
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.outlineBtn} onPress={handleScanAgain} activeOpacity={0.8} disabled={isSubmitting}>
              <RefreshCw size={16} color={C.teal} />
              <Text style={styles.outlineBtnText}>Scan Again</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  // ── Accent blobs ─────────────────────────────────────────────────────────
  blobTR: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: C.tealLight,
    opacity: 0.38,
  },
  blobBL: {
    position: 'absolute',
    bottom: 100,
    left: -80,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#e0f2fe',
    opacity: 0.24,
  },

  // ── Header ───────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  headerBtnActive: {
    borderColor: C.tealLight,
    backgroundColor: C.tealFaint,
  },
  headerCenter: { flex: 1, alignItems: 'flex-start' },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#0f172a', letterSpacing: -0.4 },
  logoMini: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: C.teal,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.teal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },

  // ── Camera Card ──────────────────────────────────────────────────────────
  cameraCard: {
    marginHorizontal: 20,
    borderRadius: 28,
    overflow: 'hidden',
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'space-between',
    shadowColor: C.navy,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  vignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },

  // ── Scan Frame ───────────────────────────────────────────────────────────
  frameWrapper: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  frame: {
    width: '76%',
    aspectRatio: 1,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: C.teal,
  },
  cTL: { top: 0, left: 0, borderTopWidth: CORNER_THICK, borderLeftWidth: CORNER_THICK, borderTopLeftRadius: 6 },
  cTR: { top: 0, right: 0, borderTopWidth: CORNER_THICK, borderRightWidth: CORNER_THICK, borderTopRightRadius: 6 },
  cBL: { bottom: 0, left: 0, borderBottomWidth: CORNER_THICK, borderLeftWidth: CORNER_THICK, borderBottomLeftRadius: 6 },
  cBR: { bottom: 0, right: 0, borderBottomWidth: CORNER_THICK, borderRightWidth: CORNER_THICK, borderBottomRightRadius: 6 },

  scanLine: {
    position: 'absolute',
    left: 4,
    right: 4,
    height: 2,
    borderRadius: 2,
    backgroundColor: C.teal,
    shadowColor: C.teal,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
    opacity: 0.9,
  },

  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20,184,166,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },

  hintPill: {
    marginTop: 14,
    backgroundColor: 'rgba(0,0,0,0.52)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  hintText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.1,
  },

  typesBadge: {
    position: 'absolute',
    bottom: 14,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  typesText: {
    color: C.tealLight,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },

  // ── Bottom Panel ─────────────────────────────────────────────────────────
  bottomPanel: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 12,
  },

  // Tip card (idle state)
  tipCard: {
    flexDirection: 'row',
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 16,
    gap: 14,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  tipIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.tealFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.navy,
    marginBottom: 4,
  },
  tipDesc: {
    fontSize: 12,
    fontWeight: '500',
    color: C.muted,
    lineHeight: 18,
  },

  // Result card (post-scan)
  resultCard: {
    flexDirection: 'row',
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 16,
    gap: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: C.tealLight,
    shadowColor: C.teal,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 3,
  },
  resultIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.tealFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultText: { flex: 1 },
  resultLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: C.teal,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  resultCode: {
    fontSize: 17,
    fontWeight: '800',
    color: C.navy,
    letterSpacing: -0.2,
  },
  resultType: {
    fontSize: 12,
    fontWeight: '500',
    color: C.pale,
    marginTop: 2,
  },

  // ── Action Buttons ────────────────────────────────────────────────────────
  actions: { gap: 10 },

  primaryBtn: {
    backgroundColor: C.teal,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: C.teal,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 4,
  },
  primaryBtnText: {
    color: C.white,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.1,
  },

  outlineBtn: {
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: C.tealLight,
    backgroundColor: C.tealFaint,
  },
  outlineBtnText: {
    color: C.tealMid,
    fontSize: 15,
    fontWeight: '700',
  },

  stopBtn: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderWidth: 1.5,
    borderColor: '#fecaca',
  },
  stopBtnText: {
    color: C.red,
    fontSize: 15,
    fontWeight: '700',
  },

  ghostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  ghostBtnText: {
    color: C.muted,
    fontSize: 14,
    fontWeight: '600',
  },

  // ── Permission screens ────────────────────────────────────────────────────
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 14,
  },
  permIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: C.tealFaint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  permTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: C.navy,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  permSub: {
    fontSize: 14,
    fontWeight: '500',
    color: C.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
});
