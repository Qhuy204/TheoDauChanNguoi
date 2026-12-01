import {milestones, places} from './museum-data.js';

const levels = ['Khám phá','Chinh phục','Thử thách'];
const games = ['Ai hiểu biết về Bác Hồ?', 'Giải mã ô chữ lịch sử', 'Ghép mốc với sự kiện', 'Tìm địa danh trên bản đồ', 'Đoán câu chuyện qua ảnh'];
const trivia = [
  ['Tên thuở nhỏ của Bác Hồ là gì?', ['Nguyễn Sinh Cung','Nguyễn Sinh Sắc','Nguyễn Tất Đạt'], 0],
  ['Nguyễn Tất Thành ra đi tìm đường cứu nước vào năm nào?', ['1890','1911','1920'], 1],
  ['Đại hội Tours diễn ra ở nước nào?', ['Việt Nam','Liên Xô','Pháp'], 2],
  ['Bác đọc Tuyên ngôn Độc lập ở đâu?', ['Quảng trường Ba Đình','Bến Nhà Rồng','Pác Bó'], 0],
  ['Bức thư gửi học sinh nhân dịp khai trường đầu tiên của nước Việt Nam độc lập được viết năm nào?', ['1941','1945','1969'], 1],
  ['Tại Đại hội Tours năm 1920, Nguyễn Ái Quốc tham gia sáng lập đảng nào?', ['Đảng Cộng sản Việt Nam','Đảng Cộng sản Pháp','Đảng Cộng sản Trung Quốc'], 1],
  ['Sau khi trở về Tổ quốc năm 1941, Bác sống và làm việc ở đâu?', ['Làng Sen','Phủ Chủ tịch','Pác Bó'], 2],
  ['Năm 1930, Nguyễn Ái Quốc chủ trì hội nghị ở Hương Cảng để làm gì?', ['Mở lớp Bình dân học vụ','Hợp nhất các tổ chức cộng sản','Tham gia Đại hội Tours'], 1],
  ['Trong Di chúc, Người đặc biệt căn dặn điều gì về sức mạnh tập thể?', ['Đoàn kết','Giữ bí mật về lịch sử','Chỉ làm việc một mình'], 0],
];
const wordClues = [
  ['Quê nội của Bác ở Nghệ An (7 chữ cái).','Làng Sen'],
  ['Nơi Bác trở về và làm việc ở Cao Bằng (5 chữ cái).','Pác Bó'],
  ['Tên làng quê ngoại, nơi Bác chào đời (8 chữ cái).','Hoàng Trù'],
  ['Thành phố ở Liên Xô nơi Nguyễn Ái Quốc hoạt động (8 chữ cái).','Mátxcơva'],
  ['Tên đại hội ở Pháp mà Nguyễn Ái Quốc dự năm 1920 (5 chữ cái).','Tours'],
  ['Quảng trường nơi Bác đọc Tuyên ngôn Độc lập (6 chữ cái).','Ba Đình'],
];
const pictureClues = [
  ['nha-rong','Câu chuyện nào gắn với địa điểm trong ảnh?', ['Ra đi tìm đường cứu nước','Trở về Cao Bằng','Đọc Tuyên ngôn Độc lập'], 0],
  ['pacbo','Địa điểm này gắn với chặng nào?', ['Dự Đại hội Tours','Trở về Tổ quốc','Dạy ở Trường Dục Thanh'], 1],
  ['ba-dinh','Bức ảnh ghi lại buổi lễ nào?', ['Đại hội Tours','Lễ khai trường','Lễ Độc lập tại Ba Đình'], 2],
  ['tours','Ảnh chụp Nguyễn Ái Quốc tại sự kiện nào?', ['Đại hội Tours','Hội nghị ở Pác Bó','Lễ Độc lập'], 0],
  ['nha-san','Bức ảnh gợi đến bài đọc nào?', ['Bức thư ngày khai trường','Nhìn vào ngôi nhà sàn','Ra đi tìm đường cứu nước'], 1],
  ['children','Bức ảnh thích hợp nhất với chủ đề nào?', ['Bác Hồ với thiếu nhi','Nguyễn Ái Quốc ở Hương Cảng','Đại hội Tours'], 0],
];
const mapClues = [
  ['Tìm nơi Nguyễn Tất Thành xuống tàu vào năm 1911.',2],
  ['Tìm nước tổ chức Đại hội Tours năm 1920.',3],
  ['Tìm nơi Bác trở về Tổ quốc năm 1941.',5],
  ['Tìm thành phố nơi Nguyễn Ái Quốc hoạt động ở Liên Xô.',4],
  ['Tìm nơi Bác đọc Tuyên ngôn Độc lập.',6],
  ['Tìm làng quê ngoại, nơi Bác chào đời.',1],
  ['Tìm làng quê nội của Bác.',0],
];
const esc = text => String(text ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = value => String(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replace(/[^a-z0-9]/g,'');
const progressKey = 'gialam-museum-progress-v1';

export function mountGames(data) {
  const root = document.getElementById('museum-games');
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(progressKey) || '{}') || {}; } catch {}
  let level = 0;
  let game = 0;
  let round = 0;
  let score = 0;
  let locked = false;
  let complete = false;
  const roundSets = [
    [trivia.slice(0,3),trivia.slice(3,6),trivia.slice(6)],
    [wordClues.slice(0,2),wordClues.slice(2,4),wordClues.slice(4)],
    [[0,1,2],[3,4,5],[0,2,3,4,5,6]],
    [mapClues.slice(0,2),mapClues.slice(2,4),mapClues.slice(4)],
    [pictureClues.slice(0,2),pictureClues.slice(2,4),pictureClues.slice(4)],
  ];
  const questions = () => roundSets[game][level];
  const badge = () => games.filter((_,i)=>progress[level + ':' + i]).length;
  const buttons = (items, attr, selected) => items.map((label,index) =>
    `<button type="button" data-${attr}="${index}" aria-pressed="${selected === index}">${esc(label)}</button>`).join('');
  root.innerHTML = `<div id="game-menu"></div><div id="game-stage"></div><div id="game-certificate"></div>`;
  const menu = root.querySelector('#game-menu');
  const panel = root.querySelector('#game-stage');
  const certificate = root.querySelector('#game-certificate');
  function renderMenu() {
    menu.innerHTML = `<div class="museum-choices" role="group" aria-label="Cấp độ">${buttons(levels,'level',level)}</div>
      <div class="game-picker museum-choices" role="group" aria-label="Trò chơi">${buttons(games.map((name,i)=>progress[level+':'+i]?'✓ '+name:name),'game',game)}</div>
      <p class="museum-note">Hoàn thành ${badge()}/5 trò ở cấp ${levels[level]}.</p>`;
  }
  function renderCertificate() {
    certificate.innerHTML = badge() === games.length ? `<div class="certificate-controls">
      <label>Tên hoặc bút danh trên phiếu <input id="certificate-name" maxlength="50" placeholder="Sen nhỏ"></label>
      <button type="button" class="button button-outline" data-print>In phiếu ghi nhận</button></div>
      <div class="certificate-sheet" hidden><img src="/assets/gia-lam-logo.png" width="76" height="76" alt="">
      <p>Bảo tàng số Sáng mãi tên Người</p><h2>Phiếu ghi nhận</h2><strong id="certificate-recipient"></strong>
      <p>Đã hoàn thành 5 trò chơi cấp ${levels[level]}</p><p>${new Date().toLocaleDateString('vi-VN')}</p>
      <p>Trường Tiểu học Gia Lâm</p></div>` : '';
  }
  function renderRound() {
    if (complete) {
      panel.innerHTML = `<h3 tabindex="-1">Kết quả · ${score}/${questions().length}</h3>
        <p>${score === questions().length ? 'Em đã hoàn thành trò chơi này.' : 'Em có thể chơi lại để trả lời đúng tất cả câu hỏi.'}</p>
        <button type="button" class="button button-primary" data-replay>Chơi lại</button>`;
      return;
    }
    const item = questions()[round];
    const title = `<p class="exhibit-date">Câu ${round + 1} / ${questions().length}</p>`;
    let markup = '';
    if (game === 0 || game === 4) {
      const [imageKey, prompt, options] = game === 0 ? [undefined,item[0],item[1]] : item;
      const image = imageKey && data.images[imageKey];
      markup = `<h3 tabindex="-1">${esc(prompt)}</h3>
        ${image ? `<figure class="game-photo"><img src="${esc(image.src)}" alt="${esc(image.alt)}"><figcaption>${esc(image.credit || image.kind === 'illustration' && 'Tranh minh họa' || 'Ảnh tư liệu')}${image.url ? ` · <a href="${esc(image.url)}" target="_blank" rel="noopener noreferrer">Nguồn ảnh ↗</a>` : ''}</figcaption></figure>` : ''}
        <div class="game-answers museum-choices">${buttons(options,'answer',-1)}</div>`;
    } else if (game === 1) {
      markup = `<h3 tabindex="-1">${esc(item[0])}</h3><form data-word-form>
        <div class="word-cells" aria-hidden="true">${[...norm(item[1])].map(()=>'<span></span>').join('')}</div>
        <label>Nhập từ khóa <input name="word" maxlength="30" required autocomplete="off"></label>
        <button type="submit" class="button button-primary">Kiểm tra</button></form>`;
    } else if (game === 2) {
      const order = [...questions().slice(1),questions()[0]];
      markup = `<h3 tabindex="-1">Sự kiện nào diễn ra vào năm ${milestones[item].year}?</h3>
        <form data-match-form><label>Chọn sự kiện <select name="match" required><option value="">Chọn một sự kiện</option>
        ${order.map(i=>`<option value="${i}">${esc(milestones[i].title)}</option>`).join('')}</select></label>
        <button type="submit" class="button button-primary">Ghép mốc</button></form>`;
    } else {
      const local = ![3,4].includes(item[1]);
      const [west,south,east,north] = local ? [98,6,116,25] : [-18,-8,145,73];
      const indices = local ? [0,1,2,5,6] : [2,3,4];
      const markers = indices.map((i,index) => {
        const [lon,lat] = places[i].coords;
        const x = (lon-west)/(east-west)*100 + (local && i===0 ? -8 : local && i===1 ? 8 : local && i===5 ? 6 : 0);
        const y = (north-lat)/(north-south)*100;
        return `<button class="map-marker" type="button" data-answer="${i}" style="--x:${x}%;--y:${y}%" aria-label="Điểm ${index+1}">${index+1}</button>`;
      });
      markup = `<h3 tabindex="-1">${esc(item[0])}</h3><div class="map-surface game-map">
        <img src="/assets/map-${local?'viet-nam':'eurasia'}.svg" alt="Bản đồ ${local?'Việt Nam':'Âu – Á'} có các điểm đánh số" width="800" height="440">
        ${markers.join('')}</div>`;
    }
    panel.innerHTML = title + markup + '<p class="game-feedback" id="game-feedback" role="status"></p>';
  }
  function restart() { round=0; score=0; locked=false; complete=false; renderMenu(); renderRound(); renderCertificate(); }
  function answer(value, button) {
    if (locked || complete) return;
    locked = true;
    const item = questions()[round];
    const correct = game === 1 ? norm(value) === norm(item[1]) : Number(value) === (game === 0 ? item[2] : game === 4 ? item[3] : game === 2 ? item : item[1]);
    const expected = game === 0 ? item[1][item[2]] : game === 1 ? item[1] : game === 2 ? milestones[item].title : game === 3 ? places[item[1]].name : item[2][item[3]];
    if (correct) score++;
    panel.querySelectorAll('button,input,select').forEach(control=>control.disabled=true);
    button?.classList.add(correct ? 'answer-correct' : 'answer-incorrect');
    panel.querySelector('#game-feedback').textContent = correct ? 'Đúng rồi! ' + expected : 'Đáp án là ' + expected + '.';
    panel.insertAdjacentHTML('beforeend',`<button class="button button-primary" type="button" data-next>${round+1===questions().length?'Xem kết quả':'Câu tiếp theo'}</button>`);
    panel.querySelector('[data-next]').focus();
  }
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    if ('level' in button.dataset || 'game' in button.dataset) {
      const attribute = 'level' in button.dataset ? 'level' : 'game';
      const selected = Number(button.dataset[attribute]);
      if (attribute === 'level') level=selected; else game=selected;
      restart();
      menu.querySelector(`[data-${attribute}="${selected}"]`).focus();
    }
    if ('answer' in button.dataset) answer(button.dataset.answer,button);
    if ('replay' in button.dataset) {restart();panel.querySelector('h3').focus();}
    if ('next' in button.dataset) {
      locked=false;
      round++;
      complete = round === questions().length;
      if (complete && score===questions().length) {
        progress[level+':'+game]=true;
        try { localStorage.setItem(progressKey,JSON.stringify(progress)); } catch {}
        renderMenu(); renderCertificate();
      }
      renderRound();panel.querySelector('h3').focus();
    }
    if ('print' in button.dataset) {
      root.querySelector('#certificate-recipient').textContent = root.querySelector('#certificate-name').value.trim() || 'Bạn nhỏ Gia Lâm';
      document.body.classList.add('print-certificate');
      try { window.print(); } finally { document.body.classList.remove('print-certificate'); }
    }
  });
  root.addEventListener('submit',event=>{
    event.preventDefault();
    const values = new FormData(event.target);
    answer(values.get('word') ?? values.get('match'));
  });
  root.addEventListener('input',event=>{
    if (event.target.name !== 'word') return;
    const letters = norm(event.target.value).toUpperCase();
    panel.querySelectorAll('.word-cells span').forEach((cell,index)=>{cell.textContent=letters[index] || '';});
  });
  restart();
}
