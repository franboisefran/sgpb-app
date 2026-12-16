import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
  Image,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { FONTS } from '../theme/fonts';
import { api } from '../services/api';
import { loginUser, registerBuyer } from '../db';

const LOGO_PAELITO = require('../../assets/images/paelito-logo.png');
const ABADEUS_LOGO = require('../../assets/images/abadeus-logo.png');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const formatPhone = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const notifyAlert = (title, message) => {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message);
  }
};

export default function AuthScreen({ onLoginSuccess }) {
  const [mode, setMode] = useState('BUYER'); // BUYER | STAFF
  const [buyerAuthMode, setBuyerAuthMode] = useState('LOGIN'); // LOGIN | REGISTER
  const [loading, setLoading] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Campos apoiador / comprador
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerPassword, setBuyerPassword] = useState('');
  const [buyerConfirmPassword, setBuyerConfirmPassword] = useState('');
  const [showBuyerPassword, setShowBuyerPassword] = useState(false);
  const [showBuyerConfirmPassword, setShowBuyerConfirmPassword] = useState(false);
  const [buyerErrorMsg, setBuyerErrorMsg] = useState('');

  // Campos equipe (admin / voluntário / parceiro)
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [staffErrorMsg, setStaffErrorMsg] = useState('');

  // Refs de navegação entre campos
  const scrollViewRef = useRef(null);
  const buyerEmailRef = useRef(null);
  const buyerPhoneRef = useRef(null);
  const buyerPasswordRef = useRef(null);
  const buyerConfirmPasswordRef = useRef(null);
  const staffPasswordRef = useRef(null);

  // Refs de layout para centralizar o campo focado
  const scrollViewHeightRef = useRef(0);
  const wrapperYRef = useRef(0);
  const cardYRef = useRef(0);
  const fieldYRef = useRef({});

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const resetBuyerFields = () => {
    setBuyerName('');
    setBuyerEmail('');
    setBuyerPhone('');
    setBuyerPassword('');
    setBuyerConfirmPassword('');
    setShowBuyerPassword(false);
    setShowBuyerConfirmPassword(false);
    setBuyerErrorMsg('');
  };

  const resetStaffFields = () => {
    setStaffEmail('');
    setStaffPassword('');
    setShowPassword(false);
    setStaffErrorMsg('');
  };

  const handleSwitchMode = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    resetBuyerFields();
    resetStaffFields();
  };

  const handleSwitchBuyerAuthMode = (nextAuthMode) => {
    if (nextAuthMode === buyerAuthMode) return;
    setBuyerAuthMode(nextAuthMode);
    resetBuyerFields();
  };

  const registerFieldY = (key) => (e) => {
    fieldYRef.current[key] = e.nativeEvent.layout.y;
  };

  const scrollToField = (key) => {
    setTimeout(() => {
      const fieldY = fieldYRef.current[key];
      if (fieldY === undefined) return;

      const absoluteY = wrapperYRef.current + cardYRef.current + fieldY;
      const visibleHeight = scrollViewHeightRef.current || 420;
      const targetY = Math.max(0, absoluteY - visibleHeight / 2 + 24);

      scrollViewRef.current?.scrollTo({ y: targetY, animated: true });
    }, 180);
  };

  const handleBuyerSubmit = async () => {
    const cleanName = buyerName.trim().replace(/\s+/g, ' ');
    const cleanEmail = buyerEmail.trim().toLowerCase();
    const phoneDigits = buyerPhone.replace(/\D/g, '');
    const cleanPassword = buyerPassword.trim();
    const cleanConfirmPassword = buyerConfirmPassword.trim();
    setBuyerErrorMsg('');

    if (buyerAuthMode === 'REGISTER') {
      if (cleanName.length < 3) {
        const msg = 'Informe seu nome completo (mínimo de 3 caracteres)';
        setBuyerErrorMsg(msg);
        notifyAlert('Nome inválido', msg);
        return;
      }

      if (!EMAIL_REGEX.test(cleanEmail)) {
        const msg = 'Informe um e-mail válido (ex.: nome@email.com)';
        setBuyerErrorMsg(msg);
        notifyAlert('E-mail inválido', msg);
        return;
      }

      if (phoneDigits.length < 10 || phoneDigits.length > 11) {
        const msg = 'Informe um WhatsApp válido com DDD (10 ou 11 dígitos)';
        setBuyerErrorMsg(msg);
        notifyAlert('WhatsApp inválido', msg);
        return;
      }

      if (cleanPassword.length < 6) {
        const msg = 'A senha deve ter pelo menos 6 caracteres';
        setBuyerErrorMsg(msg);
        notifyAlert('Senha muito curta', msg);
        return;
      }

      if (cleanPassword !== cleanConfirmPassword) {
        const msg = 'As senhas não coincidem - digite a mesma senha nos dois campos';
        setBuyerErrorMsg(msg);
        notifyAlert('Senhas diferentes', msg);
        return;
      }

      setLoading(true);
      try {
        const user = await api.registerBuyer({
          name: cleanName,
          email: cleanEmail,
          phone: phoneDigits,
          password: cleanPassword,
        });
        onLoginSuccess(user);
      } catch (err) {
        if (err.isNetworkError) {
          try {
            const localUser = registerBuyer(cleanName, cleanEmail, cleanPassword);
            notifyAlert('Modo offline', 'Cadastro salvo no banco local do aparelho');
            onLoginSuccess({
              ...localUser,
              phone: phoneDigits,
            });
          } catch (dbErr) {
            const msg = 'E-mail já cadastrado no banco local';
            setBuyerErrorMsg(msg);
            notifyAlert('Erro no cadastro', msg);
          }
        } else {
          setBuyerErrorMsg(err.message);
          notifyAlert('Erro no cadastro', err.message);
        }
      } finally {
        setLoading(false);
      }
      return;
    }

    // Login do comprador
    if (!EMAIL_REGEX.test(cleanEmail)) {
      const msg = 'Informe um e-mail válido para entrar';
      setBuyerErrorMsg(msg);
      notifyAlert('E-mail inválido', msg);
      return;
    }

    if (!cleanPassword) {
      const msg = 'Informe sua senha para entrar';
      setBuyerErrorMsg(msg);
      notifyAlert('Campo obrigatório', msg);
      return;
    }

    setLoading(true);
    try {
      const user = await api.login(cleanEmail, cleanPassword);
      onLoginSuccess(user);
    } catch (err) {
      if (err.isNetworkError) {
        const localUser = loginUser(cleanEmail, cleanPassword);
        if (localUser) {
          notifyAlert('Modo offline', 'Conectado via banco local SQLite');
          onLoginSuccess({
            ...localUser,
            phone: localUser.phone || '',
          });
        } else {
          const msg = 'Servidor indisponível e credenciais não encontradas localmente';
          setBuyerErrorMsg(msg);
          notifyAlert('Sem conexão', msg);
        }
      } else {
        setBuyerErrorMsg(err.message);
        notifyAlert('Acesso negado', err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStaffLogin = async () => {
    const emailClean = staffEmail.trim().toLowerCase();
    const passClean = staffPassword.trim();
    setStaffErrorMsg('');

    if (!EMAIL_REGEX.test(emailClean)) {
      const msg = 'Informe um e-mail institucional válido';
      setStaffErrorMsg(msg);
      notifyAlert('E-mail inválido', msg);
      return;
    }

    if (!passClean) {
      const msg = 'Informe o código ou senha de acesso';
      setStaffErrorMsg(msg);
      notifyAlert('Campo obrigatório', msg);
      return;
    }

    setLoading(true);
    try {
      const user = await api.login(emailClean, passClean);
      if (user.role === 'BUYER') {
        const msg = 'Esta conta é de comprador! Use a aba "Sou apoiador"';
        setStaffErrorMsg(msg);
        notifyAlert('Perfil inválido', msg);
        return;
      }
      onLoginSuccess(user);
    } catch (err) {
      if (err.isNetworkError) {
        const localUser = loginUser(emailClean, passClean);
        if (localUser && localUser.role !== 'BUYER') {
          notifyAlert('Modo contingência offline', 'Acesso liberado pelo banco local SQLite');
          onLoginSuccess(localUser);
        } else {
          setStaffErrorMsg('Servidor offline e credenciais não validadas localmente');
        }
      } else {
        setStaffErrorMsg(err.message);
        notifyAlert(err.status === 429 ? 'Acesso bloqueado' : 'Credenciais inválidas', err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.creme} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.container}
          contentContainerStyle={[
            styles.scrollContent,
            keyboardOpen && { paddingBottom: 180 },
          ]}
          onLayout={(e) => {
            scrollViewHeightRef.current = e.nativeEvent.layout.height;
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={styles.contentWrapper}
            onLayout={(e) => {
              wrapperYRef.current = e.nativeEvent.layout.y;
            }}
          >
            {/* 1. Cabeçalho da marca Paelito */}
            <View style={styles.headerCenter}>
              <Image source={LOGO_PAELITO} style={styles.loginLogo} resizeMode="contain" />
            </View>

            {/* 2. Seletor de perfil: apoiador vs equipe ABADEUS */}
            <View style={styles.modeSwitchContainer}>
              <TouchableOpacity
                style={[styles.modeTab, mode === 'BUYER' && styles.modeTabActive]}
                onPress={() => handleSwitchMode('BUYER')}
              >
                <Ionicons
                  name="heart-outline"
                  size={16}
                  color={mode === 'BUYER' ? COLORS.branco : COLORS.preto}
                />
                <Text style={[styles.modeTabText, mode === 'BUYER' && styles.modeTabTextActive]}>
                  Sou apoiador
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modeTab, mode === 'STAFF' && styles.modeTabActiveStaff]}
                onPress={() => handleSwitchMode('STAFF')}
              >
                <Feather
                  name="shield"
                  size={15}
                  color={mode === 'STAFF' ? COLORS.branco : COLORS.preto}
                />
                <Text style={[styles.modeTabText, mode === 'STAFF' && styles.modeTabTextActive]}>
                  Sou da equipe
                </Text>
              </TouchableOpacity>
            </View>

            {/* 3A. Visão do apoiador / comprador */}
            {mode === 'BUYER' ? (
              <View
                style={styles.formCard}
                onLayout={(e) => {
                  cardYRef.current = e.nativeEvent.layout.y;
                }}
              >
                <View style={styles.cardHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardOverline}>
                      {buyerAuthMode === 'LOGIN' ? 'Acesso do apoiador' : 'Novo cadastro solidário'}
                    </Text>
                    <Text style={styles.cardTitle}>
                      {buyerAuthMode === 'LOGIN' ? 'Garanta sua paella' : 'Criar minha conta'}
                    </Text>
                  </View>
                </View>

                {/* Alternância Entrar / Registrar */}
                <View style={styles.subToggleRow}>
                  <TouchableOpacity
                    style={[
                      styles.subToggleBtn,
                      buyerAuthMode === 'LOGIN' && styles.subToggleBtnActive,
                    ]}
                    onPress={() => handleSwitchBuyerAuthMode('LOGIN')}
                  >
                    <Text
                      style={[
                        styles.subToggleText,
                        buyerAuthMode === 'LOGIN' && styles.subToggleTextActive,
                      ]}
                    >
                      Entrar
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.subToggleBtn,
                      buyerAuthMode === 'REGISTER' && styles.subToggleBtnActive,
                    ]}
                    onPress={() => handleSwitchBuyerAuthMode('REGISTER')}
                  >
                    <Text
                      style={[
                        styles.subToggleText,
                        buyerAuthMode === 'REGISTER' && styles.subToggleTextActive,
                      ]}
                    >
                      Registrar
                    </Text>
                  </TouchableOpacity>
                </View>

                {buyerAuthMode === 'REGISTER' && (
                  <View onLayout={registerFieldY('buyerName')}>
                    <Text style={styles.inputLabel}>Nome completo</Text>
                    <TextInput
                      style={styles.input}
                      value={buyerName}
                      onChangeText={(text) => {
                        setBuyerName(text.replace(/[^a-zA-ZÀ-ÿ\s'.-]/g, ''));
                        if (buyerErrorMsg) setBuyerErrorMsg('');
                      }}
                      maxLength={80}
                      autoCapitalize="words"
                      placeholder="Digite seu nome completo"
                      placeholderTextColor={COLORS.cinzaTexto}
                      onFocus={() => scrollToField('buyerName')}
                      returnKeyType="next"
                      submitBehavior="submit"
                      onSubmitEditing={() => buyerEmailRef.current?.focus()}
                    />
                  </View>
                )}

                <View onLayout={registerFieldY('buyerEmail')}>
                  <Text style={styles.inputLabel}>E-mail para recibo e QR Code</Text>
                  <TextInput
                    ref={buyerEmailRef}
                    style={styles.input}
                    value={buyerEmail}
                    onChangeText={(text) => {
                      setBuyerEmail(text.replace(/\s/g, ''));
                      if (buyerErrorMsg) setBuyerErrorMsg('');
                    }}
                    maxLength={100}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="seu@email.com"
                    placeholderTextColor={COLORS.cinzaTexto}
                    onFocus={() => scrollToField('buyerEmail')}
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() =>
                      buyerAuthMode === 'REGISTER'
                        ? buyerPhoneRef.current?.focus()
                        : buyerPasswordRef.current?.focus()
                    }
                  />
                </View>

                {buyerAuthMode === 'REGISTER' && (
                  <View onLayout={registerFieldY('buyerPhone')}>
                    <Text style={styles.inputLabel}>WhatsApp (aviso de pedido pronto)</Text>
                    <TextInput
                      ref={buyerPhoneRef}
                      style={styles.input}
                      value={buyerPhone}
                      onChangeText={(text) => {
                        setBuyerPhone(formatPhone(text));
                        if (buyerErrorMsg) setBuyerErrorMsg('');
                      }}
                      maxLength={15}
                      keyboardType="phone-pad"
                      placeholder="(48) 99999-9999"
                      placeholderTextColor={COLORS.cinzaTexto}
                      onFocus={() => scrollToField('buyerPhone')}
                      returnKeyType="next"
                      submitBehavior="submit"
                      onSubmitEditing={() => buyerPasswordRef.current?.focus()}
                    />
                  </View>
                )}

                <View onLayout={registerFieldY('buyerPassword')}>
                  <Text style={styles.inputLabel}>Senha</Text>
                  <View style={styles.passwordInputWrap}>
                    <TextInput
                      ref={buyerPasswordRef}
                      style={styles.passwordInput}
                      value={buyerPassword}
                      onChangeText={(text) => {
                        setBuyerPassword(text);
                        if (buyerErrorMsg) setBuyerErrorMsg('');
                      }}
                      maxLength={64}
                      secureTextEntry={!showBuyerPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholder={
                        buyerAuthMode === 'REGISTER'
                          ? 'Mínimo de 6 caracteres'
                          : 'Digite sua senha'
                      }
                      placeholderTextColor={COLORS.cinzaTexto}
                      onFocus={() => scrollToField('buyerPassword')}
                      returnKeyType={buyerAuthMode === 'REGISTER' ? 'next' : 'done'}
                      submitBehavior={buyerAuthMode === 'REGISTER' ? 'submit' : 'blurAndSubmit'}
                      onSubmitEditing={() =>
                        buyerAuthMode === 'REGISTER'
                          ? buyerConfirmPasswordRef.current?.focus()
                          : handleBuyerSubmit()
                      }
                    />
                    <TouchableOpacity
                      style={styles.eyeBtn}
                      onPress={() => setShowBuyerPassword((prev) => !prev)}
                    >
                      <Feather
                        name={showBuyerPassword ? 'eye-off' : 'eye'}
                        size={18}
                        color={COLORS.cinzaTexto}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {buyerAuthMode === 'REGISTER' && (
                  <View onLayout={registerFieldY('buyerConfirmPassword')}>
                    <Text style={styles.inputLabel}>Confirmar senha</Text>
                    <View style={styles.passwordInputWrap}>
                      <TextInput
                        ref={buyerConfirmPasswordRef}
                        style={styles.passwordInput}
                        value={buyerConfirmPassword}
                        onChangeText={(text) => {
                          setBuyerConfirmPassword(text);
                          if (buyerErrorMsg) setBuyerErrorMsg('');
                        }}
                        maxLength={64}
                        secureTextEntry={!showBuyerConfirmPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        placeholder="Digite a senha novamente"
                        placeholderTextColor={COLORS.cinzaTexto}
                        onFocus={() => scrollToField('buyerConfirmPassword')}
                        returnKeyType="done"
                        onSubmitEditing={handleBuyerSubmit}
                      />
                      <TouchableOpacity
                        style={styles.eyeBtn}
                        onPress={() => setShowBuyerConfirmPassword((prev) => !prev)}
                      >
                        <Feather
                          name={showBuyerConfirmPassword ? 'eye-off' : 'eye'}
                          size={18}
                          color={COLORS.cinzaTexto}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {!!buyerErrorMsg && (
                  <View style={styles.lockoutWarningBox}>
                    <Feather name="alert-circle" size={14} color={COLORS.tomate} />
                    <Text style={styles.lockoutWarningText}>{buyerErrorMsg}</Text>
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.primaryBuyerBtn, loading && { opacity: 0.7 }]}
                  onPress={handleBuyerSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color={COLORS.branco} />
                  ) : (
                    <>
                      <Text style={styles.primaryBuyerBtnText}>
                        {buyerAuthMode === 'LOGIN'
                          ? 'Entrar e ver cardápio solidário'
                          : 'Cadastrar e continuar'}
                      </Text>
                      <Feather name="arrow-right" size={18} color={COLORS.branco} />
                    </>
                  )}
                </TouchableOpacity>

                <View style={styles.lgpdRow}>
                  <Feather name="lock" size={11} color={COLORS.cinzaTexto} />
                  <Text style={styles.lgpdText}>
                    LGPD: seus dados são usados apenas para emissão do comprovante e retirada do
                    pedido
                  </Text>
                </View>
              </View>
            ) : (
              /* 3B. Visão da equipe (admin, voluntário, parceiro) */
              <View
                style={styles.formCard}
                onLayout={(e) => {
                  cardYRef.current = e.nativeEvent.layout.y;
                }}
              >
                <View style={styles.cardHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardOverline, { color: COLORS.mediterraneo }]}>
                      Acesso restrito
                    </Text>
                    <Text style={styles.cardTitle}>Portal da equipe ABADEUS</Text>
                  </View>
                </View>

                <Text style={styles.cardDesc}>
                  Exclusivo para coordenação, voluntários do check-in expresso e parceiros
                  cadastrados pela organização
                </Text>

                <View onLayout={registerFieldY('staffEmail')}>
                  <Text style={styles.inputLabel}>E-mail institucional/operador</Text>
                  <TextInput
                    style={styles.input}
                    value={staffEmail}
                    onChangeText={(text) => {
                      setStaffEmail(text.replace(/\s/g, ''));
                      if (staffErrorMsg) setStaffErrorMsg('');
                    }}
                    maxLength={100}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="operador@abadeus.com.br"
                    placeholderTextColor={COLORS.cinzaTexto}
                    onFocus={() => scrollToField('staffEmail')}
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => staffPasswordRef.current?.focus()}
                  />
                </View>

                <View onLayout={registerFieldY('staffPassword')}>
                  <Text style={styles.inputLabel}>Código/senha de acesso</Text>
                  <View style={styles.passwordInputWrap}>
                    <TextInput
                      ref={staffPasswordRef}
                      style={styles.passwordInput}
                      value={staffPassword}
                      onChangeText={(text) => {
                        setStaffPassword(text);
                        if (staffErrorMsg) setStaffErrorMsg('');
                      }}
                      maxLength={64}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholder="Digite sua senha"
                      placeholderTextColor={COLORS.cinzaTexto}
                      onFocus={() => scrollToField('staffPassword')}
                      returnKeyType="done"
                      onSubmitEditing={handleStaffLogin}
                    />
                    <TouchableOpacity
                      style={styles.eyeBtn}
                      onPress={() => setShowPassword((prev) => !prev)}
                    >
                      <Feather
                        name={showPassword ? 'eye-off' : 'eye'}
                        size={18}
                        color={COLORS.cinzaTexto}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {!!staffErrorMsg && (
                  <View style={styles.lockoutWarningBox}>
                    <Feather name="alert-circle" size={14} color={COLORS.tomate} />
                    <Text style={styles.lockoutWarningText}>{staffErrorMsg}</Text>
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.primaryStaffBtn, loading && { opacity: 0.7 }]}
                  onPress={handleStaffLogin}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color={COLORS.branco} />
                  ) : (
                    <>
                      <Feather name="log-in" size={17} color={COLORS.branco} />
                      <Text style={styles.primaryBuyerBtnText}>Acessar painel operacional</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* 4. Rodapé institucional ABADEUS */}
            <View style={styles.abadeusFooter}>
              <Image
                source={ABADEUS_LOGO}
                style={styles.abadeusFooterLogo}
                resizeMode="contain"
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.creme },
  container: { flex: 1, backgroundColor: COLORS.creme },
  scrollContent: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 24, paddingBottom: 48 },
  contentWrapper: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  headerCenter: {
    alignItems: 'center',
    marginBottom: 20,
  },
  loginLogo: {
    width: 210,
    height: 110,
  },
  modeSwitchContainer: {
    flexDirection: 'row',
    backgroundColor: '#EFE2C6',
    borderRadius: 16,
    padding: 4,
    marginBottom: 16,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 13,
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: COLORS.tomate,
    elevation: 2,
  },
  modeTabActiveStaff: {
    backgroundColor: COLORS.mediterraneo,
    elevation: 2,
  },
  modeTabText: {
    fontSize: 13,
    lineHeight: 15,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.preto,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  modeTabTextActive: {
    color: COLORS.branco,
  },
  formCard: {
    backgroundColor: COLORS.branco,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EADBC0',
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardOverline: {
    fontSize: 10,
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
    letterSpacing: 0.4,
  },
  cardTitle: {
    fontSize: 22,
    fontFamily: FONTS.headingExtraBold,
    color: COLORS.preto,
    lineHeight: 28,
  },
  subToggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.creme,
    borderRadius: 12,
    padding: 3,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  subToggleBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subToggleBtnActive: {
    backgroundColor: COLORS.branco,
    elevation: 1,
  },
  subToggleText: {
    fontSize: 12,
    lineHeight: 14,
    fontFamily: FONTS.bodyMedium,
    color: COLORS.cinzaTexto,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  subToggleTextActive: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.tomate,
  },
  cardDesc: {
    fontSize: 12,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 18,
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 11,
    fontFamily: FONTS.bodyMedium,
    color: COLORS.cinzaTexto,
    marginBottom: 5,
    marginTop: 8,
  },
  input: {
    backgroundColor: COLORS.creme,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 13,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.preto,
    borderWidth: 1,
    borderColor: '#EADBC0',
  },
  passwordInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.creme,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EADBC0',
    paddingLeft: 14,
    paddingRight: 8,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 13,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.preto,
  },
  eyeBtn: {
    padding: 6,
  },
  lockoutWarningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDE8E6',
    padding: 10,
    borderRadius: 10,
    gap: 6,
    marginTop: 12,
  },
  lockoutWarningText: {
    flex: 1,
    fontSize: 11,
    fontFamily: FONTS.bodySemiBold,
    color: COLORS.tomate,
  },
  primaryBuyerBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.tomate,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
    elevation: 2,
  },
  primaryStaffBtn: {
    flexDirection: 'row',
    backgroundColor: COLORS.mediterraneo,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
    elevation: 2,
  },
  primaryBuyerBtnText: {
    color: COLORS.branco,
    fontSize: 14,
    lineHeight: 16,
    fontFamily: FONTS.bodyBold,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  lgpdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  lgpdText: {
    flex: 1,
    fontSize: 10,
    fontFamily: FONTS.bodyRegular,
    color: COLORS.cinzaTexto,
    lineHeight: 14,
  },
  abadeusFooter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  abadeusFooterLogo: {
    width: 115,
    height: 36,
    opacity: 0.85,
  },
});