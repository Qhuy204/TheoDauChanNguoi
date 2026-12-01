import {biographyEarly,places} from './museum-data.js';

const voyageSource='https://hcma3.hcma.vn/Pages/chi-tiet-tin.aspx?ItemID=40837';
const returnSource='https://hochiminh.vn/tin-tuc/mua-xuan-dau-tien-bac-ho-tro-ve-pac-bo-633';
const existing=(index,extra={})=>{
  const {coords,...place}=places[index];
  return {...place,position:[coords[1],coords[0]],...extra};
};
const port=(name,region,position,date,text)=>({name,region,position,date,text,source:voyageSource});

export const mapStops={
  'hoang-tru':existing(1),
  'lang-sen':existing(0),
  'duc-thanh':{
    name:'Trường Dục Thanh',region:'Phan Thiết',position:[10.9313,108.1022],date:'1910–1911',
    text:'Trước khi vào Sài Gòn, Nguyễn Tất Thành dạy học tại Trường Dục Thanh. Đây là một ngôi trường do các sĩ phu yêu nước thành lập ở Phan Thiết. Sau thời gian dạy học, thầy Thành tiếp tục đi về phía nam.',
    source:biographyEarly,
  },
  'nha-rong':existing(2,{source:voyageSource}),
  singapore:port('Singapore','Cảng Keppel',[1.266,103.83],'Tháng 6/1911',
    'Sau khi rời Sài Gòn, tàu Amiral Latouche-Tréville ghé cảng Keppel ở Singapore. Nguyễn Tất Thành làm phụ bếp trên tàu với tên Văn Ba. Từ Singapore, tàu tiếp tục đi về phía Ấn Độ Dương.'),
  colombo:port('Colombo','Sri Lanka',[6.951,79.852],'Tháng 6/1911',
    'Tàu cập cảng Colombo, trên đảo khi ấy thường được gọi là Ceylon, nay là Sri Lanka. Đây là một điểm dừng được ghi nhận trên hải trình của tàu từ Đông Nam Á đến Pháp.'),
  djibouti:port('Djibouti','Vịnh Aden',[11.608,43.145],'Tháng 6/1911',
    'Tàu đến Djibouti, gần lối vào Biển Đỏ. Từ đây, tàu đi lên phía bắc và qua kênh đào Suez.'),
  'port-said':port('Port Said','Ai Cập',[31.258,32.318],'Tháng 6/1911',
    'Sau khi qua kênh đào Suez, tàu cập Port Said ở phía bắc Ai Cập. Kênh đào nối Biển Đỏ với Địa Trung Hải. Từ Port Said, tàu tiếp tục đi về phía nam nước Pháp.'),
  marseille:port('Marseille','Pháp',[43.302,5.359],'6/7/1911',
    'Tàu cập cảng Marseille ngày 6 tháng 7 năm 1911. Đây là lần đầu Nguyễn Tất Thành đặt chân tới Pháp. Sau chặng đầu tiên này, Người tiếp tục đi và làm việc ở nhiều nước.'),
  london:{
    name:'Luân Đôn',region:'Anh',position:[51.508,-0.128],date:'Từ năm 1913',
    text:'Ở Luân Đôn, Nguyễn Tất Thành làm thuê để sinh sống. Cuối năm 1913, Người làm việc ở khách sạn Drayton Court, sau đó làm phụ bếp tại khách sạn Carlton. Những năm ở Anh cũng là thời gian Người học thêm tiếng Anh.',
    source:biographyEarly,
  },
  paris:{
    name:'Paris',region:'Pháp',position:[48.856,2.352],date:'Năm 1919',
    text:'Trong thời gian sống và hoạt động tại Paris, Nguyễn Ái Quốc cùng những người Việt Nam yêu nước gửi bản Yêu sách của nhân dân An Nam đến Hội nghị Versailles. Bản yêu sách đòi các quyền tự do và bình đẳng cho người Việt Nam.',
    source:biographyEarly,
  },
  tours:existing(3,{name:'Tours',region:'Pháp'}),
  matxcova:existing(4,{name:'Mátxcơva',region:'Liên Xô'}),
  'quang-chau':{
    name:'Quảng Châu',region:'Trung Quốc',position:[23.129,113.264],date:'Từ tháng 11/1924',
    text:'Ở Quảng Châu, Nguyễn Ái Quốc mở lớp huấn luyện cho những thanh niên Việt Nam yêu nước. Năm 1925, Người tham gia thành lập Hội Việt Nam Cách mạng Thanh niên và ra báo Thanh niên.',
    source:'https://hochiminh.vn/tin-tuc/chu-tich-ho-chi-minh-nguon-suc-manh-truyen-cam-hung-6202',
  },
  'huong-cang':{
    name:'Hương Cảng',region:'Hồng Kông',position:[22.314,114.169],date:'1930–1933',
    text:'Đầu năm 1930, Nguyễn Ái Quốc chủ trì hội nghị hợp nhất các tổ chức cộng sản tại Hương Cảng. Năm 1931, Người bị bắt tại đây. Luật sư Frank Loseby giúp bảo vệ Người trong quá trình xét xử.',
    source:'https://tulieuvankien.dangcongsan.vn/c-mac-angghen-lenin-ho-chi-minh/ho-chi-minh/nghien-cuu-hoc-tap-tu-tuong/hop-bao-gioi-thieu-cuon-sach-vu-an-nguyen-ai-quoc-o-hong-kong-2326',
  },
  'pac-bo':existing(5,{source:returnSource,text:'Ngày 28/1/1941, Nguyễn Ái Quốc qua cột mốc biên giới 108 về Cao Bằng. Trong những ngày đầu, Người ở nhà ông Lý Quốc Súng. Từ ngày 8/2, Người sống và làm việc tại hang Cốc Bó ở Pác Bó.'}),
  'tan-trao':{
    name:'Tân Trào',region:'Tuyên Quang',position:[21.804,105.449],date:'Tháng 5/1945',
    text:'Tháng 5/1945, Nguyễn Ái Quốc rời Cao Bằng để đến Tân Trào. Đoàn đi qua nhiều bản làng và đường núi trong 18 ngày. Tại Tân Trào, Người cùng Trung ương Đảng chuẩn bị cho cuộc Tổng khởi nghĩa.',
    source:'https://hochiminh.vn/tin-tuc/tu-pac-bo-den-tan-trao-mo-ra-thoi-dai-ho-chi-minh.html',
  },
  'ba-dinh':existing(6),
};

export const mapViews={
  vietnam:{label:'Việt Nam',stops:['hoang-tru','lang-sen','duc-thanh','nha-rong','pac-bo','tan-trao','ba-dinh']},
  voyage:{label:'Hải trình 1911',stops:['nha-rong','singapore','colombo','djibouti','port-said','marseille']},
  overseas:{label:'1913–1941',stops:['london','paris','tours','matxcova','quang-chau','huong-cang','pac-bo']},
};

// Pairs are latitude and longitude. Intermediate coordinates sketch the sea
// corridors between documented ports. They do not give the ship's exact track.
const at = id=>mapStops[id].position;
export const voyagePath=[
  at('nha-rong'),[10.66,106.77],[10.51,106.83],[10.36,106.93],[9.95,107.1],[8.25,107.0],[5.2,106.1],[2.46,104.99],[1.35,104.3],at('singapore'),
  [1.17,103.65],[1.47,102.57],[2.68,101.06],[4.12,99.3],[5.6,97.38],[6.15,95.1],[6.47,91.8],[6.41,85.9],[5.37,81.26],[5.6,79.95],[6.41,79.63],at('colombo'),
  [7.28,77.87],[8.14,76.2],[9.31,72.5],[10.12,65.4],[11.08,56.42],[12.49,51.76],[12.65,48.4],[12.09,44.04],[11.78,43.37],at('djibouti'),
  [11.82,43.52],[12.08,43.72],[12.46,43.53],[12.84,43.31],[13.22,42.83],[15.39,41.77],[17.86,39.68],[20.7,37.98],[23.66,36.52],[26.15,35.31],[27.69,34.17],
  [28.49,33.22],[29.02,32.93],[29.84,32.54],[30.15,32.56],[30.38,32.4],[30.63,32.34],[30.9,32.32],at('port-said'),
  [31.83,31.71],[33.17,29.07],[34.15,25.36],[34.51,21.94],[35.12,18.32],[36.27,15.27],[37.16,12.07],[37.86,10.5],[38.45,8.06],[39.85,7.55],[41.42,6.28],[42.8,5.25],at('marseille'),
];
