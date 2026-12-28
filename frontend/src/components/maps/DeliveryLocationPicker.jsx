import { useEffect, useRef, useState } from 'react';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 };
const MAPS_CALLBACK = '__novaCartGoogleMapsReady';
let mapsLoaderPromise;

function loadGoogleMaps() {
  const existingMaps = window.google?.maps;
  if (existingMaps?.importLibrary) return Promise.resolve(existingMaps);

  if (!mapsLoaderPromise) {
    mapsLoaderPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const params = new URLSearchParams({
        key: GOOGLE_MAPS_API_KEY,
        v: 'weekly',
        loading: 'async',
        callback: MAPS_CALLBACK,
      });
      let timeoutId;

      const cleanup = () => {
        window.clearTimeout(timeoutId);
        delete window[MAPS_CALLBACK];
      };

      window[MAPS_CALLBACK] = () => {
        cleanup();
        const maps = window.google?.maps;
        if (typeof maps?.importLibrary !== 'function') {
          reject(new Error('Google Maps loaded without its library loader. Please refresh and try again.'));
          return;
        }
        resolve(maps);
      };

      script.async = true;
      script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
      script.onerror = () => {
        cleanup();
        reject(new Error('Google Maps could not be loaded. Check the API key, website restrictions and enabled APIs.'));
      };

      timeoutId = window.setTimeout(() => {
        cleanup();
        reject(new Error('Google Maps took too long to load. Please refresh and try again.'));
      }, 20000);

      document.head.appendChild(script);
    }).catch((error) => {
      mapsLoaderPromise = null;
      throw error;
    });
  }

  return mapsLoaderPromise;
}

function componentName(components = [], type) {
  const component = components.find((item) => item.types?.includes(type));
  return component?.longText || component?.long_name || '';
}

function getAddressParts(place) {
  const components = place.addressComponents || [];
  const streetParts = [
    componentName(components, 'premise'),
    componentName(components, 'subpremise'),
    componentName(components, 'street_number'),
    componentName(components, 'route'),
    componentName(components, 'sublocality_level_2'),
    componentName(components, 'sublocality_level_1'),
  ].filter(Boolean);

  return {
    address: [...new Set(streetParts)].join(', ') || place.formattedAddress || '',
    city: componentName(components, 'locality')
      || componentName(components, 'postal_town')
      || componentName(components, 'administrative_area_level_3')
      || componentName(components, 'administrative_area_level_2'),
    pincode: componentName(components, 'postal_code'),
    formattedAddress: place.formattedAddress || '',
  };
}

export default function DeliveryLocationPicker({ onLocationSelect }) {
  const autocompleteHostRef = useRef(null);
  const mapHostRef = useRef(null);
  const onLocationSelectRef = useRef(onLocationSelect);
  const [status, setStatus] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    onLocationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY || !autocompleteHostRef.current || !mapHostRef.current) return undefined;

    let active = true;
    let autocompleteElement;
    let mapClickListener;
    let markerDragListener;
    let marker;
    let map;

    async function initializeMap() {
      const googleMaps = await loadGoogleMaps();
      if (!active) return;

      const [{ Map }, { PlaceAutocompleteElement }] = await Promise.all([
        googleMaps.importLibrary('maps'),
        googleMaps.importLibrary('places'),
      ]);
      if (!active) return;

      map = new Map(mapHostRef.current, {
        center: DEFAULT_CENTER,
        zoom: 5,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        clickableIcons: false,
        gestureHandling: 'greedy',
      });

      marker = new googleMaps.Marker({ map, draggable: true });
      autocompleteElement = new PlaceAutocompleteElement();
      autocompleteElement.placeholder = 'Search your delivery address';
      autocompleteElement.includedRegionCodes = ['in'];
      autocompleteHostRef.current.replaceChildren(autocompleteElement);

      function selectMapPin(location) {
        const latitude = typeof location.lat === 'function' ? location.lat() : location.lat;
        const longitude = typeof location.lng === 'function' ? location.lng() : location.lng;

        marker.setPosition({ lat: latitude, lng: longitude });
        map.panTo({ lat: latitude, lng: longitude });
        map.setZoom(16);

        // A map click gives coordinates only. Address text is populated from Places
        // autocomplete, avoiding a separate Geocoding API request and its key restrictions.
        onLocationSelectRef.current?.({ latitude, longitude });
        setStatus('Map pin selected. Enter or confirm the street address, city and PIN code below.');
      }

      autocompleteElement.addEventListener('gmp-select', async (event) => {
        try {
          const place = event.placePrediction.toPlace();
          await place.fetchFields({
            fields: ['formattedAddress', 'addressComponents', 'location', 'viewport'],
          });

          if (!place.location) {
            setStatus('This result does not have a map location. Please choose another address.');
            return;
          }

          if (place.viewport) map.fitBounds(place.viewport);
          else {
            map.setCenter(place.location);
            map.setZoom(16);
          }

          const latitude = typeof place.location.lat === 'function' ? place.location.lat() : place.location.lat;
          const longitude = typeof place.location.lng === 'function' ? place.location.lng() : place.location.lng;

          marker.setPosition({ lat: latitude, lng: longitude });
          onLocationSelectRef.current?.({
            ...getAddressParts(place),
            latitude,
            longitude,
          });
          setStatus('Address selected. Review the delivery details below.');
        } catch {
          setStatus('Could not select that address. Please try again.');
        }
      });

      mapClickListener = map.addListener('click', (event) => {
        if (event.latLng) selectMapPin(event.latLng);
      });

      markerDragListener = marker.addListener('dragend', (event) => {
        if (event.latLng) selectMapPin(event.latLng);
      });
    }

    initializeMap().catch((error) => {
      if (active) setLoadError(error.message || 'Google Maps failed to initialize.');
    });

    return () => {
      active = false;
      mapClickListener?.remove();
      markerDragListener?.remove();
      autocompleteElement?.remove();
    };
  }, []);

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="alert alert-info small mb-0" role="status">
        Address and PIN code can be entered manually below. Google Maps autocomplete and map selection will appear after the Maps API key is configured.
      </div>
    );
  }

  return (
    <section className="d-grid gap-2" aria-label="Select delivery location">
      <div>
        <label className="form-label fw-semibold">Find your delivery location</label>
        <div ref={autocompleteHostRef} className="w-100" />
        <small className="text-secondary">Search an address, or click/drag the marker on the map.</small>
      </div>
      <div
        ref={mapHostRef}
        className="w-100 border rounded"
        style={{ height: '320px', minHeight: '260px' }}
        aria-label="Google map for selecting delivery location"
      />
      {status && <p className="small text-success mb-0" role="status">{status}</p>}
      {loadError && <div className="alert alert-warning small mb-0" role="alert">{loadError}</div>}
    </section>
  );
}
