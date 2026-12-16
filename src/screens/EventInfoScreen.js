import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/fonts';
import { useEvent } from '../context/EventContext';
import EventFaqAccordion from '../components/EventFaqAccordion';

export default function EventInfoScreen({ onOrderNow }) {
  const {
    formattedDate,
    pickupWindow,
    locationTitle,
    locationAddress,
    locationRaw,
  } = useEvent();

  const handleOpenGps = () => {
    const addressText =
      locationRaw || 'ABADEUS Rua Maria Salete de Oliveira, 422, Cristo Redentor, Criciúma, SC';
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
    Linking.openURL(url).catch(() => Alert.alert('Mapa', `Endereço: ${addressText}`));
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Hero institucional */}
      <Text style={styles.heroTitle}>Mais que gastronomia, um compromisso com o futuro</Text>
      <Text style={styles.heroSub}>
        A união entre a culinária mediterrânea e a transformação social de centenas de famílias em
        Criciúma/SC
      </Text>

      {/* 2. Tradição e mestres paelleiros */}
      <View style={styles.traditionCard}>
        <View style={styles.traditionImageWrap}>
          <Image
            source={require('../../assets/images/paella-solidaria.png')}
            style={styles.traditionImage}
          />
          <View style={styles.traditionOverlay} />
          <View style={styles.traditionTextWrap}>
            <Text style={styles.traditionPhotoTitle}>Tradição e cozinha solidária</Text>
          </View>
        </View>

        <View style={styles.traditionBody}>
          <Text style={styles.overline}>Paelito</Text>
          <Text style={styles.cardMainTitle}>O segredo do nosso tacho</Text>
          <Text style={styles.cardParagraph}>
            Preparada por chefs voluntários e pela comunidade de Criciúma, a paella do Paelito reúne
            opções de frutos do mar, carnes e veggie em arroz ao açafrão espanhol, cozida lentamente
            em tachos gigantes para manter o sabor e a temperatura ideais
          </Text>

          <View style={styles.profitHighlight}>
            <Ionicons name="heart" size={16} color={COLORS.tomate} />
            <Text style={styles.profitHighlightText}>
              100% do lucro revertido para os projetos sociais
            </Text>
          </View>
        </View>
      </View>

      {/* 3. Impacto social comprovado - ABADEUS */}
      <Text style={styles.overline}>Impacto social comprovado</Text>
      <Text style={styles.sectionTitle}>Associação Beneficente ABADEUS</Text>
      <Text style={styles.sectionDesc}>
        Há mais de 45 anos no bairro Cristo Redentor, a ABADEUS promove cidadania, inovação
        pedagógica e acolhimento para crianças, adolescentes e famílias em situação de
        vulnerabilidade
      </Text>

      <View style={styles.impactGrid}>
        <View style={styles.impactBox}>
          <View style={[styles.impactIconWrap, { backgroundColor: '#E6F2F8' }]}>
            <Ionicons name="hardware-chip-outline" size={20} color={COLORS.mediterraneo} />
          </View>
          <Text style={styles.impactTitle}>Robótica</Text>
          <Text style={styles.impactSub}>
            Inclusão digital e IA para centenas de jovens da comunidade
          </Text>
        </View>

        <View style={styles.impactBox}>
          <View style={[styles.impactIconWrap, { backgroundColor: '#FFF3D1' }]}>
            <Ionicons name="musical-notes-outline" size={20} color="#C88A14" />
          </View>
          <Text style={styles.impactTitle}>Música</Text>
          <Text style={styles.impactSub}>
            Orquestra juvenil, violino e oficinas de expressão artística
          </Text>
        </View>

        <View style={styles.impactBox}>
          <Text style={[styles.impactBigNumber, { color: COLORS.tomate }]}>+2.400</Text>
          <Text style={styles.impactSub}>
            Jovens capacitados e inseridos no mercado de trabalho
          </Text>
        </View>

        <View style={styles.impactBox}>
          <Text style={[styles.impactBigNumber, { color: COLORS.mediterraneo }]}>500+</Text>
          <Text style={styles.impactSub}>
            Famílias assistidas mensalmente com cestas e apoio biopsicossocial
          </Text>
        </View>
      </View>

      {/* Depoimento anônimo */}
      <View style={styles.testimonialCard}>
        <Ionicons name="chatbox-ellipses" size={22} color={COLORS.acafrao} />
        <Text style={styles.testimonialQuote}>
          "Entrei na oficina de programação da ABADEUS aos 14 anos. Hoje sou técnico contratado e
          ajudo a sustentar meus pais. Cada prato vendido nesta paella abre a porta para outro jovem
          como eu"
        </Text>
        <View style={styles.testimonialAuthorRow}>
          <View style={styles.authorAvatar}>
            <Ionicons name="person" size={16} color={COLORS.branco} />
          </View>
          <View>
            <Text style={styles.authorName}>Ex-aluno da ABADEUS</Text>
            <Text style={styles.authorRole}>Turma de programação • Centro de Inovação</Text>
          </View>
        </View>
      </View>

      {/* 4. Programe-se: dia do evento e retirada */}
      <Text style={styles.overline}>Programe-se</Text>
      <Text style={styles.sectionTitle}>Dia do evento e retirada</Text>

      <View style={styles.scheduleCard}>
        <View style={styles.scheduleItem}>
          <View style={[styles.scheduleIcon, { backgroundColor: '#FFF3D1' }]}>
            <Feather name="calendar" size={18} color="#C88A14" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.scheduleLabel}>Data e horário</Text>
            <Text style={styles.scheduleMain}>
              {formattedDate || 'Data a confirmar'}
            </Text>
            {!!pickupWindow && (
              <Text style={styles.scheduleSub}>Das {pickupWindow} (pontual)</Text>
            )}
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.scheduleItem}>
          <View style={[styles.scheduleIcon, { backgroundColor: '#FDE8E6' }]}>
            <Feather name="map-pin" size={18} color={COLORS.tomate} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.scheduleLabel}>Local de retirada</Text>
            <Text style={styles.scheduleMain}>
              {locationTitle || 'Centro Comunitário ABADEUS'}
            </Text>
            {!!locationAddress && (
              <Text style={styles.scheduleSub}>{locationAddress}</Text>
            )}
          </View>
        </View>

        {/* Mapa visual Criciúma + botão GPS */}
        <View style={styles.mapPreviewBox}>
          <View style={styles.mapBadgeRow}>
            <Text style={styles.mapNeighborhoodTag}>Cristo Redentor • Criciúma/SC</Text>
          </View>
          <View style={styles.mapPinCenter}>
            <Ionicons name="location" size={32} color={COLORS.tomate} />
            <Text style={styles.mapPinLabel}>Sede ABADEUS</Text>
          </View>
          <TouchableOpacity style={styles.gpsBtn} onPress={handleOpenGps}>
            <Feather name="navigation" size={14} color={COLORS.branco} />
            <Text style={styles.gpsBtnText}>Abrir no GPS</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 5. Modalidades de retirada (drive-thru vs salão) */}
      <Text style={styles.pickupChoiceTitle}>Escolha como retirar sua porção</Text>

      <View style={styles.optionCard}>
        <View style={styles.optionHeader}>
          <View style={[styles.optionIconBox, { backgroundColor: '#E6F2F8' }]}>
            <Ionicons name="car-sport-outline" size={20} color={COLORS.mediterraneo} />
          </View>
          <Text style={styles.optionTitle}>Opção 1: Drive-thru expresso</Text>
        </View>
        <Text style={styles.optionDesc}>
          Sem precisar descer do carro, passe pela via sinalizada em frente à ABADEUS. Nossos
          voluntários escaneiam seu QR Code e entregam seu pedido lacrado!
        </Text>
        <View style={styles.optionHighlightPill}>
          <Feather name="zap" size={13} color={COLORS.mediterraneo} />
          <Text style={styles.optionHighlightText}>
            Tempo médio estimado: menos de 2 minutos
          </Text>
        </View>
      </View>

      <View style={styles.optionCard}>
        <View style={styles.optionHeader}>
          <View style={[styles.optionIconBox, { backgroundColor: '#FFF3D1' }]}>
            <Ionicons name="people-outline" size={20} color="#C88A14" />
          </View>
          <Text style={styles.optionTitle}>Opção 2: Salão solidário</Text>
        </View>
        <Text style={styles.optionDesc}>
          Para quem quiser descer, conhecer a equipe voluntária, acompanhar os tachos de perto e
          aproveitar o espaço de convivência!
        </Text>
        <View style={[styles.optionHighlightPill, { backgroundColor: '#FFF8E6' }]}>
          <Ionicons name="musical-note" size={13} color="#C88A14" />
          <Text style={[styles.optionHighlightText, { color: '#8B5E08' }]}>
            Ambiente festivo, música ao vivo e recepção acolhedora
          </Text>
        </View>
      </View>

      {/* Dica de mestre */}
      <View style={styles.chefTipBox}>
        <Ionicons name="flame" size={20} color={COLORS.tomate} />
        <Text style={styles.chefTipText}>
          <Text style={styles.chefTipBold}>Dica: </Text>a paella é entregue em embalagem térmica do
          Paelito, mantendo a temperatura e o sabor por até 2 horas após a retirada
        </Text>
      </View>

      {/* 6. FAQ + CTA + transparência */}
      <EventFaqAccordion onOrderNow={onOrderNow} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.creme },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 96 },
  heroTitle: {
    fontSize: 26,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.tomate,
    lineHeight: 32,
    marginTop: 14,
    marginBottom: 6,
  },
  heroSub: {
    fontSize: 13,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 19,
    marginBottom: 16,
  },
  traditionCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#EADBC0',
    elevation: 2,
  },
  traditionImageWrap: {
    height: 175,
    position: 'relative',
  },
  traditionImage: {
    width: '100%',
    height: '100%',
  },
  traditionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  traditionTextWrap: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
  },
  traditionPhotoTitle: {
    fontSize: 20,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.branco,
    lineHeight: 25,
  },
  traditionBody: {
    padding: 16,
  },
  overline: {
    fontSize: 10,
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
    letterSpacing: 0.6,
  },
  cardMainTitle: {
    fontSize: 20,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    lineHeight: 26,
    marginTop: 2,
    marginBottom: 6,
  },
  cardParagraph: {
    fontSize: 12,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 18,
    marginBottom: 12,
  },
  profitHighlight: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDE8E6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 8,
  },
  profitHighlightText: {
    fontSize: 11,
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    lineHeight: 28,
    marginTop: 2,
    marginBottom: 6,
  },
  sectionDesc: {
    fontSize: 12,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 18,
    marginBottom: 14,
  },
  impactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  impactBox: {
    width: '48.2%',
    backgroundColor: COLORS.branco,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  impactIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  impactTitle: {
    fontSize: 15,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    marginBottom: 4,
  },
  impactBigNumber: {
    fontSize: 24,
    fontFamily: FONTS.headingExtraBold,
    lineHeight: 29,
    marginBottom: 4,
  },
  impactSub: {
    fontSize: 11,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 16,
  },
  testimonialCard: {
    backgroundColor: '#FDF1D6',
    borderRadius: 18,
    padding: 16,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#F3DFB3',
  },
  testimonialQuote: {
    fontSize: 12,
    fontFamily: FONTS.bodyMedium,
    color: COLORS.preto,
    lineHeight: 18,
    marginVertical: 8,
  },
  testimonialAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  authorAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.mediterraneo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorName: {
    fontSize: 12,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
  },
  authorRole: {
    fontSize: 10,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
  },
  scheduleCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scheduleIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleLabel: {
    fontSize: 9,
    fontFamily: FONTS.bodyBold,
    color: COLORS.cinzaTexto,
  },
  scheduleMain: {
    fontSize: 14,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
    marginVertical: 2,
  },
  scheduleSub: {
    fontSize: 11,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
  },
  divider: {
    height: 1,
    backgroundColor: '#F2E4C9',
    marginVertical: 12,
  },
  mapPreviewBox: {
    marginTop: 14,
    backgroundColor: '#EBF3F5',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D0E2E8',
  },
  mapBadgeRow: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.branco,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 8,
  },
  mapNeighborhoodTag: {
    fontSize: 9,
    fontFamily: FONTS.bodyBold,
    color: COLORS.mediterraneo,
  },
  mapPinCenter: {
    alignItems: 'center',
    marginVertical: 6,
  },
  mapPinLabel: {
    fontSize: 12,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
    marginTop: 2,
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mediterraneo,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    gap: 6,
    marginTop: 8,
  },
  gpsBtnText: {
    color: COLORS.branco,
    fontSize: 12,
    lineHeight: 14,
    fontFamily: FONTS.bodyBold,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  pickupChoiceTitle: {
    fontSize: 18,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    marginBottom: 10,
  },
  optionCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  optionIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: {
    fontSize: 15,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
  },
  optionDesc: {
    fontSize: 12,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 17,
    marginBottom: 10,
  },
  optionHighlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F7FA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 6,
  },
  optionHighlightText: {
    fontSize: 11,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.mediterraneo,
    flex: 1,
  },
  chefTipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3D1',
    borderRadius: 14,
    padding: 12,
    gap: 10,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.acafrao,
  },
  chefTipText: {
    flex: 1,
    fontSize: 11,
    fontFamily: FONTS.bodyRegular,
    color: '#7A4F08',
    lineHeight: 16,
  },
  chefTipBold: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
  },
});