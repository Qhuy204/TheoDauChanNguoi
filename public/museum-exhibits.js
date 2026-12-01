import {milestones, rooms, storyTopics, curatedStories} from './museum-data.js';
import {mountHistoricalMap} from './historical-map.js';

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
    const figure = image ? `<figure><button type="button" class="image-open" data-open="image:${escape(key)}"
      aria-label="Phóng to ${escape(image.title)}">${imageMarkup(image)}</button>
      <figcaption>${escape(image.caption)} ${image.url ? external(image.url,'Nguồn ảnh ↗') : ''}</figcaption></figure>` : '';
    const copy = `<div class="museum-exhibit-copy"><p class="exhibit-date">${escape(item.date)}${isPlace ? ' · ' + escape(item.region) : ''}</p>
      <h3>${escape(item.name || item.title)}</h3><p>${escape(item.text)}</p>${item.question ? question(item) : ''}
      <div class="exhibit-links">${external(item.source,'Đọc tư liệu gốc ↗')}
      ${chapter ? `<a class="stage-link museum-read-more" href="#${escape(chapter.id)}">Đọc về giai đoạn này →</a>` : ''}</div></div>`;
    return isPlace ? copy + figure : figure + copy;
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

  const placeDetail = byId('place-detail');
  mountHistoricalMap(byId('journey-map'),byId('place-controls'),item=>{
    placeDetail.innerHTML = exhibit(item,item.image ? imageFor(item.image) : null,true);
  });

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
