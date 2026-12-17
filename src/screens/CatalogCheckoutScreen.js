import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/fonts';
import { useEvent } from '../context/EventContext';
import { api } from '../services/api';
import PixPaymentBox from '../components/PixPaymentBox';

const OFFLINE_CATALOG = [
  { id: 1, name: 'Paella de frutos do mar (individual)', label: 'Individual', weight: '450g', price: 50.0, groupKey: 'seafood', category: 'Paellas' },
  { id: 2, name: 'Paella de frutos do mar (2 pessoas)', label: 'Para 2 pessoas', weight: '900g', price: 95.0, groupKey: 'seafood', category: 'Paellas' },
  { id: 3, name: 'Paella de frutos do mar (4 pessoas)', label: 'Para 4 pessoas', weight: '1,8kg', price: 180.0, groupKey: 'seafood', category: 'Paellas' },
  { id: 4, name: 'Paella de carnes (individual)', label: 'Individual', weight: '450g', price: 45.0, groupKey: 'meat', category: 'Paellas' },
  { id: 5, name: 'Paella de carnes (2 pessoas)', label: 'Para 2 pessoas', weight: '900g', price: 85.0, groupKey: 'meat', category: 'Paellas' },
  { id: 6, name: 'Paella de carnes (4 pessoas)', label: 'Para 4 pessoas', weight: '1,8kg', price: 160.0, groupKey: 'meat', category: 'Paellas' },
  { id: 7, name: 'Paella veggie (individual)', label: 'Individual', weight: '450g', price: 40.0, groupKey: 'veggie', category: 'Paellas' },
  { id: 8, name: 'Paella veggie (2 pessoas)', label: 'Para 2 pessoas', weight: '900g', price: 75.0, groupKey: 'veggie', category: 'Paellas' },
  { id: 9, name: 'Paella veggie (4 pessoas)', label: 'Para 4 pessoas', weight: '1,8kg', price: 140.0, groupKey: 'veggie', category: 'Paellas' },
  { id: 10, name: 'Combo Paelito frutos do mar', label: 'Frutos do mar', weight: '', price: 65.0, groupKey: 'combo', category: 'Combos' },
  { id: 11, name: 'Combo Paelito carnes', label: 'Carnes', weight: '', price: 60.0, groupKey: 'combo', category: 'Combos' },
  { id: 12, name: 'Combo Paelito veggie', label: 'Veggie', weight: '', price: 55.0, groupKey: 'combo', category: 'Combos' },
  { id: 13, name: 'Refrigerante lata (350mL)', label: 'Refrigerante lata (350mL)', sub: 'Coca-Cola, Pepsi ou Guaraná', price: 6.0, groupKey: 'drink', category: 'Bebidas' },
  { id: 14, name: 'Refrigerante 600mL', label: 'Refrigerante 600mL', sub: 'Coca-Cola, Pepsi ou Guaraná', price: 9.0, groupKey: 'drink', category: 'Bebidas' },
  { id: 15, name: 'Refrigerante 2L', label: 'Refrigerante 2L', sub: 'Coca-Cola, Pepsi ou Guaraná', price: 14.0, groupKey: 'drink', category: 'Bebidas' },
  { id: 16, name: 'Água mineral (500mL)', label: 'Água mineral (500mL)', sub: 'Com ou sem gás', price: 4.0, groupKey: 'drink', category: 'Bebidas' },
  { id: 17, name: 'Suco integral (300mL)', label: 'Suco integral (300mL)', sub: 'Uva ou laranja', price: 8.0, groupKey: 'drink', category: 'Bebidas' },
];

const PAELLA_GROUP_META = [
  {
    key: 'seafood',
    title: 'Paella de frutos do mar',
    desc: 'Camarão, lula e mexilhão no arroz ao açafrão espanhol',
    badge: { text: 'Mais pedido', bg: COLORS.tomate, color: COLORS.branco },
    image: require('../../assets/images/seafood-paella.png'),
  },
  {
    key: 'meat',
    title: 'Paella de carnes',
    desc: 'Frango, lombo suíno e linguiça artesanal bem temperados',
    badge: { text: 'Tradicional', bg: COLORS.acafrao, color: COLORS.preto },
    image: require('../../assets/images/meat-paella.png'),
  },
  {
    key: 'veggie',
    title: 'Paella veggie',
    desc: 'Cogumelos frescos, alcachofras e pimentões selecionados',
    badge: { text: 'Vegetariana', bg: '#2E7D32', color: COLORS.branco },
    image: require('../../assets/images/veggie-paella.png'),
  },
];

const COMBO_META = {
  title: 'Combo Paelito',
  desc: 'Porção individual + 4 minichurros artesanais + refrigerante lata ou água grátis',
  badge: { text: '+ Refri ou água grátis', bg: COLORS.mediterraneo, color: COLORS.branco },
  image: 'https://images.unsplash.com/photo-1624371414361-e670edf4898d?w=900',
};

const formatOptionLabel = (product) => {
  const name = product.name || '';
  if (product.groupKey === 'combo') {
    const cleaned = name.replace(/^Combo Paelito\s*/i, '').trim();
    return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : name;
  }
  if (['seafood', 'meat', 'veggie'].includes(product.groupKey)) {
    const match = name.match(/\(([^)]+)\)/);
    if (match) {
      const inside = match[1].trim();
      if (inside.toLowerCase() === 'individual') return 'Individual';
      return `Para ${inside}`;
    }
  }
  return name;
};

export default function CatalogCheckoutScreen({
  user,
  apiProducts = [],
  quantities,
  onUpdateQty,
  onClearCart,
  onBack,
  onOrderFinished,
  scrollToSummaryTrigger,
}) {
  const {
    eventId,
    formattedDate,
    pickupWindow,
    locationRaw,
    suggestedDonation,
    refreshEvent,
  } = useEvent();

  const [includeDonation, setIncludeDonation] = useState(false);
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const formatPhone = (value = '') => {
    const digits = String(value).replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits ? `(${digits}` : '';
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const [whatsapp, setWhatsapp] = useState(formatPhone(user?.phone || ''));
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);

  const scrollViewRef = useRef(null);
  const summaryYRef = useRef(0);
  const pendingScrollRef = useRef(false);

  const allItems = useMemo(() => {
    if (!apiProducts || apiProducts.length === 0) {
      return OFFLINE_CATALOG.map((item) => ({
        ...item,
        stockLimit: 100,
        isActive: true,
      }));
    }

    return apiProducts.map((p) => {
      const groupKey = p.groupKey || 'extra';
      const isDrinkOrExtra = groupKey === 'drink' || groupKey === 'extra';
      return {
        id: Number(p.id),
        name: p.name,
        label: formatOptionLabel({ ...p, groupKey }),
        weight: p.weightLabel || '',
        sub: isDrinkOrExtra ? p.description : '',
        price: Number(p.price),
        stockLimit: p.stockLimit ?? 0,
        isActive: p.isActive !== false,
        category: p.category || 'Especiais',
        groupKey,
        badgeText: p.badgeText || '',
      };
    });
  }, [apiProducts]);

  const paellaGroups = useMemo(
    () =>
      PAELLA_GROUP_META.map((group) => ({
        ...group,
        items: allItems.filter((item) => item.groupKey === group.key),
      })).filter((group) => group.items.length > 0),
    [allItems]
  );

  const comboItems = useMemo(
    () => allItems.filter((item) => item.groupKey === 'combo'),
    [allItems]
  );

  const drinkItems = useMemo(
    () => allItems.filter((item) => item.groupKey === 'drink'),
    [allItems]
  );

  const extraItems = useMemo(
    () => allItems.filter((item) => item.groupKey === 'extra'),
    [allItems]
  );

  const scrollToSummary = () => {
    scrollViewRef.current?.scrollTo({
      y: Math.max(0, summaryYRef.current - 12),
      animated: true,
    });
  };

  useEffect(() => {
    if (!scrollToSummaryTrigger) return;
    if (summaryYRef.current > 0) {
      const timer = setTimeout(scrollToSummary, 80);
      return () => clearTimeout(timer);
    }
    pendingScrollRef.current = true;
    const fallbackTimer = setTimeout(() => {
      if (pendingScrollRef.current) {
        pendingScrollRef.current = false;
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }
    }, 300);
    return () => clearTimeout(fallbackTimer);
  }, [scrollToSummaryTrigger]);

  const selectedItems = allItems.filter((p) => (quantities[p.id] || 0) > 0);
  const productsTotal = selectedItems.reduce(
    (acc, item) => acc + item.price * (quantities[item.id] || 0),
    0
  );
  const donationAmount = includeDonation ? suggestedDonation : 0.0;
  const grandTotal = productsTotal + donationAmount;

  const handleCreatePendingOrder = async () => {
    if (!user?.id) {
      Alert.alert('Sessão inválida', 'Faça login novamente para concluir seu pedido.');
      return;
    }
    if (selectedItems.length === 0) {
      Alert.alert('Sacola vazia', 'Selecione pelo menos 1 item para continuar.');
      return;
    }
    if (!fullName.trim() || !whatsapp.trim()) {
      Alert.alert('Dados incompletos', 'Preencha seu nome e WhatsApp para retirada.');
      return;
    }

    setLoading(true);
    try {
      const created = await api.createOrder({
        eventId,
        userId: user.id,
        origin: couponCode.trim() ? `CAMPANHA:${couponCode.trim().toUpperCase()}` : 'APP',
        donationAmount,
        items: selectedItems.map((item) => ({
          productId: item.id,
          quantity: quantities[item.id],
        })),
      });

      setPendingOrder(created);
      Alert.alert(
        'Pedido reservado!',
        `Pedido #${created.orderNumber} criado com reserva de 15 minutos. Conclua o Pix abaixo para liberar seu QR Code de retirada.`
      );
    } catch (err) {
      Alert.alert('Não foi possível criar o pedido', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!pendingOrder) return;
    setLoading(true);
    try {
      await api.confirmPayment(pendingOrder.id, {
        externalId: `PIX-${pendingOrder.orderNumber}`,
        method: 'PIX',
        provider: 'PIX_BANCO',
      });

      const orderNum = pendingOrder.orderNumber;
      setPendingOrder(null);
      if (onClearCart) onClearCart();
      refreshEvent();

      Alert.alert(
        'Pagamento confirmado!',
        `Seu QR Code de retirada (#${orderNum}) já está liberado na aba "Pedidos".`,
        [{ text: 'Ver meu QR Code', onPress: () => onOrderFinished && onOrderFinished() }]
      );
    } catch (err) {
      Alert.alert('Erro ao confirmar pagamento', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePayLater = () => {
    setPendingOrder(null);
    if (onClearCart) onClearCart();
    if (onOrderFinished) onOrderFinished();
  };

  const renderOptionRow = (item, isLast) => {
    if (!item) return null;
    const qty = quantities[item.id] || 0;
    const unavailable = !item.isActive || item.stockLimit <= 0;

    return (
      <View
        key={item.id}
        style={[
          styles.optionRow,
          !isLast && styles.optionRowBorder,
          qty > 0 && styles.optionRowSelected,
          unavailable && { opacity: 0.5 },
        ]}
      >
        <View style={{ flex: 1, marginRight: 10 }}>
          <View style={styles.optionLabelWrap}>
            <Text style={styles.optionLabel}>{item.label}</Text>
            {!!item.weight && (
              <View style={styles.weightPill}>
                <Text style={styles.weightPillText}>{item.weight}</Text>
              </View>
            )}
            {unavailable && (
              <View style={styles.pausedPill}>
                <Text style={styles.pausedPillText}>
                  {!item.isActive ? 'Pausado' : 'Esgotado'}
                </Text>
              </View>
            )}
          </View>
          {!!item.sub && <Text style={styles.optionSub}>{item.sub}</Text>}
          {!unavailable && item.stockLimit <= 15 && (
            <Text style={styles.lowStockText}>Restam apenas {item.stockLimit} un</Text>
          )}
        </View>

        <Text style={styles.optionPrice}>
          R$ {item.price.toFixed(2).replace('.', ',')}
        </Text>

        <View style={styles.stepper}>
          <TouchableOpacity
            style={[styles.stepBtn, qty === 0 && styles.stepBtnDisabled]}
            onPress={() => onUpdateQty(item.id, Math.max(0, qty - 1))}
            disabled={qty === 0 || !!pendingOrder}
          >
            <Text style={styles.stepBtnText}>-</Text>
          </TouchableOpacity>

          <Text style={styles.qtyText}>{qty}</Text>

          <TouchableOpacity
            style={[styles.stepBtnPlus, (unavailable || !!pendingOrder) && { opacity: 0.4 }]}
            onPress={() => onUpdateQty(item.id, Math.min(item.stockLimit, qty + 1))}
            disabled={unavailable || !!pendingOrder}
          >
            <Text style={styles.stepBtnPlusText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      ref={scrollViewRef}
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.subHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Feather name="chevron-left" size={20} color={COLORS.preto} />
        </TouchableOpacity>
      </View>

      <Text style={styles.mainTitle}>Escolha sua paella</Text>
      <Text style={styles.subtitle}>
        Ingredientes frescos preparados pelos voluntários da cozinha solidária
      </Text>

      {/* Paellas */}
      {paellaGroups.length > 0 && (
        <>
          <View style={styles.catalogSectionHeader}>
            <Text style={styles.catalogSectionTitle}>Paellas</Text>
            <Text style={styles.catalogSectionCount}>{paellaGroups.length} sabores</Text>
          </View>

          {paellaGroups.map((group) => {
            const hasSelected = group.items.some((item) => (quantities[item.id] || 0) > 0);
            return (
              <View
                key={group.key}
                style={[styles.groupCard, hasSelected && styles.groupCardSelected]}
              >
                <View style={styles.groupImageWrap}>
                  <Image source={group.image} style={styles.groupImage} />
                  <View style={[styles.groupBadge, { backgroundColor: group.badge.bg }]}>
                    <Text style={[styles.groupBadgeText, { color: group.badge.color }]}>
                      {group.badge.text}
                    </Text>
                  </View>
                </View>

                <View style={styles.groupHeader}>
                  <Text style={styles.groupTitle}>{group.title}</Text>
                  <Text style={styles.groupDesc}>{group.desc}</Text>
                </View>

                <View style={styles.optionsList}>
                  {group.items.map((item, idx) =>
                    renderOptionRow(item, idx === group.items.length - 1)
                  )}
                </View>
              </View>
            );
          })}
        </>
      )}

      {/* Combo Paelito */}
      {comboItems.length > 0 && (
        <>
          <View style={styles.catalogSectionHeader}>
            <Text style={styles.catalogSectionTitle}>Combo Paelito</Text>
          </View>

          <View
            style={[
              styles.groupCard,
              comboItems.some((item) => (quantities[item.id] || 0) > 0) && styles.groupCardSelected,
            ]}
          >
            <View style={styles.groupImageWrap}>
              <Image source={{ uri: COMBO_META.image }} style={styles.groupImage} />
              <View style={[styles.groupBadge, { backgroundColor: COMBO_META.badge.bg }]}>
                <Text style={[styles.groupBadgeText, { color: COMBO_META.badge.color }]}>
                  {COMBO_META.badge.text}
                </Text>
              </View>
            </View>

            <View style={styles.groupHeader}>
              <Text style={styles.groupTitle}>{COMBO_META.title}</Text>
              <Text style={styles.groupDesc}>{COMBO_META.desc}</Text>
            </View>

            <View style={styles.optionsList}>
              {comboItems.map((item, idx) =>
                renderOptionRow(item, idx === comboItems.length - 1)
              )}
            </View>
          </View>
        </>
      )}

      {/* Bebidas */}
      {drinkItems.length > 0 && (
        <>
          <View style={styles.catalogSectionHeader}>
            <Text style={styles.catalogSectionTitle}>Bebidas</Text>
            <Text style={styles.catalogSectionCount}>Retirada gelada no local</Text>
          </View>

          <View
            style={[
              styles.drinksCard,
              drinkItems.some((item) => (quantities[item.id] || 0) > 0) && styles.groupCardSelected,
            ]}
          >
            {drinkItems.map((item, idx) =>
              renderOptionRow(item, idx === drinkItems.length - 1)
            )}
          </View>
        </>
      )}

      {/* Itens adicionais cadastrados pelo Admin */}
      {extraItems.length > 0 && (
        <>
          <View style={styles.catalogSectionHeader}>
            <Text style={styles.catalogSectionTitle}>Especiais do evento</Text>
            <Text style={styles.catalogSectionCount}>{extraItems.length} itens</Text>
          </View>
          <View style={styles.drinksCard}>
            {extraItems.map((item, idx) =>
              renderOptionRow(item, idx === extraItems.length - 1)
            )}
          </View>
        </>
      )}

      {/* Doação pedagógica ABADEUS */}
      {suggestedDonation > 0 && (
        <>
          <View style={styles.catalogSectionHeader}>
            <Text style={styles.catalogSectionTitle}>Contribuição opcional</Text>
            <Text style={styles.catalogSectionCount}>Kit escolar infantil</Text>
          </View>

          <TouchableOpacity
            style={[styles.donationCard, includeDonation && styles.donationCardActive]}
            onPress={() => !pendingOrder && setIncludeDonation(!includeDonation)}
            activeOpacity={0.85}
          >
            <View style={styles.donationTopRow}>
              <View style={styles.donationIconCircle}>
                <Ionicons name="school" size={20} color="#8B5E08" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.donationTitleRow}>
                  <Text style={styles.donationTitle}>Doação pedagógica ABADEUS</Text>
                </View>
                <Text style={styles.donationSub}>
                  Adicione 1 kit escolar infantil ao seu pedido para apoiar as oficinas da instituição
                </Text>
              </View>
            </View>

            <View style={styles.donationFooterRow}>
              <Text style={styles.donationPrice}>
                + R$ {suggestedDonation.toFixed(2).replace('.', ',')}
              </Text>
              <View style={[styles.donationBtn, includeDonation && styles.donationBtnActive]}>
                <Ionicons
                  name={includeDonation ? 'checkmark-circle' : 'add-circle-outline'}
                  size={15}
                  color={includeDonation ? COLORS.branco : COLORS.tomate}
                />
                <Text
                  style={[
                    styles.donationBtnText,
                    includeDonation && styles.donationBtnTextActive,
                  ]}
                >
                  {includeDonation ? 'Adicionado' : 'Adicionar ao pedido'}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </>
      )}

      {/* Dados para retirada + Cupom/Campanha */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionTitleRow}>
          <Feather name="user-check" size={18} color={COLORS.tomate} />
          <Text style={styles.sectionTitle}>Dados para retirada</Text>
        </View>

        <Text style={styles.inputLabel}>Nome completo</Text>
        <TextInput
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Seu nome completo"
          placeholderTextColor={COLORS.cinzaTexto}
        />

        <Text style={styles.inputLabel}>E-mail para recibo e QR Code</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="seu@email.com"
          placeholderTextColor={COLORS.cinzaTexto}
        />

        <Text style={styles.inputLabel}>WhatsApp (aviso de pedido pronto)</Text>
        <TextInput
          style={styles.input}
          value={whatsapp}
          onChangeText={(text) => setWhatsapp(formatPhone(text))}
          maxLength={15}
          keyboardType="phone-pad"
          placeholder="(48) 99999-9999"
          placeholderTextColor={COLORS.cinzaTexto}
        />

        <Text style={styles.inputLabel}>Código de parceiro ou campanha (opcional)</Text>
        <TextInput
          style={styles.input}
          value={couponCode}
          onChangeText={setCouponCode}
          autoCapitalize="characters"
          placeholder="Ex: UNESC2026 ou PARCEIRO01"
          placeholderTextColor={COLORS.cinzaTexto}
        />
      </View>

      {/* Resumo do pedido */}
      <View
        style={styles.summaryCard}
        onLayout={(event) => {
          summaryYRef.current = event.nativeEvent.layout.y;
          if (pendingScrollRef.current) {
            pendingScrollRef.current = false;
            setTimeout(scrollToSummary, 50);
          }
        }}
      >
        <View style={styles.summaryHeader}>
          <Feather name="shopping-bag" size={17} color={COLORS.tomate} />
          <Text style={styles.sectionTitle}>Resumo do pedido</Text>
        </View>

        {selectedItems.length === 0 ? (
          <View style={styles.emptySummaryBox}>
            <Text style={styles.emptySummaryText}>
              Nenhum item selecionado ainda. Escolha suas porções acima para montar o pedido.
            </Text>
          </View>
        ) : (
          <View style={styles.summaryList}>
            {selectedItems.map((item) => {
              const qty = quantities[item.id] || 0;
              const sub = item.price * qty;
              return (
                <View key={item.id} style={styles.summaryLine}>
                  <Text style={styles.summaryItemText}>
                    {qty}x {item.name}
                  </Text>
                  <Text style={styles.summaryItemValue}>
                    R$ {sub.toFixed(2).replace('.', ',')}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {includeDonation && (
          <View style={styles.summaryLine}>
            <Text style={styles.summaryItemText}>Doação pedagógica ABADEUS</Text>
            <Text style={styles.summaryItemValue}>
              R$ {suggestedDonation.toFixed(2).replace('.', ',')}
            </Text>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>Total geral solidário</Text>
            <View style={styles.hundredDonationBadge}>
              <Text style={styles.hundredDonationText}>100% doação</Text>
            </View>
          </View>
          <Text style={styles.totalValue}>
            R$ {grandTotal.toFixed(2).replace('.', ',')}
          </Text>
        </View>
      </View>

      {/* Local de retirada */}
      <View style={styles.pickupLocationCard}>
        <View style={styles.pickupIconBox}>
          <Feather name="map-pin" size={20} color={COLORS.tomate} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.pickupCardOverline}>Local de retirada (drive-thru e salão)</Text>
          <Text style={styles.pickupCardTitle}>
            {locationRaw || 'Centro Comunitário ABADEUS • Criciúma/SC'}
          </Text>
          {(!!formattedDate || !!pickupWindow) && (
            <View style={styles.pickupTimeRow}>
              <Feather name="clock" size={12} color={COLORS.cinzaTexto} />
              <Text style={styles.pickupCardTime}>
                {[formattedDate, pickupWindow].filter(Boolean).join(' • ')}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Bloco Pix e QR Code */}
      <PixPaymentBox
        totalAmount={grandTotal}
        pendingOrder={pendingOrder}
        onCreatePendingOrder={handleCreatePendingOrder}
        onConfirmPayment={handleConfirmPayment}
        onPayLater={handlePayLater}
        loading={loading}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.creme },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 96 },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.branco,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  mainTitle: {
    fontSize: 25,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    lineHeight: 30,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    marginBottom: 16,
    lineHeight: 17,
  },
  catalogSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#EADBC0',
  },
  catalogSectionTitle: {
    fontSize: 18,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
  },
  catalogSectionCount: {
    fontSize: 11,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.cinzaTexto,
  },
  groupCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#EADBC0',
    elevation: 2,
  },
  groupCardSelected: {
    borderColor: COLORS.tomate,
  },
  groupImageWrap: {
    height: 145,
    position: 'relative',
  },
  groupImage: {
    width: '100%',
    height: '100%',
  },
  groupBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupBadgeText: {
    fontSize: 10,
    lineHeight: 12,
    fontFamily: FONTS.bodyBold,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  groupHeader: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
  },
  groupTitle: {
    fontSize: 17,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
  },
  groupDesc: {
    fontSize: 12,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    marginTop: 2,
    lineHeight: 16,
  },
  optionsList: {
    paddingHorizontal: 14,
    paddingBottom: 6,
  },
  drinksCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: 18,
    borderWidth: 1.5,
    borderColor: '#EADBC0',
    elevation: 2,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  optionRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3E7CE',
  },
  optionRowSelected: {
    backgroundColor: '#FFFDF8',
  },
  optionLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  optionLabel: {
    fontSize: 13,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
  },
  weightPill: {
    backgroundColor: '#F6EBD4',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weightPillText: {
    fontSize: 10,
    lineHeight: 12,
    fontFamily: FONTS.bodySemiBold,
    color: '#7A5410',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  pausedPill: {
    backgroundColor: '#FDE8E6',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pausedPillText: {
    fontSize: 9,
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
  },
  lowStockText: {
    fontSize: 10,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.tomate,
    marginTop: 2,
  },
  optionSub: {
    fontSize: 11,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    marginTop: 2,
  },
  optionPrice: {
    fontSize: 13,
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
    marginRight: 10,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.creme,
    borderRadius: 14,
    paddingHorizontal: 4,
    paddingVertical: 3,
    gap: 8,
  },
  stepBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.branco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  stepBtnText: {
    fontSize: 15,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
  },
  qtyText: {
    fontSize: 13,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
    minWidth: 14,
    textAlign: 'center',
  },
  stepBtnPlus: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.tomate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPlusText: {
    fontSize: 15,
    fontFamily: FONTS.bodyBold,
    color: COLORS.branco,
  },
  donationCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 18,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1.5,
    borderColor: '#EADBC0',
    elevation: 2,
  },
  donationCardActive: {
    borderColor: '#2E7D32',
    backgroundColor: '#FAFFF9',
  },
  donationTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  donationIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFF3D1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  donationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  donationTitle: {
    fontSize: 15,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    lineHeight: 20,
  },
  donationSub: {
    fontSize: 11,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    marginTop: 2,
    lineHeight: 16,
  },
  donationFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3E7CE',
  },
  donationPrice: {
    fontSize: 16,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.tomate,
  },
  donationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FDE8E6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.tomate,
  },
  donationBtnActive: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  donationBtnText: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  donationBtnTextActive: {
    color: COLORS.branco,
  },
  sectionCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
  },
  inputLabel: {
    fontSize: 11,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.cinzaTexto,
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    backgroundColor: COLORS.creme,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.preto,
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  summaryCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#EADBC0',
    elevation: 2,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  emptySummaryBox: {
    backgroundColor: COLORS.creme,
    borderRadius: 12,
    padding: 12,
    marginBottom: 6,
  },
  emptySummaryText: {
    fontSize: 12,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 17,
  },
  summaryList: {
    marginBottom: 4,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryItemText: {
    fontSize: 13,
    color: COLORS.cinzaTexto,
    fontFamily: FONTS.bodyMedium,
    flex: 1,
    marginRight: 8,
  },
  summaryItemValue: {
    fontSize: 13,
    color: COLORS.preto,
    fontFamily: FONTS.bodyBold,
  },
  divider: {
    height: 1,
    backgroundColor: '#EADBC0',
    marginVertical: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 12,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
  },
  hundredDonationBadge: {
    backgroundColor: '#E8F5E9',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hundredDonationText: {
    fontSize: 10,
    lineHeight: 12,
    fontFamily: FONTS.bodyBold,
    color: '#2E7D32',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  totalValue: {
    fontSize: 24,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.tomate,
  },
  pickupLocationCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.branco,
    borderRadius: 16,
    padding: 14,
    gap: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EADBC0',
    marginBottom: 16,
  },
  pickupIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FDE8E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickupCardOverline: {
    fontSize: 10,
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
  },
  pickupCardTitle: {
    fontSize: 12,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
    marginVertical: 2,
  },
  pickupTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  pickupCardTime: {
    fontSize: 11,
    color: COLORS.cinzaTexto,
    fontFamily: FONTS.bodySemiBold,
    flex: 1,
  },
});