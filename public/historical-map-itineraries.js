import {biographyEarly} from './museum-data.js';
import {historicalStops} from './historical-map-routes.js';

const independenceExhibit = 'https://baotanghochiminh.vn/hanh-trinh-den-doc-lap-tu-do.htm';
const frenchArchives = 'https://luutru.gov.vn/cong-bo-gioi-thieu-tai-lieu/ho-chi-minh-va-hanh-trinh-tim-duong-cuu-nuoc.htm';
const hueMuseum = 'https://baotanghochiminh.vn/hoi-dong-di-san-van-hoa-quoc-gia-thong-qua-4-ho-so-xet-de-nghi-di-tich-cap-quoc-gia-dac-biet-thuoc-he-thong-di-tich-ho-chi-minh-tren-dia-ban-tinh-thua-thien-hue.htm';
const coastalAccount = 'https://nhasanbacho.vn/bai-viet/can-thong-nhat-cac-nguon-tu-lieu-lien-quan-den-cac-hanh-trinh-cua-anh-nguyen-tat-thanh-chu-tich-ho-chi-minh/';
const augustChronicle = 'https://baotanghochiminh.vn/bien-nien-tieu-su/p-629.htm';
const earlyChronicle = ['Biên niên tiểu sử, tập 1',biographyEarly];

const place = (name,region,position,date,text,source)=>({name,region,position,date,text,source});

export const itineraryStops = {
  'new-york':place('New York','Hoa Kỳ',[40.713,-74.006],'15/12/1912',
    'Một bức thư đề tại New York ngày 15 tháng 12 năm 1912, ký tên Paul Tất Thành, là dấu mốc xác nhận Nguyễn Tất Thành từng ở Mỹ. Người gửi thư cho Khâm sứ Trung Kỳ.',biographyEarly),
  boston:place('Boston','Hoa Kỳ',[42.36,-71.059],'Khoảng 1912–1913',
    'Theo phần giới thiệu của Bảo tàng Hồ Chí Minh, Nguyễn Tất Thành dừng ở New York rồi đến Boston. Tư liệu ghi thứ tự hai thành phố, còn cách di chuyển giữa hai nơi chưa rõ.',independenceExhibit),
  'le-havre-1913':place('Le Havre','Pháp',[49.486,0.122],'Khoảng quý I/1913',
    'Biên niên ghi Nguyễn Tất Thành rời Mỹ bằng tàu và trở lại cảng Le Havre trước khi sang Anh. Cảng khởi hành ở Mỹ và các điểm ghé dọc chuyến tàu chưa được nêu.',biographyEarly),
  'paris-return':{...historicalStops.paris,date:'Trở lại Pháp khoảng cuối 1917 · Paris năm 1919',
    text:'Nguyễn Tất Thành rời Anh và trở lại Pháp khoảng cuối năm 1917. Tại Paris, người thanh niên Việt Nam cùng các đồng chí gửi bản Yêu sách của nhân dân An Nam tới Hội nghị Versailles vào tháng 6 năm 1919, với tên Nguyễn Ái Quốc.',
    source:biographyEarly},
  'tours-1920':{...historicalStops.tours,date:'Tháng 12/1920',
    text:'Nguyễn Ái Quốc phát biểu tại Đại hội Đảng Xã hội Pháp ở thành phố Tours. Tại đại hội, Người đứng về phía những người tán thành gia nhập Quốc tế Cộng sản và tham gia thành lập Đảng Cộng sản Pháp.',
    source:frenchArchives},
  'hue-childhood':place('Nhà ở phố Mai Thúc Loan','Kinh thành Huế',[16.479,107.579],'Từ khoảng năm 1895',
    'Khi còn nhỏ, Nguyễn Sinh Cung theo cha mẹ từ Nghệ An vào Huế. Gia đình có thời gian sống trong ngôi nhà trên phố Mai Thúc Loan, nay là nhà lưu niệm ở số 158 (số cũ 112).',hueMuseum),
  'duong-no':place('Làng Dương Nỗ','Huế',[16.51417,107.60111],'1898–1900',
    'Khi ông Nguyễn Sinh Sắc đến Dương Nỗ dạy học, Nguyễn Sinh Cung cùng anh trai theo cha về làng ở. Tại đây, cậu bắt đầu học chữ Hán với cha.',biographyEarly),
  'quoc-hoc':place('Trường Quốc Học','Huế',[16.4606,107.581],'Từ năm 1908',
    'Sau khi trở lại Huế và học ở Trường Pháp – Việt Đông Ba, Nguyễn Tất Thành vào Quốc Học Huế. Ngôi trường là một trong những địa điểm lưu niệm thời niên thiếu của Bác.',hueMuseum),
  'quy-nhon':place('Quy Nhơn','Bình Định',[13.776,109.239],'1909–1910',
    'Cha gửi Nguyễn Tất Thành đến Quy Nhơn học thêm tiếng Pháp với thầy Phạm Ngọc Thọ. Sau thời gian ở đây, anh đi về phía nam và dừng lại dạy học tại Phan Thiết.',biographyEarly),
  'ninh-chu':place('Cửa biển Ninh Chữ','Ninh Thuận',[11.591,109.052],'Khoảng năm 1910',
    'Theo tư liệu địa phương được Khu di tích Phủ Chủ tịch dẫn lại, Nguyễn Tất Thành theo ghe buôn từ Quy Nhơn và ghé cửa biển Ninh Chữ trên đường vào Bình Thuận.',coastalAccount),
  duong:place('Duồng','Vùng Chí Công, Bình Thuận',[11.183,108.6215],'Khoảng năm 1910',
    'Theo cùng tư liệu của Bình Thuận, Nguyễn Tất Thành đến Duồng tìm cụ Trương Gia Mô. Sau đó hai người đi đường biển vào Phan Thiết, nơi cụ Mô giới thiệu anh vào dạy tại Trường Dục Thanh.',coastalAccount),
  'sai-gon-1911':place('Nhà số 5 Châu Văn Liêm','Chợ Lớn, Sài Gòn',[10.752,106.66],'Đầu năm 1911',
    'Sau khi rời Trường Dục Thanh, Nguyễn Tất Thành có thời gian ở tại cơ sở Liên Thành tại Sài Gòn. Một trong các địa chỉ được ghi lại là số 3 đường Tổng đốc Phương, nay là số 5 Châu Văn Liêm.',biographyEarly),
  'tan-trao-august':{...historicalStops['tan-trao'],date:'22/8/1945',source:augustChronicle,
    text:'Sáng 22 tháng 8, Hồ Chí Minh rời Tân Trào về Hà Nội. Người đi qua đèo Khế và Cù Vân. Vì chưa khỏi ốm, có lúc Người phải nằm cáng.'},
  'deo-khe':place('Đèo Khế','Giữa Sơn Dương và Đại Từ',[21.68694,105.48556],'22/8/1945',
    'Đoàn đi theo đường đèo Khế từ phía Tân Trào sang Đại Từ rồi qua Cù Vân. Đèo nằm ở vùng giáp ranh Tuyên Quang và Thái Nguyên.',augustChronicle),
  'cu-van':place('Cù Vân','Đại Từ, Thái Nguyên',[21.63333,105.73333],'22/8/1945',
    'Cù Vân nằm trên đường Hồ Chí Minh đi qua trong ngày đầu rời Tân Trào. Tối hôm đó, Người tiếp tục đi ô tô tới thị xã Thái Nguyên.',augustChronicle),
  'thai-nguyen':place('Thị xã Thái Nguyên','Thái Nguyên',[21.594,105.844],'Tối 22/8/1945',
    'Sau khi đến thị xã, Hồ Chí Minh gặp các đồng chí ở Thái Nguyên. Hôm sau đoàn tiếp tục về Hà Nội, qua địa phận huyện Đa Phúc.',augustChronicle),
  'da-phuc':place('Vùng Đa Phúc','Khu vực Sóc Sơn, Hà Nội',[21.254,105.848],'23/8/1945',
    'Biên niên ghi xe chở Hồ Chí Minh đi qua huyện Đa Phúc cũ trước khi Người sang sông Hồng bằng đò. Ghim đánh dấu khu vực huyện cũ.',augustChronicle),
  'phu-xa':place('Đình Phú Xá','Phú Thượng, Hà Nội',[21.08767,105.81208],'23/8/1945',
    'Sau khi qua sông Hồng bằng đò ở bến Phú Xá, Hồ Chí Minh tạm nghỉ ở đình làng. Tại đây, Người nghe báo cáo về tình hình ở nội thành Hà Nội.',augustChronicle),
  'lang-ga':place('Làng Gạ (Phú Gia)','Phú Thượng, Hà Nội',[21.081,105.806],'23–25/8/1945',
    'Hồ Chí Minh ở nhà cụ Nguyễn Thị An và gia đình. Tại làng Gạ, Người nghe báo cáo về tình hình sau Tổng khởi nghĩa trước khi vào nội thành.',augustChronicle),
  'nhat-tan':place('Nhật Tân','Tây Hồ, Hà Nội',[21.076,105.827],'25/8/1945',
    'Từ làng Gạ, Hồ Chí Minh đi ô tô cùng đồng chí Trường Chinh vào nội thành. Biên niên ghi xe qua Nhật Tân, rồi tới Yên Phụ.',augustChronicle),
  'yen-phu':place('Yên Phụ','Tây Hồ, Hà Nội',[21.056,105.839],'25/8/1945',
    'Từ phía Nhật Tân, xe đi qua Yên Phụ trước khi vào khu phố Hàng Đậu. Yên Phụ là một trong các địa danh Biên niên ghi trên đường vào phố cổ.',augustChronicle),
  'hang-dau':place('Hàng Đậu','Phố cổ Hà Nội',[21.03994,105.84759],'25/8/1945',
    'Xe qua Hàng Đậu, Hàng Giấy, Hàng Đường rồi Hàng Ngang. Đoàn vòng đến số 35 Hàng Cân để vào ngôi nhà ở số 48 Hàng Ngang qua lối sau.',augustChronicle),
  'hang-ngang':place('48 Hàng Ngang','Phố cổ Hà Nội',[21.03463,105.85025],'Từ 25/8/1945',
    'Từ lối vào ở số 35 Hàng Cân, Hồ Chí Minh lên tầng hai nhà số 48 Hàng Ngang. Tại ngôi nhà của gia đình ông Trịnh Văn Bô và bà Hoàng Thị Minh Hồ, Người chuẩn bị bản Tuyên ngôn Độc lập.',augustChronicle),
};

const position = id=>(itineraryStops[id] ?? historicalStops[id]).position;
const path = (mode,...points)=>({mode,points:points.map(point=>typeof point === 'string' ? position(point) : point)});
const augustSource = ['Bảo tàng Hồ Chí Minh · Biên niên tháng 8/1945',augustChronicle];

export const earlyOverseasRoutes = {
  'us-uk-france':{
    label:'1912–1923 · Mỹ, Anh và trở lại Pháp',
    stops:['new-york','boston','le-havre-1913','london','paris-return','tours-1920'],
    note:'Biên niên ghi Bác đi tàu từ Mỹ về Le Havre rồi sang Anh. Các ghim đánh dấu những nơi đã xác định. Tư liệu chưa nêu đủ cảng và điểm ghé để vẽ đường vượt Đại Tây Dương và eo biển Manche.',
    sources:[earlyChronicle,['Bảo tàng Hồ Chí Minh · Hành trình đến Độc lập, Tự do',independenceExhibit],['Tư liệu lưu trữ về Đại hội Tours',frenchArchives]],
  },
};

export const domesticRoutes = {
  childhood:{
    label:'1895–1909 · Từ Nghệ An vào Huế',
    stops:['hoang-tru','hue-childhood','duong-no','quoc-hoc'],
    note:'Các ghim ghi lại quê ngoại và những nơi Bác từng sống, học tập ở Huế. Tư liệu kể về các lần chuyển chỗ ở nhưng chưa chỉ rõ từng đoạn đường.',
    sources:[earlyChronicle,['Hồ sơ di tích thời niên thiếu ở Huế',hueMuseum]],
  },
  'to-saigon':{
    label:'1909–1911 · Từ Quy Nhơn vào Sài Gòn',
    stops:['quy-nhon','ninh-chu','duong','duc-thanh','sai-gon-1911','nha-rong'],
    paths:[
      path('sea','quy-nhon',[13.746,109.265],[13.689,109.31],[13.435,109.431],[13.035,109.484],[12.64,109.46],[12.28,109.403],[11.95,109.321],[11.713,109.264],[11.575,109.153],'ninh-chu'),
      path('sea','duong',[11.167,108.64],[11.101,108.595],[10.97,108.439],[10.879,108.31],[10.889,108.212],[10.911,108.117],[10.921,108.109]),
    ],
    note:'Đường biển phác theo tư liệu Bình Thuận về chặng Quy Nhơn – Ninh Chữ và Duồng – Phan Thiết. Tư liệu về cách đi từ Phan Thiết vào Sài Gòn còn khác nhau.',
    sources:[earlyChronicle,['Khu di tích Phủ Chủ tịch · Đối chiếu tư liệu hành trình',coastalAccount]],
    maxZoom:10,
  },
  'to-hanoi':{
    label:'22–25/8/1945 · Từ Tân Trào về Hà Nội',
    stops:['tan-trao-august','deo-khe','cu-van','thai-nguyen','da-phuc','phu-xa','lang-ga','nhat-tan','yen-phu','hang-dau','hang-ngang'],
    paths:[
      path('land','tan-trao-august','deo-khe','cu-van','thai-nguyen','da-phuc'),
      path('land','phu-xa','lang-ga','nhat-tan','yen-phu','hang-dau',[21.0386,105.8481],[21.03665,105.85026],[21.03558,105.85031],[21.03488,105.84952],'hang-ngang'),
    ],
    note:'Nét đứt phác họa đường qua các địa danh được ghi trong Biên niên. Tư liệu ghi Bác sang sông Hồng bằng đò và cập bến Phú Xá.',
    sources:[augustSource],
    maxZoom:15,
  },
};
