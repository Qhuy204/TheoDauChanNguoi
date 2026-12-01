import {places} from './museum-data.js';

const regions = {
  world: {bounds:[-18,-8,145,73], points:[2,3,4], route:[2,3,4,5,6], image:'eurasia'},
  local: {bounds:[98,6,116,25], points:[0,1,2,5,6], route:[0,2,5,6], image:'viet-nam'},
};

// Offset the closely spaced controls and draw a line back to the actual point.
const localLabels = {0:[28,44],1:[67,44],5:[67,15],6:[28,15]};

export function mapHasPlace(region, index) {
  return regions[region].points.includes(index);
}

export function journeyMap(region, {selected, quiz = false} = {}) {
  const {bounds, points, route, image} = regions[region];
  const [west,south,east,north] = bounds;
  const project = ([lon,lat]) => [(lon-west)/(east-west)*100,(north-lat)/(north-south)*100];
  let leaders = '';
  const markers = points.map(index => {
    const place = places[index];
    const [x,y] = project(place.coords);
    const label = region === 'local' && localLabels[index];
    const [left,top] = label || [x,y];
    if (label) leaders += `<line x1="${x}" y1="${y}" x2="${left}" y2="${top}"/><ellipse cx="${x}" cy="${y}" rx=".65" ry="1.05"/>`;
    const action = quiz ? `data-answer="${index}"` : `data-place="${index}" aria-pressed="${index===selected}"`;
    const name = quiz ? `Điểm ${index+1}` : place.name;
    return `<button type="button" class="map-marker" ${action} style="--x:${left}%;--y:${top}%" aria-label="${name}">${index+1}</button>`;
  }).join('');
  const line = quiz ? '' : `<polyline points="${route.map(index=>project(places[index].coords).join(',')).join(' ')}"/>`;
  const label = region === 'local' ? 'Bản đồ Việt Nam' : 'Bản đồ Âu – Á';
  return `<div class="map-surface${quiz ? ' game-map' : ''}" role="group" aria-label="${label}">
    <img src="/assets/map-${image}.svg" alt="" width="800" height="440" draggable="false">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${line}${leaders}</svg>
    ${markers}</div>`;
}
