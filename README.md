# Sáng mãi tên Người

## Cập nhật bảo tàng số

- Chạy `node --env-file=.env.local scripts/install-museum.mjs` trước khi triển khai bản bảo tàng. Lệnh cài các bảng mới, thêm tư liệu và đổi phần giới thiệu trong hai bản nội dung một lần. Các bài viết đã có tiếp tục dùng CMS.
- Giáo viên/quản trị viên vào **Quản lý → Bảo tàng số và duyệt bài** để duyệt bài của học sinh, đăng việc tốt của trường và xem lượt mở trang chủ. Học sinh dùng bút danh. Kết quả trò chơi và tên trên phiếu in nằm trong trình duyệt.
- Để sao lưu CMS (bao gồm ảnh, bài chờ duyệt và thống kê), cài PostgreSQL client có `pg_dump` và `pg_restore` phiên bản phù hợp với máy chủ. Chạy `node --env-file=.env.local scripts/backup-museum.mjs <đường-dẫn-riêng-ngoài-repo>.dump`. Đặt bản sao ở nơi chỉ người quản trị có quyền truy cập. Kiểm tra bản sao bằng `pg_restore --list <tệp.dump>` và phục hồi thử vào database riêng trước khi dùng để phục hồi production.

Website hành trình của Chủ tịch Hồ Chí Minh và bài viết của Trường Tiểu học Gia Lâm.

- Trang hành trình: /, đọc nội dung đã xuất bản từ Neon. public/data/content.json chỉ là bản khởi tạo, không phải dữ liệu cố định khi chạy.
- Bài viết công khai: /bai-viet, /bai-viet/[slug].
- Đăng nhập email/mật khẩu: /dang-nhap, tài khoản và phiên nằm trong Neon, không dùng ChatGPT để đăng nhập.
- Quản lý: /quan-ly. Giáo viên sửa và đăng bài của mình; admin quản lý mọi bài và quyền các hồ sơ đã được cấp.
- Biên tập website: /noi-dung. Giáo viên/admin sửa giới thiệu, các chặng và mốc hành trình, ảnh, câu chuyện, thước phim, việc làm theo Bác và nguồn tham khảo; thêm, xóa, sắp xếp mục, lưu nháp rồi xuất bản. Bản nháp tách khỏi nội dung công khai; lưu/xuất bản kiểm tra revision để tránh ghi đè.
- Lưu nháp, đăng/gỡ bài, xem trước; ảnh JPG/PNG/WebP tối đa 4 MB; kiểm tra phiên bản khi lưu để tránh ghi đè.
- Trình soạn thảo Tiptap: đậm, nghiêng, gạch chân/ngang, tiêu đề, danh sách, trích dẫn, liên kết và hoàn tác. Nội dung có định dạng lưu thành JSON có tiền tố richtext:v1: trong cột body; máy chủ chỉ chấp nhận các node/mark được phép, bài cũ vẫn đọc và sửa được.
- Soạn bài theo bố cục tiêu đề, đoạn mở đầu và nội dung. Đường dẫn tự tạo từ tiêu đề, tự xử lý trùng và giữ nguyên khi sửa bài. Chèn nhiều ảnh tại con trỏ bằng nút Thêm ảnh, kéo thả hoặc dán ảnh; có chú thích từng ảnh. Không cần lưu nháp trước, không có vùng tải ảnh đại diện riêng. Ảnh đầu bài tự làm hình xem trước ở danh sách.
- Ảnh lớn được thu về tối đa 1600 px và WebP khi có lợi trước khi tải lên; máy chủ vẫn kiểm tra định dạng/dung lượng. File gốc được chọn tối đa 20 MB, file tải lên tối đa 4 MB để phù hợp giới hạn request của Vercel. Ảnh nháp chỉ người có quyền xem được.
- Trang chủ có vùng Bài viết mới sau phần tổng quan hành trình, hiển thị ba bài công khai mới nhất từ Neon. Bản nháp không xuất hiện; trạng thái trống/lỗi và tải lại hoạt động độc lập với timeline.

## Chạy và kiểm tra

Node >=22.13.0. Website chạy bằng Next.js App Router trên Vercel, giữ nguyên HTML/CSS/JS trang hành trình. Các tệp Worker/Vinext là cấu hình hosting cũ, không dùng trong lệnh chạy và build mặc định.

```powershell
npm ci
npm run dev
npm run check
npm run typecheck
npm run build
```

Preview: http://127.0.0.1:3000. Đặt DATABASE_URL từ .env.example vào .env.local trước khi chạy. Sau npm run build, dùng npm start để kiểm tra bản production. Server tĩnh không chạy phần đăng nhập/quản lý. scripts/run-neon.mjs nhận connection JSON qua stdin ẩn nếu không muốn ghi biến môi trường vào tệp.

npm run check kiểm tra nội dung gốc và các trường hợp API/định dạng/cache/session: quyền truy cập, cookie, CSRF, xung đột phiên bản, giới hạn ảnh, lưu định dạng, tương thích bài cũ, liên kết nội dung và nội dung không an toàn. tests/cms-rls.sql kiểm tra RLS, slug, liên kết ảnh và xuất bản trong transaction rollback, không giữ dữ liệu thử.

## Triển khai Vercel

Import repository Qhuy204/TheoDauChanNguoi, chọn framework Next.js và thư mục gốc repository. vercel.json đặt npm ci / npm run build và vùng chạy Washington (iad1), gần database Neon us-east-1. Giữ Output Directory mặc định của Next.js; không đặt dist hoặc out.

Đặt DATABASE_URL là connection string pooled của Neon cho Production và Preview trước khi deploy. Khi Neon đã được kết nối với dự án qua Vercel Storage, dùng biến DATABASE_URL do integration cung cấp. Biến này chỉ dùng phía máy chủ; không thêm tiền tố NEXT_PUBLIC_. Không cần biến Supabase trong runtime mới, không chạy lại seed hoặc ghi đè nội dung đã chuyển.

Trang chủ là route Node.js động; next.config.ts đóng gói app/home.html vào server function. Trang có cookie đăng nhập dùng private/no-store. API quản lý không cache; API công khai giữ ETag và cache có thời hạn. Cookie đăng nhập thuộc từng domain nên cần đăng nhập lại khi mở tên miền Vercel lần đầu.

Nếu dùng CLI đã đăng nhập: chạy npx vercel link để chọn dự án, cấu hình biến môi trường bằng npx vercel env add, rồi npx vercel --prod. .vercel/, .env.local và các biến môi trường local không được commit/upload.

Header kiểm tra phiên qua API private/no-store, dùng chung một yêu cầu với trang quản lý và giữ trạng thái trong bộ nhớ tối đa 60 giây. Sau đăng nhập nút đổi thành Quản lý, mở danh sách chức năng; sau đăng xuất trở về Đăng nhập. Login/logout phát tín hiệu sang tab khác; quay lại tab hoặc khôi phục từ lịch sử kiểm tra lại phiên. Không lưu token hoặc hồ sơ trong localStorage. Giáo viên đang đăng nhập có lối sửa trực tiếp tại các phần trang chủ; `?muc=stages`, `?muc=images`, `?muc=activities` mở đúng nhóm biên tập.

Nhãn header được render sẵn từ phía máy chủ bằng dấu hiệu có cookie phiên, không chờ JavaScript rồi đổi từ “Tài khoản”. Đây chỉ là gợi ý hiển thị; API vẫn xác minh phiên/quyền bằng Supabase. Store tách trạng thái hiển thị khỏi cờ kiểm tra nền: refresh, mất mạng hoặc chuyển tab giữ nguyên nhãn gần nhất; chỉ kết quả phiên mới được đổi trạng thái. Generation chặn phản hồi cũ ghi đè login/logout mới. Lỗi 403 của một thao tác không tự coi là đăng xuất.

Khi đã đăng nhập, Quản lý mở menu chức năng ngay trên trang: Bài viết, Giới thiệu website, Hành trình, Kho ảnh, Câu chuyện, Thước phim, Liên kết tư liệu, Làm theo Bác và Nguồn tham khảo. Danh sách dùng chung ở trang chủ và các trang React; chọn mục mới chuyển sang màn hình tương ứng. Menu đóng khi chọn liên kết, bấm ngoài hoặc Escape, giữ focus bàn phím và không mở chồng với menu điều hướng trên điện thoại. Form đăng nhập dùng POST, nút chỉ hoạt động khi JavaScript đã sẵn sàng.

Trong mục Tư liệu có khối Các trang tư liệu, liên kết ra các nguồn ở thẻ mới (noopener/noreferrer). Ba địa chỉ khởi tạo lấy từ thư viện của bản website tham khảo: hochiminh.vn, baotanghochiminh.vn và tulieuvankien.dangcongsan.vn. Quản lý → Liên kết tư liệu (`/noi-dung?muc=resourceLinks`) cho phép sửa tên, mô tả, URL, thêm/xóa/đổi thứ tự rồi lưu nháp/xuất bản. Danh sách nằm trong tài liệu nội dung hiện có; tài liệu cũ chưa có trường resourceLinks dùng ba liên kết khởi tạo, danh sách rỗng do người biên tập lưu được giữ nguyên để ẩn khối này. Không cần ghi đè nội dung đang có.

Mẫu trang chủ nằm ở `app/home.html`, được phục vụ bởi `app/route.ts`; không đặt `index.html` trong `public/` vì asset tĩnh sẽ bỏ qua bước render nhãn đầu tiên. Trang chủ có phiên dùng private/no-store và Vary Cookie; các API nội dung công khai vẫn giữ cache riêng.

Bản nháp nội dung cho phép tạm để trống tiêu đề/liên kết, nhưng vẫn kiểm tra định dạng và tham chiếu. Xuất bản kiểm tra đầy đủ các trường bắt buộc. Không xóa ảnh/chặng/câu chuyện/nguồn còn đang được tham chiếu; giao diện chỉ rõ nơi cần đổi liên kết trước.

## Bộ nhớ đệm

Trang chủ giữ bản nội dung công khai trong localStorage và bộ nhớ, dùng lại trong 30 giây; khi cũ sẽ hiển thị bản đang có và kiểm tra cập nhật nền bằng ETag. Các yêu cầu đồng thời được gộp. Khi giáo viên xuất bản, tab cùng trình duyệt được báo cập nhật; nội dung hành trình có nút tải lại, danh sách bài tự làm mới. Không lưu phiên đăng nhập hay bản nháp vào cache này.

API công khai dùng bộ nhớ giới hạn 128 mục/30 giây, gộp truy vấn đang chạy và ETag/304. JSON: max-age 30 giây, stale-while-revalidate 60 giây; ảnh đã công khai: trình duyệt 1 giờ, s-maxage 24 giờ. Lưu/xuất bản xóa cache liên quan trên instance hiện tại. Instance/thiết bị khác có thể còn thấy bản cũ trong thời hạn cache; đây không phải đồng bộ tức thì toàn cầu. API quản lý và ảnh nháp luôn private/no-store.

## Neon và tài khoản

Schema db/neon/001_cms.sql nằm trong namespace cms, gồm tài khoản, hồ sơ, bài viết, tài liệu draft/published, ảnh và phiên. Database chỉ được truy cập bởi server. Driver pg dùng pool tối đa 3 kết nối/instance, TLS xác minh chứng chỉ và channel binding. Các truy vấn dùng tham số; tên bảng/cột lấy từ danh sách cho phép.

Tài khoản dùng hash bcrypt 12 vòng; hash cũ được chuyển nguyên trạng từ Supabase, không đặt lại mật khẩu. Phiên dùng access/refresh token ngẫu nhiên, chỉ lưu SHA-256 trong database. Cookie HttpOnly, Secure trên HTTPS và SameSite=Lax; refresh luân phiên token, đăng xuất thu hồi phiên. API xác minh tài khoản đang hoạt động ở mỗi thao tác, chặn CSRF và giới hạn số lần thử đăng nhập theo email trên toàn bộ instance.

Ảnh tải lên lưu dạng bytea trong cms.media_objects và phục vụ qua API có kiểm tra quyền. Bản nháp chỉ chủ sở hữu/admin xem được; ảnh gắn với bài đã đăng hoặc nội dung website đã xuất bản mới công khai. Mức tải lên mới là 4 MB, schema giữ khả năng đọc ảnh cũ tới 5 MB. Giới hạn và cache phù hợp quy mô thư viện hiện tại; nếu thư viện tăng lớn có thể chuyển lớp lưu ảnh sang object storage mà giữ nguyên URL API.

Website không có tự đăng ký công khai. Để cấp tài khoản mới, chạy node scripts/neon-create-user.mjs và gửi một dòng JSON qua stdin ẩn gồm databaseUrl, email, password, displayName và role (teacher/admin). Không truyền mật khẩu trong tham số shell hoặc commit connection string. Admin đổi quyền/khóa quyền của hồ sơ khác trên website; không tự khóa chính mình.

## Chuyển dữ liệu và kiểm tra tích hợp

scripts/neon-migrate.mjs nhận connection JSON qua stdin ẩn, đọc một snapshot chỉ đọc từ Supabase và tải ảnh bằng phiên admin tạm. Sau đó tạo schema và nhập dữ liệu trong một transaction ở Neon, chỉ khi đích chưa có dữ liệu CMS. Kiểm tra số bản ghi, nội dung tài liệu và hash từng ảnh trước commit. Script không xóa/sửa dữ liệu nguồn, không ghi password/hash ra tệp hoặc stdout. Không chạy lại trên database đã chuyển.

node scripts/run-neon.mjs check nhận databaseUrl qua stdin ẩn rồi chạy scripts/neon-check.mjs. Kiểm tra tích hợp dùng tài khoản và ảnh thử riêng: đăng nhập, phiên, quyền giáo viên, bản nháp, ảnh công khai, lưu/đăng bài, slug trùng và xung đột phiên bản. finally dọn đúng các UUID thử và so sánh số bản ghi trước/sau, không sửa bài hoặc tài liệu thật. Chạy trước khi đưa database mới vào production.

Nhánh Supabase trong lib/cms-api.mjs và các migration cũ được giữ để tham khảo/kiểm tra tương thích; DATABASE_URL luôn ưu tiên adapter Neon. Không cần Supabase Auth, Storage hoặc REST API khi chạy Neon.

## Mã nguồn và hosting cũ

Mẫu HTML trang hành trình ở app/home.html, CSS/JS/ảnh ở public/. Không chỉnh kết quả build trong .next/ hoặc dist/.

Các tệp .openai/hosting.json, worker/, vite.config.ts và scripts Sites được giữ làm lịch sử của bản hosting cũ. Build mặc định hiện dùng Next.js cho Vercel; không dùng dist/server làm Output Directory trên Vercel.

Repo: https://github.com/Qhuy204/TheoDauChanNguoi.git. GitHub lưu mã nguồn; Vercel kết nối repository để build khi push nhánh production.
