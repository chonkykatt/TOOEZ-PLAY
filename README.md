# TOOEZ Play

Web học TOEIC kiểu lướt thẻ, chơi một mình hoặc đấu với bạn. Viết riêng, không sửa gì ở web TOOEZ hiện tại.
Web tĩnh: HTML, CSS, JS thuần. Không cần build, không cần máy chủ riêng.

## Bản 11: truyện mới "Thử Việc 30 Ngày"
- Truyện riêng, không liên quan Mùa 1: người chơi là mèo **Hukuma**, thực tập cùng thỏ **Bun Bun** ở công ty quảng cáo Pawprint. 30 ngày, chỉ giữ 1 người. Có thêm chị Nhím (trưởng nhóm), corgi Max (con sếp), ếch Mr. Ộp (khách), hamster Mochi (IT).
- 12 tập, 2 thanh: 💼 Tiếng Anh công sở (0-100, chưa tới 80 thì không được nhận) và 💗 Bun Bun. 5 kết thúc (có 1 kết ẩn), chơi lại để tìm kết khác.
- Trang truyện `#/tv`, từng tập `#/tv/1`... Poster ở trang Truyện và menu Thêm. Dữ liệu: `data/story_tv.js`, cấu hình: `js/story_tv.js`.
- Trình chiếu dùng chung (`js/story.js`): muốn thêm truyện khác thì tạo file dữ liệu + gọi `P.saga.mk({...})` như `js/story_tv.js`.
- Nhân vật mới vẽ bằng SVG trong `js/scenes.js` (`P.scene.critter`): cat, rabbit, hedgehog, corgi, frog, hamster. Bối cảnh mới: agency, lift, stairs, meeting, party.
- Lời thoại mới cần tạo giọng: đẩy lên là workflow "Giọng đọc" tự tạo.
- Câu hỏi trong truyện viết riêng theo mạch truyện, đúng dạng đề (Part 2-7): 12 tập Thử Việc + 7 tập Mùa 1 có chủ đề (1, 8, 10, 11, 13, 19, 24). Thêm ở `q.items` của tập: `{ t: 'p2', r: vai, say }`, `{ t: 'p3'|'p4', lines }`, `{ t: 'p5'|'p6', q }`, `{ t: 'p7', text }`, kèm `o`, `a`, `ex`; `same: 1` = dùng chung bài nghe / bài đọc với câu trước. Tập không có `items` vẫn bốc câu từ ngân hàng theo loại.

## Bản 10: web nhanh hơn
- Sửa code ở `js/`, `css/`, `data/`, `src.html` (mở `src.html` để thử, không cần build).
- `index.html` + `dist/` là bản đã gói (31 file JS → 1 file, CSS → 1 file, nén nhỏ, tên file đổi theo nội dung). Đừng sửa tay. GitHub Actions "Gói web" tự tạo lại mỗi lần đẩy code lên main; chạy tay: `npm i --no-save esbuild@0.24.0 && node tools/build.mjs`.
- `sw.js`: lưu sẵn file web trên máy, lần sau mở gần như tức thì, mạng yếu vẫn vào được.
- `_headers`: file trong dist/, fonts/ được trình duyệt nhớ 1 năm (Netlify).

## Bản 9: máy chủ riêng (Supabase) cho tài khoản, giải đấu, bảng xếp hạng
- `supabase/schema.sql` (đã thử chạy 2 lần liền trên Postgres 16 + thử quyền: người này không đọc/sửa được của người kia, không ghi thẳng điểm, tên bậy bị chặn, cộng ⭐ giới hạn 150/phút và 4000/ngày).
- `js/cloud.js` (tài khoản, đồng bộ, gửi ⭐ theo lô), `js/social.js` (giải đấu, bảng xếp hạng, câu khó nhất tuần). Thư viện supabase-js tự host `js/vendor/`, chỉ tải khi bật máy chủ.
- Ghép phần bình chọn cũ (play.sql) vào schema.sql. Số liệu bình chọn đọc qua hàm vote_counts / daily_stats (bản đầu dùng view bị Supabase báo UNRESTRICTED; project đã chạy bản cũ thì chạy thêm supabase/fix-01-views.sql).

## Bản 8.1: sửa chữ lệch + sẵn sàng lên git
- Font tự host trong `fonts/` (Baloo 2, Be Vietnam Pro, giấy phép SIL OFL), chỉnh số đo dòng của Baloo 2 nên chữ trong ô "CÒN 30 NGÀY", tab Cửa hàng, nút... nằm giữa, không bị cắt dấu. Không còn tải font từ Google.
- Nút ✕ ở mọi màn căn giữa.
- `.gitignore` chặn .env, file .csv, khóa; `_headers` có CSP chặt (script chỉ từ chính web). Script khởi động tách ra `js/boot.js` để chạy được với CSP.

## Bản 8: điều hướng, Nhà Tooez, quảng cáo, TikTok
- **Thanh điều hướng**: máy tính có cột trái căn giữa đủ mọi trò (Truyện, Ghép đôi, Lướt, Phá án, Sửa email, Drama, Cho mèo ăn, Cửa hàng, Tôi) và luôn hiện kể cả khi đang chơi. Điện thoại: 5 nút, nút ☰ **Thêm** mở trang gom mọi trò. Đang chơi Ghép Đôi, Phá Án, Drama, Sửa email vẫn thấy thanh dưới. Lướt có nút ☰ ở góc trên.
- **Nhà Tooez** (`#/meo`): cho mèo ăn bằng cá, thanh no bụng, mốc 60% được x2 xu. Mèo đói thì có chấm đỏ trên menu và nhãn "Đói rồi!" ở trang chủ.
- **Quảng cáo** (`data/ads.js`): 5 chỗ (home, tok, side, end, more). Chỗ trống tự hiện khung "CHO THUÊ" vui vẻ với nút Liên hệ thuê. Có người thuê thì điền title, text, img, url, until.
- **TikTok** (`data/ads.js`, `window.TIKTOK`):
  - Mã bí mật cuối video: tạo bằng `node tools/tiktok_code.mjs MAMOI`, người xem nhập ở menu Thêm hoặc mở link `.../#/ma/MAMOI`. Mỗi mã đổi 1 lần/máy. Mã mẫu: `TOOEZ`.
  - Link câu hỏi: nút "Thách bạn" trong Lướt cho link `#/v/<câu>`. Ghim link đó dưới video để người xem làm đúng câu trong video.
  - Nút Theo dõi kênh +50🪙 (lần đầu).
- Ghép Đôi: thẻ "Hiếm" giờ rơi ngẫu nhiên vào bất kỳ thẻ nào (trước đây chỉ rơi vào thẻ đúng, lộ đáp án).

## Bản 7: dọn giao diện + thêm ngân hàng câu hỏi
- **Lướt**: nội dung clip không còn chui dưới thanh trên (tràn thì cuộn được), chip cốt truyện và combo chung một hàng, chú thích dưới clip không chồng chữ nữa (tự ẩn khi clip dài), nút ✅ Đúng / ❌ Sai không bị xuống dòng, bỏ bong bóng Tooez đè lên lời giải, thanh "Tiếp theo" có nền mờ.
- **Lộ đáp án**: bỏ nghĩa tiếng Việt trong ngoặc ở phương án "Nghe kỹ: từ nào?" (vd "leave (rời đi)"), Ghép Đôi Part 2 không còn ghi "Trả lời đúng trọng tâm" riêng cho thẻ đúng, Phá Án liệt kê câu hỏi bằng tiếng Anh (có nút Dịch).
- **Ngân hàng câu hỏi mới** (gom từ web cũ bằng `node tools/build_data.mjs <repo cũ>`, chỉ đọc repo cũ, không lấy bài chuẩn đầu vào):
  - 🪤 *Né bẫy* (184 câu): paraphrase cả câu, từ khóa đoán bối cảnh Part 3-4, chèn câu Part 6, bẫy thông tin cũ Part 7, từ đồng nghĩa Part 7.
  - 📄 *Đọc nhanh Part 7* (30 bộ bài đọc, ~108 câu): đơn, kép, ba văn bản; trả lời xong tự tô xanh câu làm bằng chứng.
  - ✉️ *Sửa email* thêm 8 đoạn Part 6 (tổng 16).
  - ✏️ Part 5 thêm câu ngữ pháp (105), 🔁 paraphrase thêm 80 cặp (383).
- Âm thanh phần nghe: để dev xử lý sau (giọng TTS).

## Chạy thử trên máy
```
cd tooez-play
python3 -m http.server 8000
```
Mở http://localhost:8000

## Đưa lên mạng
Kéo cả thư mục lên Netlify (Add new site → Deploy manually), hoặc tạo repo GitHub mới rồi nối Netlify / GitHub Pages như web cũ.

## Bản 6: thêm nội dung theo khuôn đề (tự viết, không chép đề ETS)
Học "khuôn" của đề (dạng câu hỏi, độ dài, kiểu bẫy), rồi tự viết câu chữ và tình huống mới, đặt trong thế giới Mây Xanh.
- **Hóng Drama:** thêm chuyện 11–20 (`data/drama2.js`). Có bài 2–3 tài liệu (hóa đơn + email, tin tuyển dụng + thư ứng tuyển + lịch phỏng vấn), câu chèn câu [1]–[4], câu "What does X mean when he writes...", câu NOT, câu suy luận.
- **Phá Án:** thêm 15 vụ mới (`data/cases.js`) đứng đầu danh sách. 8 vụ Part 3, 7 vụ Part 4, trong đó 6 vụ có tang vật (bảng phòng họp, giờ mở cửa, bảng giá, sơ đồ tầng, lịch giao hàng) cho câu "Look at the graphic". Câu tiếng Anh mới chưa có file giọng nên tạm đọc bằng giọng trình duyệt.
- **Sửa email cho sếp Kim (Part 6, mới):** `#/sua`, `js/fix.js`, `data/part6.js`. 8 email, mỗi email 4 chỗ trống: ngữ pháp, từ vựng, từ nối và 1 câu chèn cả câu. Đồng hồ 3 phút "sếp sắp bấm Gửi", 3 tim uy tín. Mỗi chỗ đúng 4⭐, xong sớm thêm 2⭐.

## Bản 5: Ghép Đôi · Hóng Drama · Phá Án

Bỏ khu Game và Săn quái khỏi thanh điều hướng. Thay bằng 3 chế độ đều dùng kiểu quẹt, đều đổ ⭐ vào truyện.

| Chế độ | Luyện phần | Cơ chế |
|---|---|---|
| 💘 Ghép Đôi (`#/ghep`, `js/match.js`) | Từ vựng, paraphrase, Part 2 | Kiểu Tinder: "người ấy" ở trên, hồ sơ mờ hiện lần lượt, quẹt phải/trái/lên. Ghép đúng hiện IT'S A MATCH. Chọn nhầm lộ 🚩 red flag (chiêu bẫy). "💘 N người đang thích bạn" là những câu đến hạn ôn. Có siêu thích và hồ sơ hiếm. |
| 🕵️ Phá Án (`#/an`, `js/case.js`) | Part 3/4 (49 đoạn sẵn có, có file giọng thật) | Băng ghi âm bí ẩn, liếc câu hỏi trước khi nghe. Mỗi câu hỏi là một manh mối, các đáp án là nghi phạm: quẹt trái loại trừ, quẹt phải bắt. Nghe lại mất 1⭐. Phá xong mới xem lời thoại. |
| 🍵 Hóng Drama (`#/drama`, `js/drama.js`, `data/drama.js`) | Part 7 (10 chuyện tự viết) | Tin nhắn nhân viên Mây Xanh hiện từng dòng, có "đang soạn tin...". Email, thông báo, lịch chen vào như tin chuyển tiếp. Câu hỏi: chạm vào tin làm bằng chứng, hoặc chọn đáp án như đề. Bật dịch thì ⭐ còn một nửa. |

Thay đổi khác:
- **⭐ theo độ khó:** từ vựng và Part 2 được 2⭐, Part 5 và paraphrase 3⭐, Part 3/4 6⭐, Part 7 8⭐. Chọn khi chưa nghe hết hoặc câu đã thuộc thì 0–1⭐. Giá mở tập tăng dần: 50⭐ ở tập 3, tối đa 170⭐.
- **Phương án sai không còn gần nghĩa với đáp án** (ví dụ "thay cho" và "thay vì"). Có nút 🚩 "Câu sai?" để ẩn câu lỗi.
- **Giọng trong truyện:** lời kể và thoại tiếng Việt đọc bằng giọng Việt, câu tiếng Anh đọc bằng giọng Anh, mỗi nhân vật một cao độ. Nút 🔊 trên khung truyện để bật/tắt. Giọng Việt là giọng có sẵn trên máy; máy không có thì chỉ đọc tiếng Anh.
- **Máy tính:** thanh điều hướng thành cột dọc bên trái. Truyện chiếu ngang, khung thử thách nằm bên phải. Lăn chuột hoặc dùng phím mũi tên và Space.
- **Trang chạy trên netlify.app:** thanh điều hướng được nâng lên để nhãn "Powered by Netlify" không che.

## Bản 4: một hệ thống duy nhất, truyện là xương sống

### Học từ kênh @30days2_fix_kevin
Số liệu 12 tập đầu: tập 1 có 8,4 triệu lượt xem, tập 12 còn 363 nghìn (giảm 96%).

**Vì sao cuốn**
- Có hạn chót và có cái giá phải trả: Mia bay tới sau 30 ngày, mà chỉ từng thấy ảnh cũ của Kevin.
- Người xem được chọn A/B cho Kevin.
- Có chỉ số chạy trên màn hình: CÒN X NGÀY, CATFISH %.
- Có nhãn chỉ trỏ vào nhân vật kiểu "RENT: $0".
- Có nhân vật phụ hài lặp lại (bà ngoại) và mấy trò đùa quen.
- Kevin thay đổi rõ ràng qua từng tập.

**Vì sao chán dần**
- Phải chờ 24 giờ mới có tập mới.
- Tập nào cũng một khuôn: tập luyện, thay đổi, chỉ số giảm 5%.
- Càng về sau thay đổi càng nhỏ.
- Phiếu bầu là của số đông, lựa chọn của mình thường không thắng.
- Quảng cáo chen vào giữa.

**TOOEZ Play giữ cái hay và sửa cái dở**
- Không chờ ngày. Học đủ ⭐ là mở tập kế, nhịp do bạn quyết. Học nhanh thì xem liền nhiều tập.
- Lựa chọn của bạn luôn được tính. Tooez nhớ lựa chọn, các tập sau nhắc lại, kết thúc thay đổi theo đó.
- Mỗi tập một kiểu khác nhau:
  - tin nhắn, email, phỏng vấn qua điện thoại, mất điện, Bà Tư ốm, email lừa đảo;
  - cú twist lịch thi dời sớm 3 ngày;
  - 4 tập trùm đánh quái bẫy;
  - ngày thi có màn công bố điểm.
- Điểm TOEIC của Tooez tăng thật theo số câu bạn làm đúng trong tập. Công sức của bạn đẩy câu chuyện đi tiếp.
- Glow-up cuối mỗi phần: so ảnh "Ngày 1" với "Bây giờ". Đồ mua ở Cửa hàng cũng hiện trong truyện.
- Có dàn nhân vật hài lặp lại: Bà Tư với chiếc dép tổ ong, con tắc kè Kè kêu "Tắc kè!" mỗi lần sai, kèo rửa bát với Mướp.

### Vòng lặp duy nhất
Học ở Lướt, Săn quái, Game hay Quẹt thẻ đều ra ⭐. Đủ ⭐ thì mở tập mới, có banner "🔓 TẬP N ĐÃ MỞ!" bật xuống từ trên. Xem tập, trong đó có thử thách học và lựa chọn A/B. Cuối tập là câu bỏ lửng cùng thanh "còn X⭐ để mở tập sau", kéo người học quay lại vòng học.
- Trang nhà là bản đồ truyện: mỗi tập đã xem là một ảnh polaroid. Tập kế bị làm mờ, có vòng tiến độ ⭐ và tên tập bị che một nửa.
- Thanh "🔒 Tập N ▓▓░ còn X⭐" hiện ở Lướt, khu Game, Săn quái, Nhiệm vụ, Cửa hàng.
- Quà (nhiệm vụ, điểm danh, vòng quay, heo, giải đấu, cửa hàng) gom vào một nút 🎁, không còn rải khắp trang nhà.
- File mới:
  - `data/story.js`: kịch bản 30 tập theo cú pháp cảnh, có ghi chú ở đầu file để tự viết thêm tập;
  - `js/scenes.js`: 7 bối cảnh vẽ bằng SVG theo giờ trong ngày, dàn nhân vật, con tắc kè Kè;
  - `js/story.js`: bản đồ, trình chiếu, mở khoá.

## Bản 3: làm lại giao diện + bản đồ gây nghiện

### Sửa lỗi "bấm khó" và "thẻ dính"
- **Thông báo nhỏ đè lên nút.** Thông báo hiện 2 giây ở đáy màn hình, nằm đúng chỗ các nút trả lời và chặn luôn cú bấm. Giờ nó chỉ hiện chứ không chặn bấm nữa.
- **Bảng trượt nuốt cú bấm.** Lúc đóng, bảng vẫn nằm vô hình thêm một nhịp. Bảng mở ở trang trước còn đè lên trang sau. Cả hai đã sửa.
- **Không cho bấm khi audio chưa đọc xong.** Ở Lướt và Quẹt thẻ, chạm đáp án lúc đang đọc bị chặn. Giờ trả lời được ngay, audio tự tắt.
- **Kéo thẻ bằng chuột bị dính.** Trình duyệt hiểu nhầm là đang kéo ảnh hoặc chữ. Đã viết lại phần quẹt:
  - thẻ đi theo tay, vẩy nhanh cũng tính;
  - dấu ĐÚNG/SAI hiện dần khi kéo;
  - mặt sau của thẻ quẹt bất kỳ hướng nào để sang thẻ mới.
- **Lăn chuột ở Lướt trên máy tính.** Mỗi lần lăn đúng 1 clip, không trượt qua nhiều clip.

### Bản đồ gây nghiện
| Nguyên lý | Cài ở đâu |
|---|---|
| Hành động thật dễ (1 chạm là học) | Nút ▶ LƯỚT TIẾP to nhất màn hình. Nút Lướt nổi giữa thanh dưới. Bạn mới vào thẳng Lướt. |
| Thưởng không đoán trước | Câu vàng, rương rơi giữa feed, vòng quay, heo đất x1/x2/x3, đồ rơi khi hạ quái |
| Vòng còn dang dở | Quái giữ nguyên máu giữa các lần chơi, tập phim bỏ lửng, "Tiếp theo: …", thanh cấp, chấm đỏ trên các nút |
| Càng gần đích càng muốn đi tiếp | "Còn N câu là…", bấm thoát lúc sắp xong thì được mời làm nốt, bóng ma kỷ lục, "còn X điểm để vượt hạng trên" |
| Hẹn giờ quay lại | Giờ vàng 20:00 (x2), câu bẫy 20:00, heo chỉ đập được từ ngày mai, tập phim mở lúc 0:00, điểm danh |
| Đầu tư cho ngày mai | Heo đất béo dần, quái được thuần hoá, đồ cho mèo, danh hiệu |
| Điểm yếu thành trùm | "Quái của tuần" là loại bẫy bạn dính nhiều nhất, hạ được thì x2 xu |
| Biết mình đang giỏi lên | Điểm dự đoán ▲/▼ so với hôm trước, danh hiệu thợ săn, sổ quái |
| Cảm giác sướng tay | Nút nổi 3D, bấm là lún, số sát thương bay lên, chí mạng, rung, tiếng, Tooez phản ứng ngay bên cạnh |
| Rủi ro có kiểm soát | Tất tay 20 xu sau 3 câu đúng liền (tự đánh giá mình chắc tới đâu) |

Giới hạn giữ nguyên: không nạp tiền thật, mọi tỉ lệ ghi công khai, đối thủ máy có ghi 🤖, học 20 phút thì nhắc nghỉ, không thông báo trách móc.

### Tính năng mới
- **Săn Quái Bẫy** (`js/monsters.js`, `#/quai`)
  - 8 con quái ứng với 8 loại bẫy của đề. Né bẫy ở bất cứ đâu là quái mất máu.
  - Trong đấu trường, mọi câu đều có đúng chiêu bẫy của con quái đó.
  - Hạ được thì thuần hoá, tối đa ★★★, đủ 24 ★ thành "Huyền thoại TOEIC".
- **Heo đất:** mỗi câu đúng bỏ 1 xu vào heo, từ mai mới đập được.
- **Giờ vàng 20:00–21:00:** x2 xu, x2 điểm.
- **Bóng ma kỷ lục** chạy song song trong game.
- **Tất tay** trong Lướt.
- **Mời làm nốt** khi định thoát lúc sắp xong mục tiêu.
- **Tooez phản ứng** sau mỗi câu trả lời.
- **Điểm dự đoán có ▲/▼** so với hôm trước.
- **Trang nhà thành sảnh game.**

## Bản 2: thêm gì
- **Lướt kiểu TikTok** (`#/tok`, `js/tok.js`): clip dọc toàn màn hình, vuốt lên là sang clip mới. Có 7 loại câu: Part 2, tranh Part 1, nghe nhầm, paraphrase, từ vựng, Part 5, cảnh hội thoại dạng tin nhắn. Xen giữa là clip mẹo của Tooez, rương rơi bất ngờ và thử thách "đúng 3 câu liền".
  - Nút bên phải: thích (chạm 2 lần cũng được), giải thích từng đáp án, ôn lại, nghe lại, thách bạn.
  - Có 3 tab: Dành cho bạn / Đang ôn / Đã thích. Nút CC bật tắt phụ đề.
  - Đúng 8 câu liền thì vào FEVER: x2 điểm, x3 xu.
- **Khu game** (`#/game`, `js/arcade.js`): Mưa từ, 60 giây, Lật thẻ, Bắn tai, Tháp sinh tồn, Đoán từ hằng ngày (kiểu Wordle, chia sẻ được ô màu).
  - Mỗi game lưu kỷ lục, báo "chỉ thiếu X điểm là phá kỷ lục", cho xem lại câu sai sau mỗi ván.
- **Lớp quay lại** (`js/meta.js`, `js/hub.js`):
  - Xu, cá cho mèo (mèo no thì x2 xu).
  - 3 nhiệm vụ mỗi ngày, điểm danh 7 ngày, vòng quay may mắn (tỉ lệ công khai).
  - Giải đấu tuần 6 hạng. Đối thủ là máy, có ghi 🤖.
  - 35 thành tựu.
  - Cửa hàng: 21 món đồ, 6 màu lông, khiên giữ chuỗi, bùa x2 điểm, rương bí ẩn. Chạm một lần để mặc thử, chạm lần nữa để mua.
- **Mascot**: dùng lại mèo Tooez của web cũ.
  - Bản SVG trong `js/mascot.js` đổi được biểu cảm, mặc được đồ, đổi được màu lông.
  - Ảnh vẽ tay nằm trong `img/mascot/`.

## Bản 1
| Tính năng | Ở đâu | Cơ chế tâm lý |
|---|---|---|
| Lướt thẻ, quẹt phải / trái / lên, giữ lâu xem gợi ý | `#/luot`, `js/feed.js` | Lướt vô tận, mỗi lần quẹt là một lần tự nhớ lại |
| Thẻ sau ló mép kèm nhãn ("🔥 Bẫy bạn từng dính", "🎬 Cảnh hội thoại") | `feed.js` | Hé lộ một phần, tò mò "what's next" |
| Combo x2, câu vàng x3 (1/12), rương sau 7-12 câu đúng | `feed.js`, `game.js` | Thưởng không đều, cảm giác sướng tay |
| "Còn N câu nữa lên cấp / mở rương / bỏ phiếu" | thanh trên cùng | Càng gần đích càng muốn đi tiếp |
| Thanh cấp 1 đầy sẵn 20% | `core.js` (xp: 30) | Tiến độ được tặng sẵn |
| Truyện "30 ngày đưa Tooez đi thi": mỗi ngày 1 tập, chọn A/B, phải qua 8 thẻ mới được bỏ phiếu, kết quả để mai | `#/tap/N`, `data/story.js` | Bỏ lửng, hẹn giờ, tự quyết, gắn bó với nhân vật |
| Thi thử chủ nhật (15 câu đúng format đề, bấm giờ), ngày thi cuối (20 câu) | tập 7, 14, 21, 28, 30 | Đánh boss = quen nhịp phòng thi |
| Câu bẫy hôm nay mở lúc 20:00 | `#/bay` | Hẹn giờ, chia sẻ kiểu Wordle (ô màu) |
| Đấu 10 thẻ qua link | `#/dau` | Có người chờ mình, lan truyền |
| Bộ sưu tập bẫy (1-3 sao), thẻ từ đồng / bạc / vàng, đồ cho mèo | `#/bst` | Sưu tầm chưa đủ bộ; lên hạng thẻ = lịch ôn |
| Chuỗi ngày + khiên giữ chuỗi | `game.js` | Sợ mất chuỗi nhưng không phạt nặng |
| Tổng kết kiểu Wrapped, tải ảnh đăng story | `#/tongket` | Củng cố "mình là ai" |
| Mèo ngáp sau 20 phút, rương cho người nghỉ đúng giờ | `feed.js`, trang nhà | Nghiện mà không độc hại |
| Hẹn giờ học + file lịch .ics | onboarding, `#/toi` | Lên kế hoạch cụ thể (implementation intention) |

Lõi học bên dưới: ôn ngắt quãng (hộp 0-5, ôn sau 0/1/3/7/14/30 ngày), khoảng 70% thẻ đến hạn, thẻ sai quay lại sau 3-5 thẻ,
loại thẻ yếu được đẩy lên nhiều hơn, cứ 12 thẻ chen một thẻ 4 lựa chọn đúng format đề. Quẹt khi chưa nghe hết hoặc dưới 0,9 giây thì không tính.

## Dữ liệu
- `data/cards.js`: gom từ web TOOEZ cũ bằng `node tools/build_data.mjs <thư mục repo tooez>`. Gồm Part 2 (123 câu), tranh Part 1 (342 ảnh), paraphrase (303 cặp), từ vựng (2.111 từ), Part 5 (89 câu), nghe nhầm (144), cảnh Part 3-4 (49 đoạn). Không lấy câu của bài chuẩn đầu vào để bài đó vẫn dùng đo được.
- `img/p1/`: ảnh Part 1 của web cũ, thu nhỏ còn 640px.
- Giọng đọc: dùng chung kho file Google Chirp của web cũ (`tts.2die429.com`). Câu nào chưa có file thì đọc bằng giọng trình duyệt. Câu Part 1 ghép với tranh khác (thẻ sai) có thể chưa có file.

## Bật máy chủ (Supabase): tài khoản, giải đấu người thật, bảng xếp hạng
Không bật thì web vẫn chạy đủ, chế độ một người. Bật lên thì có thêm:
- Tài khoản ẩn danh tự tạo sau 5 câu (không hỏi gì). Muốn giữ khi đổi máy: Tôi → "Giữ tiến độ bằng email" (mã 6 số, không mật khẩu).
- Tiến độ tự lưu lên mây (20 giây/lần và khi đóng tab). Đăng nhập máy khác được chọn giữ tiến độ nào.
- Giải đấu tuần: nhóm 20 người thật cùng hạng, top 5 lên hạng, 5 người cuối xuống hạng.
- Bảng xếp hạng `#/bxh`: top tuần + top từng trò + "🔥 Câu khó nhất tuần" (nguyên liệu video TikTok).
- Sau mỗi câu trong Lướt: "🌍 68% người chọn sai câu này" (từ 10 lượt trở lên).
- Nút 🚩 gửi báo lỗi về bảng `reports` (xem nhanh: view `reports_by_question`).

Các bước (làm một lần, khoảng 15 phút):
1. supabase.com → New project (project RIÊNG cho TOOEZ Play, không dùng chung web cũ). Region: Singapore.
2. SQL Editor → dán toàn bộ `supabase/schema.sql` → Run.
3. Authentication → Sign In / Providers:
   - Bật **Allow anonymous sign-ins**.
   - Email: bật (các tùy chọn khác để mặc định).
4. Authentication → Emails → Templates: ở cả "Magic link" và "Change email address", thêm dòng `Mã đăng nhập: {{ .Token }}` (web dùng mã 6 số, không dùng link).
5. Authentication → Emails → SMTP: email mặc định của Supabase chỉ gửi vài thư/giờ. Chạy thật nên nối SMTP riêng (vd Resend, Brevo; có gói miễn phí).
6. Authentication → Rate limits: giữ mặc định (chống tạo tài khoản ẩn danh hàng loạt). Có thể bật CAPTCHA (Turnstile) sau.
7. Project Settings → API: chép **Project URL** và **Publishable key** vào `js/config.js`. TUYỆT ĐỐI không dán secret key / service_role.
8. Mở `_headers`, thêm `https://<project>.supabase.co wss://<project>.supabase.co` vào cuối `connect-src`.
9. Authentication → URL Configuration: Site URL = địa chỉ web (vd https://tooez-play.netlify.app).

Kiểm tra: chơi 5 câu Lướt → Table Editor → `league` có 1 dòng. Dọn tài khoản ẩn danh bỏ đi: Authentication → Users → lọc Anonymous, xóa cái cũ hơn 30 ngày.

## Đưa lên GitHub + chạy web
1. GitHub → New repository, ví dụ `tooez-play` (Public hoặc Private đều được).
2. Trong thư mục `tooez-play`:
```
git init
git add .
git commit -m "TOOEZ Play"
git branch -M main
git remote add origin https://github.com/<tên>/tooez-play.git
git push -u origin main
```
`.gitignore` đã chặn .env, .csv, file khóa. Trước khi push gõ `git status` xem lại, không thấy file lạ là được.
3. Netlify (hoặc Cloudflare Pages) → Import từ GitHub → Build command để trống, Publish directory `.`. File `_headers` tự áp dụng.

## Tiến độ
Lưu trên máy (localStorage), không bắt đăng nhập. Chuyển máy bằng "Chép mã tiến độ" ở mục Tôi.

## Chưa có
- Đồng bộ tài khoản giữa các máy, thông báo đẩy (đang dùng file lịch .ics thay thế).
- Video cảnh phim thật: chỉ nên nhúng video chính chủ trên YouTube, chưa chọn video nào.
- Điểm dự đoán là ước tính thô từ 400 thẻ gần nhất. Muốn đo chuẩn, làm bài 200 câu ở web TOOEZ.
