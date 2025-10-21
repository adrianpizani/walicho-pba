import 'leaflet/dist/leaflet.css';

import { MapContainer, GeoJSON } from 'react-leaflet';
import { usePBAMap } from './hooks/usePBAMap';


function App() {
  // 3. ¡Toda la lógica compleja se resume en esta línea!
  const { 
    pbaGeoJSON, 
    hoverData, 
    getStyleDistrito, 
    onEachFeature 
  } = usePBAMap();

  // 4. El componente solo guarda lógica simple de Vista
  const position: L.LatLngExpression = [-37.0, -60.0];
  const zoom: number = 7;

  // 5. El JSX (la Vista) queda casi igual, pero ahora es
  // mucho más claro DE DÓNDE vienen sus datos y funciones.
  return (
    <div style={{ position: 'relative', height: '100vh', width: '100%' }}>
      
      {/* El Data Box "lee" el estado 'hoverData' del hook */}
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
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <GeoJSON 
          data={pbaGeoJSON}
          style={getStyleDistrito}
          onEachFeature={onEachFeature}
        />
      </MapContainer>
    </div>
  );
}

export default App;
