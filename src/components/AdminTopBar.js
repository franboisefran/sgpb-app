import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  Share,
  ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/fonts';
import { api } from '../services/api';

const LOGO_HORIZONTAL = require('../../assets/images/paelito-logo-horizontal.png');

export default function AdminTopBar({ user, onLogout }) {
  const [exporting, setExporting] = useState(false);
  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : 'Coordenação';

  const handleExportReport = async () => {
    setExporting(true);
    try {
      const report = await api.getAdminReport();
      await Share.share({
        title: 'Relatório Paelito ABADEUS',
        message: report.reportText,
      });
    } catch (err) {
      Alert.alert('Erro ao gerar relatório', err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Linha Superior: Logo Paelito + Sair */}
      <View style={styles.topRow}>
        <Image resizeMode="contain" source={LOGO_HORIZONTAL} style={styles.brandLogo} />

        <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
          <Feather color={COLORS.preto} name="log-out" size={16} />
        </TouchableOpacity>
      </View>

      {/* Linha de Saudação + Botão Relatório */}
      <View style={styles.greetingRow}>
        <View style={styles.greetingContent}>
          <Text numberOfLines={1} style={styles.greetingTitle}>
            Olá, {firstName}
          </Text>
          <View style={styles.activeOpWrap}>
            <View style={styles.greenDot} />
            <Text style={styles.activeOpText}>Operação ativa</Text>
          </View>
        </View>

        <TouchableOpacity
          disabled={exporting}
          onPress={handleExportReport}
          style={[styles.reportBtn, exporting && styles.reportBtnDisabled]}
        >
          {exporting ? (
            <ActivityIndicator color={COLORS.mediterraneo} size="small" />
          ) : (
            <Feather color={COLORS.mediterraneo} name="file-text" size={14} />
          )}
          <Text style={styles.reportBtnText}>Relatório</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.creme,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EADBC0',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  brandLogo: {
    width: 112,
    height: 32,
  },
  logoutBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.branco,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  greetingContent: {
    flex: 1,
  },
  greetingTitle: {
    fontSize: 20,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    lineHeight: 26,
  },
  activeOpWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2E7D32',
  },
  activeOpText: {
    fontSize: 11,
    lineHeight: 13,
    fontFamily: FONTS.bodySemiBold,
    color: '#2E7D32',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.branco,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D0E2E8',
    gap: 6,
  },
  reportBtnDisabled: {
    opacity: 0.7,
  },
  reportBtnText: {
    fontSize: 11,
    lineHeight: 13,
    fontFamily: FONTS.bodyBold,
    color: COLORS.mediterraneo,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});