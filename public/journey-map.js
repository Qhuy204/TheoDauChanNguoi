import {places} from './museum-data.js';

const regions = {
  world: {bounds:[-18,-8,145,73], points:[2,3,4], image:'eurasia', sea:'Ấn Độ Dương'},
  local: {bounds:[98,6,116,25], points:[0,1,2,5,6], image:'viet-nam', sea:'Biển Đông'},
};

// Offset the closely spaced controls and draw a line back to the actual point.
const localLabels = {0:[28,44],1:[67,44],5:[67,15],6:[28,15]};

export function mapHasPlace(region, index) {
  return regions[region].points.includes(index);
}

export function journeyMap(region) {
  const {bounds, points, image, sea} = regions[region];
  const [west,south,east,north] = bounds;
  const project = ([lon,lat]) => [(lon-west)/(east-west)*100,(north-lat)/(north-south)*100];
  const position = index => project(places[index].coords);
  let leaders = '';
  const markers = points.map(index => {
    const place = places[index];
    const [x,y] = position(index);
    const label = region === 'local' && localLabels[index];
    const [left,top] = label || [x,y];
    if (label) leaders += `<line x1="${x}" y1="${y}" x2="${left}" y2="${top}"/><ellipse cx="${x}" cy="${y}" rx=".65" ry="1.05"/>`;
    return `<button type="button" class="map-marker" data-answer="${index}" style="--x:${left}%;--y:${top}%" aria-label="Điểm ${index+1}">
      <span class="map-pin-number" aria-hidden="true">${index+1}</span></button>`;
  }).join('');
  const label = region === 'local' ? 'Bản đồ Việt Nam' : 'Bản đồ Âu – Á';
  return `<div class="map-surface map-${region} game-map" role="group" aria-label="${label}">
    <img src="/assets/map-${image}.svg" alt="" width="800" height="440" draggable="false" loading="lazy">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${leaders}</svg>
    <span class="map-sea" aria-hidden="true">${sea}</span>
    <span class="map-north" aria-hidden="true">B</span>
    ${markers}</div>`;
}
