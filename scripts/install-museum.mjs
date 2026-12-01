import {readFile} from 'node:fs/promises';
import {database,transaction,closeDatabases} from '../lib/neon-db.mjs';
import {museumImages,curatedStories} from '../public/museum-data.js';
import {defaultResourceLinks} from '../public/resource-links.js';
import {validateSiteContent} from '../lib/site-content.mjs';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('Thiếu DATABASE_URL.');
const db = database(url);
const stageIds = ['khang-chien','con-duong','thong-nhat','khang-chien','khang-chien'];
const title = 'Sáng mãi tên Người';
const subtitle = 'Học tập và làm theo tư tưởng, đạo đức, phong cách Hồ Chí Minh';
const intro = [
  'Chủ tịch Hồ Chí Minh dành cả cuộc đời cho độc lập của đất nước. Tinh thần tự học, lối sống giản dị và tình yêu thương con người của Bác vẫn là điều để mỗi thế hệ tìm hiểu và noi theo.',
  'Bảo tàng số Sáng mãi tên Người của Chi bộ 2 – Đảng bộ Trường Tiểu học Gia Lâm giới thiệu tư liệu, câu chuyện và những dấu mốc cuộc đời Bác. Qua bản đồ, trò chơi và Góc chia sẻ, học sinh có thể tìm hiểu lịch sử và ghi lại những việc mình đã làm ở lớp, ở nhà.',
  'Hiểu về Bác để thêm yêu quê hương, đất nước. Học theo Bác để sống đẹp hơn mỗi ngày.',
].join('\n\n');
try {
  await db.query(await readFile(new URL('../db/neon/002_museum.sql',import.meta.url),'utf8'));
  const installed = await transaction(db,async client=>{
    const {rows} = await client.query('select id,content from cms.cms_content_documents for update');
    if (rows.length !== 2) throw new Error('Thiếu bản nội dung nháp hoặc bản công khai.');
    let updated = 0;
    for (const row of rows) {
      const content = row.content;
      if (content.museumVersion === 1) {
        const previousUrl = 'https://ditichhochiminhphuchutich.gov.vn/';
        const link = content.resourceLinks?.find(item=>item.id==='khu-di-tich-phu-chu-tich' && item.url===previousUrl);
        const story = content.stories.find(item=>item.id==='museum-nha-san' && item.source===previousUrl);
        if (!link && !story) continue;
        if (link) link.url = defaultResourceLinks.find(item=>item.id==='khu-di-tich-phu-chu-tich').url;
        if (story) story.source = curatedStories.find(item=>item.id==='museum-nha-san').source;
        await client.query('update cms.cms_content_documents set content=$1, revision=revision+1, updated_at=now() where id=$2',
          [JSON.stringify(validateSiteContent(content,{draft:row.id==='draft'})),row.id]);
        updated++;
        continue;
      }
      Object.assign(content.site,{title,subtitle,intro});
      content.site.labels = {
        ...content.site.labels,
        heroEyebrow:'Bảo tàng số về Bác Hồ',
        overviewTitle:'Dấu ấn cuộc đời Bác',
        libraryTitle:'Không gian tư liệu',
        libraryIntro:'Chọn phòng trưng bày hoặc tìm theo tên tư liệu, địa danh và năm.',
        activitiesTitle:'Thiếu nhi Gia Lâm làm theo lời Bác',
      };
      content.images = {...museumImages,...content.images};
      content.resourceLinks ??= defaultResourceLinks;
      const official = defaultResourceLinks.find(link=>link.id==='khu-di-tich-phu-chu-tich');
      if (official && !content.resourceLinks.some(link=>link.id===official.id || link.url===official.url)) content.resourceLinks.push(official);
      for (const [index,story] of curatedStories.entries()) {
        if (content.stories.some(item=>item.id===story.id)) continue;
        content.stories.push({...story,
          stage:content.stages.some(stage=>stage.id===stageIds[index]) ? stageIds[index] : content.stages[0].id,
          question:'Em muốn kể lại điều gì trong bài đọc này?',
          sourceIds:[],
        });
      }
      content.museumVersion = 1;
      const validated = validateSiteContent(content,{draft:row.id==='draft'});
      await client.query('update cms.cms_content_documents set content=$1, revision=revision+1, updated_at=now() where id=$2',
        [JSON.stringify(validated),row.id]);
      updated++;
    }
    return updated;
  });
  console.log(`Bảng bảo tàng đã sẵn sàng. Đã cập nhật ${installed} bản nội dung.`);
} finally { await closeDatabases(); }
