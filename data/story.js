/* TOOEZ Play - Mùa 1: "30 NGÀY CỨU TOOEZ".
   Không chờ ngày: học đủ ⭐ là mở tập kế. Mỗi tập là một cảnh truyện tranh động.

   Cấu trúc 1 tập:
     t: tên tập - bg: bối cảnh (room, office, cafe, street, exam, dream, rooftop) - time: day | night | dawn
     cast: nhân vật có mặt lúc mở cảnh - b: các nhịp thoại mở đầu
     q: thử thách học trong tập { k: loại câu, n: số câu, ask: lời dẫn, win / lose: nhịp sau khi làm tốt / chưa tốt }
        k: p2 hỏi đáp - p1 tranh - para paraphrase - voc từ vựng - p5 ngữ pháp - snd nghe nhầm - sc hội thoại - mix trộn
     boss: mã quái bẫy (tập trùm) - c: lựa chọn A/B { ask, A: { l, d, fx, o }, B: {...} } - h: câu bỏ lửng cuối tập

   Cú pháp một nhịp:
     'n|lời kể'                        khung kể chuyện
     'tz:happy|lời thoại'              nhân vật nói (tz Tooez, mu Mướp, ba Bà Tư, ha chị Hạnh, li Linh, da Daniel, ke Kè)
     'li:idle|Hello! ~ Xin chào!'      câu tiếng Anh (đọc to) ~ nghĩa tiếng Việt
     '+mu' / '-mu'                     nhân vật vào / ra cảnh
     '@office:day'                     đổi bối cảnh
     '!shake' '!flash' '!zoom' '!rain:🍜'   hiệu ứng
     '#chat:Linh|tin nhắn' '#me|tin nhắn của Tooez'   màn hình điện thoại
     '#mail:Người gửi|Tiêu đề|Nội dung'
     'tag|ĐIỂM: 450'                   nhãn chỉ vào Tooez (kiểu "RENT: $0")
     '%score:+5' '%conf:-10' '%day:-3' thay đổi chỉ số
     '?cờ|nhịp' / '?!cờ|nhịp'          chỉ hiện nếu có / không có cờ (lựa chọn cũ được nhớ)
   fx của lựa chọn: { score, conf, flag }. Không có lựa chọn sai: chọn gì Tooez cũng học, chỉ khác chuyện xảy ra và kết thúc. */
window.STORY = {
  season: 1,
  title: '30 ngày cứu Tooez',
  start: 450, goal: 750, days: 30,
  cast: {
    tz: { name: 'Tooez', skin: 'cam', role: 'M' },
    mu: { name: 'Mướp', skin: 'xam', look: { hat: 'beanie' }, role: 'M2' },
    ba: { name: 'Bà Tư', skin: 'tuyet', look: { neck: 'scarf', hand: 'dep' }, role: 'W' },
    ha: { name: 'Chị Hạnh', skin: 'mun', look: { neck: 'tie' }, role: 'W' },
    li: { name: 'Linh', skin: 'hong', look: { hat: 'flower' }, role: 'W' },
    da: { name: 'Daniel', skin: 'kim', look: { hat: 'cap' }, role: 'M' },
    ke: { name: 'Kè', gecko: 1 },
  },
  arcs: [[1, 'Phần 1 - Tỉnh ngủ'], [8, 'Phần 2 - Lên đồ'], [15, 'Phần 3 - Khủng hoảng'], [22, 'Phần 4 - Về đích']],
  glow: { 7: { neck: 'tie' }, 14: { ears: 'phones' }, 21: { hand: 'coffee' }, 28: { hat: 'grad' } },
  eps: [
  // ===================== PHẦN 1 - TỈNH NGỦ =====================
  { t: 'Cái email định mệnh', bg: 'room', time: 'dawn', cast: ['tz'],
    b: ['n|7 giờ sáng. Phòng trọ tầng 3. Một cục lông màu cam nằm dưới chăn.', 'tz:sleep|Zzz... năm phút nữa thôi...', '!shake', 'n|*TING!* Điện thoại rung.',
      '#mail:Chị Hạnh - Mây Xanh|Kết quả hồ sơ|Chào em, hồ sơ của em rất ổn. Công ty chỉ cần thêm chứng chỉ TOEIC 750. Hạn nộp: 30 ngày nữa.',
      'tz:wow|BẢY... TRĂM... NĂM MƯƠI?!', 'tag|TOEIC HIỆN TẠI: 450', 'tag|SỐ LẦN MỞ SÁCH THÁNG NÀY: 0', '+ke', 'ke:idle|Tắc kè!', 'n|Đó là Kè, con tắc kè sống trên tường. Mỗi lần Tooez nói sai, nó lại kêu.',
      'tz:sad|Kè ơi, tao có 30 ngày để lên 300 điểm. Mày nghĩ được không?', 'ke:idle|...Tắc kè.'],
    q: { k: 'voc', ask: "Part 5 với mấy từ trong cái mail: giúp Tooez hiểu để trả lời chị Hạnh!", items: [
      {"t":"p5","q":"Applicants must meet all of the job ______ listed below.","o":["requirements","required","requires","requiring"],"a":0,"ex":"Sau \"the job\" cần danh từ số nhiều: requirements = các yêu cầu."},
      {"t":"p5","q":"The ______ for submitting your documents is May 30.","o":["timeline","deadline","online","guideline"],"a":1,"ex":"deadline = hạn chót. Timeline là tiến trình, guideline là hướng dẫn."},
      {"t":"p5","q":"Please attach a copy of your TOEIC ______ to this e-mail.","o":["certify","certified","certificate","certifying"],"a":2,"ex":"Sau \"your TOEIC\" cần danh từ: certificate = chứng chỉ."},
    ], win: ['tz:happy|Hiểu hết rồi! "Requirement" là yêu cầu, "deadline" là... hạn chót. Ờ. Hạn chót.', '%conf:+5'], lose: ['tz:think|Tao đọc ba lần vẫn không hiểu "requirement" là gì...', 'ke:idle|Tắc kè!'] },
    c: { ask: 'Tooez làm gì đầu tiên?', A: { l: 'Dán số 750 lên trần nhà', d: 'Ngày nào mở mắt cũng thấy', fx: { conf: 5, flag: 'poster' }, o: ['n|Tooez viết số 750 thật to, dán lên trần ngay trên gối.', 'tz:happy|Giờ mỗi sáng mở mắt là thấy mục tiêu!', 'ke:idle|Tắc kè. (dịch: dán lệch rồi)'] },
      B: { l: 'Nhắn Linh khoe sắp vào Mây Xanh', d: 'Nói ra rồi thì phải làm', fx: { conf: 10, flag: 'brag' }, o: ['#me|Linh ơi, tớ sắp vào Mây Xanh làm cùng cậu rồi nè 😎', '#chat:Linh|Thật á?! Vậy 30 ngày nữa gặp ở công ty nhaaa. Tớ đã kể với cả team rồi đó 🥹', 'tz:wow|...Cả team?!', '!zoom'] } },
    h: 'Tối đó, Mướp bạn cùng phòng về, quăng cặp xuống, nói một câu làm Tooez đánh rơi gói mì: "Ê, tao cũng nộp Mây Xanh."' },

  { t: 'Kèo rửa bát', bg: 'room', time: 'night', cast: ['tz', 'mu'],
    b: ['mu:happy|Một suất thôi đó. Đứa nào lên điểm chậm hơn thì... nhường.', 'tz:wow|Mướp! Mày đi thi mà không rủ tao?!', 'mu:happy|Tao rủ đây. Kèo: thi thử cuối tuần, đứa nào thấp điểm hơn thì rửa bát một tháng.', 'tag|SỐ BÁT TRONG BỒN: 47', 'n|Tooez nhìn cái bồn rửa. Cái bồn rửa nhìn lại Tooez.', 'tz:sad|Tao ghét rửa bát hơn ghét TOEIC...'],
    q: { k: 'p1', n: 3, ask: 'Mướp thách: "Tả đúng 3 bức tranh coi!"', win: ['mu:wow|...Ơ. Mày học lén hả?', 'tz:happy|Tao là thiên tài bị ngủ quên thôi.', '%conf:+5'], lose: ['mu:happy|Haha "The man is sleeping" mà tranh có ai ngủ đâu!', 'tz:sad|Tại tao nhìn đâu cũng thấy giường...'] },
    c: { ask: 'Nhận kèo kiểu nào?', A: { l: 'Nhận kèo, khoe lên nhóm chat lớp', d: 'Cả lớp làm chứng', fx: { conf: 5, flag: 'bet' }, o: ['#me|Mọi người ơi, tui với Mướp đua TOEIC, đứa thua rửa bát 1 tháng 💪', '#chat:Lớp K21|😂😂 ai cá Tooez thua thả tim', 'n|47 tim. Không một ai cá Tooez thắng.', 'tz:sad|Bạn bè tốt quá...'] },
      B: { l: 'Nhận kèo, luyện bí mật', d: 'Để Mướp chủ quan', fx: { score: 3, flag: 'secret' }, o: ['tz:think|Được. Nhưng tao nói trước, tao yếu lắm. Yếu lắm luôn.', 'mu:happy|Biết rồi, khỏi nói.', 'n|Mướp không biết rằng đêm đó, dưới chăn, có ánh đèn điện thoại sáng tới 1 giờ sáng.'] } },
    h: 'Sáng hôm sau, chuông báo thức kêu lúc 6 giờ. Rồi 6 giờ 5. Rồi 6 giờ 10. Rồi tiếng dép tổ ong vang lên ngoài hành lang.' },

  { t: 'Bà Tư và chiếc dép', bg: 'room', time: 'dawn', cast: ['tz'],
    b: ['tz:sleep|Zzz...', '!shake', '+ba', 'ba:idle|DẬY!', '!flash', 'n|Bà Tư, chủ nhà trọ, 72 tuổi, nguyên giáo viên tiếng Anh về hưu. Vũ khí: một chiếc dép tổ ong.', 'tag|SỐ LẦN TOOEZ TẮT BÁO THỨC: 9', 'ba:idle|Bà nghe con Linh kể hết rồi. 30 ngày, 750 điểm. Nằm đây thì có mà 450 tới già.', 'tz:wow|Bà biết tiếng Anh ạ?!', 'ba:happy|Good morning, lazy cat. ~ Chào buổi sáng, con mèo lười.'],
    q: { k: 'snd', n: 3, ask: 'Bà Tư kiểm tra tai: "Nghe kỹ, bà đọc từ nào?"', win: ['ba:happy|Tai được đó. Còn cứu được.', '%conf:+5'], lose: ['ba:idle|"Walk" với "work" mà cũng nhầm. Dép đâu rồi...', '!shake'] },
    c: { ask: 'Từ mai ai đánh thức Tooez?', A: { l: 'Đặt 5 cái báo thức', d: 'Tự lập', fx: { conf: 5, flag: 'alarm' }, o: ['n|Tooez đặt 5 báo thức, cái cuối tên là "BÀ TƯ ĐANG LÊN".', 'tz:happy|Cái này thì tao sợ thật.'] },
      B: { l: 'Nhờ Bà Tư làm huấn luyện viên', d: 'Dép tổ ong mỗi sáng', fx: { score: 5, flag: 'coach' }, o: ['ba:happy|Được. Nhưng luật của bà: 6 giờ dậy, 10 câu trước khi đánh răng.', 'tz:sad|Trước cả đánh răng ạ?', 'ba:idle|Hỏi thêm câu nữa là 20.'] } },
    h: 'Chiều đó, Bà Tư gõ cửa, tay cầm một cái hộp. "Bỏ điện thoại vào đây." Tooez ôm điện thoại như ôm con.' },

  { t: 'Cái hộp tịch thu', bg: 'room', time: 'day', cast: ['tz', 'ba'],
    b: ['ba:idle|Bà đếm rồi. Hôm qua con lướt TikTok 4 tiếng 12 phút.', 'tag|THỜI GIAN LƯỚT: 4h12p', 'tag|THỜI GIAN HỌC: 7 phút', 'tz:sad|Nhưng con lướt clip học tiếng Anh mà bà!', 'ba:think|Clip gì?', 'tz:think|..."Mèo nói tiếng Anh". Có tiếng Anh mà.', 'ke:idle|Tắc kè!'],
    q: { k: 'p2', n: 3, ask: 'Muốn giữ điện thoại thì trả lời đúng 3 câu hỏi của Bà Tư!', win: ['ba:happy|Ừ. Câu nào cũng né được bẫy. Cho giữ điện thoại, nhưng...', '%conf:+5'], lose: ['ba:idle|Hỏi "Where" mà trả lời "Yesterday". Đưa điện thoại đây.', 'n|Cái hộp đóng lại. Cạch.'] },
    c: { ask: 'Thương lượng với Bà Tư?', A: { l: 'Nộp điện thoại 9 giờ tối', d: 'Ngủ sớm, học sáng', fx: { score: 5, flag: 'nophone' }, o: ['n|9 giờ tối, điện thoại vào hộp. Lần đầu tiên sau 2 năm Tooez ngủ trước 11 giờ.', 'tz:sleep|Ngủ... ngon... thế này à...'] },
      B: { l: 'Đổi: học 15 phút được lướt 15 phút', d: 'Lướt cũng là phần thưởng', fx: { conf: 8, flag: 'deal' }, o: ['ba:think|15 phút học, 15 phút lướt. Bà bấm giờ.', 'tz:happy|Deal! ~ Chốt!', 'ba:happy|Ít ra cũng biết nói "deal".'] } },
    h: 'Bà Tư sai Tooez ra quán cà phê đầu ngõ mua đồ. "Ông Tây mới chuyển tới ngồi đó. Nói chuyện với ổng đi."' },

  { t: 'Ông Tây ở quán cà phê', bg: 'cafe', time: 'day', cast: ['tz'],
    b: ['n|Quán Cà Phê Mèo. Góc trong cùng có một anh tóc vàng đang vật lộn với cái menu.', '+da', 'da:think|Excuse me... what is "bạc xỉu"? ~ Xin lỗi... "bạc xỉu" là gì?', 'tz:wow|(Hắn nói chuyện với mình!)', 'tz:idle|It is... coffee... with... many milk. ~ Là cà phê... với... nhiều sữa.', 'da:happy|Oh, a lot of milk! Perfect, thank you! ~ À, nhiều sữa! Tuyệt, cảm ơn!', 'n|Daniel, 31 tuổi, người Úc, vừa sang làm quản lý ở... Mây Xanh.', '!zoom'],
    q: { k: 'sc', n: 3, ask: 'Daniel kể chuyện công việc. Nghe hiểu để nói chuyện tiếp!', win: ['da:happy|Your listening is good! ~ Bạn nghe tốt đó!', 'tz:happy|(Lần đầu có người Tây khen mình!)', '%conf:+8'], lose: ['da:think|Sorry, did you understand? ~ Xin lỗi, bạn có hiểu không?', 'tz:sad|Yes! ...No. ...A little. ~ Có! ...Không. ...Một chút.'] },
    c: { ask: 'Daniel đứng dậy chuẩn bị đi.', A: { l: 'Xin luyện nói mỗi tuần', d: 'Đổi lại: dạy Daniel tiếng Việt', fx: { score: 5, flag: 'daniel' }, o: ['tz:think|Can we... practice? Every week? I teach you Vietnamese! ~ Mình... luyện cùng nhau? Mỗi tuần? Tôi dạy bạn tiếng Việt!', 'da:happy|Deal! Lesson one: how do I say "I am hungry"? ~ Chốt! Bài 1: "Tôi đói" nói sao?', 'tz:happy|"Cho em một tô phở!"'] },
      B: { l: 'Chạy về vì ngại', d: 'Tim đập 200 nhịp', fx: { conf: -5 }, o: ['n|Tooez cười, gật đầu, cầm ly cà phê chạy thẳng về nhà.', 'ba:idle|Nói chuyện được không?', 'tz:sad|Con nói được 3 câu. Rồi con chạy.', 'ba:happy|3 câu hơn hôm qua 3 câu.'] } },
    h: 'Đêm đó, Tooez thấy Mướp ngồi trong góc, che cuốn sách lại khi Tooez đi ngang. Bìa sách có chữ: "BÍ KÍP".' },

  { t: 'Cuốn sổ bí mật', bg: 'room', time: 'night', cast: ['tz', 'mu'],
    b: ['tz:think|Mướp. Mày giấu cái gì đó?', 'mu:wow|Không có gì! Sổ... nấu ăn.', 'tag|MƯỚP NÓI DỐI: 98%', 'n|Mướp đi tắm. Cuốn sổ nằm trên giường. Tooez nhìn cuốn sổ. Kè nhìn Tooez.', 'ke:idle|Tắc kè...', 'n|Tooez lật trang đầu. Một danh sách: "Cặp từ cùng nghĩa hay ra trong đề".'],
    q: { k: 'para', n: 3, ask: 'Đọc trộm cuốn sổ: ghép cặp câu cùng nghĩa trước khi Mướp tắm xong!', win: ['tz:happy|Nhớ hết rồi! "Postpone" là "put off"... hay ghê.', '%conf:+5'], lose: ['n|Tiếng nước tắt.', 'tz:wow|Chết, nó ra rồi!'] },
    c: { ask: 'Mướp bước ra, tóc còn ướt.', A: { l: 'Thú nhận đã đọc trộm', d: 'Thật thà', fx: { conf: 5, flag: 'honest' }, o: ['tz:sad|Tao xin lỗi, tao đọc sổ của mày rồi.', 'mu:think|...Thôi được. Học chung đi. Nhưng kèo rửa bát vẫn giữ nguyên.', 'tz:happy|Công bằng!'] },
      B: { l: 'Giả vờ không biết gì', d: 'Giữ lợi thế', fx: { score: 4, flag: 'sneaky' }, o: ['tz:happy|Tắm lâu thế, tao ngủ luôn rồi nè.', 'mu:think|Sao sổ tao nằm ngược?', 'ke:idle|Tắc kè!', 'tz:wow|...Gió thổi.'] } },
    h: 'Đêm thứ 6. Tooez mơ thấy mình bước vào phòng thi. Trên ghế giám thị là một con quái có khuôn mặt bằng gương.' },

  { t: 'TRÙM: Quái Gương', bg: 'dream', time: 'night', cast: ['tz'], boss: 'rep',
    b: ['n|Giấc mơ. Phòng thi trôi lơ lửng giữa mây tím.', '!flash', 'n|Một con quái bước ra. Mặt nó là một tấm gương, phản chiếu mọi câu hỏi.', 'tz:wow|Ngươi là ai?!', 'n|"Ta là QUÁI GƯƠNG. Ta lặp lại đúng từ trong câu hỏi để ngươi tưởng là đáp án. Bao năm nay ngươi dính bẫy ta."', 'tz:think|Thảo nào... cứ thấy từ quen là tao chọn.', 'tz:happy|Lần này thì không!'],
    q: { k: 'boss', n: 6, ask: 'THI THỬ LẦN 1: né bẫy lặp từ để hạ Quái Gương!', win: ['n|Tấm gương nứt đôi. Quái Gương tan thành bụi sáng.', 'tz:happy|Thấy từ quen là cảnh giác. Nhớ rồi!', '%conf:+10'], lose: ['n|Quái Gương cười và biến mất vào mây. "Ta sẽ quay lại..."', 'tz:sad|Lần sau. Lần sau nhất định.'] },
    c: { ask: 'Tooez tỉnh dậy, đầu óc tỉnh táo lạ thường.', A: { l: 'Ghi lại mọi bẫy đã dính vào sổ lỗi', d: 'Không dính lần 2', fx: { score: 5, flag: 'errorbook' }, o: ['n|Trang đầu của Sổ Lỗi: "Thấy từ quen = cẩn thận".', 'ba:happy|Học từ lỗi sai. Thế mới là học.'] },
      B: { l: 'Kể cho Mướp nghe giấc mơ', d: 'Biết đâu Mướp cũng mơ vậy', fx: { conf: 6, flag: 'dream' }, o: ['mu:wow|...Tao cũng mơ thấy con đó!', 'tz:wow|Thật hả?!', 'mu:think|Nó bảo tao: "Ngươi là đứa dễ lừa nhất"...'] } },
    h: '📞 9 giờ sáng. Số lạ gọi tới. "Chào em, chị Hạnh bên Mây Xanh đây. Em có 5 phút phỏng vấn qua điện thoại không?"' },

  // ===================== PHẦN 2 - LÊN ĐỒ =====================
  { t: 'Phỏng vấn qua điện thoại', bg: 'room', time: 'day', cast: ['tz'],
    b: ['tz:wow|5 phút?! Bây giờ ạ?!', '+ha', 'ha:idle|Phần này chị hỏi bằng tiếng Anh nhé. Ready? ~ Sẵn sàng chưa?', 'tz:think|(Bình tĩnh. Né Quái Gương. Nghe câu hỏi hỏi gì.)', '+ba', 'n|Bà Tư đứng sau cửa, giơ tấm bảng: "THỞ ĐI!"'],
    q: { k: 'p2', ask: "Part 2 phỏng vấn qua điện thoại: chị Hạnh hỏi nhanh, chọn câu đáp hợp!", items: [
      {"t":"p2","r":"W","say":"Can you tell me a little about yourself?","o":["Sure. I just graduated in marketing.","It's a little too small.","I'll tell her tomorrow."],"a":0,"ex":"Giới thiệu bản thân. B lặp chữ \"a little\", C lặp chữ \"tell\"."},
      {"t":"p2","r":"W","say":"Why do you want to work for our company?","o":["It's on the fifth floor.","Because I love your creative projects.","Yes, I worked there."],"a":1,"ex":"Why thì trả lời Because. C trả lời Yes cho câu hỏi Wh."},
      {"t":"p2","r":"W","say":"When can you start?","o":["As soon as next Monday.","At the start of the page.","I started it yesterday."],"a":0,"ex":"When hỏi thời điểm. B và C lặp chữ \"start\" để bẫy."},
      {"t":"p2","r":"W","say":"Do you have any questions for us?","o":["No, it isn't a question.","I asked him already.","Yes. What does a typical day look like?"],"a":2,"ex":"Cuối buổi phỏng vấn nên hỏi lại một câu. A lặp chữ \"question\"."},
    ], win: ['ha:happy|Great answers! Chị sẽ báo em vòng tiếp theo. ~ Trả lời tốt lắm!', 'tz:happy|(Không dính bẫy câu nào!)', '%conf:+10'], lose: ['ha:think|Hmm, okay. Em cần luyện thêm phần nghe nhé.', 'tz:sad|Dạ...', 'ba:idle|Không sao. Còn thời gian.'] },
    c: { ask: 'Cuối cuộc gọi, chị Hạnh hỏi: "Em có câu hỏi gì cho chị không?"', A: { l: 'Hỏi về công việc cụ thể', d: 'Chuyên nghiệp', fx: { score: 4, flag: 'pro' }, o: ['tz:idle|What does a normal day look like for this job? ~ Một ngày làm việc bình thường trông thế nào ạ?', 'ha:happy|Good question! ~ Câu hỏi hay!'] },
      B: { l: 'Hỏi công ty có cho nuôi mèo không', d: 'Câu hỏi quan trọng nhất', fx: { conf: 6, flag: 'catq' }, o: ['tz:think|Dạ... công ty có cho mang mèo đi làm không ạ?', 'ha:happy|Haha. Có, nhưng phải có TOEIC 750.', 'n|Câu trả lời hay nhất mà Tooez từng nghe.'] } },
    h: 'Tối đó Mướp về, mặt tái mét: "Chị Hạnh vừa gọi tao. Vòng sau chỉ lấy 1 trong 2 đứa mình."' },

  { t: 'Chỉ một suất', bg: 'room', time: 'night', cast: ['tz', 'mu'],
    b: ['mu:sad|Tao tưởng có nhiều suất.', 'tz:sad|Tao cũng tưởng vậy.', 'n|Hai đứa ngồi im. Kè bò ngang tường, cũng im.', 'tag|SỐ SUẤT: 1', 'tag|SỐ ỨNG VIÊN TRONG PHÒNG: 2', 'mu:think|Thôi. Thi thật đi. Ai giỏi hơn thì người đó vào. Không giận nhau.', 'tz:idle|Không giận nhau.', '!shake', 'n|Hai cái móng mèo đập vào nhau.'],
    q: { k: 'p5', n: 3, ask: 'Đấu ngữ pháp với Mướp ngay tại chỗ!', win: ['mu:wow|3/3?! Mày học từ bao giờ vậy?', 'tz:happy|Từ hôm có dép tổ ong.', '%conf:+5'], lose: ['mu:happy|Tao 3, mày 1. Bát đang chờ mày đó.', 'tz:sad|Còn 21 ngày. Còn 21 ngày.'] },
    c: { ask: 'Sau trận đấu, Mướp ngủ gục trên bàn.', A: { l: 'Đắp chăn cho Mướp', d: 'Đối thủ cũng là bạn', fx: { conf: 5, flag: 'kind' }, o: ['n|Tooez đắp chăn cho Mướp, tắt đèn bàn của nó.', 'ke:idle|Tắc kè. (dịch: dễ thương ghê)'] },
      B: { l: 'Tranh thủ học thêm 1 tiếng', d: 'Hơn Mướp 1 tiếng', fx: { score: 5, flag: 'grind' }, o: ['n|1 giờ sáng. Tooez vẫn còn học. Đèn điện thoại hắt lên tấm giấy "750" trên trần.', '?poster|tz:happy|Gần hơn rồi.'] } },
    h: '💬 Tin nhắn lúc 23:58: "Mai cậu rảnh không? Tớ dẫn cậu đi tham quan Mây Xanh nha" — Linh' },

  { t: 'Tin nhắn lúc nửa đêm', bg: 'room', time: 'night', cast: ['tz'],
    b: ['#chat:Linh|Mai cậu rảnh không? Tớ dẫn cậu đi tham quan Mây Xanh nha', '#me|RẢNH!!! (gõ lại) Rảnh nhé.', '#chat:Linh|Cả team tớ nói tiếng Anh nhiều lắm đó. Cậu chuẩn bị vài câu chào hỏi đi 😆', '#chat:Linh|À, Daniel là sếp tớ. Nghe nói cậu quen ảnh hả?', '?daniel|tz:happy|Daniel! Ông Tây bạc xỉu!', '?!daniel|tz:wow|Ông Tây ở quán cà phê?! Mình còn bỏ chạy trước mặt ổng...', 'tz:think|Phải học từ vựng văn phòng ngay trong đêm.'],
    q: { k: 'voc', ask: "Part 5 từ vựng văn phòng: học cấp tốc trước khi đi tham quan!", items: [
      {"t":"p5","q":"Visitors must sign in at the ______ desk on the first floor.","o":["reception","receipt","recipient","recipe"],"a":0,"ex":"reception desk = quầy lễ tân. Receipt là hóa đơn, recipe là công thức nấu ăn."},
      {"t":"p5","q":"The ______ room is booked for the sales meeting at 10 A.M.","o":["confidence","conference","convenience","consequence"],"a":1,"ex":"conference room = phòng họp."},
      {"t":"p5","q":"If the printer runs out of paper, please ask the office ______.","o":["manage","managed","manager","managing"],"a":2,"ex":"Sau \"the office\" cần danh từ chỉ người: manager."},
      {"t":"p5","q":"Employees can use the ______ to store their personal belongings.","o":["lockdown","locking","locks","lockers"],"a":3,"ex":"lockers = tủ có khóa để cất đồ."},
    ], win: ['tz:happy|"Department" là phòng ban, "colleague" là đồng nghiệp. Mai chém gió được rồi!', '%conf:+5'], lose: ['tz:sleep|Zzz... "colleague"... là... con gì...', 'ke:idle|Tắc kè!'] },
    c: { ask: 'Trả lời Linh thế nào?', A: { l: '"Tớ sẽ cố hết sức!"', d: 'Chân thành', fx: { conf: 5, flag: 'sincere' }, o: ['#me|Tớ sẽ cố hết sức. Không để cậu mất mặt đâu.', '#chat:Linh|Tớ tin cậu mà 🫶'] },
      B: { l: 'Gửi sticker mèo đeo kính râm', d: 'Ngầu là được', fx: { conf: 3, flag: 'cool' }, o: ['#me|😎🐱', '#chat:Linh|=)))) ok anh ngầu. Mai 8h nhé.', 'tz:wow|8 GIỜ?!'] } },
    h: 'Sáng hôm sau, trước cửa Mây Xanh. Cửa kính tự mở. Bên trong, ai cũng nói tiếng Anh.' },

  { t: 'Bên trong Mây Xanh', bg: 'office', time: 'day', cast: ['tz', 'li'],
    b: ['li:happy|Chào mừng tới Mây Xanh! Welcome! ~ Chào mừng!', 'n|Văn phòng sáng trưng. Có máy pha cà phê, có ghế lười, có... mèo thật nằm trên máy in.', 'tz:wow|Tớ muốn làm ở đây. Ngay bây giờ.', '+da', 'da:happy|Hey! The bạc xỉu guy! ~ Ê! Cậu bạc xỉu!', 'li:wow|Cậu quen sếp thật hả?!', 'da:idle|Can you read the notice on the board for me? ~ Đọc giúp tôi cái thông báo trên bảng được không?'],
    q: { k: 'p5', ask: "Part 5: Daniel thử tài, điền đúng từ vào thông báo của công ty!", items: [
      {"t":"p5","q":"Starting next Monday, all staff ______ to use the new parking area.","o":["ask","are asked","asking","have asked"],"a":1,"ex":"Nhân viên \"được yêu cầu\", nên dùng bị động: are asked to."},
      {"t":"p5","q":"The cafeteria will be closed ______ renovation until June 5.","o":["because","although","due to","so that"],"a":2,"ex":"Sau chỗ trống là danh từ (renovation), nên dùng due to. Because phải đi với một mệnh đề."},
      {"t":"p5","q":"Please turn off your computer ______ you leave the office.","o":["before","during","between","among"],"a":0,"ex":"Sau chỗ trống là mệnh đề \"you leave\", nên dùng liên từ before. During phải đi với danh từ."},
      {"t":"p5","q":"For more information, contact the HR department ______ extension 204.","o":["in","on","at","to"],"a":2,"ex":"\"at extension 204\" = số máy lẻ 204."},
    ], win: ['da:happy|Excellent! Linh, your friend is smart. ~ Xuất sắc! Linh, bạn cậu thông minh đó.', 'li:happy|Tớ biết mà!', '%conf:+10'], lose: ['da:think|Close! Grammar needs a little work. ~ Gần đúng! Ngữ pháp cần luyện thêm chút.', 'li:idle|Không sao, cậu còn thời gian mà.'] },
    c: { ask: 'Linh dẫn Tooez ra về. Ở thang máy...', A: { l: 'Hỏi Linh học TOEIC thế nào', d: 'Học hỏi người đi trước', fx: { score: 5, flag: 'linhtip' }, o: ['li:think|Tớ học 15 phút mỗi ngày, không bỏ ngày nào. Ít mà đều.', 'tz:think|15 phút... nhưng không bỏ ngày nào.'] },
      B: { l: 'Hứa sẽ mời Linh ăn nếu đậu', d: 'Có động lực', fx: { conf: 8, flag: 'promise' }, o: ['tz:happy|Nếu tớ đậu, tớ mời cậu ăn lẩu.', 'li:happy|Chốt! Tớ chọn quán đắt nhất.', 'n|Lần đầu tiên, Tooez có lý do để đậu ngoài cái bồn rửa bát.'] } },
    h: '💡 Tối đó, cả khu trọ tối om. Mất điện. Mà mai là ngày học từ vựng nghe.' },

  { t: 'Mất điện', bg: 'room', time: 'night', cast: ['tz', 'mu'],
    b: ['!flash', 'n|Phụt. Cả khu tối om. Wifi tắt. Quạt tắt. Điện thoại còn 12%.', 'tag|PIN: 12%', 'mu:sad|Thôi nghỉ học. Trời bảo nghỉ.', '+ba', 'ba:happy|Ai bảo nghỉ? Hồi xưa bà học bằng đèn dầu.', 'n|Bà Tư đặt cây nến xuống giữa phòng. "Bà đọc, tụi con nghe. Không cần điện."'],
    q: { k: 'snd', n: 4, ask: 'Học dưới ánh nến: Bà Tư đọc, chọn đúng từ bà đọc!', win: ['ba:happy|Tai tốt. Không cần điện cũng học được.', 'mu:happy|Vui ghê, giống cắm trại.', '%conf:+5'], lose: ['ba:think|"Thirty" với "thirteen" mà cũng nhầm. Nghe lại.', 'ke:idle|Tắc kè!'] },
    c: { ask: 'Nến sắp tàn. Bà Tư hỏi: "Học tiếp hay kể chuyện?"', A: { l: 'Học tiếp tới khi nến tắt', d: 'Chăm chỉ', fx: { score: 5 }, o: ['n|Nến tắt lúc 11 giờ. Tooez thuộc thêm 20 từ.'] },
      B: { l: 'Nghe Bà kể chuyện ngày xưa', d: 'Bà dạy tiếng Anh thế nào?', fx: { conf: 8, flag: 'bastory' }, o: ['ba:think|Hồi xưa bà đi thi cũng trượt 2 lần. Lần 3 bà đậu, vì bà thôi sợ sai.', 'tz:wow|Bà cũng trượt ạ?', 'ba:happy|Ai mà không trượt. Chỉ có đứa không thi mới không trượt.'] } },
    h: 'Sáng hôm sau, Bà Tư không xuống gõ cửa. Không có tiếng dép. Phòng Bà im lặng.' },

  { t: 'Bà Tư ốm', bg: 'room', time: 'day', cast: ['tz'],
    b: ['n|Tooez gõ cửa phòng Bà. Không ai trả lời.', '+ba', 'ba:sad|Bà... hơi sốt. Không sao.', 'tz:wow|Bà!', 'n|Tooez chạy ra hiệu thuốc. Hộp thuốc toàn chữ tiếng Anh.', 'tag|SỐ CHỮ TIẾNG ANH TRÊN HỘP THUỐC: 64', 'tz:think|"Take two tablets every six hours"... Phải đọc cho đúng.'],
    q: { k: 'para', ask: "Part 7: đọc hướng dẫn trên hộp thuốc của Bà Tư!", items: [
      {"t":"p7","text":"DIRECTIONS\nTake one tablet twice a day after meals.\nDo not take more than four tablets in 24 hours.\nStore in a cool, dry place.\nKeep out of reach of children.\nIf symptoms continue for more than three days, consult a doctor.","ask":"How often should the medicine be taken?","o":["Once a day","Twice a day","Four times a day","Every three hours"],"a":1,"ex":"\"twice a day\" = ngày hai lần. Bốn viên là giới hạn tối đa, là bẫy."},
      {"t":"p7","same":1,"ask":"Which sentence has the same meaning as \"Store in a cool, dry place\"?","o":["Keep it somewhere cool and not wet.","Put it in water before use.","Keep it in a warm room.","Throw it away after use."],"a":0,"ex":"cool, dry = mát, khô (not wet). Đáp án nói cùng ý bằng chữ khác."},
      {"t":"p7","same":1,"ask":"The phrase \"keep out of reach of children\" is closest in meaning to","o":["give it to children","keep it in the children’s room","make sure children cannot get it","children should take half"],"a":2,"ex":"out of reach = ngoài tầm với: để trẻ em không lấy được."},
      {"t":"p7","same":1,"ask":"When should a person see a doctor?","o":["Before taking the first tablet","After every meal","When the box is empty","If symptoms last more than three days"],"a":3,"ex":"\"continue for more than three days\" = kéo dài hơn ba ngày. Consult a doctor = đi khám."},
    ], win: ['tz:happy|Hiểu rồi! 6 tiếng uống 2 viên, sau khi ăn.', 'ba:happy|Giỏi. Tiếng Anh cứu người đó, thấy chưa.', '%conf:+10'], lose: ['tz:sad|Mình không chắc... gọi Linh hỏi lại cho chắc.', 'n|Linh hướng dẫn qua điện thoại. Bà uống thuốc đúng giờ.'] },
    c: { ask: 'Bà Tư ngủ thiếp đi. Tooez...', A: { l: 'Nấu cháo cho Bà', d: 'Cháo hành, công thức trên mạng (tiếng Anh)', fx: { conf: 8, flag: 'chao' }, o: ['n|Tooez đọc công thức "rice porridge" bằng tiếng Anh. Cháo hơi mặn. Bà ăn hết.', 'ba:happy|Ngon. Mặn, nhưng ngon.'] },
      B: { l: 'Ngồi học cạnh giường Bà', d: 'Bà tỉnh dậy sẽ thấy', fx: { score: 5, flag: 'bedside' }, o: ['n|Bà Tư tỉnh dậy lúc chiều, thấy Tooez ngồi học bên cạnh, sổ lỗi dày thêm 3 trang.', 'ba:happy|Thằng nhóc này...'] } },
    h: 'Đêm thứ 14. Tooez lại mơ. Lần này phòng thi đầy tiếng vang. Một con thỏ có đôi tai khổng lồ thì thầm: "copy... coffee... copy..."' },

  { t: 'TRÙM: Thỏ Tai Lừa', bg: 'dream', time: 'night', cast: ['tz'], boss: 'sound',
    b: ['n|Giấc mơ thứ hai. Mây tím. Tiếng vang khắp nơi.', '!shake', 'n|"Ta là THỎ TAI LỪA. Ta đọc những từ nghe na ná nhau. Walk hay work? Thirty hay thirteen? Ngươi nghe được không?"', 'tz:think|Bà Tư đã luyện tai cho tao dưới ánh nến.', '?coach|tz:happy|Và tao đã bị dép đánh thức 14 buổi sáng!', 'tz:happy|Tới đây!'],
    q: { k: 'boss', n: 6, ask: 'THI THỬ LẦN 2: nghe thật kỹ để hạ Thỏ Tai Lừa!', win: ['n|Đôi tai khổng lồ cụp xuống. Thỏ Tai Lừa biến thành một chú thỏ nhỏ và chạy mất.', 'tz:happy|Nghe cả câu chứ không bắt một từ!', '%conf:+10'], lose: ['n|Thỏ Tai Lừa cười khúc khích rồi biến mất. "Copy... coffee..."', 'tz:sad|Tai mình cần luyện thêm.'] },
    c: { ask: 'Tỉnh dậy, Tooez thấy trên bàn có món quà của Bà Tư.', A: { l: 'Mở quà ngay', d: 'Tò mò quá', fx: { conf: 5, flag: 'gift' }, o: ['n|Một chiếc tai nghe cũ. Mảnh giấy: "Tai nghe bà dùng hồi đi thi. Đeo vào, nghe nhiều vào."', 'tz:wow|Bà...'] },
      B: { l: 'Đợi Bà dậy rồi mở cùng', d: 'Lịch sự', fx: { score: 3, flag: 'gift' }, o: ['ba:happy|Mở đi. Tai nghe của bà hồi đi thi đó.', 'tz:happy|Con sẽ đeo nó mỗi ngày!'] } },
    h: 'Tuần sau, có kết quả thi thử của trung tâm. Tooez mở email. Ngón tay run run.' },

  // ===================== PHẦN 3 - KHỦNG HOẢNG =====================
  { t: 'Điểm tụt', bg: 'room', time: 'night', cast: ['tz'],
    b: ['#mail:Trung tâm thi thử|Kết quả thi thử lần 2|Điểm của bạn: 545. Lần trước: 560.', '!shake', 'tz:sad|Tụt?! Học nhiều hơn mà điểm tụt?!', 'tag|SỐ GIỜ HỌC: 41', 'tag|ĐIỂM: -15', 'n|Tooez nằm xuống. Nhìn lên trần. Tấm giấy 750 hôm nay trông xa lắm.', 'ke:idle|...', 'n|Lần đầu tiên, Kè không kêu.'],
    q: { k: 'mix', n: 4, ask: 'Xem lại bài sai. Làm lại 4 câu, chứng minh điểm tụt chỉ là xui!', win: ['tz:think|Ơ... làm lại thì đúng. Vậy là tại hôm đó mình mệt.', '%conf:+5'], lose: ['tz:sad|Sai tiếp... chắc mình không hợp TOEIC.'] },
    c: { ask: 'Tooez muốn bỏ cuộc. Làm gì bây giờ?', A: { l: 'Nhắn Bà Tư', d: 'Người từng trượt 2 lần', fx: { conf: 10, flag: 'askba' }, o: ['ba:idle|Đi lên cầu thang có bậc lùi không con?', 'tz:think|...Không ạ?', 'ba:happy|Có. Lúc trượt chân. Rồi đi tiếp. Điểm cũng vậy.'] },
      B: { l: 'Nằm lướt TikTok cả tối', d: 'Cho não nghỉ', fx: { conf: 3, flag: 'tiktok' }, o: ['n|Tooez lướt 2 tiếng. Rồi lướt trúng một clip: "Điểm thi thử tụt là bình thường. Não đang sắp xếp lại."', 'tz:wow|...Cái thuật toán này biết mình đang buồn.'] } },
    h: 'Nửa đêm. Tooez nghe tiếng khóc rất nhỏ từ giường của Mướp.' },

  { t: 'Bí mật của Mướp', bg: 'room', time: 'night', cast: ['tz', 'mu'],
    b: ['tz:think|Mướp? Mày khóc hả?', 'mu:sad|Không. Bụi bay vào mắt.', 'n|Trên màn hình của Mướp: "Điểm thi thử: 480".', 'tag|ĐIỂM CỦA MƯỚP: 480', 'mu:sad|Tao tỏ ra giỏi vì tao sợ. Tao chưa bao giờ hơn 500.', 'tz:wow|Nhưng cuốn sổ bí kíp...', 'mu:sad|Tao chép trên mạng. Chưa học trang nào.'],
    q: { k: 'p2', n: 4, ask: 'Dạy Mướp cách né bẫy Part 2 như Bà Tư dạy mình!', win: ['mu:wow|Ơ... dễ hiểu hơn tao tưởng.', 'tz:happy|Thấy từ quen là cảnh giác. Nghe câu hỏi hỏi gì.', '%conf:+8'], lose: ['mu:think|Mày giải thích còn rối hơn đề.', 'tz:sad|Để tao học kỹ rồi dạy lại.'] },
    c: { ask: 'Kèo rửa bát thì sao?', A: { l: 'Huỷ kèo, học chung', d: 'Cùng nhau qua cửa', fx: { conf: 10, flag: 'team' }, o: ['tz:happy|Huỷ kèo. Mình học chung. Cả hai đứa cùng lên 750.', 'mu:sad|Nhưng chỉ có 1 suất...', 'tz:think|Thì để chị Hạnh lo. Mình lo học.'] },
      B: { l: 'Giữ kèo, nhưng giúp Mướp', d: 'Cạnh tranh lành mạnh', fx: { score: 5, flag: 'rival' }, o: ['mu:happy|Giữ kèo. Mày giúp tao thì mày cũng phải giỏi hơn để thắng.', 'tz:happy|Chơi đẹp!'] } },
    h: '✈️ Daniel nhắn: "Tôi phải về Úc gấp 1 tuần. Tôi để lại một thứ cho cậu ở quán cà phê."' },

  { t: 'Món quà của Daniel', bg: 'cafe', time: 'day', cast: ['tz'],
    b: ['n|Quán Cà Phê Mèo. Ở bàn quen, một hộp giấy có ghi: "For Tooez".', 'n|Trong hộp: một xấp đề cũ chi chít ghi chú đỏ, và một lá thư.', '#mail:Daniel|For Tooez|Đây là đề tôi dùng để dạy nhân viên mới. Ghi chú đỏ là những chỗ ai cũng sai. Chúc may mắn, bạc xỉu guy.', '?daniel|tz:happy|Cảm ơn ông Tây!', '?!daniel|tz:wow|Mình đã chạy trốn, mà ổng vẫn tặng quà...'],
    q: { k: 'sc', n: 4, ask: 'Đề của Daniel: nghe đoạn hội thoại văn phòng và trả lời!', win: ['tz:happy|Ghi chú đỏ chỉ đúng chỗ mình hay sai!', '%conf:+8'], lose: ['tz:think|Câu này mình sai đúng chỗ ghi chú đỏ. Ai cũng sai thật.'] },
    c: { ask: 'Cách dùng xấp đề?', A: { l: 'Làm 1 đề mỗi ngày', d: 'Đều đặn', fx: { score: 6, flag: 'daily' }, o: ['n|Tooez dán lịch: 10 ngày, 10 đề. Đánh dấu X mỗi ngày làm xong.'] },
      B: { l: 'Chia cho Mướp một nửa', d: 'Hai đứa cùng mạnh', fx: { conf: 8, flag: 'share' }, o: ['mu:wow|Cho tao thật hả?', 'tz:happy|Đề của Daniel, ổng muốn ai cũng giỏi mà.'] } },
    h: 'Đêm thứ 18. 2 giờ sáng. Tooez vẫn chưa ngủ. Ly cà phê thứ tư.' },

  { t: 'Thức trắng', bg: 'room', time: 'night', cast: ['tz'],
    b: ['tag|LY CÀ PHÊ: 4', 'tag|GIỜ NGỦ: 0', 'tz:wow|Còn 12 ngày! Không ngủ cũng được! Ngủ là phí thời gian!', '!rain:☕', 'ke:idle|Tắc kè! Tắc kè! Tắc kè!', 'n|Kè kêu ba lần. Kè chưa bao giờ kêu ba lần.', 'tz:sad|Sao chữ trên màn hình... nhảy múa vậy...'],
    q: { k: 'p5', n: 4, ask: 'Làm Part 5 lúc 2 giờ sáng. Tỉnh táo lên!', win: ['tz:think|Vẫn đúng... nhưng mình thấy hơi chóng mặt.'], lose: ['tz:sleep|Sai hết... mắt không mở nổi...', 'n|Não mệt thì không học được. Đó là sự thật khoa học.'] },
    c: { ask: '2 giờ 30 sáng.', A: { l: 'Đi ngủ ngay', d: 'Ngủ là lúc não lưu bài', fx: { score: 5, conf: 5, flag: 'sleep' }, o: ['n|Tooez tắt đèn. Ngủ 8 tiếng liền. Sáng dậy làm đề, đúng hơn hôm qua 5 câu.', 'tz:happy|Ngủ cũng là học!'] },
      B: { l: 'Thêm ly thứ năm', d: 'Cày tới sáng', fx: { score: -5, conf: -5, flag: 'nosleep' }, o: ['n|Sáng hôm sau, Tooez ngủ gục giữa bài thi thử. Điểm tụt 30.', 'ba:idle|Thấy chưa. Mèo cũng cần ngủ.', 'tz:sad|Con biết rồi...'] } },
    h: '📧 Một email lạ: "MUA CHỨNG CHỈ TOEIC 990 – KHÔNG CẦN THI – GIÁ RẺ"' },

  { t: 'Email lừa đảo', bg: 'room', time: 'day', cast: ['tz'],
    b: ['#mail:toeic990-vip@...|CHỨNG CHỈ TOEIC 990|Chỉ 2 triệu! Không cần thi! Giao tận nhà trong 3 ngày! Đảm bảo 100%!!!', 'tz:think|...990. Không cần thi. 3 ngày.', 'tag|SỐ DẤU CHẤM THAN: 6', 'n|Ngón tay Tooez lơ lửng trên nút "Đặt ngay".', '+mu', 'mu:wow|Ê ê ê! Cái gì đó?!'],
    q: { k: 'para', ask: "Part 7: đọc kỹ email, tìm dấu hiệu lừa đảo ẩn trong chữ!", items: [
      {"t":"p7","text":"From: TOEIC Center <toeic-center@free-mail.biz>\nSubject: URGENT - Your test is cancelled!!\n\nDear student,\nYour test registration has been cancelled because of a payment error. To keep your seat, please send 500,000 VND to the account below within 2 hours. Do not call our office, as the phone lines are busy. Reply to this e-mail only.","ask":"What is the purpose of the e-mail?","o":["To ask for a payment","To give test tips","To announce a new course","To thank a student"],"a":0,"ex":"Email đòi chuyển 500.000 đồng trong 2 giờ: mục đích là đòi tiền."},
      {"t":"p7","same":1,"ask":"What is indicated about the sender’s e-mail address?","o":["It belongs to a school","It uses a free e-mail service","It is very short","It has the student’s name"],"a":1,"ex":"Đuôi \"free-mail.biz\" là hộp thư miễn phí, không phải trang chính thức. Đây là dấu hiệu lừa đảo."},
      {"t":"p7","same":1,"ask":"Why does the e-mail say not to call the office?","o":["The office is closed","The office has moved","The phone lines are busy","Calls are expensive"],"a":2,"ex":"Email ghi \"as the phone lines are busy\". Cấm gọi điện để bạn khỏi kiểm tra: dấu hiệu lừa đảo nữa."},
      {"t":"p7","same":1,"ask":"The word \"URGENT\" in the subject line is closest in meaning to","o":["polite","optional","important and immediate","old"],"a":2,"ex":"urgent = khẩn cấp, cần làm ngay. Kẻ lừa đảo hay hối thúc để bạn không kịp nghĩ."},
    ], win: ['tz:happy|Chữ thì đẹp mà toàn hứa hẹn vô lý. Lừa đảo 100%.', '%conf:+5'], lose: ['mu:think|Đọc chậm lại. "Đảm bảo 100%" là lừa đó.'] },
    c: { ask: 'Xử lý email thế nào?', A: { l: 'Báo cáo lừa đảo, kể cả nhóm', d: 'Cứu người khác', fx: { conf: 8, flag: 'report' }, o: ['#me|Mọi người cẩn thận email bán chứng chỉ giả nha, mình vừa nhận được!', '#chat:Lớp K21|Cảm ơn Tooez! Mình suýt mua 😱', 'n|Lần đầu tiên nhóm lớp thả tim cho Tooez. 47 tim.'] },
      B: { l: 'Trả lời hỏi chơi xem sao', d: 'Tò mò thôi', fx: { conf: -3, flag: 'scam' }, o: ['#me|Thật không vậy?', '#chat:toeic990|Chuyển cọc 500k nha bạn', 'tz:wow|Cọc?!', 'n|Tooez chặn số. Bà Tư cười 10 phút không dừng.'] } },
    h: '🔔 Thông báo khẩn từ trung tâm thi: "Do sự cố hệ thống, lịch thi được DỜI SỚM 3 NGÀY."' },

  { t: 'DỜI LỊCH THI', bg: 'room', time: 'day', cast: ['tz', 'mu'],
    b: ['!flash', '#mail:Trung tâm thi|THÔNG BÁO KHẨN|Lịch thi của bạn được dời sớm 3 ngày. Rất xin lỗi vì sự bất tiện.', '%day:-3', '!shake', 'tz:wow|BA NGÀY?!', 'mu:wow|BA NGÀY?!', 'ke:idle|TẮC KÈ?!', 'tag|SỐ NGÀY CÒN LẠI: TỤT 3', 'n|Cả phòng hỗn loạn. Mướp chạy vòng quanh. Tooez mở tủ lạnh. Rồi đóng lại.'],
    q: { k: 'mix', n: 5, ask: 'Bình tĩnh! Làm 5 câu để biết mình đang ở đâu!', win: ['tz:think|Ổn. Mình làm được. Ba ngày ít hơn thôi, không phải hết.', '%conf:+5'], lose: ['tz:sad|Không kịp rồi... không kịp rồi...'] },
    c: { ask: 'Kế hoạch mới?', A: { l: 'Tập trung vào điểm yếu nhất', d: 'Học thông minh', fx: { score: 8, flag: 'focus' }, o: ['?errorbook|tz:happy|Sổ lỗi đây rồi! Học đúng chỗ hay sai.', 'n|Tooez gạch bỏ hết, chỉ giữ lại 3 thứ: bẫy lặp từ, nghe nhầm, Part 5.'] },
      B: { l: 'Gọi hội "cứu Tooez"', d: 'Bà Tư, Mướp, Linh', fx: { conf: 10, flag: 'squad' }, o: ['#me|SOS! Lịch thi dời sớm 3 ngày!!!', '#chat:Linh|Tớ qua liền!', '#chat:Bà Tư|Bà nấu chè. Đứa nào lười bà quất.'] } },
    h: 'Đêm thứ 21. Giấc mơ thứ ba. Con quái lần này hỏi "Where?" và tự trả lời "Yesterday!"' },

  { t: 'TRÙM: Lộn Xộn', bg: 'dream', time: 'night', cast: ['tz'], boss: 'type',
    b: ['n|Giấc mơ thứ ba. Phòng thi nghiêng ngả, đồng hồ chạy ngược.', 'n|"Ta là LỘN XỘN! Hỏi Where ta đáp When! Hỏi Who ta đáp Yes! Ngươi sẽ rối như canh hẹ!"', 'tz:think|Nghe từ để hỏi trước. Where là nơi. When là lúc. Who là người.', '?team|mu:happy|(Giọng Mướp vọng lại từ đâu đó) Cố lên Tooez!', 'tz:happy|Không rối nữa đâu!'],
    q: { k: 'boss', n: 6, ask: 'THI THỬ LẦN 3: nghe từ để hỏi, đánh tan Lộn Xộn!', win: ['n|Đồng hồ ngừng chạy ngược. Lộn Xộn ngồi xuống, tự xếp lại mình cho gọn.', '%conf:+10'], lose: ['n|Lộn Xộn chạy vòng vòng rồi biến mất. "Ta sẽ quay lại hỏi ngươi When!"'] },
    c: { ask: 'Tỉnh dậy, còn 6 ngày.', A: { l: 'Chạy bộ sáng cho tỉnh', d: 'Đầu óc minh mẫn', fx: { conf: 8, flag: 'run' }, o: ['n|Tooez chạy 3 vòng hồ, vừa chạy vừa nghe tai nghe của Bà Tư.', 'tz:happy|Lần đầu tiên chạy bộ mà không bị ai đuổi!'] },
      B: { l: 'Làm ngay 1 đề full', d: 'Nóng máy', fx: { score: 6 }, o: ['n|Đề full đầu tiên trong đời. 2 tiếng. Tooez không đứng dậy lần nào.'] } },
    h: 'Sáng hôm sau, cả hội có mặt ở phòng trọ: Bà Tư, Mướp, Linh. Trên bảng: "KẾ HOẠCH NƯỚC RÚT".' },

  // ===================== PHẦN 4 - VỀ ĐÍCH =====================
  { t: 'Kế hoạch nước rút', bg: 'room', time: 'day', cast: ['tz', 'ba', 'li'],
    b: ['ba:idle|Bà dạy nghe. Linh dạy đọc. Mướp... pha trà.', 'mu:sad|Sao con lại pha trà?', 'ba:happy|Vì con pha trà ngon.', 'li:happy|Mỗi ngày 3 buổi, mỗi buổi 25 phút, nghỉ 5 phút.', 'tag|SỐ NGƯỜI TIN TOOEZ: 4', 'n|Tooez nhìn quanh. Một tháng trước, nó chỉ có Kè.', 'ke:idle|Tắc kè. (dịch: giờ có cả họ hàng)'],
    q: { k: 'mix', n: 5, ask: 'Buổi học đầu tiên với cả hội: 5 câu trộn đủ dạng!', win: ['li:happy|Tiến bộ ghê! Tháng trước cậu còn không hiểu "deadline".', '%conf:+8'], lose: ['ba:think|Chưa ổn. Nhưng chưa ổn khác với không ổn.'] },
    c: { ask: 'Giờ nghỉ 5 phút.', A: { l: 'Cảm ơn cả hội', d: 'Nói ra cho họ biết', fx: { conf: 10, flag: 'thanks' }, o: ['tz:sad|Cảm ơn mọi người. Không có ai thì con vẫn nằm dưới chăn.', 'ba:happy|Thôi, học tiếp. Khóc thì hết 5 phút.'] },
      B: { l: 'Ăn chè Bà Tư nấu', d: 'Nạp năng lượng', fx: { score: 3, flag: 'che' }, o: ['n|Chè đậu xanh. Ngọt vừa. Tooez ăn 3 chén.', 'mu:happy|Tao pha trà để uống kèm này!'] } },
    h: '😟 Tối đó Linh nhắn: "Sếp hỏi tớ có chắc về cậu không. Tớ đã nói chắc."' },

  { t: 'Lời hứa của Linh', bg: 'rooftop', time: 'night', cast: ['tz', 'li'],
    b: ['n|Sân thượng khu trọ. Đèn thành phố lấp lánh.', 'li:sad|Tớ giới thiệu cậu với cả công ty. Nếu cậu không đủ điểm...', 'tz:sad|...thì cậu mất mặt.', '?brag|tz:sad|Lỗi của tớ. Ngày đầu tớ khoe với cậu trước khi học chữ nào.', 'li:idle|Không phải mất mặt. Tớ tin cậu thật mà.', 'tag|ÁP LỰC: 100%'],
    q: { k: 'sc', n: 4, ask: 'Linh luyện cho cậu hội thoại phỏng vấn trên sân thượng!', win: ['li:happy|Cậu trả lời tự nhiên hơn hẳn rồi!', '%conf:+10'], lose: ['li:think|Bình tĩnh. Nghe hết câu rồi hãy trả lời.'] },
    c: { ask: 'Nói gì với Linh?', A: { l: '"Tớ sẽ không làm cậu thất vọng"', d: 'Hứa', fx: { conf: 8, flag: 'vow' }, o: ['li:happy|Tớ biết mà.', 'n|Hai đứa ngồi im ngắm thành phố. Lần đầu tiên Tooez thấy 750 không còn xa.'] },
      B: { l: '"Dù kết quả thế nào, cảm ơn cậu"', d: 'Thật lòng', fx: { conf: 10, flag: 'grateful' }, o: ['li:happy|Cậu thay đổi nhiều thật đó. Tháng trước cậu còn gửi sticker mèo đeo kính râm.', 'tz:happy|Tớ vẫn còn sticker đó mà.'] } },
    h: 'Sáng hôm sau, Bà Tư khoá cửa phòng Tooez từ bên ngoài. Dán giấy: "HÔM NAY CẤM HỌC".' },

  { t: 'Ngày cấm học', bg: 'street', time: 'day', cast: ['tz', 'ba'],
    b: ['tz:wow|Cấm học?! Còn có mấy ngày mà Bà!', 'ba:idle|Não như cơ bắp. Tập mãi không nghỉ thì rách.', 'n|Bà Tư dẫn Tooez đi chợ, đi công viên, đi ăn bánh mì.', 'n|Nhưng... biển hiệu nào cũng có tiếng Anh.', 'tag|BIỂN HIỆU TIẾNG ANH TRÊN ĐƯỜNG: 38', 'tz:think|"Closed for renovation"... "Buy one get one free"... Bà ơi con không ngừng đọc được!', 'ba:happy|Thì cứ đọc. Đọc chơi không tính là học.'],
    q: { k: 'voc', ask: "Part 7 siêu ngắn: đọc chơi biển hiệu trên phố (không tính là học đâu nha 😉)", items: [
      {"t":"p7","text":"NO PARKING\nTow-away zone","ask":"What does the sign mean?","o":["Cars parked here may be removed","Parking is free here","You can park for one hour","This is a bus stop"],"a":0,"ex":"tow-away zone = khu vực đỗ xe sẽ bị kéo đi."},
      {"t":"p7","text":"CLOSED FOR RENOVATION\nReopening on March 3","ask":"What is true about the store?","o":["It is closed forever","It is being repaired","It opens on Sundays","It is moving to a new city"],"a":1,"ex":"renovation = sửa sang lại. Đáp án nói cùng ý bằng chữ \"repaired\"."},
      {"t":"p7","text":"BUY ONE, GET ONE FREE\nThis weekend only","ask":"When is the offer available?","o":["Every day","Only on weekdays","This weekend","Next month"],"a":2,"ex":"\"This weekend only\" = chỉ cuối tuần này."},
      {"t":"p7","text":"STAFF ONLY\nbeyond this point","ask":"Who may go past the sign?","o":["Customers","Children","Delivery drivers","Employees"],"a":3,"ex":"staff = nhân viên = employees."},
    ], win: ['ba:happy|Đi chơi mà cũng học được. Thế mới giỏi.', '%conf:+8'], lose: ['tz:happy|Sai thì kệ, đang đi chơi mà!', '%conf:+5'] },
    c: { ask: 'Cuối ngày, Bà Tư hỏi muốn đi đâu tiếp.', A: { l: 'Đi xem phim không phụ đề', d: 'Phim tiếng Anh', fx: { score: 5, flag: 'movie' }, o: ['n|Phim hoạt hình. Không phụ đề. Tooez hiểu khoảng 60%. Và cười đúng chỗ.', 'tz:happy|Con hiểu được phim Tây!'] },
      B: { l: 'Về ngủ sớm', d: 'Nạp pin', fx: { conf: 8, flag: 'rest' }, o: ['n|Tooez ngủ lúc 9 giờ. Mơ một giấc không có quái nào.'] } },
    h: '🤫 Ở quán trà sữa, nghe lỏm được: "Có đứa bán ĐỀ THI THẬT tuần này, 500k."' },

  { t: 'Đề thi rò rỉ', bg: 'cafe', time: 'day', cast: ['tz', 'mu'],
    b: ['mu:think|Mày nghe gì chưa? Có đề thật. 500k.', 'tz:think|Mướp... mày định mua hả?', 'mu:sad|Tao mới 520. Còn mấy ngày. Tao sợ.', 'tag|ĐIỂM CỦA MƯỚP: 520', 'n|Mướp đưa điện thoại. Tin nhắn: "Đề thật 100%. Chuyển khoản trước."', '?scam|tz:happy|Tao bị lừa cọc rồi nè, kinh nghiệm đầy mình.', '?report|tz:think|Lại kiểu y như email tuần trước...'],
    q: { k: 'p5', n: 4, ask: 'Chứng minh cho Mướp thấy học thật vẫn kịp: làm cùng nó 4 câu!', win: ['mu:wow|...Tao làm đúng 3 câu. Tự làm.', 'tz:happy|Thấy chưa. Mày không cần đề giả.', '%conf:+8'], lose: ['mu:sad|Thấy chưa, tao dở mà.', 'tz:think|Dở thì học. Mua đề giả là mất tiền mà vẫn dở.'] },
    c: { ask: 'Mướp chờ Tooez quyết.', A: { l: 'Kéo Mướp về học cùng', d: 'Cả hội nước rút', fx: { conf: 10, flag: 'savemu' }, o: ['tz:happy|Về. Bà Tư nấu chè, Linh dạy đọc, mình học chung.', 'mu:happy|...Ừ. Về.', 'n|Mướp xoá tin nhắn.'] },
      B: { l: 'Kể cho Bà Tư', d: 'Người lớn xử lý', fx: { score: 3, flag: 'tellba' }, o: ['ba:idle|Mướp. Lại đây.', 'mu:sad|Dạ...', 'n|Bà Tư không mắng. Bà chỉ ôm Mướp, rồi bắt nó làm 50 câu.'] } },
    h: 'Bà Tư kéo hết bàn ghế ra giữa nhà. "Ngày mai: PHÒNG THI GIẢ. Bấm giờ thật. Không ai được nói chuyện."' },

  { t: 'Phòng thi giả', bg: 'exam', time: 'day', cast: ['tz', 'ba'],
    b: ['n|Phòng khách nhà Bà Tư thành phòng thi. Có đồng hồ treo tường, có số báo danh dán bàn.', 'ba:idle|Thí sinh Tooez. Bàn số 1.', '?team|mu:happy|Thí sinh Mướp. Bàn số 2!', 'n|Bà Tư đeo kính, cầm thước. Giám thị nghiêm nhất Việt Nam.', 'tag|ĐỘ CĂNG THẲNG: 90%', 'ba:happy|Bắt đầu.'],
    q: { k: 'mix', n: 6, ask: 'Phòng thi giả: 6 câu, không được ngó bàn bên!', win: ['ba:happy|Bà chấm rồi. Lên rõ rệt.', '%conf:+10'], lose: ['ba:think|Còn run. Thi thật run hơn. Phải quen.'] },
    c: { ask: 'Bà Tư đưa bài chấm. Tooez muốn...', A: { l: 'Xem lại từng câu sai', d: 'Hiểu tại sao sai', fx: { score: 6, flag: 'review' }, o: ['n|Mỗi câu sai, Tooez ghi một dòng vào Sổ Lỗi. Sổ giờ đã dày 40 trang.'] },
      B: { l: 'Ăn mừng câu đúng', d: 'Tự thưởng', fx: { conf: 10 }, o: ['tz:happy|Con đúng nhiều hơn sai rồi Bà ơi!', 'ba:happy|Ừ. Tối bà nấu chè.'] } },
    h: '🌙 Đêm trước ngày thi. Điện thoại Tooez rung liên tục.' },

  { t: 'Đêm trước ngày thi', bg: 'room', time: 'night', cast: ['tz'],
    b: ['#chat:Linh|Ngủ sớm nha. Mai tớ chờ tin vui 🫶', '#chat:Daniel|Good luck tomorrow, bạc xỉu guy! You are ready. ~ Chúc may mắn ngày mai! Cậu sẵn sàng rồi.', '#chat:Lớp K21|Cố lên Tooez!!! 😭 (47 tim)', '#chat:Bà Tư|Ngủ. Không ngủ bà lên.', '?team|#chat:Mướp|Tao ở giường bên mà nhắn làm gì. Ngủ đi.', 'tz:happy|Một tháng trước, không ai nhắn cho mình.', 'n|Tooez nhìn lên trần nhà. Tấm giấy 750 vẫn ở đó.', '?poster|tz:happy|Mai gặp nhau nhé, 750.'],
    q: { k: 'mix', n: 4, ask: 'Ôn nhẹ 4 câu trước khi ngủ. Nhẹ thôi!', win: ['tz:happy|Đủ rồi. Ngủ thôi.', '%conf:+5'], lose: ['tz:think|Không sao. Ngủ đủ quan trọng hơn 4 câu.'] },
    c: { ask: 'Trước khi tắt đèn...', A: { l: 'Đặt quần áo, bút, CCCD sẵn', d: 'Chuẩn bị kỹ', fx: { conf: 8, flag: 'ready' }, o: ['n|Áo sơ mi. 2 cây bút chì. Căn cước. Tai nghe của Bà. Xếp thẳng hàng.'] },
      B: { l: 'Nói "Chúc ngủ ngon" với Kè', d: 'Bạn đầu tiên', fx: { conf: 10, flag: 'kenight' }, o: ['tz:happy|Ngủ ngon nha Kè. Cảm ơn mày đã kêu mỗi lần tao sai.', 'ke:idle|...Tắc kè.', 'n|Lần này nghe như "không có chi".'] } },
    h: 'Đêm đó, lần cuối cùng, Tooez mơ. Một con quái hai đầu đứng chắn cửa phòng thi: "Muốn vào? Qua được ta đã."' },

  { t: 'TRÙM: Song Sinh Giả', bg: 'dream', time: 'night', cast: ['tz'], boss: 'para',
    b: ['n|Giấc mơ cuối cùng. Cửa phòng thi đóng kín.', 'n|"Ta là SONG SINH GIẢ. Hai đầu ta nói hai câu gần giống nhau. Một câu cùng nghĩa với bài. Một câu chỉ trông giống."', '?gift|tz:happy|Tao có tai nghe của Bà Tư.', '?daniel|tz:happy|Tao có đề của Daniel.', 'tz:happy|Và tao có cả hội. Tránh ra!'],
    q: { k: 'boss', n: 6, ask: 'TRẬN CUỐI: phân biệt câu cùng nghĩa thật và câu giả!', win: ['n|Hai cái đầu nhìn nhau, rồi cùng gật đầu. Song Sinh Giả bước sang một bên. Cửa phòng thi mở ra.', '%conf:+10'], lose: ['n|Song Sinh Giả không tránh, nhưng cánh cửa vẫn hé mở một khe. Đủ để đi qua.'] },
    c: { ask: 'Tooez bước qua cánh cửa trong mơ...', A: { l: 'Ngoái lại nhìn các con quái', d: 'Cảm ơn kẻ thù', fx: { conf: 5, flag: 'thankmon' }, o: ['n|Quái Gương, Thỏ Tai Lừa, Lộn Xộn, Song Sinh Giả đứng thành hàng. Chúng vẫy tay.', 'tz:happy|Nhờ tụi mày mà tao biết mình hay sai ở đâu.'] },
      B: { l: 'Chạy thẳng không ngoái lại', d: 'Tập trung', fx: { score: 4 }, o: ['n|Tooez chạy về phía ánh sáng. Tiếng chuông báo thức vang lên.'] } },
    h: '⏰ 6 giờ sáng ngày thi. Tooez bật dậy trước cả báo thức. Rồi nhìn ra cửa sổ: trời mưa như trút.' },

  { t: 'Sáng ngày thi', bg: 'street', time: 'dawn', cast: ['tz'],
    b: ['!rain:💧', 'n|Mưa tầm tã. Xe ôm huỷ chuyến. Xe buýt kẹt cứng.', 'tag|GIỜ VÀO PHÒNG THI: 7:30', 'tag|BÂY GIỜ: 7:05', 'tz:wow|Không kịp!', '+mu', 'mu:happy|LÊN XE!', 'n|Mướp lao tới trên chiếc xe đạp cũ của Bà Tư, áo mưa bay phần phật.', '?savemu|mu:happy|Mày cứu tao khỏi đề giả. Giờ tao chở mày đi thi!', '?!savemu|mu:happy|Bạn cùng phòng mà, ai nỡ để mày lỡ thi.'],
    q: { k: 'p1', n: 3, ask: 'Trên đường đi: tả nhanh 3 cảnh ngoài phố để khởi động!', win: ['tz:happy|Đầu nóng máy rồi!', '%conf:+5'], lose: ['tz:think|Thôi, tập trung giữ chặt Mướp đã!'] },
    c: { ask: '7:25. Tới cổng. Còn 5 phút.', A: { l: 'Ôm Mướp một cái rồi chạy vào', d: 'Cảm ơn', fx: { conf: 8 }, o: ['tz:happy|Cảm ơn mày, Mướp!', 'mu:happy|Đi đi! Ướt như chuột lột rồi!'] },
      B: { l: 'Hít thở sâu 3 lần', d: 'Bình tĩnh', fx: { score: 4 }, o: ['n|Hít vào. Thở ra. Ba lần. Tooez bước vào cổng, tim đập đều.'] } },
    h: 'Phòng thi số 12. Bàn số 7. Tờ đề úp xuống. Giám thị nói: "Các bạn có thể lật đề."' },

  { t: 'PHÒNG THI', bg: 'exam', time: 'day', cast: ['tz'], final: 1,
    b: ['n|Phòng thi thật. Im lặng tới mức nghe được tiếng bút.', 'tz:think|Thấy từ quen thì cảnh giác. Nghe từ để hỏi. Nghe cả câu. Câu cùng nghĩa thì đổi từ.', 'n|Tooez lật đề.', '!zoom'],
    q: { k: 'final', n: 10, ask: 'BÀI THI THẬT: 10 câu quyết định. Cả hội đang chờ!', win: ['n|Bút đặt xuống. Tooez nhắm mắt. Đã làm hết sức.'], lose: ['n|Bút đặt xuống. Có vài câu không chắc. Nhưng Tooez đã làm hết sức.'] },
    end: 1 },
  ],
  endings: {
    win: ['#mail:Chị Hạnh - Mây Xanh|THƯ MỜI NHẬN VIỆC|Chúc mừng em! Điểm TOEIC của em đạt yêu cầu. Hẹn gặp em ở Mây Xanh thứ Hai tới.', '!rain:🎉', 'tz:wow|CON ĐẬU RỒI BÀ ƠI!!!', '+ba', 'ba:happy|Bà biết mà. Dép bà chưa bao giờ sai.', '+li', 'li:happy|Lẩu! Cậu hứa rồi đó!', '?bet|mu:sad|...Bồn rửa đang chờ tao.', '?team|mu:happy|Tao cũng đủ điểm nộp vòng sau! Cả hai đứa!', 'ke:idle|TẮC KÈ!', 'n|Lần này, nghe như tiếng vỗ tay.'],
    near: ['#mail:Chị Hạnh - Mây Xanh|Kết quả|Điểm của em chưa đủ 750, nhưng tiến bộ rất ấn tượng. Công ty mời em làm thực tập sinh 2 tháng và thi lại.', 'tz:think|Chưa đủ... nhưng được vào.', '+ba', 'ba:happy|Bà trượt 2 lần mới đậu. Con trượt nửa lần mà đã được vào cửa.', '+li', 'li:happy|Thực tập sinh ngồi cạnh bàn tớ đó!', 'n|Tooez dán một tờ giấy mới lên trần nhà: "750 – LẦN 2".'],
    low: ['#mail:Trung tâm thi|Kết quả|Điểm của bạn chưa đạt mục tiêu.', 'tz:sad|...', '+ba', 'ba:idle|Ngẩng đầu lên.', 'ba:happy|Một tháng trước con 450 và ngủ tới 9 giờ. Hôm nay con dậy lúc 6 giờ, tự đi thi, có 4 người chờ tin. Cái đó không có điểm, nhưng bà chấm 990.', 'n|Mùa 2: Tooez thi lại. Lần này, có cả hội.'],
  },
};
