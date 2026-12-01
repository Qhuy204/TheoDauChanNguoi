import {mapViews,voyagePath} from './historical-map-data.js';
import {historicalRoutes,historicalStops} from './historical-map-routes.js';

const views = {
  ...mapViews,
  voyage:{
    ...mapViews.voyage,
    paths:[{mode:'sea',points:voyagePath}],
    sources:[['Học viện Chính trị khu vực III',historicalStops['nha-rong'].source]],
  },
  ...historicalRoutes,
};
const firstLaterRoute = Object.keys(historicalRoutes)[0];

export function mountHistoricalMap(root, index, showStory) {
  root.innerHTML = `<div class="atlas-toolbar">
    <div class="map-switch" role="group" aria-label="Chặng hành trình">
      <button type="button" data-view="vietnam" aria-pressed="false">Việt Nam</button>
      <button type="button" data-view="voyage" aria-pressed="false">Hải trình 1911</button>
      <button type="button" data-view="later" aria-pressed="false">Sau 1911</button>
    </div>
    <button type="button" class="atlas-reset" data-reset-view aria-label="Xem toàn chặng" title="Xem toàn chặng" hidden><span aria-hidden="true">↺</span></button>
  </div>
  <label class="atlas-route-picker" hidden>Chọn chặng
    <select data-historical-route>
      ${Object.entries(historicalRoutes).map(([id,route])=>`<option value="${id}">${route.label}</option>`).join('')}
      <option value="overseas">Các mốc ở nước ngoài</option>
    </select>
  </label>
  <div class="interactive-map" aria-label="Bản đồ hành trình của Bác Hồ" aria-describedby="map-help"></div>
  <p class="atlas-map-status" role="status" hidden></p>`;

  const surface = root.querySelector('.interactive-map');
  const status = root.querySelector('.atlas-map-status');
  const reset = root.querySelector('[data-reset-view]');
  const routePicker = root.querySelector('.atlas-route-picker');
  const routeSelect = root.querySelector('[data-historical-route]');
  const routeKey = document.getElementById('map-route-key');
  const routeModes = document.getElementById('map-route-modes');
  const routeSources = document.getElementById('map-route-sources');
  let laterRoute = firstLaterRoute;
  let activeView = 'vietnam';
  let activeStop;
  let engine;

  function selectStop(id) {
    activeStop = id;
    for (const button of index.querySelectorAll('[data-stop]')) {
      button.setAttribute('aria-pressed',String(button.dataset.stop===id));
    }
    showStory(historicalStops[id]);
    engine?.highlight(id);
  }

  function selectView(id) {
    activeView = id;
    const view = views[id];
    const later = id !== 'vietnam' && id !== 'voyage';
    const tab = later ? 'later' : id;
    for (const button of root.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed',String(button.dataset.view===tab));
    }
    if (later) routeSelect.value = laterRoute = id;
    routePicker.hidden = !later;
    index.innerHTML = view.stops.map((stopId,i)=>
      `<button type="button" data-stop="${stopId}" aria-pressed="false"><span aria-hidden="true">${i+1}</span>${historicalStops[stopId].name}</button>`).join('');
    routeKey.hidden = !view.paths;
    routeModes.replaceChildren(...Array.from(new Set(view.paths?.map(path=>path.mode))).map(mode=>{
      const label = document.createElement('span');
      label.className = 'atlas-key-' + mode;
      label.textContent = mode === 'sea' ? 'Đường biển' : 'Chặng trên đất liền';
      return label;
    }));
    routeSources.replaceChildren(...(view.sources || []).map(([name,url])=>{
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = name;
      return link;
    }));
    selectStop(view.stops[0]);
    engine?.showView(id,activeStop);
  }

  root.addEventListener('click',event=>{
    const view = event.target.closest('[data-view]');
    if (view) selectView(view.dataset.view === 'later' ? laterRoute : view.dataset.view);
    if (event.target.closest('[data-reset-view]')) engine?.resetView();
  });
  routeSelect.addEventListener('change',()=>selectView(routeSelect.value));
  index.addEventListener('click',event=>{
    const button = event.target.closest('[data-stop]');
    if (!button) return;
    selectStop(button.dataset.stop);
    engine?.reveal(button.dataset.stop);
  });
  selectView(activeView);

  function start() {
    if (engine) return;
    if (!window.L?.markerClusterGroup) {
      surface.hidden = true;
      status.hidden = false;
      status.textContent = 'Chưa tải được bản đồ. Em có thể chọn địa danh trong danh sách.';
      return;
    }
    engine = createMap(window.L,surface,selectStop);
    engine.showView(activeView,activeStop);
    reset.hidden = false;
    engine.loadBackground().catch(()=>{
      status.hidden = false;
      status.textContent = 'Chưa tải được nền địa lý. Các ghim và câu chuyện vẫn mở được.';
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      if (!entries.some(entry=>entry.isIntersecting)) return;
      observer.disconnect();
      start();
    },{rootMargin:'350px'});
    observer.observe(surface);
  } else {
    start();
  }
}

function createMap(L,surface,selectStop) {
  const map = L.map(surface,{
    zoomControl:false,attributionControl:false,scrollWheelZoom:false,preferCanvas:true,minZoom:1,maxZoom:15,zoomSnap:.25,
    maxBounds:[[-63,-179],[81,179]],maxBoundsViscosity:.85,
  });
  L.control.zoom({position:'topright',zoomInTitle:'Phóng to',zoomOutTitle:'Thu nhỏ'}).addTo(map);
  L.control.scale({imperial:false,maxWidth:85}).addTo(map);
  surface.addEventListener('wheel',event=>{
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    map.setZoomAround(map.mouseEventToContainerPoint(event),map.getZoom()+Math.sign(-event.deltaY),{animate:false});
  },{passive:false});
  map.createPane('atlas-base').style.zIndex = '220';
  const clusters = L.markerClusterGroup({
    maxClusterRadius:44,showCoverageOnHover:false,spiderfyDistanceMultiplier:1.45,
    iconCreateFunction(cluster) {
      const count = cluster.getChildCount();
      return L.divIcon({
        className:'atlas-cluster',iconSize:[44,44],
        html:`<span aria-label="${count} địa danh. Bấm để xem từng điểm.">${count}</span>`,
      });
    },
  });
  const route = L.layerGroup().addTo(map);
  let visibleMarkers = new Map();
  let selected;
  let bounds;
  let maxZoom;

  function paintMarker(id,marker) {
    const icon = marker.getElement();
    if (!icon) return;
    icon.classList.toggle('is-active',id===selected);
    icon.setAttribute('aria-pressed',String(id===selected));
    icon.setAttribute('aria-label',historicalStops[id].name);
  }

  function highlight(id) {
    selected = id;
    for (const [stopId,marker] of visibleMarkers) paintMarker(stopId,marker);
  }

  function resetView() {
    map.stop();
    map.closePopup();
    map.fitBounds(bounds,{padding:[30,32],maxZoom,animate:false});
  }

  function showView(viewId,stopId) {
    const view = views[viewId];
    selected = stopId;
    visibleMarkers = new Map();
    clusters.clearLayers();
    route.clearLayers();
    const positions = view.stops.map(id=>historicalStops[id].position);
    for (const {mode,points} of view.paths || []) {
      L.polyline(points,{color:mode==='sea'?'#9e3b27':'#2b6358',weight:3.5,opacity:.9,dashArray:'7 6',interactive:false}).addTo(route);
      positions.push(...points);
    }
    bounds = L.latLngBounds(positions);
    maxZoom = view.maxZoom ?? 7;
    map.setMaxZoom(Math.max(maxZoom,12));
    resetView();
    if (!map.hasLayer(clusters)) clusters.addTo(map);
    for (const [i,id] of view.stops.entries()) {
      const stop = historicalStops[id];
      const icon = L.divIcon({
        className:'atlas-stop',iconSize:[44,44],iconAnchor:[22,34],
        popupAnchor:[0,-28],tooltipAnchor:[0,-26],html:`<span aria-hidden="true">${i+1}</span>`,
      });
      const marker = L.marker(stop.position,{icon,title:stop.name});
      const popup = document.createElement('div');
      const title = document.createElement('strong');
      const date = document.createElement('p');
      const teaser = document.createElement('p');
      const link = document.createElement('a');
      title.textContent = stop.name;
      date.textContent = stop.date;
      teaser.textContent = stop.text.split(/(?<=\.) /,1)[0];
      link.href = '#place-detail';
      link.textContent = 'Đọc câu chuyện';
      popup.append(title,date,teaser,link);
      marker.bindPopup(popup,{maxWidth:210,autoPanPadding:[16,18]});
      marker.on('click',()=>selectStop(id));
      marker.on('add',()=>paintMarker(id,marker));
      visibleMarkers.set(id,marker);
    }
    clusters.addLayers([...visibleMarkers.values()]);
  }

  function reveal(id) {
    const marker = visibleMarkers.get(id);
    if (!marker) return;
    clusters.zoomToShowLayer(marker,()=>{
      if (visibleMarkers.get(id) === marker && selected === id) marker.openPopup();
    });
  }

  async function loadBackground() {
    const response = await fetch('/data/map-natural-earth.json',{signal:AbortSignal.timeout(16000)});
    if (!response.ok) throw new Error('Map background unavailable');
    const {physical,cultural} = await response.json();
    const options = {pane:'atlas-base',interactive:false};
    L.geoJSON(physical,{...options,style:{fillColor:'#f4ead3',fillOpacity:1,color:'#63796d',opacity:.55,weight:.7}}).addTo(map);
    L.geoJSON(cultural,{...options,style:{color:'#6b7668',opacity:.45,weight:1}}).addTo(map);
  }

  return {showView,highlight,reveal,resetView,loadBackground};
}
