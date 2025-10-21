// src/hooks/usePBAMap.ts

import { useState, useCallback } from 'react';
import pbaGeoJSON from '../partidos.json'; // Importamos los datos aquí
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { Layer } from 'leaflet';

interface DistritoProperties {
  nam: string;
  fna: string;
  cca: string;
}
type DistritoFeature = Feature<Geometry, DistritoProperties>;

interface FakeData {
  nombre: string;
  intencionVoto: number;
  temaPrincipal: string;
  menciones: number;
}

const PALETA_COLORES = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FED766', '#F06543', '#84DCC6'
];

const generateFakeData = (feature: DistritoFeature): FakeData => {
    const nombreCorto = feature.properties.nam;
    const nombreLargo = feature.properties.fna;
    const len = nombreCorto.length;
    const temas = ['Inseguridad', 'Educación', 'Salud', 'Tránsito', 'Impuestos'];
    
    return {
      nombre: nombreLargo,
      intencionVoto: Math.round((len * 3.14) % 40 + 20),
      temaPrincipal: temas[len % temas.length],
      menciones: (len * 17) % 1500 + 100,
    };
  };


  export const usePBAMap = () => {
    const [hoverData, setHoverData] = useState<FakeData | null>(null);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
  
    const getStyleDistrito = useCallback((feature?: DistritoFeature) => {
      if (!feature) {
        return { fillColor: '#ccc', weight: 1, color: 'white', fillOpacity: 0.7 };
      }
      
      const id = feature.properties.cca;
      const isHovered = id === hoveredId;
  
      if (isHovered) {
        return {
          weight: 3,
          color: '#333',
          fillOpacity: 0.9,
          fillColor: PALETA_COLORES[feature.properties.nam.length % PALETA_COLORES.length],
        };
      }
  
      const nombre = feature.properties.nam;
      const colorIndex = nombre.length % PALETA_COLORES.length;
      
      return {
        fillColor: PALETA_COLORES[colorIndex],
        weight: 1,
        opacity: 1,
        color: 'white',
        fillOpacity: 0.7,
      };
    }, [hoveredId]); // Esta función SÓLO depende de 'hoveredId'
  
    const onEachFeature = useCallback((feature: DistritoFeature, layer: Layer) => {
      layer.on({
        mouseover: () => {
          setHoveredId(feature.properties.cca);
          setHoverData(generateFakeData(feature));
        },
        mouseout: () => {
          setHoveredId(null);
          setHoverData(null);
        },
        click: (e) => {
          e.target._map.fitBounds(e.target.getBounds());
          console.log(`Clickeaste en: ${feature.properties.nam}`);
        },
      });
    }, []); // Esta función no depende de nada, se crea una sola vez
  
    return {
      pbaGeoJSON: pbaGeoJSON as FeatureCollection,
      hoverData,
      getStyleDistrito: getStyleDistrito as () => L.PathOptions,
      onEachFeature: onEachFeature as (feature: Feature, layer: Layer) => void
    };
  };