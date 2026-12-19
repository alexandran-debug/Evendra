import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const categories = [
  { name: 'Todos', icon: 'apps-outline' as const },
  { name: 'M\u00fasica', icon: 'musical-notes-outline' as const },
  { name: 'Tecnolog\u00eda', icon: 'laptop-outline' as const },
  { name: 'Gastronom\u00eda', icon: 'restaurant-outline' as const },
  { name: 'Deportes', icon: 'football-outline' as const },
];

const events = [
  {
    id: 1,
    title: 'Festival de M\u00fasica Urbana',
    category: 'M\u00fasica',
    date: 'S\u00c1B, 26 DIC \u00b7 18:00',
    location: 'Parque Bicentenario, Santiago',
    price: '$12.000',
    color: '#E9DDFB',
    icon: 'musical-notes' as const,
    featured: true,
  },
  {
    id: 2,
    title: 'Encuentro de Innovaci\u00f3n Digital',
    category: 'Tecnolog\u00eda',
    date: 'DOM, 27 DIC \u00b7 10:00',
    location: 'Centro Cultural, Santiago',
    price: '$8.000',
    color: '#DDEBFF',
    icon: 'laptop' as const,
    featured: false,
  },
  {
    id: 3,
    title: 'Feria de Sabores Locales',
    category: 'Gastronom\u00eda',
    date: 'LUN, 28 DIC \u00b7 12:00',
    location: 'Barrio Italia, Santiago',
    price: 'Gratis',
    color: '#FCE8D9',
    icon: 'restaurant' as const,
    featured: false,
  },
];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('Inicio');

  const filteredEvents = events.filter((event) => {
    const matchesCategory =
      selectedCategory === 'Todos' || event.category === selectedCategory;
    const matchesSearch =
      String(event.title ?? '').toLowerCase().includes(search.toLowerCase()) ||
      String(event.location ?? '').toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.safeArea}>


      <View style={styles.header}>
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Ionicons name="ticket" size={22} color="#FFFFFF" />
          </View>
          <Text style={styles.brandName}>evendra</Text>
        </View>

        <TouchableOpacity
          style={styles.notificationButton}
          accessibilityRole="button"
          accessibilityLabel="Notificaciones"
        >
          <Ionicons name="notifications-outline" size={23} color="#292536" />
          <View style={styles.notificationDot} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.greeting}>
          <Text style={styles.eyebrow}>DESCUBRE EXPERIENCIAS</Text>
          <Text style={styles.heading}>Encuentra tu proximo evento.</Text>
          <Text style={styles.subtitle}>
            Momentos únicos comienzan con un buen plan.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={21} color="#8C8798" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar eventos o lugares..."
            placeholderTextColor="#A5A1AE"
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
              <Ionicons name="close-circle" size={20} color="#8C8798" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categorias</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((category) => {
            const active = selectedCategory === category.name;

            return (
              <TouchableOpacity
                key={category.name}
                style={[styles.category, active && styles.categoryActive]}
                onPress={() => setSelectedCategory(category.name)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Ionicons
                  name={category.icon}
                  size={17}
                  color={active ? '#FFFFFF' : '#716B7D'}
                />
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.categoryTextActive,
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Eventos destacados</Text>
            <Text style={styles.sectionCaption}>
              Planes que no te puedes perder
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              setSelectedCategory('Todos');
              setSearch('');
            }}
            accessibilityRole="button"
            accessibilityLabel="Ver todos los eventos"
        >
            <Text style={styles.seeAll}>Ver todos</Text>
          </TouchableOpacity>
        </View>

        {filteredEvents.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={34} color="#9992A8" />
            <Text style={styles.emptyTitle}>No encontramos eventos</Text>
            <Text style={styles.emptyText}>
              Prueba con otra búsqueda o categoría.
            </Text>
          </View>
        ) : (
          filteredEvents.map((event) => (
            <TouchableOpacity
              key={event.id}
              style={styles.eventCard}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={`${event.title}, ${event.date}, ${event.price}`}
            >
              <View style={[styles.eventArtwork, { backgroundColor: event.color }]}>
                <View style={styles.artworkCircle}>
                  <Ionicons name={event.icon} size={43} color="#51416F" />
                </View>
                <Text style={styles.artworkLabel}>EVENDRA</Text>
                {event.featured && (
                  <View style={styles.featuredBadge}>
                    <Ionicons name="star" size={11} color="#FFFFFF" />
                    <Text style={styles.featuredText}>DESTACADO</Text>
                  </View>
                )}
              </View>

              <View style={styles.eventInfo}>
                <Text style={styles.eventCategory}>{event.category.toUpperCase()}</Text>
                <Text style={styles.eventTitle}>{event.title}</Text>

                <View style={styles.eventDetail}>
                  <Ionicons name="calendar-outline" size={15} color="#817A90" />
                  <Text style={styles.detailText}>{event.date}</Text>
                </View>

                <View style={styles.eventDetail}>
                  <Ionicons name="location-outline" size={15} color="#817A90" />
                  <Text style={styles.detailText}>{event.location}</Text>
                </View>

                <View style={styles.eventFooter}>
                  <Text style={styles.eventPrice}>{event.price}</Text>
                  <View style={styles.arrowButton}>
                    <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}

        <View style={styles.bottomMessage}>
          <Ionicons name="sparkles-outline" size={17} color="#8870B4" />
          <Text style={styles.bottomMessageText}>
            Hay experiencias esperando por ti.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        {[
          { name: 'Inicio', icon: 'home' as const, inactive: 'home-outline' as const },
          { name: 'Explorar', icon: 'compass' as const, inactive: 'compass-outline' as const },
          { name: 'Crear', icon: 'add-circle' as const, inactive: 'add-circle-outline' as const },
          { name: 'Perfil', icon: 'person' as const, inactive: 'person-outline' as const },
        ].map((tab) => {
          const active = activeTab === tab.name;

          return (
            <TouchableOpacity
              key={tab.name}
              style={styles.navItem}
              onPress={() => setActiveTab(tab.name)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={tab.name}
            >
              <Ionicons
                name={active ? tab.icon : tab.inactive}
                size={23}
                color={active ? '#7854B5' : '#9691A1'}
              />
              <Text style={[styles.navText, active && styles.navTextActive]}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF9FC',
  },
  header: {
    height: 65,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  logo: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: '#7854B5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: '#292536',
  },
  notificationButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F0EDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E77D88',
    top: 9,
    right: 10,
    borderWidth: 1.5,
    borderColor: '#F0EDF5',
  },
  scrollContent: {
    paddingHorizontal: 21,
    paddingBottom: 25,
  },
  greeting: {
    marginTop: 17,
    marginBottom: 22,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    color: '#8B70B9',
    marginBottom: 9,
  },
  heading: {
    fontSize: 29,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.9,
    color: '#292536',
    maxWidth: 320,
  },
  subtitle: {
    fontSize: 13,
    color: '#898493',
    marginTop: 8,
    lineHeight: 19,
  },
  searchBox: {
    height: 53,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFECF3',
    marginBottom: 27,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#292536',
    marginLeft: 10,
    paddingVertical: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#302B3C',
    letterSpacing: -0.3,
  },
  sectionCaption: {
    fontSize: 12,
    color: '#96909F',
    marginTop: 4,
  },
  seeAll: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7854B5',
  },
  categoryList: {
    gap: 9,
    paddingBottom: 29,
  },
  category: {
    height: 40,
    paddingHorizontal: 13,
    borderRadius: 13,
    backgroundColor: '#F0EDF5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  categoryActive: {
    backgroundColor: '#7854B5',
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#716B7D',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  eventCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    overflow: 'hidden',
    marginBottom: 17,
    borderWidth: 1,
    borderColor: '#F0EDF3',
  },
  eventArtwork: {
    height: 145,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  artworkCircle: {
    width: 83,
    height: 83,
    borderRadius: 42,
    backgroundColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkLabel: {
    position: 'absolute',
    bottom: 11,
    right: 14,
    fontSize: 9,
    letterSpacing: 2,
    fontWeight: '800',
    color: '#66577C',
    opacity: 0.7,
  },
  featuredBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#7854B5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  featuredText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  eventInfo: {
    padding: 15,
  },
  eventCategory: {
    fontSize: 9,
    fontWeight: '800',
    color: '#8B70B9',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#302B3C',
    marginBottom: 11,
  },
  eventDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 7,
  },
  detailText: {
    fontSize: 11,
    color: '#898493',
    flexShrink: 1,
  },
  eventFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F1EEF4',
    marginTop: 7,
    paddingTop: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eventPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#302B3C',
  },
  arrowButton: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: '#7854B5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#302B3C',
    marginTop: 10,
  },
  emptyText: {
    fontSize: 12,
    color: '#898493',
    marginTop: 5,
    textAlign: 'center',
  },
  bottomMessage: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginTop: 5,
    marginBottom: 8,
  },
  bottomMessageText: {
    fontSize: 11,
    color: '#898493',
  },
  bottomNav: {
    minHeight: 67,
    paddingTop: 8,
    paddingBottom: 5,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0EDF3',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 48,
  },
  navText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9691A1',
  },
  navTextActive: {
    color: '#7854B5',
    fontWeight: '800',
  },
});