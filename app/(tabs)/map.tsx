import { API_CONFIG } from '@/config/api';
import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

// Type pour les services de santé
type HealthService = {
  id: string;
  name: string;
  type: string; // amenity type (clinic, doctors, hospital, pharmacy, dentist)
  latitude: number;
  longitude: number;
  address: string;
  phone?: string;
  hours?: string;
  isOpen: boolean;
  distance?: number;
  // Propriétés importantes de l'API OpenStreetMap
  healthcare?: string; // sous-type: doctor, hospital, clinic, etc.
  specialities?: string[]; // spécialités médicales
  operator?: string; // gestionnaire de l'établissement
  operatorType?: string; // public, private, ngo, religious, etc.
  operationalStatus?: string; // operational, non_operational, unknown
  beds?: number; // nombre de lits
  emergency?: boolean; // services d'urgence disponibles
  wheelchair?: boolean; // accessible PMR
  insurance?: string; // none, public, private, unknown
  equipment?: string[]; // ultrasound, x_ray, mri, etc.
  dispensing?: boolean; // délivrance médicaments (pharmacies)
  staffDoctors?: number; // nombre de médecins
  staffNurses?: number; // nombre d'infirmières
};

// Constantes
const API_BASE_URL = 'https://healthsites.io/api/v3/facilities/';
const CACHE_KEY_PREFIX = 'healthsites_cache_senegal';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 jours (données pays changent rarement)
const SENEGAL_CACHE_KEY = 'healthsites_senegal_full';

// Configuration des types d'amenities pour les filtres
const AMENITY_TYPES = [
  { value: 'hospital', label: 'Hôpital', icon: '🏥', color: '#FF6B6B' },
  { value: 'clinic', label: 'Clinique', icon: '🏥', color: '#45B7D1' },
  { value: 'pharmacy', label: 'Pharmacie', icon: '💊', color: '#4ECDC4' },
  { value: 'doctors', label: 'Médecin', icon: '👨‍⚕️', color: '#51CF66' },
  { value: 'dentist', label: 'Dentiste', icon: '🦷', color: '#1E40AF' },
] as const;

// Horaires par défaut selon le type d'établissement (normes Sénégal)
const DEFAULT_HOURS_BY_TYPE: Record<string, string> = {
  'hospital': '24h/24 - 7j/7',           // Hôpitaux : service continu
  'clinic': '8h-18h (Lun-Sam)',          // Cliniques : horaires bureau étendus
  'pharmacy': '8h-22h (Lun-Sam)',        // Pharmacies : ouverture longue
  'doctors': '9h-17h (Lun-Ven)',         // Cabinets médicaux : horaires bureau
  'dentist': '9h-18h (Lun-Ven)',         // Dentistes : horaires bureau
};

// Fonction pour calculer la distance entre deux coordonnées (formule Haversine)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Rayon de la Terre en km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function MapScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [healthServices, setHealthServices] = useState<HealthService[]>([]);
  const [selectedService, setSelectedService] = useState<HealthService | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);

  // États pour la recherche et les filtres
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  // Services de santé simulés (en pratique, on utiliserait une API)
  const mockHealthServices: HealthService[] = [
    {
      id: '1',
      name: 'Hôpital Principal de Dakar',
      type: 'hospital',
      latitude: 14.7167,
      longitude: -17.4677,
      address: 'Route de Ouakam, Dakar',
      phone: '+221 33 839 50 50',
      rating: 4.5,
      hours: '24h/24 - 7j/7',
      isOpen: true
    },
    {
      id: '2',
      name: 'Pharmacie de la Médina',
      type: 'pharmacy',
      latitude: 14.7247,
      longitude: -17.4557,
      address: 'Rue de la Médina, Dakar',
      phone: '+221 33 823 45 67',
      rating: 4.2,
      hours: '8h-20h (Lun-Sam)',
      isOpen: true
    },
    {
      id: '3',
      name: 'Clinique du Plateau',
      type: 'clinic',
      latitude: 14.7215,
      longitude: -17.4577,
      address: 'Avenue Georges Bush, Dakar',
      phone: '+221 33 889 12 34',
      rating: 4.0,
      hours: '7h-19h (Lun-Ven)',
      isOpen: true
    },
    {
      id: '4',
      name: 'Centre Hospitalier Universitaire',
      type: 'hospital',
      latitude: 14.7187,
      longitude: -17.4617,
      address: 'Route de Fann, Dakar',
      phone: '+221 33 869 27 89',
      rating: 4.7,
      hours: '24h/24 - 7j/7',
      isOpen: true
    },
    {
      id: '5',
      name: 'Pharmacie Centrale',
      type: 'pharmacy',
      latitude: 14.7227,
      longitude: -17.4597,
      address: 'Avenue Léopold Sédar Senghor, Dakar',
      phone: '+221 33 825 67 89',
      rating: 4.1,
      hours: '8h30-21h (Lun-Sam)',
      isOpen: true
    }
  ];

  // Fonction pour vider le cache
  const clearCache = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      // Supprimer l'ancien cache (par position) et le nouveau (pays entier)
      const cacheKeys = keys.filter(key =>
        key.startsWith(CACHE_KEY_PREFIX) ||
        key.startsWith('healthsites_cache') ||
        key === SENEGAL_CACHE_KEY
      );
      if (cacheKeys.length > 0) {
        await AsyncStorage.multiRemove(cacheKeys);
        console.log('🗑️ Cache vidé:', cacheKeys.length, 'entrées supprimées');
      }
    } catch (error) {
      console.error('Erreur lors du vidage du cache:', error);
    }
  };

  // Charger les établissements de santé
  const loadHealthFacilities = useCallback(async (userLocation: Location.LocationObject, forceRefresh: boolean = false) => {
    // Empêcher les appels multiples simultanés
    if (isFetching) {
      console.log('⏳ Chargement déjà en cours, appel ignoré');
      return;
    }

    setIsFetching(true);
    setLoading(true);
    setErrorMsg(null);

    console.log('🔄 Début du chargement des établissements...');

    // Vider le cache si demandé
    if (forceRefresh) {
      await clearCache();
    }

    try {
      const services = await fetchHealthFacilities(
        userLocation.coords.latitude,
        userLocation.coords.longitude,
        forceRefresh
      );

      if (services.length === 0) {
        console.log('⚠️ Aucun établissement trouvé, utilisation des données de démonstration');
        setErrorMsg('Aucun établissement trouvé dans un rayon de 10 km. Affichage des données de démonstration.');
        setHealthServices(mockHealthServices);
      } else {
        console.log('✅ Chargement réussi:', services.length, 'établissements');
        console.log('📍 Premier établissement:', {
          name: services[0]?.name,
          lat: services[0]?.latitude,
          lon: services[0]?.longitude,
          distance: services[0]?.distance
        });
        setHealthServices(services);
        setErrorMsg(null);
      }
    } catch (error: any) {
      console.error('❌ Erreur chargement établissements:', error?.message || error);
      // Fallback vers données mockées en cas d'erreur
      const errorMessage = error?.message || 'Erreur inconnue';
      setErrorMsg(`Impossible de charger les données: ${errorMessage}. Affichage des données de démonstration.`);
      setHealthServices(mockHealthServices);
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  }, [isFetching, fetchHealthFacilities]);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      console.log('🚀 Initialisation de MapScreen...');

      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (isMounted) {
          setErrorMsg('Permission d\'accès à la localisation refusée');
        }
        return;
      }

      let currentLocation = await Location.getCurrentPositionAsync({});

      // Coordonnées de Dakar
      const DAKAR_COORDS = {
        latitude: 14.7167,
        longitude: -17.4677
      };

      // Coordonnées par défaut du simulateur iOS (Apple HQ)
      const APPLE_HQ_COORDS = {
        latitude: 37.7858,
        longitude: -122.4064
      };

      // Vérifier si on est sur le simulateur (proche de Apple HQ)
      const isSimulatorLocation =
        Math.abs(currentLocation.coords.latitude - APPLE_HQ_COORDS.latitude) < 0.1 &&
        Math.abs(currentLocation.coords.longitude - APPLE_HQ_COORDS.longitude) < 0.1;

      if (isSimulatorLocation) {
        console.log('📍 Simulation détectée: Utilisation de la position de Dakar');
        currentLocation = {
          ...currentLocation,
          coords: {
            ...currentLocation.coords,
            latitude: DAKAR_COORDS.latitude,
            longitude: DAKAR_COORDS.longitude
          }
        };
      }

      if (isMounted) {
        console.log('📍 Position obtenue:', currentLocation.coords.latitude, currentLocation.coords.longitude);
        setLocation(currentLocation);

        // Charger les établissements (forcer le refresh pour vider l'ancien cache)
        await loadHealthFacilities(currentLocation, true);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  // Icônes pour les 5 types d'amenity valides selon OpenStreetMap
  const getMarkerIcon = useCallback((type: string) => {
    switch (type.toLowerCase()) {
      case 'hospital':
        return '🏥';
      case 'clinic':
        return '🏥';
      case 'pharmacy':
        return '💊';
      case 'doctors':
        return '👨‍⚕️';
      case 'dentist':
        return '🦷';
      default:
        return '📍';
    }
  }, []);

  const getServiceColor = useCallback((type: string) => {
    switch (type.toLowerCase()) {
      case 'hospital':
        return '#FF6B6B'; // Rouge
      case 'clinic':
        return '#45B7D1'; // Bleu clair
      case 'pharmacy':
        return '#4ECDC4'; // Turquoise
      case 'doctors':
        return '#51CF66'; // Vert
      case 'dentist':
        return '#1E40AF'; // Bleu foncé
      default:
        return Colors.primary;
    }
  }, []);

  // Fonction helper pour obtenir les horaires à afficher
  const getDisplayHours = useCallback((hours: string | undefined, type: string): string => {
    if (hours && hours.trim()) {
      return hours;
    }
    return DEFAULT_HOURS_BY_TYPE[type] || 'Horaires non disponibles';
  }, []);

  // Fonctions de cache pour tout le Sénégal
  const loadFromCache = async (): Promise<HealthService[] | null> => {
    try {
      const cached = await AsyncStorage.getItem(SENEGAL_CACHE_KEY);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        const age = Date.now() - timestamp;

        // Vérifier si le cache est encore valide (7 jours)
        if (age < CACHE_TTL) {
          return data;
        }
      }
      return null;
    } catch (error) {
      console.error('Erreur de lecture du cache:', error);
      return null;
    }
  };

  const saveToCache = async (data: HealthService[]) => {
    try {
      const cacheData = {
        data,
        timestamp: Date.now()
      };
      await AsyncStorage.setItem(SENEGAL_CACHE_KEY, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Erreur de sauvegarde du cache:', error);
    }
  };

  // Fonction récursive pour charger les pages de l'API avec paramètre page (limitée à 2 pages)
  const fetchAllPages = async (baseUrl: string, page: number = 1, allFeatures: any[] = [], maxPages: number = 2): Promise<any[]> => {
    // Limiter à maxPages pour éviter d'épuiser la limite de 50 requêtes/jour
    if (page > maxPages) {
      console.log(`✅ Chargement limité à ${maxPages} pages: ${allFeatures.length} établissements au total`);
      setLoadingProgress(0);
      return allFeatures;
    }

    // Construire l'URL avec le paramètre page
    const url = `${baseUrl}&page=${page}`;
    console.log(`🌐 Chargement page ${page}/${maxPages}: ${url}`);

    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Erreur API: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    // Vérifier la structure
    if (!data || !data.features || !Array.isArray(data.features)) {
      throw new Error('Format de réponse invalide');
    }

    console.log(`📦 Page ${page}: ${data.features.length} établissements récupérés`);

    // Si la page est vide, on a fini
    if (data.features.length === 0) {
      console.log(`✅ Chargement complet: ${allFeatures.length} établissements au total`);
      setLoadingProgress(0);
      return allFeatures;
    }

    // Accumuler les features
    const newFeatures = [...allFeatures, ...data.features];
    console.log(`📊 Total accumulé: ${newFeatures.length} établissements`);

    // Mettre à jour la progression
    const estimatedProgress = Math.round((page / maxPages) * 95); // Max 95% pendant le chargement
    setLoadingProgress(estimatedProgress);

    // Continuer avec la page suivante
    return fetchAllPages(baseUrl, page + 1, newFeatures, maxPages);
  };

  // Fonction pour récupérer les établissements depuis l'API
  const fetchHealthFacilities = useCallback(async (userLat: number, userLon: number, skipCache: boolean = false): Promise<HealthService[]> => {
    try {
      // Vérifier le cache d'abord (sauf si skipCache est true)
      if (!skipCache) {
        const cached = await loadFromCache();
        if (cached && cached.length > 0) {
          console.log('✅ Données chargées depuis le cache:', cached.length, 'établissements');

          // Calculer les distances par rapport à la position actuelle
          const servicesWithDistance = cached.map(service => ({
            ...service,
            distance: parseFloat(calculateDistance(userLat, userLon, service.latitude, service.longitude).toFixed(2))
          })).sort((a, b) => (a.distance || 0) - (b.distance || 0));

          return servicesWithDistance;
        }
      } else {
        console.log('⚠️ Cache ignoré (forceRefresh activé)');
      }

      // Vérifier que le token API est configuré
      if (!API_CONFIG.HEALTHSITES_TOKEN || API_CONFIG.HEALTHSITES_TOKEN === 'YOUR_API_TOKEN_HERE') {
        throw new Error('Token API non configuré. Modifiez config/api.ts avec votre token de https://healthsites.io/enrollment/form');
      }

      // Appel API v3 avec pagination - Charger les 2 premières pages (limite de 50 requêtes/jour)
      const baseUrl = `${API_BASE_URL}?country=Senegal&output=geojson&api-key=${API_CONFIG.HEALTHSITES_TOKEN}`;
      console.log('🌐 Appel API v3 avec pagination (2 premières pages)');

      // Charger les 2 premières pages récursivement (limitées pour économiser les requêtes API)
      const allFeatures = await fetchAllPages(baseUrl);

      if (allFeatures.length === 0) {
        console.log('Aucun établissement trouvé');
        return [];
      }

      console.log(`✅ ${allFeatures.length} établissements chargés au total`);

      // Transformer les données API en format HealthService
      const services: HealthService[] = allFeatures
        .filter((feature: any) => {
          // Filtrer les features invalides et ne garder que les Points
          if (feature?.geometry?.type === 'Point') {
            return feature.geometry.coordinates &&
              Array.isArray(feature.geometry.coordinates) &&
              feature.geometry.coordinates.length === 2;
          }
          // Pour les Polygons, utiliser le centroid
          if (feature?.geometry?.type === 'Polygon' && feature?.properties?.centroid) {
            return feature.properties.centroid.coordinates &&
              Array.isArray(feature.properties.centroid.coordinates) &&
              feature.properties.centroid.coordinates.length === 2;
          }
          return false;
        })
        .map((feature: any, index: number) => {
          // Extraire les coordonnées (Point ou centroid pour Polygon)
          let longitude, latitude;
          if (feature.geometry.type === 'Point') {
            [longitude, latitude] = feature.geometry.coordinates;
          } else {
            [longitude, latitude] = feature.properties.centroid.coordinates;
          }

          const distance = calculateDistance(userLat, userLon, latitude, longitude);

          // Les données sont souvent directement dans properties, pas dans attributes
          const props = feature.properties || {};
          const attrs = props.attributes || props;

          // Extraction intelligente du nom
          const name = attrs.name || attrs['name:fr'] || attrs['name:en'] || 'Établissement de santé';

          // Extraction intelligente de l'adresse
          let address = attrs.addr_full || attrs['addr:full'];
          if (!address) {
            const street = attrs['addr:street'] || attrs.street;
            const city = attrs['addr:city'] || attrs.city;
            if (street && city) address = `${street}, ${city}`;
            else if (street) address = street;
            else if (city) address = city;
            else address = 'Adresse non disponible';
          }

          // Normalisation du type (amenity)
          let rawType = (attrs.amenity || attrs.type || 'unknown').toLowerCase();
          let type = rawType;

          // Mapping intelligent des types
          if (rawType.includes('hospital') || rawType.includes('hôpital')) {
            type = 'hospital';
          } else if (rawType.includes('pharmacy') || rawType.includes('pharmacie')) {
            type = 'pharmacy';
          } else if (rawType.includes('clinic') || rawType.includes('clinique')) {
            type = 'clinic';
          } else if (rawType.includes('doctor') || rawType.includes('médecin')) {
            type = 'doctors';
          } else if (rawType.includes('dentist') || rawType.includes('dentiste')) {
            type = 'dentist';
          }

          // Correction pour les cliniques souvent tagguées comme doctors
          if (type === 'doctors' && (name.toLowerCase().includes('clinique') || name.toLowerCase().includes('polyclinique'))) {
            type = 'clinic';
          }

          const service: HealthService = {
            id: attrs.uuid || props.uuid || feature.id || Math.random().toString(),
            name: name,
            type: type,
            latitude,
            longitude,
            address: address,
            phone: attrs.contact_number || attrs.phone || attrs['contact:phone'],
            hours: attrs.opening_hours || attrs['opening_hours'],
            isOpen: attrs.operational_status === 'operational',
            distance: parseFloat(distance.toFixed(2)),
            // Propriétés enrichies
            healthcare: attrs.healthcare,
            specialities: attrs['healthcare:speciality'] ? attrs['healthcare:speciality'].split(';').map((s: string) => s.trim()) : undefined,
            operator: attrs.operator,
            operatorType: attrs['operator:type'],
            operationalStatus: attrs.operational_status,
            beds: attrs.beds ? parseInt(attrs.beds) : undefined,
            emergency: attrs.emergency === 'yes',
            wheelchair: attrs.wheelchair === 'yes',
            insurance: attrs['insurance:health'],
            equipment: attrs['healthcare:equipment'] ? attrs['healthcare:equipment'].split(';').map((e: string) => e.trim()) : undefined,
            dispensing: attrs.dispensing === 'yes',
            staffDoctors: attrs['staff_count:doctors'] ? parseInt(attrs['staff_count:doctors']) : undefined,
            staffNurses: attrs['staff_count:nurses'] ? parseInt(attrs['staff_count:nurses']) : undefined,
          };

          // Log des 3 premiers services pour debug
          if (index < 3) {
            console.log(`🏥 Service ${index + 1}:`, {
              name: service.name,
              type: service.type,
              lat: service.latitude,
              lon: service.longitude,
              distance: service.distance,
              rawType: attrs.amenity
            });
          }

          return service;
        });

      // Trier par distance
      services.sort((a, b) => (a.distance || 0) - (b.distance || 0));

      console.log(`${services.length} services valides après filtrage`);

      // Sauvegarder en cache seulement si on a des résultats
      if (services.length > 0) {
        await saveToCache(services);
      }

      return services;
    } catch (error: any) {
      console.error('❌ Erreur lors de la récupération des établissements:', error?.message || error);
      throw error;
    }
  }, []);

  // Fonction pour basculer un filtre amenity
  const toggleAmenityFilter = (amenity: string) => {
    setSelectedAmenities(prev => {
      if (prev.includes(amenity)) {
        return prev.filter(a => a !== amenity);
      } else {
        return [...prev, amenity];
      }
    });
  };

  // Filtrage des services selon la recherche et les amenities sélectionnés
  const filteredServices = useMemo(() => {
    let filtered = healthServices;

    // Filtre par recherche (nom ou adresse)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(service =>
        service.name.toLowerCase().includes(query) ||
        service.address.toLowerCase().includes(query)
      );
    }

    // Filtre par amenities
    if (selectedAmenities.length > 0) {
      filtered = filtered.filter(service =>
        selectedAmenities.includes(service.type)
      );
    }

    console.log('🗺️ Services filtrés:', filtered.length, '/', healthServices.length);
    return filtered;
  }, [healthServices, searchQuery, selectedAmenities]);

  const handleServicePress = (service: HealthService) => {
    setSelectedService(service);
  };

  const handleCallService = (phone?: string) => {
    if (phone) {
      Alert.alert(
        'Appeler',
        `Voulez-vous appeler ${selectedService?.name} ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Appeler', onPress: () => console.log('Appeler:', phone) }
        ]
      );
    }
  };

  // Composant de remplacement pour le web
  const WebMapPlaceholder = () => (
    <View style={styles.mapContainer}>
      <View style={styles.webMapPlaceholder}>
        <Ionicons name="map" size={60} color={Colors.primary} />
        <Text style={styles.webMapText}>Carte disponible sur mobile</Text>
        <Text style={styles.webMapSubtext}>
          La carte interactive est disponible sur les applications iOS et Android
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Services de Santé</Text>
      </View>

      {/* Affichage des erreurs/warnings */}
      {errorMsg && (
        <View style={styles.errorBanner}>
          <Ionicons name="warning" size={20} color="#F59E0B" />
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      )}

      {/* Indicateur de progression du chargement */}
      {loadingProgress > 0 && loadingProgress < 100 && (
        <View style={styles.loadingBanner}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={styles.loadingText}>
            Chargement des établissements... {loadingProgress}%
          </Text>
        </View>
      )}

      {/* Barre de recherche et filtres */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un établissement..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#999"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filtres d'amenities */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContainer}
        >
          {AMENITY_TYPES.map((amenity) => {
            const isSelected = selectedAmenities.includes(amenity.value);
            return (
              <TouchableOpacity
                key={amenity.value}
                style={[
                  styles.filterChip,
                  isSelected && {
                    backgroundColor: amenity.color,
                    borderColor: amenity.color,
                  }
                ]}
                onPress={() => toggleAmenityFilter(amenity.value)}
              >
                <Text style={styles.filterIcon}>{amenity.icon}</Text>
                <Text style={[
                  styles.filterLabel,
                  isSelected && styles.filterLabelSelected
                ]}>
                  {amenity.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Compteur de résultats */}
        {(searchQuery || selectedAmenities.length > 0) && (
          <View style={styles.resultsCounter}>
            <Text style={styles.resultsCounterText}>
              {filteredServices.length} établissement{filteredServices.length > 1 ? 's' : ''} trouvé{filteredServices.length > 1 ? 's' : ''}
            </Text>
            {(searchQuery || selectedAmenities.length > 0) && (
              <TouchableOpacity
                onPress={() => {
                  setSearchQuery('');
                  setSelectedAmenities([]);
                }}
                style={styles.clearFiltersButton}
              >
                <Text style={styles.clearFiltersText}>Réinitialiser</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {location ? (
        Platform.OS === 'web' ? (
          <WebMapPlaceholder />
        ) : MapView ? (
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              provider={PROVIDER_GOOGLE}
              initialRegion={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
              showsUserLocation={true}
              showsMyLocationButton={true}
            >
              {healthServices.map((service) => (
                <Marker
                  key={service.id}
                  coordinate={{
                    latitude: service.latitude,
                    longitude: service.longitude,
                  }}
                  title={service.name}
                  description={service.address}
                  onPress={() => handleServicePress(service)}
                >
                  <View style={[styles.markerContainer, { backgroundColor: getServiceColor(service.type) }]}>
                    <Text style={styles.markerText}>{getMarkerIcon(service.type)}</Text>
                  </View>
                </Marker>
              ))}
            </MapView>
          </View>
        ) : (
          <WebMapPlaceholder />
        )
      ) : (
        <View style={styles.loadingContainer}>
          <Ionicons name="location" size={60} color={Colors.primary} />
          <Text style={styles.fullScreenLoadingText}>
            {errorMsg || 'Chargement de votre position...'}
          </Text>
        </View>
      )}

      {/* Liste des services à proximité */}
      <View style={styles.servicesList}>
        <Text style={styles.servicesTitle}>Services à proximité</Text>
        {healthServices.slice(0, 2).map((service) => (
          <TouchableOpacity
            key={service.id}
            style={styles.serviceCard}
            onPress={() => handleServicePress(service)}
          >
            <View style={styles.serviceIcon}>
              <Text style={styles.serviceIconText}>{getMarkerIcon(service.type)}</Text>
            </View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.serviceAddress}>{service.address}</Text>
              <View style={styles.serviceDetails}>
                {service.distance !== undefined && (
                  <View style={styles.distanceContainer}>
                    <Ionicons name="navigate" size={12} color={Colors.primary} />
                    <Text style={styles.distanceText}>{service.distance} km</Text>
                  </View>
                )}
                <View style={styles.hoursContainer}>
                  <Ionicons name="time-outline" size={12} color="#666" />
                  <Text style={styles.hoursText}>{getDisplayHours(service.hours, service.type)}</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity
              style={styles.callButton}
              onPress={() => handleCallService(service.phone)}
            >
              <Ionicons name="call" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>

      {/* Modal de détails du service */}
      {selectedService && (
        <View style={styles.modal}>
          <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedService.name}</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setSelectedService(null)}
                >
                  <Ionicons name="close" size={24} color={Colors.text} />
                </TouchableOpacity>
              </View>

              {/* Adresse */}
              <Text style={styles.modalAddress}>{selectedService.address}</Text>

              {/* Statut et type */}
              <View style={styles.modalRow}>
                <View style={styles.modalBadge}>
                  <Text style={styles.modalBadgeText}>
                    {selectedService.type.charAt(0).toUpperCase() + selectedService.type.slice(1)}
                  </Text>
                </View>
                {selectedService.operatorType && (
                  <View style={[styles.modalBadge, { backgroundColor: '#E0E7FF' }]}>
                    <Text style={[styles.modalBadgeText, { color: '#4338CA' }]}>
                      {selectedService.operatorType === 'public' ? 'Public' :
                        selectedService.operatorType === 'private' ? 'Privé' :
                          selectedService.operatorType === 'ngo' ? 'ONG' :
                            selectedService.operatorType}
                    </Text>
                  </View>
                )}
                {selectedService.emergency && (
                  <View style={[styles.modalBadge, { backgroundColor: '#FEE2E2' }]}>
                    <Ionicons name="medical" size={12} color="#DC2626" />
                    <Text style={[styles.modalBadgeText, { color: '#DC2626', marginLeft: 4 }]}>
                      Urgences
                    </Text>
                  </View>
                )}
              </View>

              {/* Distance et horaires */}
              <View style={styles.modalDetails}>
                {selectedService.distance !== undefined && (
                  <View style={styles.modalDistanceContainer}>
                    <Ionicons name="navigate" size={16} color={Colors.primary} />
                    <Text style={styles.modalDistanceText}>{selectedService.distance} km</Text>
                  </View>
                )}
                <View style={styles.modalHoursContainer}>
                  <Ionicons name="time-outline" size={16} color="#666" />
                  <Text style={styles.modalHoursText}>{getDisplayHours(selectedService.hours, selectedService.type)}</Text>
                </View>
              </View>

              {/* Opérateur */}
              {selectedService.operator && (
                <View style={styles.modalInfoRow}>
                  <Ionicons name="business-outline" size={16} color="#666" />
                  <Text style={styles.modalInfoText}>Opérateur: {selectedService.operator}</Text>
                </View>
              )}

              {/* Capacité (lits) */}
              {selectedService.beds && selectedService.beds > 0 && (
                <View style={styles.modalInfoRow}>
                  <Ionicons name="bed-outline" size={16} color="#666" />
                  <Text style={styles.modalInfoText}>{selectedService.beds} lits</Text>
                </View>
              )}

              {/* Personnel */}
              {((selectedService.staffDoctors && selectedService.staffDoctors > 0) ||
                (selectedService.staffNurses && selectedService.staffNurses > 0)) && (
                  <View style={styles.modalInfoRow}>
                    <Ionicons name="people-outline" size={16} color="#666" />
                    <Text style={styles.modalInfoText}>
                      Personnel: {selectedService.staffDoctors ? `${selectedService.staffDoctors} médecins` : ''}
                      {selectedService.staffDoctors && selectedService.staffNurses ? ', ' : ''}
                      {selectedService.staffNurses ? `${selectedService.staffNurses} infirmiers` : ''}
                    </Text>
                  </View>
                )}

              {/* Spécialités */}
              {selectedService.specialities && selectedService.specialities.length > 0 && (
                <View style={styles.modalInfoRow}>
                  <Ionicons name="medical-outline" size={16} color="#666" />
                  <Text style={styles.modalInfoText}>
                    Spécialités: {selectedService.specialities.join(', ')}
                  </Text>
                </View>
              )}

              {/* Équipements */}
              {selectedService.equipment && selectedService.equipment.length > 0 && (
                <View style={styles.modalInfoRow}>
                  <Ionicons name="construct-outline" size={16} color="#666" />
                  <Text style={styles.modalInfoText}>
                    Équipements: {selectedService.equipment.join(', ')}
                  </Text>
                </View>
              )}

              {/* Assurance */}
              {selectedService.insurance && selectedService.insurance !== 'unknown' && (
                <View style={styles.modalInfoRow}>
                  <Ionicons name="card-outline" size={16} color="#666" />
                  <Text style={styles.modalInfoText}>
                    Assurance: {selectedService.insurance === 'public' ? 'Publique' :
                      selectedService.insurance === 'private' ? 'Privée' :
                        selectedService.insurance === 'none' ? 'Non acceptée' :
                          selectedService.insurance}
                  </Text>
                </View>
              )}

              {/* Accessibilité et délivrance */}
              <View style={styles.modalRow}>
                {selectedService.wheelchair && (
                  <View style={styles.modalIconBadge}>
                    <Ionicons name="accessibility" size={16} color="#059669" />
                    <Text style={styles.modalIconBadgeText}>Accessible PMR</Text>
                  </View>
                )}
                {selectedService.dispensing && (
                  <View style={styles.modalIconBadge}>
                    <Ionicons name="medkit" size={16} color="#059669" />
                    <Text style={styles.modalIconBadgeText}>Délivrance médicaments</Text>
                  </View>
                )}
              </View>

              {/* Bouton d'appel */}
              {selectedService.phone && (
                <TouchableOpacity
                  style={styles.modalCallButton}
                  onPress={() => handleCallService(selectedService.phone)}
                >
                  <Ionicons name="call" size={20} color={Colors.white} />
                  <Text style={styles.modalCallText}>Appeler</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  header: {
    width: '100%',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 48,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  errorBanner: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  errorText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18,
  },
  loadingBanner: {
    backgroundColor: '#E0F2FE',
    padding: 12,
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  loadingText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: '#0369A1',
    lineHeight: 18,
    fontWeight: '600',
  },
  searchContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: '#333',
  },
  filtersScroll: {
    marginBottom: 10,
  },
  filtersContainer: {
    gap: 8,
    paddingRight: 15,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  filterIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  filterLabelSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  resultsCounter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  resultsCounterText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  clearFiltersButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  clearFiltersText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    color: Colors.text,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.secondary,
    marginBottom: 30,
    textAlign: 'center',
  },
  mapContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    borderRadius: 15,
  },
  mapPlaceholderText: {
    marginTop: 20,
    fontSize: 16,
    color: Colors.secondary,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    borderRadius: 15,
  },
  fullScreenLoadingText: {
    marginTop: 20,
    fontSize: 16,
    color: Colors.secondary,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  markerContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  markerText: {
    fontSize: 24,
  },
  clusterContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  clusterText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  servicesList: {
    padding: 15,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  servicesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#000',
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  serviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  serviceIconText: {
    fontSize: 20,
    color: Colors.white,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  serviceAddress: {
    fontSize: 14,
    color: '#000',
    marginTop: 2,
  },
  serviceDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  hoursContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  hoursText: {
    fontSize: 12,
    color: '#333',
    marginLeft: 5,
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0f2fe',
    borderRadius: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginRight: 10,
  },
  distanceText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 15,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.primary,
    marginLeft: 5,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingOverlayText: {
    marginTop: 10,
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
  callButton: {
    padding: 10,
  },
  modal: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '70%',
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalScroll: {
    maxHeight: '100%',
  },
  modalContent: {
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    flex: 1,
    textAlign: 'center',
  },
  closeButton: {
    padding: 5,
  },
  modalAddress: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
    lineHeight: 22,
  },
  modalDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 15,
  },
  modalHoursContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  modalHoursText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 5,
  },
  modalDistanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0f2fe',
    borderRadius: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  modalDistanceText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  modalRatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  modalRatingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.primary,
    marginLeft: 5,
  },
  modalCallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  modalCallText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  webMapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.secondary,
    borderRadius: 15,
    padding: 20,
  },
  webMapText: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
  },
  webMapSubtext: {
    marginTop: 10,
    fontSize: 14,
    color: Colors.secondary,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  modalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 10,
  },
  modalBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0369A1',
  },
  modalInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 6,
    paddingHorizontal: 4,
  },
  modalInfoText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
  modalIconBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
  },
  modalIconBadgeText: {
    fontSize: 12,
    color: '#059669',
    marginLeft: 4,
    fontWeight: '500',
  },
});
