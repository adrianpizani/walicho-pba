import 'leaflet/dist/leaflet.css';
import React, {useMemo, useState} from 'react';

import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';

import pbaGeoJSON from './partidos.json';

const PALETA_COLORES = [
  '#FF6B6B', // Rojo claro
  '#45B7D1', // Celeste
  '#FED766', // Amarillo
  '#F06543', // Naranja
];

interface DistritoProperties {
  nam: string;
  fna: string;
  cca: string;
}

interface FakeData {
  nombre: string;
  intencionVoto: number;
  temaPrincipal: string;
  menciones: number;
}

type DistritoFeature = GeoJSON.Feature<GeoJSON.Geometry, DistritoProperties>;


function App(){
  const position: L.LatLngExpression = [-37.0, -60.0];
  const zoom: number = 7;

  const [hoverData, setHoverData] = useState<FakeData|null>(null);
  const [hoveredId, setHoveredId] = useState<string|null>(null);

  const getStyleDistrito = React.useCallback((feature?: DistritoFeature) => {
      if (!feature) {
        return {
          fillColor: '#ccc',
          weight: 1,
          opacity: 1,
          color: 'white',
          fillOpacity: 0.7,
        }
      }
      const id = feature.properties.cca;
      const isHovered = id == hoveredId;
      const nombre = feature.properties.nam;
      const colorIndex = nombre.length % PALETA_COLORES.length;
      //const colorRandom = PALETA_COLORES[colorIndex];

      if(isHovered){
        return {
          weight: 3, 
          color: '#333', 
          fillOpacity: 0.9, 
          fillColor: PALETA_COLORES[feature.properties.nam.length % PALETA_COLORES.length],
        };
      }

      return {
        fillColor: PALETA_COLORES[colorIndex],
        weight: 1,
        opacity: 1,
        color: 'white',
        fillOpacity: 0.7,
      }
  }, [hoveredId]);

  const generateFakeData = (feature: DistritoFeature): FakeData => {
    const nombreCorto = feature.properties.nam;
    const nombreLargo = feature.properties.fna;
    const len = nombreCorto.length;
    const temas = ['Inseguridad', 'Inflación', 'Educación', 'Salud', 'Transito', 'Impuestos'];

    return {
      nombre: nombreLargo,
      intencionVoto: Math.round((len * 3.14) % 40 + 20),
      temaPrincipal: temas[len % temas.length],
      menciones: (len * 17) % 1500 + 100,
    };
  };

  const onEachFeature = React.useCallback((feature: DistritoFeature, layer: L.Layer) => {
    layer.on({
      mouseover: (e)=> {
        setHoveredId(feature.properties.cca);
        setHoverData(generateFakeData(feature));
      },
      mouseout: (e) => {
        setHoveredId(null);
        setHoverData(null);
      },
      click: (e) => {
        e.target._map.fitBounds(e.target.getBounds());
        console.log(`Clickeaste en: ${feature.properties.nam}`);
      },
    })

  }, []);

  return (

    <div style={{ position: 'relative', height: '100vh', width: '100%' }}>

          {hoverData && (
            <div className="data-box">
              <h4>{hoverData.nombre}</h4>
              <ul>
                <li>Intención de Voto: <strong>{hoverData.intencionVoto}%</strong></li>
                <li>Tema Principal: <strong>{hoverData.temaPrincipal}</strong></li>
                <li>Menciones (24hs): <strong>{hoverData.menciones}</strong></li>
              </ul>
            </div>
          )}

          <MapContainer 
            center={position} 
            zoom={zoom} 
            style={{ height: '100vh', width: '100%' }}>

              {/*<TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />*/}

              <GeoJSON 
                data={pbaGeoJSON as GeoJSON.FeatureCollection}
                style={getStyleDistrito as () => L.PathOptions}
                onEachFeature={onEachFeature as (feature: GeoJSON.Feature, layer: L.Layer) => void}
                />

          </MapContainer>

      </div>
    );
}

export default App;
