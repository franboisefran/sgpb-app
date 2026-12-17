import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/fonts';
import { useEvent } from '../context/EventContext';

export default function CampaignHero({ onOrderPress }) {
  const {
    activeEvent,
    eventProgress,
    formattedDate,
    pickupWindow,
    locationTitle,
    locationAddress,
  } = useEvent();

  const startingPrice = Number(eventProgress?.startingPrice || 0);
  const hasProgress =
    eventProgress && Number(eventProgress.salesGoal) > 0;
  const progressPercent = hasProgress
    ? Math.min(100, Math.max(0, Number(eventProgress.progressPercent || 0)))
    : 0;
  const remainingUnits = hasProgress ? Number(eventProgress.remainingUnits || 0) : 0;
  const salesGoalFormatted = hasProgress
    ? Number(eventProgress.salesGoal).toLocaleString('pt-BR')
    : '1.200';

  return (
    <View>
      <Text style={styles.heroTitle}>Sabor que transforma</Text>
      <Text style={styles.heroSubtitle}>
        {activeEvent?.description ||
          'Paella feita para compartilhar - mais que uma paella, uma boa causa para aquecer corações!'}
      </Text>

      {/* Card principal com foto */}
      <View style={styles.heroCard}>
        <View style={styles.heroImageWrapper}>
          <Image source={require('../../assets/images/hero-paella.jpg')} style={styles.heroImage} />
          <View style={styles.heroOverlay} />
          <View style={styles.heroImageTextWrap}>
            <Text style={styles.heroRecipeTag}>Receita tradicional</Text>
            <Text style={styles.heroDishTitle}>Frutos do mar, carnes{'\n'}e opção veggie</Text>
          </View>
          <View style={styles.beneficenteBadge}>
            <Text style={styles.beneficenteBadgeTitle}>100%</Text>
            <Text style={styles.beneficenteBadgeSub}>beneficente</Text>
          </View>
        </View>

        <View style={styles.heroCardFooter}>
          <View>
            <Text style={styles.startingAtLabel}>
              {startingPrice > 0 ? 'Porções a partir de' : 'Cardápio solidário'}
            </Text>
            <Text style={styles.startingAtPrice}>
              {startingPrice > 0
                ? `R$ ${startingPrice.toFixed(2).replace('.', ',')}`
                : 'Ver opções'}
            </Text>
          </View>
          <TouchableOpacity onPress={onOrderPress} style={styles.heroCtaButton}>
            <Text style={styles.heroCtaText}>Fazer pedido</Text>
            <Feather color={COLORS.branco} name="arrow-right" size={16} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bloco causa */}
      <View style={styles.causeCard}>
        <View style={styles.causeTopRow}>
          <View style={styles.causeIconCircle}>
            <Ionicons color="#7A4F08" name="heart" size={20} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.causeTitleRow}>
              <Text style={styles.causeTitle}>Causa com propósito real</Text>
              <Ionicons color={COLORS.mediterraneo} name="checkmark-circle" size={16} />
            </View>
            <Text style={styles.causeDescription}>
              Cada bilhete garante oficinas gratuitas de música, tecnologia e panificação para
              jovens em vulnerabilidade
            </Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricBox}>
            <Text style={[styles.metricValue, { color: COLORS.tomate }]}>100%</Text>
            <Text style={styles.metricLabel}>Lucro doado</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={[styles.metricValue, { color: COLORS.mediterraneo }]}>+500</Text>
            <Text style={styles.metricLabel}>Famílias</Text>
          </View>
          <View style={styles.metricBox}>
            <Text style={[styles.metricValue, { color: COLORS.preto }]}>{salesGoalFormatted}</Text>
            <Text style={styles.metricLabel}>Meta porções</Text>
          </View>
        </View>

        {hasProgress && (
          <>
            <View style={styles.goalHeaderRow}>
              <View style={styles.goalLabelWrap}>
                <Ionicons color={COLORS.tomate} name="flame" size={14} />
                <Text style={styles.goalLabel}>Meta de vendas da campanha</Text>
              </View>
              <Text style={styles.goalPercent}>{progressPercent}% alcançada</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
            </View>
            <Text style={styles.goalRemainingText}>
              Restam {remainingUnits.toLocaleString('pt-BR')} porções disponíveis
            </Text>
          </>
        )}
      </View>

      {/* Bloco data e retirada */}
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleWithIcon}>
          <Feather color={COLORS.mediterraneo} name="calendar" size={18} />
          <Text style={styles.sectionTitle}>Data e retirada</Text>
        </View>
        <View style={styles.driveThruBadge}>
          <Text style={styles.driveThruBadgeText}>Drive-thru e salão</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={[styles.infoIconBox, { backgroundColor: '#FFF3D1' }]}>
          <Feather color="#C88A14" name="calendar" size={18} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.infoTag}>Quando</Text>
          <Text style={styles.infoMainText}>
            {formattedDate || 'Data a confirmar'}
          </Text>
          {!!pickupWindow && (
            <View style={styles.infoTimeRow}>
              <Feather color={COLORS.cinzaTexto} name="clock" size={12} />
              <Text style={styles.infoSubText}>{pickupWindow} (sem filas com agendamento)</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={[styles.infoIconBox, { backgroundColor: '#FDE8E6' }]}>
          <Feather color={COLORS.tomate} name="map-pin" size={18} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.infoTag}>Onde</Text>
          <Text style={styles.infoMainText}>{locationTitle || 'ABADEUS • Criciúma/SC'}</Text>
          {!!locationAddress && (
            <Text style={styles.infoSubText}>
              {locationAddress} (acesso rápido com sinalização)
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroTitle: {
    fontSize: 30,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.tomate,
    lineHeight: 36,
    marginTop: 14,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 13,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 19,
    marginBottom: 14,
  },
  heroCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 18,
    elevation: 3,
  },
  heroImageWrapper: { height: 185, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.58)' },
  heroImageTextWrap: { position: 'absolute', bottom: 12, left: 12, right: 110 },
  heroRecipeTag: {
    fontSize: 11,
    fontFamily: FONTS.bodyBold,
    color: COLORS.acafrao,
    letterSpacing: 0.4,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroDishTitle: {
    fontSize: 17,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.branco,
    lineHeight: 22,
    marginTop: 2,
    textShadowColor: 'rgba(0,0,0,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  beneficenteBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: COLORS.tomate,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
  },
  beneficenteBadgeTitle: {
    color: COLORS.branco,
    fontFamily: FONTS.headingExtraBold,
    fontSize: 15,
    lineHeight: 18,
  },
  beneficenteBadgeSub: {
    color: COLORS.branco,
    fontSize: 10,
    fontFamily: FONTS.bodyMedium,
  },
  heroCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  startingAtLabel: { fontSize: 11, fontFamily: FONTS.bodyMedium, color: COLORS.cinzaTexto },
  startingAtPrice: {
    fontSize: 22,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.tomate,
    lineHeight: 27,
  },
  heroCtaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.tomate,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 24,
    gap: 6,
  },
  heroCtaText: {
    color: COLORS.branco,
    fontFamily: FONTS.bodyBold,
    fontSize: 13,
    lineHeight: 15,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  causeCard: {
    backgroundColor: '#FDF1D6',
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F3DFB3',
  },
  causeTopRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  causeIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.acafrao,
    alignItems: 'center',
    justifyContent: 'center',
  },
  causeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  causeTitle: {
    fontSize: 17,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    lineHeight: 22,
  },
  causeDescription: {
    fontSize: 12,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 17,
  },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  metricBox: {
    width: '31%',
    backgroundColor: COLORS.branco,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  metricValue: { fontSize: 18, fontFamily: FONTS.headingExtraBold, lineHeight: 23 },
  metricLabel: {
    fontSize: 10,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    marginTop: 2,
  },
  goalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  goalLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  goalLabel: { fontSize: 11, fontFamily: FONTS.bodyBold, color: COLORS.preto },
  goalPercent: { fontSize: 11, fontFamily: FONTS.bodyBold, color: COLORS.tomate },
  progressBarBg: {
    height: 8,
    backgroundColor: '#EBD9B4',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: { height: '100%', backgroundColor: COLORS.tomate },
  goalRemainingText: {
    fontSize: 10,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    textAlign: 'right',
    marginTop: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitleWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: {
    fontSize: 20,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    lineHeight: 26,
  },
  driveThruBadge: {
    backgroundColor: COLORS.mediterraneo,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driveThruBadgeText: {
    color: COLORS.branco,
    fontSize: 10,
    lineHeight: 12,
    fontFamily: FONTS.bodyBold,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.branco,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    alignItems: 'center',
  },
  infoIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTag: { fontSize: 10, fontFamily: FONTS.bodyBold, color: COLORS.cinzaTexto },
  infoMainText: {
    fontSize: 14,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
    marginVertical: 2,
  },
  infoTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
  infoSubText: {
    fontSize: 11,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 16,
    flex: 1,
  },
});