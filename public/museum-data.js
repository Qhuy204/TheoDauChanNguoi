export const biography = 'https://hochiminh.vn/cuoc-doi-su-nghiep/tieu-su-ho-chi-minh/tieu-su-chu-tich-ho-chi-minh-1890-1969-9';
export const biographyEarly = 'https://hochiminh.vn/book/cuoc-doi-su-nghiep/bien-nien-tieu-su-ho-chi-minh/ho-chi-minh-bien-nien-tieu-su-tap-1-19-5-1890-1929-21';
export const biographyLater = 'https://hochiminh.vn/book/cuoc-doi-su-nghiep/bien-nien-tieu-su-ho-chi-minh/ho-chi-minh-bien-nien-tieu-su-tap-2-1930-9-1945-22';
export const kimLien = 'https://baotanghochiminh.vn/hoat-dong-nghien-cuu-suu-tam-tai-lieu-hien-vat-tai-khu-di-tich-kim-lien.htm';
export const independence = 'https://luutru.gov.vn/cong-bo-gioi-thieu-tai-lieu/ban-tuyen-ngon-doc-lap-va-mot-so-hinh-anh-ngay-2-9-1945-tai-quang-truong-ba-dinh-lich-su.htm';
export const letters = 'https://hochiminh.vn/tu-tuong-dao-duc-ho-chi-minh/nghien-cuu-tu-tuong-dao-duc-ho-chi-minh/hai-buc-thu-bac-ho-gui-nganh-giao-duc-7829';
export const testament = 'https://commons.wikimedia.org/wiki/File:Ho_Chi_Minh%27s_will_1968_handwriting_version.pdf';

export const museumImages = {
  'kim-lien': {
    title:'Khu di tích Kim Liên', src:'assets/kim-lien-museum.webp', kind:'photo', date:'24/12/2008',
    alt:'Sân và các công trình tại Khu di tích lịch sử Kim Liên ở Nghệ An',
    caption:'Khu di tích Kim Liên, Nghệ An. Ảnh chụp năm 2008.',
    url:'https://commons.wikimedia.org/wiki/File:Kim_Lien_Monuments_Park.JPG',
    credit:'Liftold / Wikimedia Commons · CC BY-SA 3.0 · Ảnh thu nhỏ.',
    licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  'moscow': {
    title:'Thẻ đại biểu tư vấn của Nguyễn Ái Quốc', src:'assets/moscow-1924.webp', kind:'archive', date:'1924',
    alt:'Thẻ đại biểu tư vấn cấp cho Nguyễn Ái Quốc tại Mátxcơva năm 1924',
    caption:'Thẻ đại biểu tư vấn dự Đại hội V Quốc tế Cộng sản, Mátxcơva, 1924.',
    url:'https://commons.wikimedia.org/wiki/File:Advisory_delegate_card_issued_to_Nguyen_Ai_Quoc_to_attend_the_5th_Congress_of_the_Communist_International,_held_in_Moscow,_Russia_in_1924.jpg',
    credit:'Đại hội V Quốc tế Cộng sản / Wikimedia Commons · Tài liệu thuộc phạm vi công cộng theo hồ sơ nguồn · Ảnh đổi định dạng.',
  },
  'nha-rong': {
    title: 'Bến Nhà Rồng', src: 'assets/nha-rong-museum.webp', kind: 'photo', date: 'Ảnh di tích',
    alt: 'Tòa nhà Bến Nhà Rồng bên bờ sông Sài Gòn',
    caption: 'Bến Nhà Rồng ngày nay, nơi đặt Bảo tàng Hồ Chí Minh – Chi nhánh Thành phố Hồ Chí Minh.',
    url: 'https://commons.wikimedia.org/wiki/File:Ho_Chi_Minh_Museum,_in_Saigon_9.jpg',
    credit: 'Syced / Wikimedia Commons · CC0 1.0 · Ảnh thu nhỏ.',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
  'ba-dinh': {
    title: 'Quảng trường Ba Đình ngày 2/9/1945', src: 'assets/ba-dinh-1945.webp', kind: 'archive', date: '2/9/1945',
    alt: 'Đông đảo người dân dự lễ Độc lập tại Quảng trường Ba Đình năm 1945',
    caption: 'Quang cảnh lễ Độc lập tại Quảng trường Ba Đình, Hà Nội.',
    url: 'https://commons.wikimedia.org/wiki/File:Ba_Dinh_Square_September_2nd,_1945.jpg',
    credit: 'Tác giả chưa rõ / Wikimedia Commons · Phạm vi công cộng tại Việt Nam theo hồ sơ ảnh · Ảnh thu nhỏ.',
  },
  'nha-san': {
    title: 'Nhà sàn của Bác tại Phủ Chủ tịch', src: 'assets/stilt-house.webp', kind: 'photo', date: '4/11/2017',
    alt: 'Ngôi nhà sàn gỗ của Bác trong khuôn viên Phủ Chủ tịch',
    caption: 'Nhà sàn trong Khu di tích Chủ tịch Hồ Chí Minh tại Phủ Chủ tịch, Hà Nội.',
    url: 'https://commons.wikimedia.org/wiki/File:Ho_Chi_Minh%27s_Stilt_House,_Hanoi_(2)_(24622695398).jpg',
    credit: 'Richard Mortel / Wikimedia Commons · CC BY 2.0 · Ảnh thu nhỏ.',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
  },
};

// A contextual image is identified in its own caption and source.
export const milestones = [
  {year:'1890', date:'19/5/1890', title:'Tuổi thơ ở Nghệ An', image:'kim-lien', stage:'tuoi-tho', source:biographyEarly,
    text:'Nguyễn Sinh Cung, tên thuở nhỏ của Bác Hồ, sinh tại làng Hoàng Trù, quê mẹ. Làng Sen, quê cha, cũng là nơi gắn bó với tuổi thơ của Người.',
    question:'Bác Hồ sinh ở làng nào?', answer:'Làng Hoàng Trù, thuộc vùng Kim Liên, Nghệ An.'},
  {year:'1911', date:'5/6/1911', title:'Ra đi tìm đường cứu nước', image:'nha-rong', stage:'ra-di', source:biography,
    text:'Từ cảng Sài Gòn, Nguyễn Tất Thành lên tàu Amiral Latouche-Tréville. Công việc trên tàu mở đầu những năm Người đi nhiều nước và sống cùng người lao động.',
    question:'Nguyễn Tất Thành ra đi từ bến cảng nào?', answer:'Bến Nhà Rồng, cảng Sài Gòn.'},
  {year:'1920', date:'Tháng 12/1920', title:'Tham dự Đại hội Tours', image:'tours', stage:'con-duong', source:biographyEarly,
    text:'Tại Đại hội Tours ở Pháp, Nguyễn Ái Quốc bỏ phiếu tán thành gia nhập Quốc tế Cộng sản và tham gia sáng lập Đảng Cộng sản Pháp.',
    question:'Đại hội Tours diễn ra ở nước nào?', answer:'Nước Pháp.'},
  {year:'1930', date:'Đầu năm 1930', title:'Thành lập Đảng Cộng sản Việt Nam', image:'tours', stage:'gian-nan', source:biographyLater,
    text:'Tại Hương Cảng, Nguyễn Ái Quốc chủ trì hội nghị hợp nhất các tổ chức cộng sản. Đảng Cộng sản Việt Nam ra đời từ hội nghị này.',
    question:'Ai chủ trì hội nghị hợp nhất?', answer:'Nguyễn Ái Quốc. Ảnh bên cạnh là tư liệu về Người năm 1920.'},
  {year:'1941', date:'28/1/1941', title:'Trở về Tổ quốc', image:'pacbo', stage:'ve-nuoc', source:biographyLater,
    text:'Sau gần ba mươi năm hoạt động ở nước ngoài, Nguyễn Ái Quốc trở về Việt Nam. Người sống và làm việc ở Pác Bó, Cao Bằng, trực tiếp lãnh đạo cách mạng.',
    question:'Pác Bó thuộc tỉnh nào?', answer:'Cao Bằng.'},
  {year:'1945', date:'2/9/1945', title:'Đọc Tuyên ngôn Độc lập', image:'ba-dinh', stage:'khang-chien', source:independence,
    text:'Tại Quảng trường Ba Đình, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập, công bố sự ra đời của nước Việt Nam Dân chủ Cộng hòa.',
    question:'Ngày Quốc khánh gắn với sự kiện nào?', answer:'Bác Hồ đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình ngày 2/9/1945.'},
  {year:'1969', date:'2/9/1969', title:'Di sản Bác để lại', image:'nha-san', stage:'thong-nhat', source:biography,
    text:'Chủ tịch Hồ Chí Minh qua đời tại Hà Nội. Trong Di chúc, Người căn dặn về đoàn kết và dành sự quan tâm cho thế hệ trẻ.',
    question:'Em có thể học Bác bằng việc gì trong tuần này?', answer:'Em có thể tự chọn một việc vừa sức, như giữ gìn sách vở hoặc giúp một bạn học.'},
];

export const places = [
  {name:'Làng Sen', region:'Nghệ An', coords:[105.51,18.68], date:'Những năm niên thiếu', image:'kim-lien', source:kimLien,
    text:'Làng Sen là quê nội của Bác. Khu di tích Kim Liên còn lưu giữ, phục dựng nhà ở và nhiều hiện vật gắn với gia đình Người.',
    question:'Làng Sen là quê nội hay quê ngoại?', answer:'Quê nội của Bác.'},
  {name:'Làng Hoàng Trù', region:'Nghệ An', coords:[105.52,18.67], date:'19/5/1890', image:'kim-lien', source:biographyEarly,
    text:'Hoàng Trù, còn gọi là làng Trùa, là quê ngoại của Bác. Nguyễn Sinh Cung chào đời tại đây trong gia đình ông Nguyễn Sinh Sắc và bà Hoàng Thị Loan.',
    question:'Tên thuở nhỏ của Bác là gì?', answer:'Nguyễn Sinh Cung.'},
  {name:'Bến Nhà Rồng', region:'Sài Gòn', coords:[106.71,10.77], ...pickPlace(1)},
  {name:'Pháp', region:'Tours', coords:[0.68,47.39], ...pickPlace(2)},
  {name:'Liên Xô', region:'Mátxcơva', coords:[37.62,55.75], date:'Từ năm 1923', image:'moscow', source:biographyEarly,
    text:'Năm 1923, Nguyễn Ái Quốc tới Liên Xô. Tại Mátxcơva, Người dự các hội nghị quốc tế và tìm hiểu kinh nghiệm tổ chức phong trào cách mạng.',
    question:'Người hoạt động ở thành phố nào của Liên Xô?', answer:'Mátxcơva. Tư liệu kèm theo là thẻ đại biểu được cấp cho Người năm 1924.'},
  {name:'Pác Bó', region:'Cao Bằng', coords:[106.06,22.98], ...pickPlace(4)},
  {name:'Quảng trường Ba Đình', region:'Hà Nội', coords:[105.83,21.04], ...pickPlace(5)},
];
function pickPlace(index) {
  const {date, image, source, text, question, answer} = milestones[index];
  return {date, image, source, text, question, answer};
}

export const rooms = [
  {title:'Quê hương, gia đình', image:'kim-lien', images:['kim-lien','village','learning'], stages:['tuoi-tho']},
  {title:'Hành trình tìm đường cứu nước', image:'nha-rong', images:['harbor','nha-rong','tours','moscow'], stages:['ra-di','con-duong','gian-nan']},
  {title:'Bác Hồ với cách mạng Việt Nam', image:'ba-dinh', images:['pacbo','portrait','ba-dinh'], stages:['ve-nuoc','khang-chien']},
  {title:'Bác Hồ với thiếu nhi', image:'children', images:['children'], stages:[]},
  {title:'Đời sống giản dị', image:'nha-san', images:['nha-san'], stages:[]},
  {title:'Di sản tư tưởng, đạo đức và phong cách', image:'portrait', images:['portrait'], stages:['thong-nhat']},
];

export const books = [
  {id:'bien-nien', type:'book', title:'Hồ Chí Minh – Biên niên tiểu sử, tập 1', description:'Tra cứu các sự kiện từ thời niên thiếu đến cuối năm 1929.', date:'1890–1929', image:'learning', stage:'all', rooms:[0,1], sourceName:'Cổng thông tin Hồ Chí Minh', url:biographyEarly},
  {id:'tuyen-ngon', type:'book', title:'Tuyên ngôn Độc lập', description:'Văn kiện và hình ảnh ngày 2/9/1945 tại Ba Đình.', date:'2/9/1945', image:'ba-dinh', stage:'all', rooms:[2], sourceName:'Cục Văn thư và Lưu trữ nhà nước', url:independence},
  {id:'thu-hoc-sinh', type:'book', title:'Thư gửi các học sinh', description:'Bức thư gửi học sinh nhân dịp khai trường năm 1945.', date:'Tháng 9/1945', image:'children', stage:'all', rooms:[3], sourceName:'Cổng thông tin Hồ Chí Minh', url:letters},
  {id:'tiet-kiem', type:'book', title:'Thực hành tiết kiệm theo Di chúc', description:'Bài đọc về tiết kiệm trong công việc và đời sống.', date:'2019', image:'nha-san', stage:'all', rooms:[4], sourceName:'Cổng thông tin Hồ Chí Minh', url:'https://hochiminh.vn/tin-tuc/thuc-hanh-tiet-kiem-chong-tham-nhung-lang-phi-theo-di-chuc-2099'},
  {id:'di-chuc', type:'book', title:'Di chúc của Chủ tịch Hồ Chí Minh', description:'Bản viết tay lưu lại những điều Người căn dặn.', date:'1968', image:'portrait', stage:'all', rooms:[5], sourceName:'Wikimedia Commons · dẫn bản tư liệu của Ban Quản lý Lăng', url:testament},
];

export const storyTopics = ['Thiếu nhi','Tự học','Giản dị, tiết kiệm','Trách nhiệm','Yêu thương con người'];
export const curatedStories = [
  {id:'museum-thu', title:'Bức thư ngày khai trường', topic:0, image:'children', source:letters,
    paragraphs:[
      'Tháng 9 năm 1945, sau khi nước Việt Nam Dân chủ Cộng hòa ra đời, học sinh bước vào năm học đầu tiên của nước Việt Nam độc lập. Chủ tịch Hồ Chí Minh gửi thư cho các em nhân dịp khai trường. Trong thư, Bác chia sẻ niềm vui của học sinh khi trở lại lớp và nhắc các em về cơ hội được học tập trong một đất nước độc lập.',
      'Bác tin việc học của thiếu nhi có ý nghĩa với tương lai đất nước. Khi đọc bức thư hôm nay, em có thể nghĩ đến những việc rất gần: chăm chú nghe giảng, mạnh dạn hỏi điều chưa hiểu và cùng bạn ôn một bài khó. Mỗi việc đều do em tự làm được.',
      'Em thử đọc bức thư cùng người thân. Hai người chọn một ý mình thích rồi kể cho nhau nghe vì sao ý ấy đáng nhớ. Khi đến lớp, em có thể chia sẻ ý mình chọn với bạn ngồi cạnh.',
    ], lesson:'Việc học mỗi ngày giúp em có thêm khả năng đóng góp cho mọi người.', action:'Chuẩn bị sách vở tối nay và ghi lại một câu hỏi em muốn hỏi ngày mai.'},
  {id:'museum-tu-hoc', title:'Học trong những năm xa quê', topic:1, image:'tours', source:biographyEarly,
    paragraphs:[
      'Nguyễn Tất Thành ra đi tìm đường cứu nước khi còn trẻ. Trong những năm sống và làm việc ở nước ngoài, Người tiếp xúc với nhiều ngôn ngữ và nhiều cách sống. Ở Pháp, với tên Nguyễn Ái Quốc, Người đọc tài liệu, viết báo và tham gia sinh hoạt chính trị. Đọc và viết bằng tiếng Pháp giúp Người trình bày nguyện vọng của người Việt Nam với bạn bè quốc tế.',
      'Tự học ở đây là biết mình cần tìm hiểu điều gì rồi kiên trì theo đuổi. Một bài báo cần đọc kỹ, một từ mới cần hiểu trong câu, một ý kiến cần được trình bày rõ. Công việc ấy đòi hỏi luyện tập lâu dài.',
      'Khi gặp một từ lạ trong bài lịch sử, em hãy đọc lại cả câu trước khi tra nghĩa. Sau đó, đặt một câu mới có từ ấy và thử giải thích bằng lời của mình. Nếu bạn hiểu được, em đã tiến thêm một bước.',
    ], lesson:'Biết tự đặt câu hỏi và dùng điều vừa học giúp em nhớ lâu hơn.', action:'Tìm nghĩa của một từ trong kho tư liệu và viết một câu có từ đó.'},
  {id:'museum-nha-san', title:'Nhìn vào ngôi nhà sàn', topic:2, image:'nha-san', source:'https://dsvh.gov.vn/di-tich-lich-su-khu-luu-niem-chu-tich-ho-chi-minh-tai-phu-chu-tich-2938',
    paragraphs:[
      'Trong khuôn viên Phủ Chủ tịch ở Hà Nội có một ngôi nhà sàn bằng gỗ. Từ năm 1958, Chủ tịch Hồ Chí Minh sống và làm việc ở đó. Khi xem ảnh ngôi nhà, em có thể quan sát các cột nâng sàn, cầu thang và hàng cây xung quanh. Những đồ dùng được giới thiệu tại khu di tích giúp người xem hình dung về nếp sống hằng ngày của Bác.',
      'Tiết kiệm bắt đầu từ cách dùng những vật đang có. Một quyển vở vẫn còn trang trắng có thể dùng để làm nháp. Một chiếc bút vẫn viết được có thể dùng hết mực. Những việc ấy giúp gia đình bớt mua đồ và lớp học bớt rác.',
      'Em nhìn lại góc học tập và tìm một món đồ còn dùng tốt. Nếu có đồ dùng dư, em có thể trao đổi với người thân hoặc thầy cô để tìm cách chia sẻ phù hợp.',
    ], lesson:'Dùng đồ đúng mục đích và giữ gìn cẩn thận là cách thực hành tiết kiệm.', action:'Dùng những trang còn trắng trong vở cũ để làm một tập giấy nháp.'},
  {id:'museum-ba-dinh', title:'Trách nhiệm trong ngày Độc lập', topic:3, image:'ba-dinh', source:independence,
    paragraphs:[
      'Ngày 2/9/1945, người dân tập trung tại Quảng trường Ba Đình để dự lễ Độc lập. Chủ tịch Hồ Chí Minh thay mặt Chính phủ lâm thời đọc bản Tuyên ngôn Độc lập. Bản Tuyên ngôn công bố sự ra đời của nước Việt Nam Dân chủ Cộng hòa và khẳng định quyền tự do, độc lập của dân tộc Việt Nam.',
      'Khi đọc một văn kiện lịch sử, em có thể bắt đầu từ những câu hỏi đơn giản: ai đọc, đọc ở đâu, vào ngày nào và để công bố điều gì. Em hãy nhìn ảnh buổi lễ, sau đó xem phần giới thiệu văn kiện ở nguồn lưu trữ. Cả hai giúp em nhận ra một sự kiện có thể được tìm hiểu qua nhiều loại tư liệu.',
      'Trong lớp, trách nhiệm cũng có thể bắt đầu bằng việc giữ lời hứa với nhóm. Nếu được giao mang tài liệu, em chuẩn bị trước và báo cho các bạn nếu gặp khó khăn.',
    ], lesson:'Người có trách nhiệm chuẩn bị kỹ và làm phần việc mình đã nhận.', action:'Hoàn thành một việc em đã nhận với nhóm và báo lại kết quả cho các bạn.'},
  {id:'museum-lop-hoc', title:'Để nhiều người biết đọc, biết viết', topic:4, image:'portrait', source:'https://baotanglichsu.vn/vi/Articles/2001/66628/cuon-so-va-nhung-dong-cam-tuong-ve-binh-dan-hoc-vu.html',
    paragraphs:[
      'Sau Cách mạng tháng Tám năm 1945, nhiều người Việt Nam chưa biết đọc, biết viết. Chính phủ phát động phong trào Bình dân học vụ để mở lớp cho người lớn và những ai chưa có cơ hội đến trường. Chủ tịch Hồ Chí Minh kêu gọi người biết chữ giúp người chưa biết chữ. Người học nhờ vậy có thêm cơ hội đọc thư, đọc thông báo và viết tên mình.',
      'Học chữ có thể khó với người mới bắt đầu. Người giúp cần nói chậm, chỉ từng nét và kiên nhẫn chờ người học thử lại. Em cũng có thể làm điều tương tự khi bạn cùng lớp chưa hiểu một bài. Hãy hỏi bạn đang vướng ở đâu rồi cùng làm từng bước.',
      'Giúp bạn học còn là cách để em nhận ra mình đã hiểu đến đâu. Khi thử giải thích một ý bằng lời dễ hiểu, em sẽ nhớ ý ấy kỹ hơn.',
    ], lesson:'Quan tâm tới người khác có thể bắt đầu bằng việc kiên nhẫn chia sẻ điều mình biết.', action:'Hỏi một bạn có muốn cùng ôn bài và để bạn tự thử trước khi gợi ý.'},
];
