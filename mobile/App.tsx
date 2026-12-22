import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import {
  Event as EvendraEvent,
  EventPayload,
  User,
  createEvent,
  deleteEvent,
  getCurrentUser,
  getEventImageUrl,
  getEvents,
  getStoredToken,
  login,
  logout,
  register,
  updateEvent,
  uploadEventImage,
} from './src/services/api';

const COLORS = {
  primary: '#7654D6',
  primaryDark: '#5D3DB7',
  background: '#F7F6FB',
  surface: '#FFFFFF',
  text: '#24213A',
  muted: '#89869B',
  border: '#EAE7F1',
  softPurple: '#F0ECFC',
  success: '#258A62',
  danger: '#C74757',
};

const CATEGORIES = ['Todos', 'Música', 'Tecnología', 'Gastronomía', 'Deportes'];

export default function App() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<EvendraEvent[]>([]);
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EvendraEvent | null>(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventCategory, setEventCategory] = useState('Música');
  const [eventDate, setEventDate] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 16),
  );
  const [eventLocation, setEventLocation] = useState('');
  const [eventPrice, setEventPrice] = useState('0');
  const [eventCapacity, setEventCapacity] = useState('');
  const [savingEvent, setSavingEvent] = useState(false);
  const [cameraVisible, setCameraVisible] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [eventLatitude, setEventLatitude] = useState<number | null>(null);
  const [eventLongitude, setEventLongitude] = useState<number | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  const loadEvents = useCallback(async (authToken: string) => {
    try {
      const result = await getEvents(authToken);
      setEvents(result);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible cargar los eventos.');
    }
  }, []);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const savedToken = await getStoredToken();

        if (!savedToken) return;

        const currentUser = await getCurrentUser(savedToken);
        const currentEvents = await getEvents(savedToken);

        if (active) {
          setToken(savedToken);
          setUser(currentUser);
          setEvents(currentEvents);
        }
      } catch {
        const savedToken = await getStoredToken();
        if (savedToken) {
          await logout(savedToken).catch(() => undefined);
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCategory =
        category === 'Todos' ||
        event.category.toLowerCase() === category.toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        event.title.toLowerCase().includes(normalizedSearch) ||
        event.location.toLowerCase().includes(normalizedSearch) ||
        event.category.toLowerCase().includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [events, category, search]);

  const handleAuthentication = async () => {
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    if (authMode === 'register' && !name.trim()) {
      setError('Ingresa tu nombre para crear la cuenta.');
      return;
    }

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    setBusy(true);

    try {
      const response =
        authMode === 'login'
          ? await login(email.trim(), password)
          : await register(name.trim(), email.trim(), password);

      setToken(response.token);
      setUser(response.user);
      setEvents([]);
      await loadEvents(response.token);
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible completar el acceso.');
    } finally {
      setBusy(false);
    }
  };

  const openCreateEvent = () => {
    setEditingEvent(null);
    setEventTitle('');
    setEventDescription('');
    setEventCategory('M\u00fasica');
    setEventDate(new Date(Date.now() + 86400000).toISOString().slice(0, 16));
    setEventLocation('');
    setEventPrice('0');
    setEventCapacity('');
    setCapturedImage(null);
    setEventLatitude(null);
    setEventLongitude(null);
    setError('');
    setEventModalVisible(true);
  };

  const openEventCamera = async () => {
    try {
      if (!cameraPermission?.granted) {
        const permission = await requestCameraPermission();
        if (!permission.granted) {
          Alert.alert('Permiso necesario', 'Debes permitir el acceso a la camara.');
          return;
        }
      }
      setCameraVisible(true);
    } catch {
      Alert.alert('Camara no disponible', 'No fue posible acceder a la camara.');
    }
  };

  const takeEventPhoto = async () => {
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        setCapturedImage(photo.uri);
        setCameraVisible(false);
      }
    } catch {
      Alert.alert('Error', 'No fue posible tomar la fotografia.');
    }
  };

  const captureEventLocation = async () => {
    setGpsLoading(true);
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        Alert.alert(
          'Ubicacion desactivada',
          'Activa los servicios de ubicacion de tu dispositivo e intenta nuevamente.'
        );
        return;
      }

      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        Alert.alert(
          'Permiso necesario',
          'Debes permitir el acceso a la ubicacion para registrar el lugar del evento.'
        );
        return;
      }

      const recentPosition = await Location.getLastKnownPositionAsync({
        maxAge: 120000,
        requiredAccuracy: 1000,
      });

      const position = recentPosition ??
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      if (!position) {
        throw new Error('No hay una ubicacion reciente disponible.');
      }

      setEventLatitude(position.coords.latitude);
      setEventLongitude(position.coords.longitude);

      Alert.alert(
        'Ubicacion registrada',
        'Las coordenadas se agregaron correctamente al evento.'
      );
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      console.error('Error GPS Evendra:', detail);

      Alert.alert(
        'GPS no disponible',
        'No fue posible obtener la ubicacion. Comprueba la señal GPS o la conexion de ubicacion del dispositivo e intenta nuevamente.'
      );
    } finally {
      setGpsLoading(false);
    }
  };
  const openEditEvent = (event: EvendraEvent) => {
    setEditingEvent(event);
    setEventTitle(event.title);
    setEventDescription(event.description ?? '');
    setEventCategory(event.category);
    setEventDate(new Date(event.event_date).toISOString().slice(0, 16));
    setEventLocation(event.location);
    setEventPrice(String(Number(event.price)));
    setEventCapacity(event.capacity ? String(event.capacity) : '');
    setCapturedImage(null);
    setEventLatitude(event.latitude != null ? Number(event.latitude) : null);
    setEventLongitude(event.longitude != null ? Number(event.longitude) : null);
    setError('');
    setEventModalVisible(true);
  };

  const handleSaveEvent = async () => {
    if (!token) return;

    if (
      !eventTitle.trim() ||
      !eventCategory.trim() ||
      !eventDate ||
      !eventLocation.trim()
    ) {
      setError('Completa el título, categoría, fecha y ubicación.');
      return;
    }

    const parsedDate = new Date(eventDate);
    const parsedPrice = Number(eventPrice);
    const parsedCapacity = eventCapacity.trim()
      ? Number(eventCapacity)
      : null;

    if (Number.isNaN(parsedDate.getTime()) || parsedDate <= new Date()) {
      setError('La fecha del evento debe ser válida y futura.');
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Ingresa un precio válido igual o mayor que cero.');
      return;
    }

    if (
      parsedCapacity !== null &&
      (!Number.isInteger(parsedCapacity) || parsedCapacity < 1)
    ) {
      setError('La capacidad debe ser un número entero mayor que cero.');
      return;
    }

    const payload: EventPayload = {
      title: eventTitle.trim(),
      description: eventDescription.trim() || null,
      category: eventCategory.trim(),
      event_date: parsedDate.toISOString(),
      location: eventLocation.trim(),
      price: parsedPrice,
      capacity: parsedCapacity,
      latitude: eventLatitude,
      longitude: eventLongitude,
    };

    setSavingEvent(true);
    setError('');

    try {
      let savedEvent: EvendraEvent;

      if (editingEvent) {
        savedEvent = await updateEvent(token, editingEvent.id, payload);
      } else {
        savedEvent = await createEvent(token, payload);
      }

      if (capturedImage) {
        await uploadEventImage(token, savedEvent.id, capturedImage);
      }

      Alert.alert(
        editingEvent ? 'Evento actualizado' : 'Evento creado',
        capturedImage
          ? 'El evento y su fotografía se guardaron correctamente.'
          : 'Los datos del evento se guardaron correctamente.',
      );

      setEventModalVisible(false);
      setCapturedImage(null);
      await loadEvents(token);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No fue posible guardar el evento.',
      );
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = (event: EvendraEvent) => {
    if (!token) return;

    Alert.alert(
      'Eliminar evento',
      `¿Seguro que deseas eliminar "${event.title}"? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEvent(token, event.id);
              await loadEvents(token);
              Alert.alert('Evento eliminado', 'El evento se eliminó correctamente.');
            } catch (err) {
              Alert.alert(
                'No se pudo eliminar',
                err instanceof Error ? err.message : 'Inténtalo nuevamente.',
              );
            }
          },
        },
      ],
    );
  };

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Quieres salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          if (token) await logout(token).catch(() => undefined);
          setToken(null);
          setUser(null);
          setEvents([]);
          setEmail('');
          setPassword('');
          setSearch('');
          setCategory('Todos');
          setError('');
        },
      },
    ]);
  };

  const refreshEvents = async () => {
    if (!token) return;
    setRefreshing(true);
    await loadEvents(token);
    setRefreshing(false);
  };

  const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Fecha por confirmar';

    return new Intl.DateTimeFormat('es-CL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'America/Santiago',
    }).format(date);
  };

  const formatTime = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    return new Intl.DateTimeFormat('es-CL', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Santiago',
    }).format(date);
  };

  const formatPrice = (value: string) => {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) return 'Gratis';

    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const categoryIcon = (value: string): keyof typeof Ionicons.glyphMap => {
    const normalized = value.toLowerCase();

    if (normalized.includes('música') || normalized.includes('musica')) return 'musical-notes';
    if (normalized.includes('tecnología') || normalized.includes('tecnologia')) return 'laptop';
    if (normalized.includes('gastronomía') || normalized.includes('gastronomia')) return 'restaurant';
    if (normalized.includes('deporte')) return 'football';
    return 'calendar';
  };

  if (checkingSession) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.logoMark}>
          <Ionicons name="ticket" size={30} color="#FFFFFF" />
        </View>
        <Text style={styles.brandLoading}>evendra</Text>
        <ActivityIndicator color={COLORS.primary} size="large" />
        <Text style={styles.loadingText}>Preparando tu experiencia...</Text>
      </SafeAreaView>
    );
  }

  if (!token || !user) {
    return (
      <SafeAreaView style={styles.authScreen}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView
          style={styles.authKeyboard}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.authContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.authBrand}>
              <View style={styles.logoMark}>
                <Ionicons name="ticket" size={30} color="#FFFFFF" />
              </View>
              <Text style={styles.brandName}>evendra</Text>
              <Text style={styles.brandSubtitle}>Conecta con experiencias únicas</Text>
            </View>

            <View style={styles.authCard}>
              <Text style={styles.authTitle}>
                {authMode === 'login' ? '¡Qué bueno verte!' : 'Crea tu cuenta'}
              </Text>
              <Text style={styles.authDescription}>
                {authMode === 'login'
                  ? 'Inicia sesión para descubrir tus próximos eventos.'
                  : 'Regístrate y comienza a descubrir nuevas experiencias.'}
              </Text>

              {authMode === 'register' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Nombre</Text>
                  <View style={styles.inputWrapper}>
                    <Ionicons name="person-outline" size={19} color={COLORS.muted} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="Tu nombre"
                      placeholderTextColor="#A6A2B4"
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                      accessibilityLabel="Nombre"
                      returnKeyType="next"
                    />
                  </View>
                </View>
              )}

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Correo electrónico</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={19} color={COLORS.muted} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="nombre@correo.com"
                    placeholderTextColor="#A6A2B4"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    accessibilityLabel="Correo electrónico"
                    returnKeyType="next"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Contraseña</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={19} color={COLORS.muted} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Mínimo 8 caracteres"
                    placeholderTextColor="#A6A2B4"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    accessibilityLabel="Contraseña"
                    returnKeyType="done"
                    onSubmitEditing={handleAuthentication}
                  />
                </View>
              </View>

              <TouchableOpacity
          style={styles.createEventButton}
          onPress={openCreateEvent}
          accessibilityRole="button"
          accessibilityLabel="Crear un nuevo evento"
        >
          <Ionicons name="add-circle-outline" size={21} color="#FFFFFF" />
          <Text style={styles.createEventButtonText}>Crear evento</Text>
        </TouchableOpacity>

        {!!error && (
                <View style={styles.errorBox} accessibilityRole="alert">
                  <Ionicons name="alert-circle-outline" size={19} color={COLORS.danger} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.primaryButton, busy && styles.buttonDisabled]}
                onPress={handleAuthentication}
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel={authMode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
              >
                {busy ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.primaryButtonText}>
                      {authMode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
                    </Text>
                    <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
                  </>
                )}
              </TouchableOpacity>

              <View style={styles.authSwitch}>
                <Text style={styles.authSwitchText}>
                  {authMode === 'login' ? '¿Aún no tienes cuenta?' : '¿Ya tienes una cuenta?'}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setAuthMode(authMode === 'login' ? 'register' : 'login');
                    setError('');
                  }}
                  accessibilityRole="button"
                >
                  <Text style={styles.authSwitchLink}>
                    {authMode === 'login' ? ' Regístrate' : ' Inicia sesión'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.authFooter}>EVENDRA · Vive cada experiencia</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.homeContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshEvents}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.smallLogo}>
              <Ionicons name="ticket" size={19} color="#FFFFFF" />
            </View>
            <Text style={styles.brandName}>evendra</Text>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={handleLogout}
            accessibilityRole="button"
            accessibilityLabel={`Cuenta de ${user.name}. Toca para cerrar sesión`}
          >
            <Text style={styles.profileInitial}>
              {user.name.trim().charAt(0).toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.welcomeBlock}>
          <Text style={styles.greeting}>Hola, {user.name.split(' ')[0]} 👋</Text>
          <Text style={styles.heroTitle}>Encuentra tu próximo evento.</Text>
          <Text style={styles.heroSubtitle}>
            Descubre experiencias, comparte momentos y crea recuerdos.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={21} color={COLORS.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Busca eventos o lugares..."
            placeholderTextColor="#A6A2B4"
            value={search}
            onChangeText={setSearch}
            accessibilityLabel="Buscar eventos o lugares"
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearch('')}
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda"
            >
              <Ionicons name="close-circle" size={20} color={COLORS.muted} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Explora categorías</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {CATEGORIES.map((item) => {
            const selected = category === item;

            return (
              <TouchableOpacity
                key={item}
                style={[styles.categoryChip, selected && styles.categoryChipSelected]}
                onPress={() => setCategory(item)}
                accessibilityRole="button"
                accessibilityLabel={`Categoría ${item}`}
                accessibilityState={{ selected }}
              >
                <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.eventsHeading}>
          <View>
            <Text style={styles.sectionTitle}>Eventos para ti</Text>
            <Text style={styles.eventsSubtitle}>
              {filteredEvents.length} {filteredEvents.length === 1 ? 'evento disponible' : 'eventos disponibles'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={refreshEvents}
            accessibilityRole="button"
            accessibilityLabel="Actualizar eventos"
            style={styles.refreshButton}
          >
            <Ionicons name="refresh-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.createEventButton}
          onPress={openCreateEvent}
          accessibilityRole="button"
          accessibilityLabel="Crear un nuevo evento"
        >
          <Ionicons name="add-circle-outline" size={21} color="#FFFFFF" />
          <Text style={styles.createEventButtonText}>Crear evento</Text>
        </TouchableOpacity>

        {!!error && (
          <View style={styles.errorBox} accessibilityRole="alert">
            <Ionicons name="alert-circle-outline" size={19} color={COLORS.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {filteredEvents.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="calendar-outline" size={34} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No encontramos eventos</Text>
            <Text style={styles.emptyDescription}>
              Prueba con otra búsqueda o selecciona una categoría diferente.
            </Text>
            <TouchableOpacity
              onPress={() => {
                setSearch('');
                setCategory('Todos');
              }}
              style={styles.clearButton}
              accessibilityRole="button"
            >
              <Text style={styles.clearButtonText}>Ver todos los eventos</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.eventList}>
            {filteredEvents.map((event) => (
              <View
                key={event.id}
                style={styles.eventCard}
                accessible
                accessibilityLabel={`${event.title}. ${event.category}. ${formatDate(event.event_date)}. ${event.location}. ${formatPrice(event.price)}`}
              >
                <View style={styles.eventVisual}>
                  {event.image_path ? (
                    <Image
                      source={{ uri: getEventImageUrl(event.image_path) ?? undefined }}
                      style={{ width: '100%', height: '100%', position: 'absolute' }}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.eventVisualCircle}>
                      <Ionicons name={categoryIcon(event.category)} size={34} color="#FFFFFF" />
                    </View>
                  )}
                  <View style={styles.eventCategoryBadge}>
                    <Text style={styles.eventCategoryText}>{event.category}</Text>
                  </View>
                </View>

                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle}>{event.title}</Text>

                  {!!event.description && (
                    <Text style={styles.eventDescription} numberOfLines={2}>
                      {event.description}
                    </Text>
                  )}

                  <View style={styles.eventDetail}>
                    <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.eventDetailText}>
                      {formatDate(event.event_date)} · {formatTime(event.event_date)}
                    </Text>
                  </View>

                  <View style={styles.eventDetail}>
                    <Ionicons name="location-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.eventDetailText} numberOfLines={1}>
                      {event.location}
                    </Text>
                  </View>

                  {event.latitude != null && event.longitude != null && (
                    <View style={styles.eventDetail}>
                      <Ionicons name="navigate-outline" size={16} color={COLORS.primary} />
                      <Text style={styles.eventDetailText}>
                        GPS: {Number(event.latitude).toFixed(6)}, {Number(event.longitude).toFixed(6)}
                      </Text>
                    </View>
                  )}

                  <View style={styles.eventBottom}>
                    <Text style={styles.eventPrice}>{formatPrice(event.price)}</Text>
                    <Text style={styles.eventOrganizer}>
                      {event.user?.name ? `Por ${event.user.name}` : 'Evento Evendra'}
                    </Text>
                  </View>

                  {event.user_id === user.id && (
                    <View style={styles.eventActions}>
                      <TouchableOpacity
                        style={styles.editEventButton}
                        onPress={() => openEditEvent(event)}
                        accessibilityRole="button"
                        accessibilityLabel={`Editar ${event.title}`}
                      >
                        <Ionicons name="create-outline" size={17} color={COLORS.primary} />
                        <Text style={styles.editEventText}>Editar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteEventButton}
                        onPress={() => handleDeleteEvent(event)}
                        accessibilityRole="button"
                        accessibilityLabel={`Eliminar ${event.title}`}
                      >
                        <Ionicons name="trash-outline" size={17} color={COLORS.danger} />
                        <Text style={styles.deleteEventText}>Eliminar</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Hecho para vivir más experiencias.</Text>
          <Text style={styles.footerBrand}>EVENDRA</Text>
        </View>
      </ScrollView>
      <Modal
        visible={eventModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setEventModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.eventModal}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editingEvent ? 'Editar evento' : 'Crear evento'}
                </Text>
                <Text style={styles.modalSubtitle}>
                  Completa los datos de tu experiencia.
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setEventModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar formulario"
              >
                <Ionicons name="close-circle" size={28} color={COLORS.muted} />
              </TouchableOpacity>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.formLabel}>Título *</Text>
              <TextInput
                style={styles.formInput}
                value={eventTitle}
                onChangeText={setEventTitle}
                placeholder="Ej. Festival de música"
                maxLength={120}
                accessibilityLabel="Título del evento"
              />

              <Text style={styles.formLabel}>Descripción</Text>
              <TextInput
                style={[styles.formInput, styles.formMultiline]}
                value={eventDescription}
                onChangeText={setEventDescription}
                placeholder="Describe tu evento..."
                multiline
                numberOfLines={3}
                maxLength={1000}
                accessibilityLabel="Descripción del evento"
              />

              <Text style={styles.formLabel}>Categoría *</Text>
              <TextInput
                style={styles.formInput}
                value={eventCategory}
                onChangeText={setEventCategory}
                placeholder="Música, Tecnología, Deportes..."
                accessibilityLabel="Categoría del evento"
              />

              <Text style={styles.formLabel}>Fecha y hora *</Text>
              <TextInput
                style={styles.formInput}
                value={eventDate}
                onChangeText={setEventDate}
                placeholder="AAAA-MM-DDTHH:mm"
                accessibilityLabel="Fecha y hora del evento"
              />
              <Text style={styles.formHint}>
                Formato: año-mes-día T hora:minutos. Ejemplo: 2027-02-20T18:00
              </Text>

              <Text style={styles.formLabel}>Ubicación *</Text>
              <TextInput
                style={styles.formInput}
                value={eventLocation}
                onChangeText={setEventLocation}
                placeholder="Ciudad o dirección"
                accessibilityLabel="Ubicación del evento"
              />

              <Text style={styles.formLabel}>Precio en pesos chilenos</Text>
              <Text style={styles.formLabel}>Fotografía del evento</Text>
              <TouchableOpacity
                style={[styles.primaryButton, { marginBottom: 12 }]}
                onPress={openEventCamera}
                accessibilityRole="button"
              >
                <Text style={styles.primaryButtonText}>
                  {capturedImage ? 'Tomar otra fotografía' : 'Abrir cámara'}
                </Text>
              </TouchableOpacity>

              {capturedImage ? (
                <Image
                  source={{ uri: capturedImage }}
                  style={{ width: '100%', height: 180, borderRadius: 14, marginBottom: 14 }}
                  resizeMode="cover"
                />
              ) : editingEvent?.image_path ? (
                <Text style={styles.formHint}>El evento ya tiene una fotografía. Puedes tomar otra para reemplazarla.</Text>
              ) : (
                <Text style={styles.formHint}>Puedes agregar una fotografía del evento.</Text>
              )}

              <Text style={styles.formLabel}>Ubicación GPS</Text>
              <TouchableOpacity
                style={[styles.primaryButton, { marginBottom: 10 }]}
                onPress={captureEventLocation}
                disabled={gpsLoading}
                accessibilityRole="button"
              >
                {gpsLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>
                    {eventLatitude !== null ? 'Actualizar ubicación GPS' : 'Obtener ubicación GPS'}
                  </Text>
                )}
              </TouchableOpacity>

              {eventLatitude !== null && eventLongitude !== null && (
                <Text style={styles.formHint}>
                  Coordenadas: {eventLatitude.toFixed(6)}, {eventLongitude.toFixed(6)}
                </Text>
              )}

              <TextInput
                style={styles.formInput}
                value={eventPrice}
                onChangeText={setEventPrice}
                placeholder="0 para eventos gratuitos"
                keyboardType="decimal-pad"
                accessibilityLabel="Precio del evento"
              />

              <Text style={styles.formLabel}>Capacidad (opcional)</Text>
              <TextInput
                style={styles.formInput}
                value={eventCapacity}
                onChangeText={setEventCapacity}
                placeholder="Cantidad máxima de asistentes"
                keyboardType="number-pad"
                accessibilityLabel="Capacidad del evento"
              />

              {!!error && (
                <View style={styles.errorBox} accessibilityRole="alert">
                  <Ionicons name="alert-circle-outline" size={19} color={COLORS.danger} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.primaryButton, savingEvent && styles.buttonDisabled]}
                onPress={handleSaveEvent}
                disabled={savingEvent}
                accessibilityRole="button"
              >
                {savingEvent ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>
                    {editingEvent ? 'Guardar cambios' : 'Publicar evento'}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelModalButton}
                onPress={() => setEventModalVisible(false)}
                disabled={savingEvent}
                accessibilityRole="button"
              >
                <Text style={styles.cancelModalText}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
          <Modal
        visible={cameraVisible}
        animationType="slide"
        onRequestClose={() => setCameraVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: '#000000' }}>
          <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back" />
          <View style={{
            padding: 24,
            paddingBottom: 36,
            flexDirection: 'row',
            justifyContent: 'space-around',
            alignItems: 'center',
            backgroundColor: '#171717',
          }}>
            <TouchableOpacity onPress={() => setCameraVisible(false)}>
              <Text style={{ color: '#FFFFFF', fontSize: 16 }}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={takeEventPhoto}
              accessibilityRole="button"
              accessibilityLabel="Tomar fotografía"
              style={{
                width: 66,
                height: 66,
                borderRadius: 33,
                borderWidth: 5,
                borderColor: '#FFFFFF',
                backgroundColor: COLORS.primary,
              }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMark: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  brandLoading: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -1,
    marginBottom: 30,
  },
  loadingText: {
    color: COLORS.muted,
    marginTop: 14,
    fontSize: 14,
  },
  authScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  authKeyboard: {
    flex: 1,
  },
  authContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  authBrand: {
    alignItems: 'center',
    marginBottom: 30,
  },
  brandName: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.8,
  },
  brandSubtitle: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 5,
  },
  authCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 23,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  authTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 7,
  },
  authDescription: {
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 21,
    marginBottom: 25,
  },
  inputGroup: {
    marginBottom: 17,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  inputWrapper: {
    minHeight: 53,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FDFCFF',
  },
  textInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    paddingVertical: 12,
  },
  primaryButton: {
    minHeight: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 7,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  authSwitch: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 23,
  },
  authSwitchText: {
    color: COLORS.muted,
    fontSize: 13,
  },
  authSwitchLink: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 13,
  },
  authFooter: {
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 28,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    padding: 12,
    backgroundColor: '#FFF0F1',
    borderRadius: 11,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 13,
    lineHeight: 19,
  },
  homeContent: {
    paddingHorizontal: 21,
    paddingTop: 12,
    paddingBottom: 35,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 29,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  smallLogo: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: COLORS.softPurple,
    borderWidth: 1,
    borderColor: '#E1D9FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    color: COLORS.primaryDark,
    fontWeight: '800',
    fontSize: 17,
  },
  welcomeBlock: {
    marginBottom: 22,
  },
  greeting: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '700',
    marginBottom: 8,
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -1,
    color: COLORS.text,
    maxWidth: 310,
  },
  heroSubtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 9,
    maxWidth: 320,
  },
  searchBox: {
    height: 54,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 27,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 10,
  },
  sectionHeading: {
    marginBottom: 13,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.4,
  },
  categoryList: {
    gap: 9,
    paddingBottom: 27,
  },
  categoryChip: {
    paddingHorizontal: 17,
    minHeight: 39,
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
  eventsHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  eventsSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.softPurple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventList: {
    gap: 16,
  },
  eventCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 19,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  eventVisual: {
    height: 125,
    backgroundColor: '#8064D8',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  eventVisualCircle: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.17)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventCategoryBadge: {
    position: 'absolute',
    left: 13,
    top: 13,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  eventCategoryText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  eventInfo: {
    padding: 16,
  },
  eventTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 23,
    marginBottom: 7,
  },
  eventDescription: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 19,
    marginBottom: 10,
  },
  eventDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  eventDetailText: {
    color: COLORS.muted,
    fontSize: 12,
    flex: 1,
  },
  eventBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 14,
    paddingTop: 12,
  },
  eventPrice: {
    color: COLORS.success,
    fontWeight: '800',
    fontSize: 15,
  },
  eventOrganizer: {
    color: COLORS.muted,
    fontSize: 11,
    maxWidth: '55%',
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 25,
    marginTop: 3,
  },
  emptyIcon: {
    width: 70,
    height: 70,
    borderRadius: 23,
    backgroundColor: COLORS.softPurple,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 7,
  },
  emptyDescription: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
  },
  clearButton: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: COLORS.softPurple,
    marginTop: 17,
  },
  clearButtonText: {
    color: COLORS.primaryDark,
    fontWeight: '700',
    fontSize: 13,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 10,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  footerBrand: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 7,
  },
  createEventButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 20,
  },
  createEventButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  eventActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 13,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  editEventButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: COLORS.softPurple,
  },
  editEventText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  deleteEventButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#FCEDEF',
  },
  deleteEventText: {
    color: COLORS.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(25, 20, 45, 0.48)',
  },
  eventModal: {
    maxHeight: '92%',
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 22,
    paddingTop: 23,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },
  formLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
    marginTop: 12,
  },
  formInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    paddingHorizontal: 13,
    fontSize: 14,
  },
  formMultiline: {
    minHeight: 85,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  formHint: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  cancelModalButton: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 5,
  },
  cancelModalText: {
    color: COLORS.muted,
    fontWeight: '700',
    fontSize: 14,
  },});