import {biographyEarly,biographyLater} from './museum-data.js';
import {mapStops,voyagePath} from './historical-map-data.js';

const siberiaSource = 'https://nhasanbacho.vn/bai-viet/mot-so-hoat-dong-cua-nguyen-ai-quoc-trong-nam-dau-tien-tren-que-huong-cua-cach-mang-thang-muoi-1923-1924-3511/';
const quangChauSource = 'https://baotanghochiminh.vn/tu-quang-chau-nguyen-ai-quoc-gui-ba-buc-thu-ve-matxcova.htm';
const borderSource = 'https://hochiminh.vn/tin-tuc/nguoi-ve-mang-toi-nhung-mua-xuan-dat-nuoc-3903';
const tanTraoSource = biographyLater;
const choDonSource = 'https://chodon.thainguyen.gov.vn/chuyen-muc-tin-tuc/cho-don-dau-an-trong-hanh-trinh-thang-5-nam-1945-cua-chu-tich-ho-chi-minh-262635';
const departure1946 = 'https://baotanghochiminh.vn/bien-nien-tieu-su/p-392.htm';
const telegram1946 = 'https://baotanghochiminh.vn/bien-nien-tieu-su/p-382.htm';
const arrival1946 = 'https://baotanghochiminh.vn/bien-nien-tieu-su/p-380.htm';
const biographyRef = ['Biên niên tiểu sử, tập 1',biographyEarly];

const stop = (name,region,position,date,text,source)=>({name,region,position,date,text,source});
const revisit = (id,date,text,source)=>({...mapStops[id],date,text,source});

export const historicalStops = {
  ...mapStops,
  'pac-bo':{...mapStops['pac-bo'],position:[22.97889,106.05167]},
  'tan-trao':{...mapStops['tan-trao'],position:[21.77556,105.47111]},
  'paris-1923':revisit('paris','13/6/1923','Nguyễn Ái Quốc rời Paris bằng tàu hỏa để sang Đức. Từ đây, Người làm thủ tục đi Liên Xô.',biographyEarly),
  'berlin-1923':stop('Berlin','Đức',[52.52,13.405],'Tháng 6/1923',
    'Tại Berlin, Nguyễn Ái Quốc được cấp giấy đi đường và thị thực nhập cảnh với bí danh Chen Vang. Giấy thị thực ghi thương cảng Pêtơrôgrát là nơi nhập cảnh.',biographyEarly),
  hamburg:stop('Hamburg','Đức',[53.535,9.966],'Cuối tháng 6/1923',
    'Nguyễn Ái Quốc lên tàu Các Lípnếch tại cảng Hamburg để đi Pêtơrôgrát. Người lên tàu sau ngày 25 và trước ngày 30 tháng 6.',biographyEarly),
  petrograd:stop('Pêtơrôgrát','Nay là Sankt-Peterburg',[59.934,30.232],'30/6/1923',
    'Tàu đến cảng Pêtơrôgrát ngày 30 tháng 6. Nguyễn Ái Quốc xuất trình hộ chiếu mang tên Chen Vang khi nhập cảnh và lưu lại một thời gian ngắn trước khi đến Mátxcơva.',biographyEarly),
  'matxcova-1923':revisit('matxcova','Đầu tháng 7/1923',
    'Nguyễn Ái Quốc đến Mátxcơva sau khi rời Pêtơrôgrát. Tại đây, Người tham gia hoạt động với Quốc tế Cộng sản và dự Hội nghị Quốc tế Nông dân vào tháng 10.',biographyEarly),
  'matxcova-1924':revisit('matxcova','Tháng 10/1924',
    'Sau khi được Quốc tế Cộng sản đồng ý cử sang Trung Quốc, Nguyễn Ái Quốc rời ga xe lửa Mátxcơva đi Vlađivôxtốc.',siberiaSource),
  vladivostok:stop('Vlađivôxtốc','Viễn Đông, Liên Xô',[43.111,131.884],'Cuối năm 1924',
    'Sau chặng tàu hỏa xuyên Xibêri, Nguyễn Ái Quốc dừng ở Vlađivôxtốc. Từ cảng này, Người lên tàu đi Trung Quốc.',siberiaSource),
  'quang-chau-1924':revisit('quang-chau','11/11/1924',
    'Nguyễn Ái Quốc tới Quảng Châu ngày 11 tháng 11. Hôm sau, Người viết thư báo tin đã đến nơi cho các đồng chí ở Mátxcơva.',quangChauSource),
  'berlin-1928':stop('Berlin','Đức',[52.52,13.405],'Đầu tháng 6/1928',
    'Nguyễn Ái Quốc rời Đức để trở về gần Tổ quốc. Người đi qua Thụy Sĩ rồi sang Ý.',biographyEarly),
  switzerland:stop('Thụy Sĩ','Chặng qua biên giới sang Ý',[46.83,8.23],'Tháng 6/1928',
    'Biên niên ghi Nguyễn Ái Quốc đi qua Thụy Sĩ trước khi vào Ý. Ghim trên bản đồ đánh dấu khu vực Thụy Sĩ.',biographyEarly),
  milan:stop('Milan','Ý',[45.464,9.19],'Tháng 6/1928',
    'Trên đường qua miền bắc nước Ý, Nguyễn Ái Quốc ghé xem hội chợ ở Milan. Sau đó Người tiếp tục đi về phía nam.',biographyEarly),
  rome:stop('Roma','Ý',[41.893,12.483],'Tháng 6/1928',
    'Trong thời gian qua Roma, Nguyễn Ái Quốc bị cảnh sát hỏi giấy tờ. Rời Roma, Người đi tiếp đến cảng Napoli.',biographyEarly),
  naples:stop('Napoli','Ý',[40.838,14.267],'Cuối tháng 6/1928',
    'Tại cảng Napoli, Nguyễn Ái Quốc lên một tàu Nhật Bản đi Xiêm. Trên chuyến đi, Người dừng ở đảo Xâylan ít ngày.',biographyEarly),
  ceylon:stop('Xâylan','Nay là Sri Lanka',[6.951,79.852],'Giữa năm 1928',
    'Nguyễn Ái Quốc dừng ở Xâylan ít ngày rồi đổi tàu đi Xiêm. Ghim đánh dấu khu vực đảo theo ghi chép của biên niên.',biographyEarly),
  bangkok:stop('Băng Cốc','Cảng Khoong Tơi, Xiêm',[13.709,100.578],'Đầu tháng 7/1928',
    'Nguyễn Ái Quốc đến cảng Khoong Tơi ở Băng Cốc với giấy tờ mang tên Nguyễn Lai. Từ đây, Người bắt đầu những tháng hoạt động trong cộng đồng người Việt ở Xiêm.',biographyEarly),
  'moc-108':stop('Cột mốc 108','Biên giới Việt Nam – Trung Quốc',[22.99113,106.04785],'28/1/1941',
    'Từ vùng Tĩnh Tây, Nguyễn Ái Quốc cùng các đồng chí qua cột mốc 108 để trở về Tổ quốc. Sau khi vượt biên giới, đoàn về bản Pác Bó.',borderSource),
  'pac-bo-1941':{...mapStops['pac-bo'],position:[22.97889,106.05167],date:'28/1/1941',source:borderSource,
    text:'Trong những ngày đầu trở về nước, Nguyễn Ái Quốc ở tại nhà ông Lý Quốc Súng, còn gọi là Máy Lỳ, ở bản Pác Bó.'},
  'coc-bo':stop('Hang Cốc Bó','Pác Bó, Cao Bằng',[22.98728,106.05027],'8/2/1941',
    'Từ ngày 8 tháng 2, Nguyễn Ái Quốc chuyển vào hang Cốc Bó để sống và làm việc. Gần hang có con suối Người đặt tên là suối Lênin.',borderSource),
  'pac-bo-1945':{...mapStops['pac-bo'],position:[22.97889,106.05167],date:'4/5/1945',source:tanTraoSource,
    text:'Từ lán Khuổi Nặm ở Pác Bó, Hồ Chí Minh cùng đoàn lên đường về Tân Trào. Buổi tối ngày đầu tiên, đoàn đến Bản Nưa, xã Đào Ngạn.'},
  'ban-nua':stop('Bản Nưa','Đào Ngạn, Cao Bằng',[22.85889,106.08861],'4/5/1945',
    'Bản Nưa là nơi đoàn dừng chân tối 4 tháng 5. Hôm sau, đoàn tiếp tục đi về căn cứ Lam Sơn.',tanTraoSource),
  'lam-son':stop('Căn cứ Lam Sơn','Hồng Việt, Cao Bằng',[22.711,106.143],'5–8/5/1945',
    'Đoàn dừng ở căn cứ Lam Sơn vài ngày. Hồ Chí Minh trao đổi với các cán bộ Trung ương và Liên Tỉnh ủy Cao – Bắc – Lạng về việc chuẩn bị tổng khởi nghĩa.',tanTraoSource),
  'hoang-phai':stop('Hoàng Phài','Cốc Đán, Ngân Sơn',[22.49972,105.97167],'11/5/1945',
    'Đoàn đến Hoàng Phài, xã Cốc Đán. Tối hôm đó, Hồ Chí Minh gặp gỡ cán bộ và đại diện các đoàn thể địa phương.',tanTraoSource),
  'cho-ra':stop('Chợ Rã','Ba Bể, Bắc Kạn',[22.4575,105.7328],'13/5/1945',
    'Sau khi đi qua vùng Ngân Sơn và theo các đường mòn sang Ba Bể, đoàn đến châu lỵ Chợ Rã. Đoàn nghỉ đêm ở nhà thương châu lỵ.',tanTraoSource),
  'ban-cai':stop('Bản Cài','Phương Viên, Chợ Đồn',[22.19667,105.645],'15/5/1945',
    'Đoàn đến Bản Cài thuộc thôn Nà Làng và nghỉ tại nhà ông Hoàng Văn Cao. Hôm sau, khi phát hiện có quân Nhật gần đường đi, đoàn chuyển hướng qua các lối rừng.',choDonSource),
  'na-kien':stop('Nà Kiến','Nghĩa Tá, Chợ Đồn',[22.07639,105.53806],'17–20/5/1945',
    'Đoàn đến Nà Kiến ngày 17 tháng 5 và gặp Võ Nguyên Giáp lên đón. Đến ngày 20, đoàn đi vào Tuyên Quang, qua Pá Hóp, bản Pài và bản Pình rồi nghỉ đêm ở bản Coóc.',tanTraoSource),
  'hong-thai':stop('Đình Hồng Thái','Tân Trào, Tuyên Quang',[21.77694,105.43667],'21/5/1945',
    'Đoàn đến đình Hồng Thái ngày 21 tháng 5 và được các cán bộ địa phương đón. Sau đó Hồ Chí Minh về làng Tân Lập, nơi Người tiếp tục chuẩn bị cho Tổng khởi nghĩa.',tanTraoSource),
  'tan-trao-1945':{...mapStops['tan-trao'],position:[21.77556,105.47111],date:'Từ 21/5/1945',source:tanTraoSource,
    text:'Sau khi đến Đình Hồng Thái, Hồ Chí Minh về làng Tân Lập và ở nhà ông Nguyễn Tiến Sự. Sau đó Người chuyển lên lán Nà Nưa, tiếp tục chỉ đạo công tác chuẩn bị tổng khởi nghĩa.'},
  toulon:stop('Toulon','Pháp',[43.117,5.93],'18/9/1946',
    'Kết thúc chuyến thăm Pháp, Chủ tịch Hồ Chí Minh đến quân cảng Toulon để lên chiến hạm Dumont d’Urville về Việt Nam.',departure1946),
  'port-said-1946':revisit('port-said','22/9/1946',
    'Trên đường về Việt Nam, chiến hạm cập cảng Port Said. Tại đây Chủ tịch Hồ Chí Minh viết thư kể về những ngày trên tàu.',departure1946),
  'djibouti-1946':revisit('djibouti','28/9/1946',
    'Chiến hạm dừng ở Djibouti. Tại đây, Chủ tịch Hồ Chí Minh gửi điện báo về nước và cho biết điểm dừng tiếp theo là Trincomalee.',telegram1946),
  trincomalee:stop('Trincomalee','Xâylan, nay là Sri Lanka',[8.558,81.232],'9–10/10/1946',
    'Chiến hạm ghé Trincomalee ở bờ đông đảo Sri Lanka. Sau khi rời cảng, Chủ tịch Hồ Chí Minh tiếp tục gửi điện từ trên tàu.',telegram1946),
  'cam-ranh':stop('Vịnh Cam Ranh','Khánh Hòa',[11.91,109.21],'18/10/1946',
    'Chiến hạm đưa Chủ tịch Hồ Chí Minh vào vịnh Cam Ranh. Tại đây Người dự cuộc gặp với phía Pháp và đề nghị các nhà báo góp phần tuyên truyền việc thi hành Tạm ước.',arrival1946),
  'hai-phong':stop('Hải Phòng','Bến Ngự',[20.868,106.693],'20/10/1946',
    'Chiến hạm về đến Hải Phòng, kết thúc hải trình từ Pháp. Chủ tịch Hồ Chí Minh gặp các đại biểu địa phương rồi về Hà Nội.',arrival1946),
};

const position = id=>historicalStops[id].position;
const sea = (...waypoints)=>segment('sea',waypoints);
const land = (...waypoints)=>segment('land',waypoints);

function segment(mode,waypoints) {
  return {mode,points:waypoints.map(point=>typeof point==='string' ? position(point) : point)};
}

// Reuse the maritime corridors drawn for the 1911 illustration.
// The numeric waypoints shape the lines only. Named stops come from the sources.
const between = (from,to)=>voyagePath.slice(voyagePath.indexOf(position(from))+1,voyagePath.indexOf(position(to)));
const suezSouth = between('djibouti','port-said').reverse();
const mediterraneanEast = between('port-said','marseille').reverse().slice(3);
const malaccaEast = [[6.52,95.95],[6.34,97.4],[5.74,98.55],[4.62,99.15],[3.5,100.02],[2.48,101.08],[1.18,103.61],[1.35,104.49]];

export const historicalRoutes = {
  'france-ussr-1923':{
    label:'1923 · Từ Pháp sang Liên Xô',
    stops:['paris-1923','berlin-1923','hamburg','petrograd','matxcova-1923'],
    paths:[land('paris-1923','berlin-1923','hamburg'),
      sea('hamburg',[53.88,9.1],[54.04,8.15],[55.44,7.45],[56.9,7.75],[57.65,8.8],[58.05,10.2],[57.75,11],
        [56.28,12.11],[56.05,12.68],[55.67,12.76],[55.31,12.63],[55.22,12.88],[55.21,13.6],[55.24,17.65],
        [57.5,20.15],[59.61,23.45],[59.88,27.5],[59.88,28.85],[59.97,29.55],[59.94,29.94],'petrograd'),
      land('petrograd','matxcova-1923')],
    sources:[biographyRef],
  },
  'ussr-china-1924':{
    label:'1924 · Từ Liên Xô đến Quảng Châu',
    stops:['matxcova-1924','vladivostok','quang-chau-1924'],
    paths:[
      land('matxcova-1924',[57.95,56.25],[56.84,60.6],[55,73.37],[55,82.92],[56,92.87],[52.27,104.28],[51.83,107.58],[52.03,113.5],[53.74,127],[48.48,135.07],'vladivostok'),
      sea('vladivostok',[42.52,131.43],[40.4,131.17],[36.1,130.56],[33.72,129.25],[30.84,125.8],[26.07,121.41],[24.62,119.63],[22.99,117.1],[21.99,114.35],[22.1,113.83],[22.62,113.68],'quang-chau-1924'),
    ],
    sources:[['Khu di tích Phủ Chủ tịch',siberiaSource],['Thư gửi từ Quảng Châu',quangChauSource]],
  },
  'europe-siam-1928':{
    label:'1928 · Từ Đức qua Ý sang Xiêm',
    stops:['berlin-1928','switzerland','milan','rome','naples','ceylon','bangkok'],
    paths:[
      land('berlin-1928','switzerland','milan','rome','naples'),
      sea('naples',[40.28,14],[39.02,14.7],[38.24,15.57],[37.6,16.15],[35.55,19.1],[34.2,26.6],[31.8,32.4],position('port-said'),...suezSouth,[11.72,43.36],[12.3,44.1],[12.5,51.9],[9.76,65.69],[7.19,77.2],'ceylon'),
      sea('ceylon',[6.25,79.75],[5.68,80.78],[6.44,89.2],...malaccaEast,[4.63,104.48],[8.5,102.55],[12.43,100.75],'bangkok'),
    ],
    sources:[biographyRef,['Bảo tàng Hồ Chí Minh · Từ Napoli đi Xiêm','https://baotanghochiminh.vn/tu-cang-napoli-napoli-nguyen-ai-quoc-dap-tau-nhat-ban-di-xiem.htm']],
  },
  'pac-bo-1941':{
    label:'1941 · Qua mốc 108 về Pác Bó',
    stops:['moc-108','pac-bo-1941','coc-bo'],
    paths:[land('moc-108','pac-bo-1941','coc-bo')],
    sources:[['Cổng thông tin Hồ Chí Minh',borderSource]],
    maxZoom:15,
  },
  'tan-trao-1945':{
    label:'1945 · Từ Pác Bó đến Tân Trào',
    stops:['pac-bo-1945','ban-nua','lam-son','hoang-phai','cho-ra','ban-cai','na-kien','hong-thai','tan-trao-1945'],
    paths:[land('pac-bo-1945','ban-nua','lam-son','hoang-phai','cho-ra','ban-cai','na-kien','hong-thai','tan-trao-1945')],
    sources:[['Biên niên tiểu sử, tập 2',tanTraoSource],['Cổng thông tin Chợ Đồn',choDonSource]],
    maxZoom:10,
  },
  'france-vietnam-1946':{
    label:'1946 · Từ Toulon về Hải Phòng',
    stops:['toulon','port-said-1946','djibouti-1946','trincomalee','cam-ranh','hai-phong'],
    paths:[
      sea('toulon',[42.76,6.09],...mediterraneanEast,'port-said-1946',...suezSouth,'djibouti-1946',
        [11.73,43.4],[12.31,44.13],[12.53,51.84],[10.23,64.74],[7.34,76.9],[5.4,80.55],[6.25,82.35],[8.51,81.7],'trincomalee',
        [8.72,81.83],[7.11,90.9],...malaccaEast,[5.15,106.1],[8.91,109.45],[11.38,109.65],'cam-ranh',
        [11.83,109.32],[12.9,109.79],[14.91,109.46],[16.26,108.72],[17.98,107.72],[19.53,107.24],[20.57,106.99],'hai-phong'),
    ],
    sources:[['Bảo tàng Hồ Chí Minh · Rời Pháp',departure1946],['Điện từ chiến hạm',telegram1946],['Cam Ranh và Hải Phòng',arrival1946]],
  },
};
