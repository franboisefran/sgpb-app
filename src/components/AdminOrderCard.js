import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/fonts';

const formatBRL = (value) =>
  Number(value || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function AdminOrderCard({
  order,
  onMarkDelivered,
  onCancelOrder,
  onRefundOrder,
}) {
  const getBadgeConfig = () => {
    switch (order.status) {
      case 'PAID_WAITING':
        return {
          text: 'Pago • Aguarda retirada',
          bg: '#E6F2F8',
          color: COLORS.mediterraneo,
          border: COLORS.mediterraneo,
        };
      case 'DELIVERED_DRIVE':
        return {
          text: 'Entregue com sucesso',
          bg: '#E8F5E9',
          color: '#2E7D32',
          border: '#C8E6C9',
        };
      case 'PENDING_PIX':
        return {
          text: 'Aguardando pagamento Pix',
          bg: '#FFF3D1',
          color: '#B87D14',
          border: COLORS.acafrao,
        };
      case 'DELIVERED_SALON':
        return {
          text: 'Entregue • Salão solidário',
          bg: '#E8F5E9',
          color: '#2E7D32',
          border: '#C8E6C9',
        };
      case 'CANCELLED':
        return {
          text: 'Cancelado • Estoque devolvido',
          bg: '#FDE8E6',
          color: COLORS.tomate,
          border: COLORS.tomate,
        };
      case 'REFUNDED':
        return {
          text: 'Reembolsado • Estornado',
          bg: '#FDE8E6',
          color: COLORS.tomate,
          border: COLORS.tomate,
        };
      default:
        return {
          text: order.statusLabel || 'Processando',
          bg: COLORS.creme,
          color: COLORS.preto,
          border: '#EADBC0',
        };
    }
  };

  const badge = getBadgeConfig();

  const handleMoreOptions = () => {
    if (order.status === 'PAID_WAITING') {
      Alert.alert(
        `Opções do pedido ${order.code}`,
        'Selecione uma ação administrativa (registrada no histórico de auditoria):',
        [
          { text: 'Fechar', style: 'cancel' },
          {
            text: 'Reembolsar pedido (devolver estoque)',
            style: 'destructive',
            onPress: () => onRefundOrder && onRefundOrder(order.id),
          },
        ]
      );
    } else {
      Alert.alert('Auditoria do pedido', `Código: ${order.code}\nCliente: ${order.customer}`);
    }
  };

  return (
    <View style={[styles.card, { borderColor: badge.border }]}>
      {/* Linha 1: código, badge de status e valor */}
      <View style={styles.topRow}>
        <View style={styles.codeBadgeGroup}>
          <Text style={styles.orderCode}>{order.code}</Text>
          <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.statusBadgeText, { color: badge.color }]}>{badge.text}</Text>
          </View>
        </View>

        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.amountText}>
            R$ {formatBRL(order.amount)}
          </Text>
          <Text
            style={[
              styles.timeText,
              order.status === 'PENDING_PIX' && styles.timeTextUrgent,
            ]}
          >
            {order.timeLabel}
          </Text>
        </View>
      </View>

      {/* Linha 2: nome do comprador e telefone */}
      <View style={styles.customerRow}>
        <Text style={styles.customerName}>{order.customer}</Text>
        <Text style={styles.dotSeparator}>•</Text>
        <Text style={styles.customerPhone}>{order.phone}</Text>
      </View>

      {/* Linha 3: resumo dos itens */}
      <View style={styles.itemsBox}>
        <Text style={styles.itemsSummaryText}>{order.itemsSummary}</Text>
        {order.unitPriceNote && (
          <Text style={styles.unitPriceNote}>{order.unitPriceNote}</Text>
        )}
      </View>

      {/* Linha 4: metadados de logística / veículo / mesa / doação */}
      <View style={styles.tagsRow}>
        {order.channelTag && (
          <View style={styles.infoTag}>
            <Ionicons
              name={order.channelIcon || 'car-sport-outline'}
              size={13}
              color={COLORS.mediterraneo}
            />
            <Text style={styles.infoTagText}>{order.channelTag}</Text>
          </View>
        )}

        {order.extraBadge && (
          <View style={styles.extraDonationTag}>
            <Ionicons name="heart" size={12} color={COLORS.tomate} />
            <Text style={styles.extraDonationText}>{order.extraBadge}</Text>
          </View>
        )}
      </View>

      {/* Linha 5: rodapé de ações conforme o status */}
      {order.status === 'PAID_WAITING' && (
        <View style={styles.actionsFooter}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() =>
              Alert.alert('Comprovante Pix', `Chave de transação confirmada para ${order.code}`)
            }
          >
            <Text style={styles.secondaryBtnText}>Ver Pix</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.primaryDeliverBtn}
            onPress={() => onMarkDelivered && onMarkDelivered(order.id)}
          >
            <Feather name="check" size={15} color={COLORS.branco} />
            <Text style={styles.primaryDeliverBtnText}>Marcar entregue</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.moreIconBtn} onPress={handleMoreOptions}>
            <Feather name="more-vertical" size={16} color={COLORS.preto} />
          </TouchableOpacity>
        </View>
      )}

      {order.status === 'DELIVERED_DRIVE' && (
        <View style={styles.auditFooter}>
          <View>
            <View style={styles.validatorRow}>
              <Ionicons name="checkmark-circle" size={14} color="#2E7D32" />
              <Text style={styles.validatorText}>{order.validatedBy}</Text>
            </View>
            {order.pixId ? <Text style={styles.pixIdText}>{order.pixId}</Text> : null}
          </View>
          <TouchableOpacity
            style={styles.receiptLinkBtn}
            onPress={() =>
              Alert.alert('Comprovante', `Comprovante #${order.code.replace('#', '')} confirmado`)
            }
          >
            <Feather name="file-text" size={13} color={COLORS.mediterraneo} />
            <Text style={styles.receiptLinkText}>Ver comprovante</Text>
          </TouchableOpacity>
        </View>
      )}

      {order.status === 'PENDING_PIX' && (
        <View style={styles.actionsFooter}>
          <TouchableOpacity
            style={styles.whatsappRemindBtn}
            onPress={() =>
              Alert.alert(
                'Chave Pix reenviada',
                `Lembrete com código copia e cola enviado para ${order.customer}`
              )
            }
          >
            <Ionicons name="logo-whatsapp" size={15} color="#2E7D32" />
            <Text style={styles.whatsappRemindText}>Reenviar chave Pix no WhatsApp</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => onCancelOrder && onCancelOrder(order.id)}
          >
            <Text style={styles.cancelBtnText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      )}

      {order.status === 'DELIVERED_SALON' && (
        <View style={styles.auditFooter}>
          <View style={styles.validatorRow}>
            <Ionicons name="checkmark-circle" size={14} color="#2E7D32" />
            <Text style={styles.validatorText}>{order.validatedBy}</Text>
          </View>
          <TouchableOpacity onPress={handleMoreOptions}>
            <Text style={styles.detailsLinkText}>Detalhes {'>'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.branco,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1.5,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  codeBadgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  orderCode: {
    fontSize: 17,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    lineHeight: 22,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 10,
    fontFamily: FONTS.bodyBold,
  },
  amountText: {
    fontSize: 17,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.tomate,
    lineHeight: 22,
  },
  timeText: {
    fontSize: 10,
    color: COLORS.cinzaTexto,
    marginTop: 2,
    fontFamily: FONTS.bodyMedium,
  },
  timeTextUrgent: {
    color: COLORS.tomate,
    fontFamily: FONTS.bodyBold,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  customerName: {
    fontSize: 13,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
  },
  dotSeparator: {
    color: COLORS.cinzaTexto,
    fontSize: 12,
  },
  customerPhone: {
    fontSize: 12,
    color: COLORS.cinzaTexto,
    fontFamily: FONTS.bodyMedium,
  },
  itemsBox: {
    backgroundColor: COLORS.creme,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  itemsSummaryText: {
    flex: 1,
    fontSize: 12,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.preto,
  },
  unitPriceNote: {
    fontSize: 11,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.cinzaTexto,
    marginLeft: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  infoTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F7FA',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 5,
  },
  infoTagText: {
    fontSize: 11,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.mediterraneo,
  },
  extraDonationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDE8E6',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  extraDonationText: {
    fontSize: 10,
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
  },
  actionsFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F2E4C9',
  },
  secondaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.creme,
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  secondaryBtnText: {
    fontSize: 12,
    fontFamily: FONTS.bodyBold,
    color: COLORS.preto,
  },
  primaryDeliverBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2E7D32',
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  primaryDeliverBtnText: {
    color: COLORS.branco,
    fontSize: 12,
    fontFamily: FONTS.bodyBold,
  },
  moreIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.creme,
    alignItems: 'center',
    justifyContent: 'center',
  },
  auditFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F2E4C9',
  },
  validatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  validatorText: {
    fontSize: 11,
    fontFamily: FONTS.bodySemiBold,
    color: '#2E7D32',
  },
  pixIdText: {
    fontSize: 10,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    marginTop: 2,
  },
  receiptLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F2F8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  receiptLinkText: {
    fontSize: 11,
    fontFamily: FONTS.bodyBold,
    color: COLORS.mediterraneo,
  },
  whatsappRemindBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#A5D6A7',
  },
  whatsappRemindText: {
    fontSize: 11,
    fontFamily: FONTS.bodyBold,
    color: '#2E7D32',
  },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#FDE8E6',
  },
  cancelBtnText: {
    fontSize: 11,
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
  },
  detailsLinkText: {
    fontSize: 12,
    fontFamily: FONTS.bodyBold,
    color: COLORS.mediterraneo,
  },
});