import {milestones, places, rooms, storyTopics, curatedStories} from './museum-data.js';

export function mountExhibits(data, {escape, asset, external, imageMarkup, renderMediaCard, onRoom}) {
  const byId = id => document.getElementById(id);
  const images = data.images;
  const imageFor = key => images[key] || Object.values(images)[0];

  function question(item) {
    return `<details class="museum-question"><summary>${escape(item.question)}</summary><p>${escape(item.answer)}</p></details>`;
  }

  function exhibit(item, image, isPlace = false) {
    const key = images[item.image] ? item.image : Object.keys(images)[0];
    const chapter = !isPlace && data.stages.find(stage => stage.id === item.stage);
    return `<figure><button type="button" class="image-open" data-open="image:${escape(key)}"
      aria-label="Phóng to ${escape(image.title)}">${imageMarkup(image)}</button>
      <figcaption>${escape(image.caption)} ${image.url ? external(image.url,'Nguồn ảnh ↗') : ''}</figcaption></figure>
      <div class="museum-exhibit-copy"><p class="exhibit-date">${escape(item.date)}${isPlace ? ' · ' + escape(item.region) : ''}</p>
      <h3>${escape(item.name || item.title)}</h3><p>${escape(item.text)}</p>${question(item)}
      <div class="exhibit-links">${external(item.source,'Đọc tư liệu gốc ↗')}
      ${chapter ? `<a class="stage-link museum-read-more" href="#${escape(chapter.id)}">Đọc về giai đoạn này →</a>` : ''}</div></div>`;
  }

  const controls = byId('milestone-controls');
  controls.innerHTML = milestones.map((item, index) =>
    `<button type="button" data-year="${index}" aria-pressed="false"><strong>${item.year}</strong><span>${escape(item.title)}</span></button>`).join('');
  const showMilestone = index => {
    const item = milestones[index];
    controls.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    byId('milestone-detail').innerHTML = exhibit(item, imageFor(item.image));
  };
  controls.addEventListener('click', event => {
    const button = event.target.closest('[data-year]');
    if (button) showMilestone(Number(button.dataset.year));
  });
  showMilestone(0);

  const map = byId('journey-map');
  const placeControls = byId('place-controls');
  let selectedPlace = 2;
  let localMap = false;
  function showMap() {
    const bounds = localMap ? [98,6,116,25] : [-18,-8,145,73];
    const [west,south,east,north] = bounds;
    const project = ([lon,lat]) => [(lon-west)/(east-west)*100, (north-lat)/(north-south)*100];
    const indices = localMap ? [0,1,2,5,6] : [2,3,4];
    // Distinguish the nearby villages with offset labels and a shared location on the base map.
    const markers = indices.map(index => {
      const [x,y] = project(places[index].coords);
      const shift = localMap && index === 0 ? -8 : localMap && index === 1 ? 8 : localMap && index === 5 ? 6 : 0;
      return `<button type="button" class="map-marker" data-place="${index}" style="--x:${x+shift}%;--y:${y}%"
        aria-label="${escape(places[index].name)}" aria-pressed="${index === selectedPlace}">${index + 1}</button>`;
    });
    const route = (localMap ? [0,2,5,6] : [2,3,4,5,6]).map(i => project(places[i].coords).join(',')).join(' ');
    map.innerHTML = `<div class="map-switch museum-choices" role="group" aria-label="Vùng bản đồ">
      <button type="button" data-region="world" aria-pressed="${!localMap}">Âu – Á</button>
      <button type="button" data-region="local" aria-pressed="${localMap}">Việt Nam</button></div>
      <div class="map-surface"><img alt="" src="/assets/map-${localMap ? 'viet-nam' : 'eurasia'}.svg" width="800" height="440">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${route}"/></svg>${markers.join('')}</div>`;
  }
  placeControls.innerHTML = places.map((place,index) =>
    `<button type="button" data-place="${index}" aria-pressed="${index === selectedPlace}">${index + 1}. ${escape(place.name)}</button>`).join('');
  function selectPlace(index, fromMap = false) {
    selectedPlace = index;
    if ([0,1,5,6].includes(index)) localMap = true;
    if (index === 3 || index === 4) localMap = false;
    showMap();
    placeControls.querySelectorAll('button').forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
    const item = places[index];
    byId('place-detail').innerHTML = exhibit(item, imageFor(item.image), true);
    if (fromMap) map.querySelector(`[data-place="${index}"]`)?.focus({preventScroll:true});
  }
  byId('ban-do').addEventListener('click', event => {
    const marker = event.target.closest('[data-place]');
    const region = event.target.closest('[data-region]');
    if (marker) selectPlace(Number(marker.dataset.place), map.contains(marker));
    if (region) {
      localMap = region.dataset.region === 'local';
      showMap();
      map.querySelector(`[data-region="${region.dataset.region}"]`).focus({preventScroll:true});
    }
  });
  selectPlace(selectedPlace);

  const roomControls = byId('museum-rooms');
  roomControls.innerHTML = `<button type="button" class="museum-room-all" data-room="-1" aria-pressed="true">Tất cả các phòng</button>` +
    rooms.map((room,index) => `<button type="button" data-room="${index}" aria-pressed="false">
      <img src="${asset(imageFor(room.image).src)}" alt="" loading="lazy" width="240" height="128">
      <span>Phòng ${index+1}</span><strong>${escape(room.title)}</strong></button>`).join('');
  roomControls.addEventListener('click', event => {
    const button = event.target.closest('[data-room]');
    if (!button) return;
    roomControls.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    onRoom(Number(button.dataset.room));
  });

  const topicControls = byId('story-topics');
  const storyGrid = byId('museum-stories');
  const extraTopics = [1,1,1,4,3,4,3];
  const stories = [...(data.museumVersion ? [] : curatedStories), ...data.stories.map((story,index)=>({...story,topic:story.topic ?? extraTopics[index] ?? 3}))];
  const showStories = topic => {
    topicControls.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.topic) === topic)));
    storyGrid.innerHTML = stories.filter(story => topic === -1 || story.topic === topic)
      .map(story => renderMediaCard({...story,type:'story',image:images[story.image] ? story.image : Object.keys(images)[0]})).join('');
  };
  topicControls.innerHTML = ['Tất cả',...storyTopics].map((topic,i) =>
    `<button type="button" data-topic="${i-1}" aria-pressed="false">${escape(topic)}</button>`).join('');
  topicControls.addEventListener('click', event => {
    const button = event.target.closest('[data-topic]');
    if (button) showStories(Number(button.dataset.topic));
  });
  showStories(-1);
}
