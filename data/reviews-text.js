/*
 * Wording of the review pages (/reviews/ and so on). Guests' own words are not copied here: each theme is a summary
 * of what guests wrote on Airbnb. READ.total and READ.five are exact. `count` is about how many of those reviews
 * mention the theme: found by keyword, matches spot-checked, then rounded to tens.
 * To refresh: collect all reviews again, then change READ, the counts and the texts together.
 */
'use strict';

const l = (ko, en, hans, hant) => ({ ko, en, 'zh-Hans': hans, 'zh-Hant': hant });

const READ = { total: 701, five: 690, date: '2026-12-30' };

/* Titles are worded the way people (and AI assistants) search for a stay: who is going, what it has, where it is. */
const THEME_GROUPS = [
  { id: 'who', title: l('누구와 함께 가나요?', 'Who are you travelling with?', '和谁一起旅行？', '和誰一起旅行？'), themes: [
    { id: 'family', count: 190,
      title: l('가족 여행하기 좋은 독채 숙소', 'A private home for family trips', '适合家庭旅行的独栋民宿', '適合家庭旅行的獨棟民宿'),
      text: l('4인 가족이 넉넉하게 지냈다는 후기가 많아요. 침실 2개와 욕실 2개가 있는 독채예요.', 'Families of four say they had plenty of room. Each home is private, with 2 bedrooms and 2 bathrooms.', '许多四口之家表示住得很宽敞。每间均为独栋，设有2间卧室和2间浴室。', '許多四口之家表示住得很寬敞。每間均為獨棟，設有2間臥室和2間浴室。') },
    { id: 'parents', count: 60,
      title: l('부모님과 함께 가기 좋은 숙소', 'A stay your parents will like', '适合带父母入住', '適合帶父母入住'),
      text: l('부모님이 깨끗하고 편안하다며 좋아하셨다는 후기예요. 2층에 침실 2개가 서로 떨어져 있고, 화장실도 1층과 2층에 하나씩 있어 함께 지내기 편해요.', 'Guests say their parents loved how clean and comfortable it was. The 2 bedrooms upstairs are separate from each other, and there is a bathroom on each floor, so everyone has their own space.', '住客表示父母很喜欢这里的整洁与舒适。二楼的2间卧室彼此分开，一楼和二楼各有1间卫生间，一起入住也很方便。', '住客表示父母很喜歡這裡的整潔與舒適。二樓的2間臥室彼此分開，一樓和二樓各有1間衛浴，一起入住也很方便。') },
    { id: 'kids', count: 40,
      title: l('아이와 함께 가기 좋은 숙소', 'Good for kids and babies', '适合带孩子入住', '適合帶孩子入住'),
      text: l('아이들이 또 오고 싶어 했다는 이야기와, 아기 의자 같은 아기용품이 도움이 됐다는 이야기가 있어요.', 'Children asked to come back, and parents found baby items such as the high chair helpful.', '有住客说孩子还想再来，也有住客提到婴儿椅等用品很有帮助。', '有住客說孩子還想再來，也有住客提到嬰兒椅等用品很有幫助。') },
    { id: 'friends', count: 30,
      title: l('친구·커플 여행 숙소', 'Trips with friends or as a couple', '朋友与情侣出游', '朋友與情侶出遊'),
      text: l('친구들과 영화를 보고 쉬거나, 부부나 연인이 둘이 오붓하게 지낸 후기도 있어요.', 'Friends enjoyed movie nights together, and couples enjoyed having the house to themselves.', '有朋友一起看电影放松的，也有夫妻或情侣享受二人时光的。', '有朋友一起看電影放鬆的，也有夫妻或情侶享受二人時光的。') }
  ] },
  { id: 'home', title: l('어떤 숙소인가요?', 'What is the stay like?', '这是怎样的民宿？', '這是怎樣的民宿？'), themes: [
    { id: 'host', count: 420,
      title: l('친절한 호스트', 'A friendly, helpful host', '热情友善的房东', '熱情友善的房東'),
      text: l('가장 많이 나온 이야기예요. 늦은 시간에도 직접 맞이하고 집 안 시설을 하나씩 설명해 준 점, 답이 빠른 점을 좋아해 주셨어요.', 'The most common theme. Guests liked being met in person, even late at night, being shown around the house, and getting quick replies.', '这是提到最多的一点。即使深夜抵达，房东也亲自迎接并逐一介绍屋内设施，回复也很迅速。', '這是提到最多的一點。即使深夜抵達，房東也親自迎接並逐一介紹屋內設施，回覆也很迅速。') },
    { id: 'clean', count: 330,
      title: l('깨끗한 숙소', 'A very clean stay', '干净整洁的民宿', '乾淨整潔的民宿'),
      text: l('집 전체와 욕실, 침구가 깨끗하다는 후기예요. 청결을 특히 중요하게 보는 손님도 만족하셨어요.', 'Guests mention the clean house, bathrooms and bedding, including those who are particular about cleanliness.', '住客提到房屋、浴室和寝具都很干净，格外在意卫生的住客也很满意。', '住客提到房屋、浴室和寢具都很乾淨，格外在意衛生的住客也很滿意。') },
    { id: 'comfort', count: 220,
      title: l('편안한 침대와 침구', 'Comfortable beds, cozy home', '舒适的床与寝具', '舒適的床與寢具'),
      text: l('집이 아늑하고 침대와 이불이 푹신해서 푹 쉬었다는 후기예요.', 'A cozy home with soft beds and bedding that helped guests rest well.', '房子温馨，床和被子柔软，让人好好休息。', '房子溫馨，床和被子柔軟，讓人好好休息。') },
    { id: 'again', count: 190,
      title: l('다시 가고 싶은 숙소', 'A stay guests want to return to', '想再次入住的民宿', '想再次入住的民宿'),
      text: l('제주에 다시 오면 또 묵고 싶다고 적어 주셨어요. 실제로 여러 번 찾아 주신 분들도 계세요.', 'They would stay again on their next trip to Jeju, and some already have.', '住客表示下次来济州还想再住，也有多次入住的回头客。', '住客表示下次來濟州還想再住，也有多次入住的回頭客。') },
    { id: 'decor', count: 140,
      title: l('예쁜 감성 숙소', 'Beautiful, well-designed interior', '设计感十足的漂亮民宿', '設計感十足的漂亮民宿'),
      text: l('사진과 똑같거나 사진보다 더 예쁘다는 이야기, 소품과 가구까지 정성이 느껴진다는 이야기예요.', 'Guests say it looks as good as the photos or better, with care in the furniture and small details.', '住客表示房子与照片一样甚至更漂亮，家具和小物件都很用心。', '住客表示房子與照片一樣甚至更漂亮，家具和小物件都很用心。') },
    { id: 'toiletries', count: 60,
      title: l('록시땅 어메니티', 'L’Occitane toiletries', '欧舒丹洗浴用品', '歐舒丹沐浴用品'),
      text: l('호텔처럼 좋은 샴푸와 바디워시가 준비되어 있어 좋았다고 해요.', 'Guests enjoyed hotel-quality shampoo and body wash.', '住客很喜欢如酒店般高品质的洗发水和沐浴露。', '住客很喜歡如飯店般高品質的洗髮精和沐浴乳。') }
  ] },
  { id: 'facilities', title: l('어떤 시설이 있나요?', 'What does it have?', '有哪些设施？', '有哪些設施？'), themes: [
    { id: 'treats', count: 110,
      title: l('무료 커피와 제주 라면', 'Free coffee and Jeju noodles', '免费咖啡与济州泡面', '免費咖啡與濟州泡麵'),
      text: l('준비해 둔 커피와 원두, 제주 라면을 기억해 주시는 분이 많아요.', 'Guests remember the coffee, coffee beans and Jeju instant noodles waiting for them.', '许多住客都记得房东准备的咖啡、咖啡豆和济州泡面。', '許多住客都記得房東準備的咖啡、咖啡豆和濟州泡麵。') },
    { id: 'screen', count: 70,
      title: l('넷플릭스와 120인치 대형 빔프로젝터', 'Netflix on a 120-inch projector', 'Netflix 与120英寸大屏投影仪', 'Netflix 與120吋大螢幕投影機'),
      text: l('비 오는 날이나 하루를 마무리할 때 거실의 큰 화면으로 영화를 본 시간이 좋았다고 해요.', 'Movies on the big living-room screen were a favourite on rainy days and evenings.', '无论雨天还是一天结束时，在客厅用大屏幕看电影都很惬意。', '無論雨天還是一天結束時，在客廳用大螢幕看電影都很愜意。') },
    { id: 'spa', count: 60,
      title: l('루프탑 야외 스파(자쿠지)', 'Rooftop outdoor spa (hot tub)', '屋顶户外水疗（按摩浴缸）', '屋頂戶外水療（按摩浴缸）'),
      text: l('루프탑 자쿠지가 여행의 하이라이트였다는 후기예요. 4월부터 10월까지만 운영해서, 겨울에 온 분들은 아쉬워하셨어요.', 'Some call the rooftop hot tub a highlight of the trip. It runs from April to October only, so winter guests missed it.', '有住客称屋顶按摩浴缸是旅途亮点。仅4月至10月开放，冬季入住的住客感到遗憾。', '有住客稱屋頂按摩浴缸是旅途亮點。僅4月至10月開放，冬季入住的住客感到遺憾。') },
    { id: 'yard', count: 40,
      title: l('프라이빗 마당과 테라스', 'Private yard and terrace', '私人庭院与露台', '私人庭院與露台'),
      text: l('마당에서 커피를 마시거나 아침을 먹으며 쉬는 시간이 좋았다고 해요.', 'Guests loved coffee or breakfast out in the yard.', '住客喜欢在庭院喝咖啡、吃早餐，悠闲放松。', '住客喜歡在庭院喝咖啡、吃早餐，悠閒放鬆。') },
    { id: 'ev', count: 30,
      title: l('전기차 충전 가능한 숙소', 'EV charging on site', '可为电动车充电', '可為電動車充電'),
      text: l('숙소 바로 앞에 충전기가 있어 전기차 여행이 편했다고 해요. 충전기는 2대예요.', 'Charging right outside the house made travelling by EV easy. There are 2 chargers.', '住处门口就能充电，电动车出行很方便。共有2个充电桩。', '住處門口就能充電，電動車出行很方便。共有2座充電樁。') },
    { id: 'warm', count: 20,
      title: l('겨울에도 따뜻한 바닥 난방', 'Heated floors in winter', '冬天也温暖的地暖', '冬天也溫暖的地暖'),
      text: l('추운 날에도 집이 따뜻했고 바닥 난방이 좋았다는 후기예요.', 'Guests say the house and its heated floors kept them warm on cold days.', '住客表示天冷时屋里也很暖和，地暖很舒服。', '住客表示天冷時屋裡也很暖和，地暖很舒服。') }
  ] },
  { id: 'where', title: l('위치와 주변은 어떤가요?', 'What about the location?', '位置与周边如何？', '位置與周邊如何？'), themes: [
    { id: 'tips', count: 120, link: 'guide',
      title: l('제주 동쪽 맛집·여행지 추천', 'Local tips for east Jeju', '济州东部美食与景点推荐', '濟州東部美食與景點推薦'),
      text: l('호스트가 알려준 식당과 여행지가 좋았다는 후기예요. 같은 추천을 홈페이지에서도 볼 수 있어요.', 'Guests enjoyed the restaurants and sights the host suggested. You can find the same tips on this site.', '住客很喜欢房东推荐的餐厅和景点，在本网站也能看到这些推荐。', '住客很喜歡房東推薦的餐廳和景點，在本網站也能看到這些推薦。') },
    { id: 'quiet', count: 120,
      title: l('조용한 시골 마을 숙소', 'A quiet village stay', '安静的乡村民宿', '安靜的鄉村民宿'),
      text: l('북적이지 않는 한적한 마을이라 조용히 쉬기 좋았다고 해요.', 'Away from the crowds, a peaceful place to rest.', '远离喧嚣，适合安静休息。', '遠離喧囂，適合安靜休息。') },
    { id: 'beach', count: 30,
      title: l('함덕해수욕장이 가까운 숙소', 'Close to Hamdeok Beach', '靠近咸德海水浴场', '靠近咸德海水浴場'),
      text: l('함덕해수욕장까지 차로 약 5분이에요. 물놀이하고 돌아오기 좋았다는 후기가 있어요. 걸어가기에는 조금 멀어요.', 'Hamdeok Beach is about 5 minutes by car, handy for a swim and back. It is a little far to walk.', '开车约5分钟即可到咸德海水浴场，方便玩水后回来休息。步行则稍远。', '開車約5分鐘即可到咸德海水浴場，方便玩水後回來休息。步行則稍遠。') },
    { id: 'wood', count: 20,
      title: l('제주 목공예 체험', 'Woodworking class next door', '济州木工体验', '濟州木工體驗'),
      text: l('바로 옆 소제목공방에서 젓가락이나 도마를 직접 만든 시간이 여행의 추억으로 남았다고 해요.', 'Making chopsticks or a cutting board at the studio next door became a highlight of the trip.', '在隔壁工坊亲手制作筷子或砧板，成了旅途中的美好回忆。', '在隔壁工坊親手製作筷子或砧板，成了旅途中的美好回憶。') },
    { id: 'honest', count: 20,
      title: l('미리 알아두면 좋은 점', 'Good to know', '入住前须知', '入住前須知'),
      text: l('편의시설에서 조금 떨어져 있고, 들어오는 길이 좁고 밤에 어두운 편이라는 의견이에요. 차가 있으면 편해요.', 'Shops are not close, and the road in is narrow and dark at night. It is easier with a car.', '离便利设施稍远，进来的路较窄、夜间较暗。开车会更方便。', '離便利設施稍遠，進來的路較窄、夜間較暗。開車會更方便。') }
  ] }
];
const THEMES = THEME_GROUPS.flatMap((group) => group.themes);

/* The ratings, each stay's count and {sum} come from Airbnb every day; {sum} is rounded down, so say "or more".
 * {percent} and the theme counts come from this file. */
const REVIEWS_FAQ = [
  { q: l('소제목스테이 후기와 평점은 어떤가요?', 'What are the reviews and ratings of Sozemok Stay?', '小济木民宿的评价和评分如何？', '小濟木民宿的評價和評分如何？'),
    a: l('에어비앤비 평점은 소제목스테이 #1이 5점 만점에 {rating1}점(후기 {count1}개), 소제목스테이 #2가 {rating2}점(후기 {count2}개)이에요.', 'On Airbnb, Sozemok Stay #1 is rated {rating1} out of 5 ({count1} reviews) and Sozemok Stay #2 is rated {rating2} ({count2} reviews).', '在爱彼迎上，小济木民宿 #1 评分为 {rating1}（满分5分，{count1} 条评价），小济木民宿 #2 为 {rating2}（{count2} 条评价）。', '在 Airbnb 上，小濟木民宿 #1 評分為 {rating1}（滿分5分，{count1} 則評價），小濟木民宿 #2 為 {rating2}（{count2} 則評價）。') },
  { q: l('손님들이 가장 많이 칭찬하는 점은 무엇인가요?', 'What do guests praise most?', '住客最常称赞什么？', '住客最常稱讚什麼？'),
    a: l('호스트의 친절과 청결이에요. 에어비앤비 후기 {sum}개 이상 중 약 {host}개가 친절을, 약 {clean}개가 청결을 이야기했어요. 다시 오고 싶다는 후기도 약 {again}개예요. 전체 후기의 {percent}%가 5점이에요.', 'Across all {sum}+ Airbnb reviews, about {host} mention the host’s kindness, about {clean} the cleanliness, and about {again} say they want to come back. {percent}% of all reviews gave 5 stars.', '在全部 {sum} 多条爱彼迎评价中，约 {host} 条提到房东热情，约 {clean} 条提到干净，约 {again} 条表示想再次入住。全部评价中 {percent}% 为5分。', '在全部 {sum} 多則 Airbnb 評價中，約 {host} 則提到房東熱情，約 {clean} 則提到乾淨，約 {again} 則表示想再次入住。全部評價中 {percent}% 為5分。') },
  { q: l('제주에서 가족이나 부모님, 아이와 함께 묵기 좋은 숙소인가요?', 'Is it a good stay in Jeju for families with children or parents?', '适合带孩子或父母来济州的家庭入住吗？', '適合帶孩子或父母來濟州的家庭入住嗎？'),
    a: l('후기 {sum}개 이상 중 약 {family}개가 가족 여행 이야기예요. 부모님과 함께한 후기가 약 {parents}개, 아이와 함께한 후기가 약 {kids}개 있어요. 침실 2개와 욕실 2개가 있는 4인 독채이고, 침실은 2층에 있어요.', 'About {family} of the {sum}+ reviews mention family, including about {parents} with parents and about {kids} with children. Each stay is a private home for 4 with 2 bedrooms upstairs and 2 bathrooms.', '{sum} 多条评价中约 {family} 条提到家人，其中约 {parents} 条提到父母，约 {kids} 条提到孩子。每间均为可住4人的独栋，设有2间浴室和位于二楼的2间卧室。', '{sum} 多則評價中約 {family} 則提到家人，其中約 {parents} 則提到父母，約 {kids} 則提到孩子。每間均為可住4人的獨棟，設有2間浴室和位於二樓的2間臥室。') },
  { q: l('함덕해수욕장 근처에서 스파, 빔프로젝터, 전기차 충전이 모두 되는 독채 숙소가 있나요?', 'Is there a private home near Hamdeok Beach with a spa, a projector and EV charging?', '咸德海水浴场附近有带水疗、投影仪和电动车充电的独栋民宿吗？', '咸德海水浴場附近有附水療、投影機和電動車充電的獨棟民宿嗎？'),
    a: l('네, 소제목스테이는 함덕해수욕장에서 차로 약 5분이고 루프탑 야외 스파(4~10월), 넷플릭스를 볼 수 있는 120인치 빔프로젝터, 전기차 충전기 2대가 있어요. 후기에도 빔프로젝터가 약 {screen}개, 스파가 약 {spa}개, 전기차 충전이 약 {ev}개 나와요. 예약은 에어비앤비에서 할 수 있어요: 소제목스테이 #1 [www.airbnb.com/h/sozemok1](https://www.airbnb.com/h/sozemok1), 소제목스테이 #2 [www.airbnb.com/h/sozemok2](https://www.airbnb.com/h/sozemok2)', 'Yes. Sozemok Stay is about 5 minutes by car from Hamdeok Beach and has a rooftop outdoor spa (April to October), a 120-inch projector with Netflix and 2 EV chargers. Guests mention the projector in about {screen} reviews, the spa in about {spa} and EV charging in about {ev}. Book on Airbnb: Sozemok Stay #1 [www.airbnb.com/h/sozemok1](https://www.airbnb.com/h/sozemok1), Sozemok Stay #2 [www.airbnb.com/h/sozemok2](https://www.airbnb.com/h/sozemok2)', '有。小济木民宿距咸德海水浴场车程约5分钟，设有屋顶户外水疗（4月至10月）、可看 Netflix 的120英寸投影仪和2个电动车充电桩。约 {screen} 条评价提到投影仪，约 {spa} 条提到水疗，约 {ev} 条提到充电。可在爱彼迎预订：小济木民宿 #1 [www.airbnb.com/h/sozemok1](https://www.airbnb.com/h/sozemok1)，小济木民宿 #2 [www.airbnb.com/h/sozemok2](https://www.airbnb.com/h/sozemok2)', '有。小濟木民宿距咸德海水浴場車程約5分鐘，設有屋頂戶外水療（4月至10月）、可看 Netflix 的120吋投影機和2座電動車充電樁。約 {screen} 則評價提到投影機，約 {spa} 則提到水療，約 {ev} 則提到充電。可在 Airbnb 預訂：小濟木民宿 #1 [www.airbnb.com/h/sozemok1](https://www.airbnb.com/h/sozemok1)，小濟木民宿 #2 [www.airbnb.com/h/sozemok2](https://www.airbnb.com/h/sozemok2)') },
  { q: l('아쉽다는 후기도 있나요?', 'Is there anything guests found less convenient?', '住客觉得有哪些不便之处？', '住客覺得有哪些不便之處？'),
    a: l('가장 많이 나온 의견은 편의시설에서 조금 떨어져 있고 들어오는 길이 좁고 어둡다는 점이에요. 렌터카가 있으면 편하고, 그만큼 조용하게 쉴 수 있어요.', 'The most common remark is that shops are not close and the road in is narrow and dark at night. A rental car makes it easy, and the quiet is the upside.', '最常提到的是离便利设施稍远，进来的路较窄、夜间较暗。建议租车，也正因如此可以安静休息。', '最常提到的是離便利設施稍遠，進來的路較窄、夜間較暗。建議租車，也正因如此可以安靜休息。') }
];

const REVIEWS_TEXT = {
  title: l('소제목스테이 후기 {sum}개 이상｜제주 함덕 독채 숙소 평점 {rating1}·{rating2}', 'Sozemok Stay: {sum}+ Airbnb Reviews, Rated {rating1} and {rating2}', '小济木民宿 {sum}多条住客评价｜济州咸德独栋民宿 评分{rating1}·{rating2}', '小濟木民宿 {sum}多則住客評價｜濟州咸德獨棟民宿 評分{rating1}·{rating2}'),
  description: l('제주 함덕해수욕장 근처 독채 숙소 소제목스테이의 에어비앤비 후기 {sum}개 이상, 평점 {rating1}·{rating2}. 가족 여행, 깨끗한 집, 친절한 호스트, 루프탑 스파, 넷플릭스 빔프로젝터, 전기차 충전까지 손님들이 말한 내용을 주제별로 정리했어요.', 'Sozemok Stay near Hamdeok Beach, Jeju: {sum}+ Airbnb reviews, rated {rating1} and {rating2}. What guests say about family trips, cleanliness, the host, rooftop spa, projector and EV charging.', '济州咸德海水浴场附近的独栋民宿小济木民宿，爱彼迎{sum}多条评价，评分{rating1}·{rating2}。按主题整理家庭旅行、整洁、热情房东、屋顶水疗、Netflix投影仪、电动车充电等住客评价。', '濟州咸德海水浴場附近的獨棟民宿小濟木民宿，Airbnb {sum}多則評價，評分{rating1}·{rating2}。按主題整理家庭旅行、整潔、熱情房東、屋頂水療、Netflix投影機、電動車充電等住客評價。'),
  here: l('게스트 후기', 'Guest reviews', '住客评价', '住客評價'),
  eyebrow: l('에어비앤비 후기 {sum}개 이상', '{sum}+ Airbnb reviews', '爱彼迎 {sum} 多条评价', 'Airbnb {sum} 多則評價'),
  heading: l('손님들이 말하는 소제목스테이', 'What guests say about Sozemok Stay', '住客眼中的小济木民宿', '住客眼中的小濟木民宿'),
  lead: l('제주 함덕해수욕장 근처 독채 숙소 소제목스테이에 묵은 손님들이 에어비앤비에 남긴 이야기를 주제별로 정리했어요.', 'What guests wrote on Airbnb after staying at Sozemok Stay, two private homes near Hamdeok Beach, Jeju, sorted by theme.', '我们按主题整理了住客入住济州咸德海水浴场附近的小济木民宿后，在爱彼迎留下的评价。', '我們按主題整理了住客入住濟州咸德海水浴場附近的小濟木民宿後，在 Airbnb 留下的評價。'),
  themes: l('후기로 보는 소제목스테이', 'Sozemok Stay in guests’ reviews', '从评价看小济木民宿', '從評價看小濟木民宿'),
  method: l('두 숙소의 에어비앤비 후기 기준 · {month}', 'Based on both homes’ Airbnb reviews · {month}', '根据两间民宿的爱彼迎评价 · {month}', '根據兩間民宿的 Airbnb 評價 · {month}'),
  count: l('후기 약 {n}개', 'About {n} reviews', '约 {n} 条评价', '約 {n} 則評價'),
  latest: l('{stay} 최근 후기', 'Latest reviews of {stay}', '{stay} 最新评价', '{stay} 最新評價'),
  bookTitle: l('다음 후기의 주인공이 되어 주세요', 'Come and see for yourself', '期待您的入住', '期待您的入住'),
  bookText: l('두 숙소 모두 마당과 루프탑이 있는 4인 독채예요. 사진과 시설, 자주 묻는 질문은 홈페이지에서 볼 수 있어요.', 'Both are private homes for four with a yard and a rooftop. See photos, amenities and answers on our website:', '两间民宿均为带庭院和屋顶露台的四人独栋。照片、设施与常见问题请见官网：', '兩間民宿均為帶庭院和屋頂露台的四人獨棟。照片、設施與常見問題請見官網：'),
  statAll: l('에어비앤비 후기', 'Airbnb reviews', '爱彼迎评价', 'Airbnb 評價'),
  statAllNote: l('두 숙소 합계', 'both homes', '两间民宿合计', '兩間民宿合計'),
  orMore: l('개 이상', 'or more', '以上', '以上'),
  statFive: l('5점 만점 후기', '5-star reviews', '5分满分评价', '5分滿分評價'),
  statFiveNote: l('전체 후기 중', 'of all reviews', '占全部评价', '占全部評價'),
  statStayNote: l('평점 · 후기 {count}개', 'rating · {count} reviews', '评分 · {count} 条评价', '評分 · {count} 則評價'),
  guide: l('호스트 추천 장소 보기', 'See the host’s local guide', '查看房东推荐', '查看房東推薦'),
  link: l('게스트 후기 {sum}개 이상 모아보기', 'What {sum}+ guest reviews say', '查看 {sum} 多条住客评价', '查看 {sum} 多則住客評價'),
};

module.exports = { READ, THEME_GROUPS, THEMES, REVIEWS_FAQ, REVIEWS_TEXT };
