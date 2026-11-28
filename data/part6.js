/* TOOEZ Play - SỬA EMAIL CHO SẾP KIM: Part 6 (điền vào đoạn văn) tự viết.
   Mỗi bài 4 chỗ trống {1}..{4}: từ loại / thì động từ, từ vựng, từ nối, và 1 câu chèn cả câu (giống đề thật).
   k: grammar | vocab | connector | sentence */
window.PART6 = [
  { id: 'e1', t: 'Báo khách giao hàng trễ', from: 'Kim Nguyen', to: 'Mr. Tanaka', subj: 'Your order #5521',
    body: 'Dear Mr. Tanaka,\n\nThank you for your recent order of twenty standing desks. Unfortunately, our supplier {1} a shortage of steel frames this month. As a result, your desks will arrive on May 18 instead of May 12. {2}\n\nTo apologize for the inconvenience, we would like to offer you free {3} of the desks. Our team can set them up in your office on the day of delivery. {4}, please let me know if you would prefer to cancel the order.\n\nSincerely,\nKim Nguyen',
    blanks: [
      { k: 'grammar', o: ['is experienced', 'is experiencing', 'experience', 'to experience'], a: 1, ex: 'Chủ ngữ "our supplier" (số ít) + hành động đang diễn ra "this month", nên dùng hiện tại tiếp diễn "is experiencing".' },
      { k: 'sentence', o: ['We are pleased to announce a new desk model.', 'We understand that this change may affect your plans.', 'Steel is used in many types of furniture.', 'Your payment has already been refunded.'], a: 1, ex: 'Câu trước vừa báo giao trễ, nên câu thông cảm "thay đổi này có thể ảnh hưởng kế hoạch của ông" là hợp nhất. Câu hoàn tiền mâu thuẫn với chuyện vẫn giao hàng.' },
      { k: 'vocab', o: ['installation', 'production', 'advertisement', 'inspection'], a: 0, ex: 'Câu sau "set them up in your office" = lắp đặt, nên chọn "installation". Ngữ cảnh ở câu sau chính là manh mối.' },
      { k: 'connector', o: ['Therefore', 'Similarly', 'Alternatively', 'For example'], a: 2, ex: '"Alternatively" = hoặc là (đưa ra lựa chọn khác): nếu không muốn chờ thì có thể hủy đơn.' } ] },

  { id: 'e2', t: 'Thông báo lớp tiếng Anh', from: 'Kim Nguyen', to: 'All staff', subj: 'Free English classes',
    body: 'Dear team,\n\nBased on the results of our recent survey, Mây Xanh will offer free English classes to all employees {1} next month. The classes will be taught by Daniel Brown every Friday from 3:00 to 4:30 P.M.\n\nSpace is limited to fifteen people per class. {2} If more than fifteen people register, we will open a second class on Wednesdays.\n\nParticipants who attend at least 80 percent of the lessons will receive a certificate of {3}. {4} the classes are free, we ask that you register only if you can attend regularly.\n\nBest regards,\nKim',
    blanks: [
      { k: 'vocab', o: ['beginning', 'beginner', 'began', 'begun'], a: 0, ex: '"Beginning next month" = bắt đầu từ tháng sau (cụm cố định "beginning + thời gian").' },
      { k: 'sentence', o: ['Daniel moved to Vietnam three years ago.', 'Please sign up with Ms. Hanh by this Friday.', 'The survey was completed by 88 employees.', 'English is spoken in many countries.'], a: 1, ex: 'Đoạn này nói về giới hạn chỗ và đăng ký, nên câu "đăng ký với chị Hạnh trước thứ Sáu" nối ý tốt nhất.' },
      { k: 'grammar', o: ['complete', 'completed', 'completion', 'completely'], a: 2, ex: 'Sau giới từ "of" cần danh từ: "certificate of completion" (chứng nhận hoàn thành).' },
      { k: 'connector', o: ['Because', 'Although', 'Unless', 'So that'], a: 1, ex: '"Although the classes are free, we ask..." = Dù miễn phí, nhưng... (hai ý tương phản).' } ] },

  { id: 'e3', t: 'Mời khách dự khai trương', from: 'Kim Nguyen', to: 'Valued customers', subj: 'Invitation: Da Nang showroom opening',
    body: 'Dear valued customer,\n\nWe are {1} to invite you to the grand opening of our new showroom in Da Nang on Saturday, August 3. The showroom features more than 200 products, {2} our popular standing desks and ergonomic chairs.\n\n{3} Guests will also receive a 15 percent discount on any purchase made during the event.\n\nTo help us prepare, please {4} your attendance by July 25 by replying to this e-mail.\n\nWe look forward to seeing you there.\nKim Nguyen, Director',
    blanks: [
      { k: 'grammar', o: ['delight', 'delighting', 'delighted', 'delightful'], a: 2, ex: 'Cảm xúc của người: "We are delighted to..." (V-ed). "Delightful" dùng cho vật gây ra cảm xúc.' },
      { k: 'vocab', o: ['including', 'included', 'include', 'inclusion'], a: 0, ex: '"Including" = bao gồm, đứng trước danh sách ví dụ.' },
      { k: 'sentence', o: ['Light refreshments will be served throughout the day.', 'The showroom was closed for renovation.', 'Our head office is in Ho Chi Minh City.', 'Please return any damaged products.'], a: 0, ex: 'Câu sau có "also" ("Guests will ALSO receive a discount"), nên câu trước phải là một quyền lợi khác của khách: có đồ ăn nhẹ.' },
      { k: 'vocab', o: ['remind', 'confirm', 'remove', 'compare'], a: 1, ex: '"Confirm your attendance" = xác nhận tham dự. Cụm từ hay gặp trong thư mời.' } ] },

  { id: 'e4', t: 'Nhắc nhở về bãi xe', from: 'Kim Nguyen', to: 'All staff', subj: 'Parking at Green Tower',
    body: 'Hi everyone,\n\nSince we moved to Green Tower, several employees have parked their motorbikes in spaces {1} for visitors. Please note that these spaces must remain available for our clients at all times.\n\nThe building has 40 spaces for staff on the basement level. {2} If the basement is full, you may use the public lot on Pasteur Street. The company will {3} you for the parking fee if you submit your receipts at the end of each month.\n\n{4} for your cooperation.\nKim',
    blanks: [
      { k: 'grammar', o: ['reserve', 'reserving', 'reserved', 'reservation'], a: 2, ex: '"Spaces reserved for visitors" = chỗ được dành cho khách (V-ed rút gọn mệnh đề bị động: "which are reserved").' },
      { k: 'sentence', o: ['These are available on a first-come, first-served basis.', 'The cafeteria opens at 11 A.M.', 'Visitors must sign in at reception.', 'Our clients appreciate fast delivery.'], a: 0, ex: 'Câu trước nói 40 chỗ cho nhân viên; câu chèn giải thích cách dùng: ai tới trước thì được trước. Câu sau "If the basement is full" nối tự nhiên.' },
      { k: 'vocab', o: ['charge', 'reimburse', 'fine', 'borrow'], a: 1, ex: '"Reimburse you for the fee" = hoàn lại tiền cho bạn (khi nộp hóa đơn). "Charge" là thu tiền, ngược nghĩa.' },
      { k: 'vocab', o: ['Thank', 'Thanks', 'Thanking', 'Thankful'], a: 1, ex: 'Cụm kết thư: "Thanks for your cooperation". "Thank you for..." cũng đúng, nhưng ở đây không có "you", nên chỉ "Thanks" hợp.' } ] },

  { id: 'e5', t: 'Trả lời ứng viên', from: 'Hanh Le', to: 'Ms. Tran Bao Ngoc', subj: 'Your application',
    body: 'Dear Ms. Tran,\n\nThank you for your interest in the Customer Service Assistant position at Mây Xanh. We were very {1} with your experience at the hotel front desk.\n\nWe would like to invite you to a second interview with our director, Ms. Kim. {2} During the interview, you will be asked to respond to a sample customer e-mail in English.\n\nThe interview will last approximately 45 minutes. {3}, please bring a copy of your TOEIC certificate. If the proposed time is not convenient, we {4} to find another time.\n\nKind regards,\nHanh Le, Human Resources',
    blanks: [
      { k: 'grammar', o: ['impress', 'impressive', 'impressed', 'impression'], a: 2, ex: '"We were impressed with..." = chúng tôi ấn tượng với... (cảm xúc của người, dùng V-ed).' },
      { k: 'sentence', o: ['It will take place on June 20 at 2 P.M.', 'Our company was founded five years ago.', 'Customer service is a growing field.', 'You may apply for other positions online.'], a: 0, ex: 'Vừa mời phỏng vấn thì câu tiếp theo phải cho biết thời gian. Câu cuối email có "the proposed time", chứng tỏ thời gian đã được nêu ở đâu đó.' },
      { k: 'connector', o: ['In addition', 'However', 'Otherwise', 'In contrast'], a: 0, ex: '"In addition" = ngoài ra (thêm một yêu cầu: mang chứng chỉ).' },
      { k: 'grammar', o: ['were happy', 'will be happy', 'have been happy', 'being happy'], a: 1, ex: 'Câu điều kiện loại 1: "If ... is not convenient, we will be happy to..." (tương lai đơn).' } ] },

  { id: 'e6', t: 'Thông báo bảo trì hệ thống', from: 'Tuan Pham · IT', to: 'All staff', subj: 'System maintenance this weekend',
    body: 'Dear colleagues,\n\nOur e-mail and file servers will be {1} for maintenance from 10 P.M. on Saturday until 6 A.M. on Sunday. During this time, you will not be able to send or receive e-mails.\n\n{2} Any messages sent to you during the maintenance period will be delivered once the system is back online.\n\nWe strongly recommend saving your work and {3} down your computer before you leave on Friday. {4}, files that are open during the update may be lost.\n\nThank you,\nTuan Pham, IT Department',
    blanks: [
      { k: 'vocab', o: ['unavailable', 'unlimited', 'unknown', 'uncertain'], a: 0, ex: '"Will be unavailable" = không dùng được (trong thời gian bảo trì).' },
      { k: 'sentence', o: ['However, no messages will be lost.', 'The IT team is located on the fifth floor.', 'New computers will be ordered next year.', 'Please update your password every month.'], a: 0, ex: 'Câu sau giải thích thư gửi trong lúc bảo trì vẫn được chuyển tới, khớp với "no messages will be lost". "However" đối lập với ý "không gửi nhận được" ở câu trước.' },
      { k: 'grammar', o: ['shut', 'shuts', 'shutting', 'to shut'], a: 2, ex: 'Song song với "saving": "recommend saving... and shutting down" (cùng dạng V-ing).' },
      { k: 'connector', o: ['Otherwise', 'Moreover', 'Likewise', 'Meanwhile'], a: 0, ex: '"Otherwise" = nếu không thì (không lưu bài thì file có thể bị mất).' } ] },

  { id: 'e7', t: 'Cảm ơn đối tác Đà Nẵng', from: 'Daniel Brown', to: 'Mr. Vu, Song Han Tech', subj: 'Thank you for your hospitality',
    body: 'Dear Mr. Vu,\n\nOn behalf of Mây Xanh, I would like to thank you for your {1} during our visit to Da Nang last week. Linh and I especially enjoyed the factory tour.\n\nWe were impressed by the quality of your production line. {2} We believe your factory could produce the frames for our new standing desk model.\n\nI have attached a draft agreement for your review. Please let me know if you have any questions {3} the terms. We hope to sign the agreement {4} the end of the month.\n\nBest regards,\nDaniel Brown',
    blanks: [
      { k: 'vocab', o: ['hospitality', 'hospital', 'hostility', 'host'], a: 0, ex: '"Thank you for your hospitality" = cảm ơn sự hiếu khách. Bẫy từ trông giống nhau: hospital (bệnh viện), hostility (thù địch).' },
      { k: 'sentence', o: ['Our flight was delayed by four hours.', 'In particular, your quality control process was very thorough.', 'Linh will start a new project next week.', 'The weather in Da Nang was very hot.'], a: 1, ex: '"In particular" đi tiếp ý "impressed by the quality" và nối sang câu "your factory could produce the frames". Câu về chuyến bay lạc đề.' },
      { k: 'vocab', o: ['regarding', 'regard', 'regarded', 'regardless'], a: 0, ex: '"Questions regarding the terms" = câu hỏi liên quan tới điều khoản.' },
      { k: 'vocab', o: ['by', 'until', 'since', 'during'], a: 0, ex: '"By the end of the month" = trước/chậm nhất cuối tháng (hạn chót). "Until" chỉ việc kéo dài liên tục.' } ] },

  { id: 'e8', t: 'Thư chào mừng người dùng Blue Sky', from: 'Blue Sky Team', to: 'New users', subj: 'Welcome to Blue Sky!',
    body: 'Hi there,\n\nWelcome to Blue Sky! We are excited to help you {1} your English, five minutes at a time.\n\nEach day, you will receive a short lesson, a story episode, and a few quick games. {2} The more you practice, the faster the story moves forward.\n\nYour first month is completely free. After that, your subscription will renew {3} at 49,000 VND per month. You can cancel at any time in the Settings menu.\n\nIf you need help, our support team is {4} 24 hours a day.\n\nHappy learning!\nThe Blue Sky Team',
    blanks: [
      { k: 'vocab', o: ['improve', 'improvement', 'improving', 'improved'], a: 0, ex: '"Help you + V nguyên mẫu": help you improve.' },
      { k: 'sentence', o: ['Each correct answer earns you stars to unlock the next episode.', 'Our office is located in Ho Chi Minh City.', 'Blue Sky was launched on June 1.', 'Many people find English difficult.'], a: 0, ex: 'Câu sau nói "luyện nhiều thì truyện đi nhanh", nên câu chèn phải giải thích cơ chế: trả lời đúng được sao để mở tập.' },
      { k: 'grammar', o: ['automatic', 'automatically', 'automation', 'automate'], a: 1, ex: 'Bổ nghĩa cho động từ "renew" cần trạng từ: "renew automatically".' },
      { k: 'vocab', o: ['available', 'possible', 'capable', 'valuable'], a: 0, ex: '"Available 24 hours a day" = luôn sẵn sàng hỗ trợ.' } ] },
];
