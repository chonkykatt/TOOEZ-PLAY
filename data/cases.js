/* TOOEZ Play - PHÁ ÁN: 15 vụ tự viết theo khuôn Part 3 (hội thoại) và Part 4 (bài nói).
   g: tang vật (biểu đồ, bảng, lịch) dùng cho câu "Look at the graphic". Vai: M nam, W nữ, M2 nam thứ hai. */
window.CASES = [
  { id: 'cz01', part: 3, t: 'Cuộc gọi tới tiệm in', lines: [
    ['W', 'Hi, this is Lan from Mây Xanh. I ordered 500 business cards last Monday, but they haven\'t arrived yet.'],
    ['M', 'Let me check... Ah, I see the problem. The address on your order was incomplete, so the courier brought them back.'],
    ['W', 'Oh no. I need them for a trade fair on Thursday morning.'],
    ['M', 'Don\'t worry. If you confirm the address now, I\'ll have a driver deliver them this afternoon at no extra cost.'] ],
    qs: [
      { q: 'Why is the woman calling?', qv: 'Người phụ nữ gọi để làm gì?', o: ['To order more business cards', 'To ask about a delayed order', 'To change a design', 'To cancel a trade fair'], a: 1, ex: '"They haven\'t arrived yet" = đơn hàng bị trễ. Câu hỏi mục đích thường nằm ở 1–2 câu đầu.' },
      { q: 'What caused the problem?', qv: 'Điều gì gây ra vấn đề?', o: ['A printing error', 'A missing payment', 'An incomplete address', 'A driver\'s illness'], a: 2, ex: '"The address on your order was incomplete" = địa chỉ không đầy đủ.' },
      { q: 'What does the man offer to do?', qv: 'Người đàn ông đề nghị làm gì?', o: ['Give a discount', 'Print the cards again', 'Arrange a free delivery', 'Call the courier company'], a: 2, ex: '"Have a driver deliver them this afternoon at no extra cost" = giao miễn phí. Paraphrase: "no extra cost" thành "free".' } ] },

  { id: 'cz02', part: 3, t: 'Phòng họp nào?', g: { title: 'Meeting Rooms · 3rd floor', rows: [['Room', 'Seats', 'Projector'], ['Lotus', '6', 'No'], ['Orchid', '10', 'Yes'], ['Jasmine', '12', 'No'], ['Daisy', '20', 'Yes']] }, lines: [
    ['M', 'Sophie, we need a room for the client presentation tomorrow. There will be eight of us.'],
    ['W', 'OK. We definitely need a projector for the slides.'],
    ['M', 'Right. And let\'s not book the biggest room. It\'s always cold in there.'],
    ['W', 'Good point. I\'ll reserve it now and send the invitation to the client.'] ],
    qs: [
      { q: 'What are the speakers preparing for?', qv: 'Hai người đang chuẩn bị cho việc gì?', o: ['A job interview', 'A client presentation', 'A training session', 'A team lunch'], a: 1, ex: '"The client presentation tomorrow".' },
      { q: 'Look at the graphic. Which room will the woman most likely reserve?', qv: 'Nhìn bảng. Người phụ nữ nhiều khả năng đặt phòng nào?', o: ['Lotus', 'Orchid', 'Jasmine', 'Daisy'], a: 1, ex: 'Cần ≥ 8 chỗ, có máy chiếu, không lấy phòng lớn nhất (Daisy). Chỉ còn Orchid (10 chỗ, có máy chiếu). Câu "graphic" luôn phải ghép bài nghe với bảng.' },
      { q: 'What will the woman do next?', qv: 'Người phụ nữ sẽ làm gì tiếp?', o: ['Fix a projector', 'Book a room', 'Call the man\'s manager', 'Buy some slides'], a: 1, ex: '"I\'ll reserve it now" = đặt phòng.' } ] },

  { id: 'cz03', part: 4, t: 'Thông báo ở sân bay', lines: [
    ['W', 'Attention, passengers on Sky Viet flight 318 to Da Nang. Due to strong winds, your flight has been delayed by approximately ninety minutes. The new departure time is 4:15 P.M. Passengers may collect a free meal voucher at the service desk next to Gate 12. Please keep your boarding pass with you, as you will need to show it to receive the voucher. We apologize for the inconvenience.'] ],
    qs: [
      { q: 'Why has the flight been delayed?', qv: 'Vì sao chuyến bay bị hoãn?', o: ['A mechanical problem', 'Bad weather', 'A late crew', 'A security check'], a: 1, ex: '"Strong winds" = gió mạnh, thời tiết xấu (bad weather).' },
      { q: 'What are passengers offered?', qv: 'Hành khách được tặng gì?', o: ['A hotel room', 'A seat upgrade', 'A meal', 'A refund'], a: 2, ex: '"A free meal voucher" = phiếu ăn miễn phí.' },
      { q: 'What must passengers show at the service desk?', qv: 'Hành khách phải trình gì ở quầy dịch vụ?', o: ['A passport', 'A boarding pass', 'A receipt', 'A membership card'], a: 1, ex: '"Keep your boarding pass... you will need to show it".' } ] },

  { id: 'cz04', part: 3, t: 'Ai làm báo cáo?', lines: [
    ['W', 'Kevin, have you finished the sales report for the second quarter?'],
    ['M', 'Almost. But I\'m still waiting for the figures from the Hanoi branch.'],
    ['W', 'The director wants it by Friday. Can you call them today?'],
    ['M', 'I tried this morning, but their manager is on vacation. I\'ll email her assistant instead.'] ],
    qs: [
      { q: 'What are the speakers mainly discussing?', qv: 'Hai người chủ yếu bàn về điều gì?', o: ['A vacation plan', 'A report', 'A new branch', 'A hiring decision'], a: 1, ex: 'Cả bài nói về báo cáo doanh số quý 2.' },
      { q: 'Why hasn\'t the man finished his work?', qv: 'Vì sao người đàn ông chưa xong việc?', o: ['He was sick', 'He needs some information', 'His computer broke', 'He was given another task'], a: 1, ex: '"Waiting for the figures from the Hanoi branch" = cần thêm thông tin (số liệu).' },
      { q: 'What will the man most likely do next?', qv: 'Người đàn ông nhiều khả năng sẽ làm gì tiếp?', o: ['Call the director', 'Visit the Hanoi branch', 'Send an e-mail', 'Take a vacation'], a: 2, ex: '"I\'ll email her assistant instead". Bẫy: anh ấy đã gọi rồi nhưng không được.' } ] },

  { id: 'cz05', part: 4, t: 'Lời nhắn thoại bí ẩn', g: { title: 'Dr. Vo\'s Dental Clinic · Opening hours', rows: [['Day', 'Hours'], ['Monday', '8:00 – 17:00'], ['Wednesday', '8:00 – 12:00'], ['Friday', '13:00 – 19:00'], ['Saturday', '8:00 – 11:00']] }, lines: [
    ['W', 'Hello, this message is for Mr. Hoang. This is Mai calling from Dr. Vo\'s Dental Clinic. Unfortunately, Dr. Vo has to attend a conference on Monday, so we need to move your appointment. We can see you on another day this week, but only in the afternoon, since you mentioned that you work in the mornings. Please call us back at 028-555-1912 to confirm. Thank you.'] ],
    qs: [
      { q: 'Why is the speaker calling?', qv: 'Người nói gọi để làm gì?', o: ['To remind a patient to pay', 'To reschedule an appointment', 'To advertise a new service', 'To invite someone to a conference'], a: 1, ex: '"We need to move your appointment" = đổi lịch hẹn.' },
      { q: 'Look at the graphic. On which day will Mr. Hoang most likely visit the clinic?', qv: 'Nhìn bảng giờ. Ông Hoàng nhiều khả năng đến khám ngày nào?', o: ['Monday', 'Wednesday', 'Friday', 'Saturday'], a: 2, ex: 'Thứ Hai bác sĩ đi hội nghị. Ông Hoàng chỉ đi được buổi chiều. Ngày duy nhất mở buổi chiều (ngoài thứ Hai) là thứ Sáu.' },
      { q: 'What is the listener asked to do?', qv: 'Người nghe được yêu cầu làm gì?', o: ['Return a call', 'Send an e-mail', 'Visit a website', 'Arrive early'], a: 0, ex: '"Please call us back" = gọi lại.' } ] },

  { id: 'cz06', part: 3, t: 'Đặt tiệc ba người', lines: [
    ['M', 'Hi, I\'d like to book a table for our company dinner on the 20th. About fifteen people.'],
    ['W', 'Let me see. Our main room is booked that evening, but our rooftop terrace is free.'],
    ['M2', 'Is the terrace covered? It\'s the rainy season.'],
    ['W', 'Yes, it has a roof, and we can add heaters if it gets cool. There\'s a set menu for groups, too.'],
    ['M', 'Great. Could you e-mail us the menu so we can choose?'] ],
    qs: [
      { q: 'What event are the men planning?', qv: 'Hai người đàn ông lên kế hoạch cho sự kiện gì?', o: ['A wedding', 'A company dinner', 'A product launch', 'A birthday party'], a: 1, ex: '"Our company dinner on the 20th".' },
      { q: 'What concern does one of the men mention?', qv: 'Một người đàn ông lo lắng điều gì?', o: ['The price', 'The weather', 'The parking', 'The noise'], a: 1, ex: '"Is the terrace covered? It\'s the rainy season." = lo thời tiết (mưa).' },
      { q: 'What does the woman agree to send?', qv: 'Người phụ nữ đồng ý gửi gì?', o: ['A contract', 'A map', 'A menu', 'A bill'], a: 2, ex: '"Could you e-mail us the menu".' } ] },

  { id: 'cz07', part: 4, t: 'Bản tin giao thông', lines: [
    ['M', 'You\'re listening to City Radio. Here\'s the morning traffic update. Nguyen Hue Street will be closed to cars from 7 A.M. until noon today for a charity run. Drivers heading downtown should use Dong Khoi Street instead. Also, bus route 52 will not stop at the Opera House this morning. After the traffic report, stay tuned for an interview with the race organizer.'] ],
    qs: [
      { q: 'Why will a street be closed?', qv: 'Vì sao một con đường bị đóng?', o: ['Road repairs', 'A charity event', 'A parade', 'A film shoot'], a: 1, ex: '"For a charity run" = sự kiện từ thiện.' },
      { q: 'What are drivers advised to do?', qv: 'Tài xế được khuyên làm gì?', o: ['Take the bus', 'Use a different street', 'Leave before 7 A.M.', 'Park downtown'], a: 1, ex: '"Use Dong Khoi Street instead" = đi đường khác.' },
      { q: 'What will listeners hear next?', qv: 'Người nghe sẽ nghe gì tiếp theo?', o: ['A weather report', 'A music program', 'An interview', 'An advertisement'], a: 2, ex: '"Stay tuned for an interview with the race organizer". Câu hỏi "next" thường nằm ở câu cuối.' } ] },

  { id: 'cz08', part: 3, t: 'Máy pha cà phê bí ẩn', g: { title: 'Coffee machine price list', rows: [['Model', 'Price', 'Cups per day'], ['Mini', '3.5 million', '30'], ['Office', '6 million', '80'], ['Pro', '9 million', '150'], ['Café', '15 million', '300']] }, lines: [
    ['W', 'Our coffee machine broke again. With the new staff, we have about 90 people in the office now.'],
    ['M', 'Then we need one that can make at least a hundred cups a day.'],
    ['W', 'True. But our budget is only ten million.'],
    ['M', 'OK, let\'s order that one, then. I\'ll ask Finance to approve it today.'] ],
    qs: [
      { q: 'What problem does the woman mention?', qv: 'Người phụ nữ nói về vấn đề gì?', o: ['A machine is not working', 'The office is too small', 'Coffee is too expensive', 'A delivery is late'], a: 0, ex: '"Our coffee machine broke again".' },
      { q: 'Look at the graphic. Which model will the speakers most likely order?', qv: 'Nhìn bảng giá. Họ nhiều khả năng đặt mẫu nào?', o: ['Mini', 'Office', 'Pro', 'Café'], a: 2, ex: 'Cần ≥ 100 ly/ngày và ≤ 10 triệu. Office chỉ 80 ly (thiếu), Café 15 triệu (vượt). Còn Pro: 150 ly, 9 triệu.' },
      { q: 'What will the man do today?', qv: 'Hôm nay người đàn ông sẽ làm gì?', o: ['Repair the machine', 'Hire more staff', 'Request approval for a purchase', 'Visit a café'], a: 2, ex: '"Ask Finance to approve it" = xin duyệt khoản mua.' } ] },

  { id: 'cz09', part: 4, t: 'Hướng dẫn nhân viên mới', lines: [
    ['W', 'Welcome to your first day at Green Mart. This morning, you\'ll watch a short safety video, and then you\'ll be paired with an experienced employee. Please wear your name badge at all times, because customers often have questions. And one more thing: the staff break room is on the second floor, not next to the warehouse as the old map shows. We\'ll print new maps next week.'] ],
    qs: [
      { q: 'Who most likely are the listeners?', qv: 'Người nghe nhiều khả năng là ai?', o: ['Customers', 'New employees', 'Store managers', 'Delivery drivers'], a: 1, ex: '"Welcome to your first day" = nhân viên mới.' },
      { q: 'Why should listeners wear name badges?', qv: 'Vì sao người nghe nên đeo bảng tên?', o: ['For security checks', 'Customers may ask them questions', 'To enter the warehouse', 'To receive a discount'], a: 1, ex: '"Because customers often have questions".' },
      { q: 'What does the speaker say about the map?', qv: 'Người nói nói gì về tấm bản đồ?', o: ['It is available online', 'It contains incorrect information', 'It is in the safety video', 'It was printed today'], a: 1, ex: 'Bản đồ cũ ghi sai vị trí phòng nghỉ, tức là chứa thông tin sai. Đề hay hỏi kiểu này với các câu "not ... as the old map shows".' } ] },

  { id: 'cz10', part: 3, t: 'Vé hội chợ', lines: [
    ['M', 'Excuse me, how much is a ticket to the home design fair?'],
    ['W', 'It\'s 100,000 dong for one day, or 250,000 for all three days.'],
    ['M', 'I only have time today, but my company might want to come tomorrow.'],
    ['W', 'In that case, you can buy a group pass online. It\'s cheaper for groups of five or more.'] ],
    qs: [
      { q: 'Where most likely are the speakers?', qv: 'Hai người nhiều khả năng đang ở đâu?', o: ['At a furniture factory', 'At the entrance to a fair', 'In a travel agency', 'At a bank'], a: 1, ex: 'Người đàn ông hỏi giá vé hội chợ, nên họ ở quầy vé hoặc cổng hội chợ.' },
      { q: 'What does the man say about his company?', qv: 'Người đàn ông nói gì về công ty mình?', o: ['It may attend the next day', 'It is exhibiting at the fair', 'It sells home appliances', 'It already bought tickets'], a: 0, ex: '"My company might want to come tomorrow".' },
      { q: 'What does the woman recommend?', qv: 'Người phụ nữ khuyên gì?', o: ['Coming back later', 'Buying a three-day ticket', 'Purchasing a group pass online', 'Calling the organizer'], a: 2, ex: '"You can buy a group pass online".' } ] },

  { id: 'cz11', part: 4, t: 'Tầng nào đang sửa?', g: { title: 'Riverside Building · Directory', rows: [['Floor', 'Department'], ['1', 'Reception'], ['2', 'Accounting'], ['3', 'Marketing'], ['4', 'Human Resources']] }, lines: [
    ['M', 'Good morning, everyone. A quick update on the renovation. Starting Monday, workers will be painting the floor where the marketing team sits, so that team will work from the large meeting room on the first floor for two weeks. Also, the elevator will stop running at 6 P.M. instead of 9 P.M. during this period, so please plan to leave on time.'] ],
    qs: [
      { q: 'What is the announcement mainly about?', qv: 'Thông báo chủ yếu nói về điều gì?', o: ['A new manager', 'A renovation project', 'A company party', 'A fire drill'], a: 1, ex: '"A quick update on the renovation".' },
      { q: 'Look at the graphic. Which floor will be painted?', qv: 'Nhìn bảng chỉ dẫn. Tầng nào sẽ được sơn?', o: ['Floor 1', 'Floor 2', 'Floor 3', 'Floor 4'], a: 2, ex: 'Tầng của team marketing, theo bảng là tầng 3. Bài nghe không nói số tầng, phải nhìn bảng mới biết.' },
      { q: 'What change will affect the elevator?', qv: 'Thang máy sẽ thay đổi thế nào?', o: ['It will be closed all day', 'It will stop earlier in the evening', 'It will only go to the first floor', 'It will be replaced'], a: 1, ex: 'Thang máy ngừng lúc 6 giờ chiều thay vì 9 giờ, tức là sớm hơn.' } ] },

  { id: 'cz12', part: 3, t: 'Laptop không lên', lines: [
    ['W', 'Hi, IT? My laptop won\'t turn on, and I have a video call with a supplier in twenty minutes.'],
    ['M', 'Have you tried charging it with a different cable?'],
    ['W', 'Yes, I did that already. Nothing happens.'],
    ['M', 'OK. Come to the IT room on the fifth floor. I\'ll lend you a laptop for today and look at yours this afternoon.'] ],
    qs: [
      { q: 'What problem does the woman have?', qv: 'Người phụ nữ gặp vấn đề gì?', o: ['She lost her laptop', 'Her laptop does not start', 'She missed a call', 'Her cable is too short'], a: 1, ex: '"My laptop won\'t turn on" = máy không khởi động được.' },
      { q: 'What does the woman imply when she says, "Yes, I did that already"?', qv: 'Người phụ nữ ngụ ý gì khi nói "Yes, I did that already"?', o: ['The man\'s suggestion did not work', 'She will buy a new cable', 'She has fixed the problem', 'She is not in a hurry'], a: 0, ex: 'Chị đã thử đổi dây sạc nhưng vẫn không được, tức là cách anh ấy gợi ý không hiệu quả.' },
      { q: 'What will the man give the woman?', qv: 'Người đàn ông sẽ đưa người phụ nữ cái gì?', o: ['A new cable', 'A temporary laptop', 'A phone number', 'A meeting room'], a: 1, ex: '"I\'ll lend you a laptop for today" = laptop dùng tạm.' } ] },

  { id: 'cz13', part: 4, t: 'Quảng cáo trên radio', lines: [
    ['W', 'Is your office too noisy? At QuietWorks, we design sound-absorbing panels that look great and really work. This month only, we\'re offering a free consultation: one of our designers will visit your office, measure the space, and suggest the best solution. Visit our website before the end of the month to book your visit. QuietWorks: hear yourself think.'] ],
    qs: [
      { q: 'What does QuietWorks sell?', qv: 'QuietWorks bán gì?', o: ['Headphones', 'Office furniture', 'Products that reduce noise', 'Cleaning services'], a: 2, ex: '"Sound-absorbing panels" = tấm tiêu âm, tức sản phẩm giảm tiếng ồn.' },
      { q: 'What is offered this month?', qv: 'Tháng này có ưu đãi gì?', o: ['A free visit from a designer', 'A discount on all panels', 'Free delivery', 'A gift card'], a: 0, ex: '"A free consultation: one of our designers will visit your office".' },
      { q: 'How can listeners take advantage of the offer?', qv: 'Người nghe nhận ưu đãi bằng cách nào?', o: ['By calling a number', 'By visiting a store', 'By going to a website', 'By sending an e-mail'], a: 2, ex: '"Visit our website... to book your visit".' } ] },

  { id: 'cz14', part: 3, t: 'Lịch giao hàng', g: { title: 'Delivery schedule · This week', rows: [['Day', 'Area'], ['Tuesday', 'District 1'], ['Wednesday', 'District 3'], ['Thursday', 'District 7'], ['Friday', 'Thu Duc']] }, lines: [
    ['W', 'Hello, I ordered three bookshelves. When can you deliver them? Our office is in District 7.'],
    ['M', 'Let me check our schedule. Hmm, the truck for your area is full this week, I\'m afraid.'],
    ['W', 'That\'s a problem. We\'re opening on Monday.'],
    ['M', 'Well, the truck for District 1 still has space. If someone can receive them at your other office there, we can drop them off on that day.'] ],
    qs: [
      { q: 'What did the woman order?', qv: 'Người phụ nữ đã đặt gì?', o: ['Desks', 'Bookshelves', 'Chairs', 'Lamps'], a: 1, ex: '"I ordered three bookshelves".' },
      { q: 'Look at the graphic. What day does the man suggest?', qv: 'Nhìn lịch. Người đàn ông gợi ý ngày nào?', o: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'], a: 0, ex: 'Anh ấy gợi ý giao ở Quận 1. Theo lịch, Quận 1 là thứ Ba. Bẫy: văn phòng của chị ở Quận 7 (thứ Năm), nhưng xe đó đã kín.' },
      { q: 'What is mentioned about the woman\'s company?', qv: 'Điều gì được nói về công ty của người phụ nữ?', o: ['It has more than one office', 'It is moving to District 1', 'It canceled the opening', 'It owns a truck'], a: 0, ex: '"Your other office there" cho thấy công ty có hơn một văn phòng.' } ] },

  { id: 'cz15', part: 4, t: 'Bài phát biểu chia tay', lines: [
    ['M', 'Thank you all for coming this afternoon. As you know, today is Ms. Tran\'s last day after twelve years with our company. She started as a receptionist and became our head of customer service. Ms. Tran isn\'t leaving to retire, though. She\'s opening her own bakery downtown, and she has promised us all a free cake on opening day. Now, before we cut this cake, let\'s watch a short video that her team made for her.'] ],
    qs: [
      { q: 'What is the purpose of the event?', qv: 'Buổi này nhằm mục đích gì?', o: ['To welcome a new manager', 'To celebrate a retirement', 'To say goodbye to a colleague', 'To open a bakery'], a: 2, ex: 'Ngày làm cuối của chị Trần, nên là tiệc chia tay đồng nghiệp. Bẫy: anh ấy nói rõ chị KHÔNG nghỉ hưu.' },
      { q: 'What is mentioned about Ms. Tran?', qv: 'Điều gì được nói về chị Trần?', o: ['She worked in several countries', 'She was promoted during her career', 'She will continue to work part-time', 'She made a video'], a: 1, ex: 'Từ lễ tân lên trưởng phòng chăm sóc khách hàng, tức là được thăng chức.' },
      { q: 'What will the listeners do next?', qv: 'Người nghe sẽ làm gì tiếp?', o: ['Cut a cake', 'Visit a bakery', 'Watch a video', 'Give a speech'], a: 2, ex: '"Before we cut this cake, let\'s watch a short video". Thứ tự: xem video trước, cắt bánh sau.' } ] },
];
