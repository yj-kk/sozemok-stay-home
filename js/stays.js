/*
 * Listing data for the two stays. This is the ONLY file to edit when details change.
 * Rating, review count and reviews are NOT here: `npm run update-listings` fetches them from Airbnb
 * into js/live-data.js.
 */
(function (root) {
  'use strict';

  var PHOTO = 'https://a0.muscache.com/im/pictures/';
  var PHOTO_SIZE = '?im_w=960';

  function photos(paths) {
    return paths.map(function (path) { return PHOTO + path + PHOTO_SIZE; });
  }

  var SITE = {
    instagram: 'sozemok_stay',
    studioInstagram: 'sozemok',
    kakaoChannel: 'https://pf.kakao.com/_QbExhxj',
    /* Web app address of the Google Sheet that counts clicks to Airbnb (tools/click-log). Empty: nothing is sent. */
    clickLogUrl: 'https://script.google.com/macros/s/AKfycbzRcWP-DI4JP75ZS4CvopWQflNIpaRVyF2Ur-78FFa8iBSR2bm3I4nn8LqlwhLgRX9E/exec',
    year: 2026,
    license: { ko: '농어촌민박 · 조천읍 제875호', en: 'Licensed rural guesthouse · Jocheon-eup No. 875', 'zh-Hans': '农渔村民宿 · 朝天邑第875号', 'zh-Hant': '農漁村民宿 · 朝天邑第875號' },
    host: {
      name: 'Yj',
      years: 12,
      reviewCount: 1205,
      /* From the host's Airbnb profile. Paragraphs are separated by a blank line. */
      bio: {
        ko: '안녕하세요! 서울에서 모바일 소프트웨어 개발자로 일하다가 고향 제주로 돌아와, 제주 곳곳의 숨은 명소를 찾아 소개하고 있어요. 오름 오르기를 좋아해서 계절마다 걷기 좋은 오름과 동네 맛집도 추천해 드려요.\n\n' +
          '공동호스트인 아내 JA는 목공예 작가입니다. 숙소 바로 옆 소제목공방에서 작품을 만들고 \'일상다반 목공예 클래스\'를 운영하고 있어요. 숙소의 원목 침대와 거실 테이블, 작은 소품 가구들도 모두 JA가 직접 만들었습니다.\n\n' +
          '싱가포르, 홍콩, 상하이, 오사카, 파리, 샌프란시스코 등 25개 넘는 해외 도시를 다니며 여행자가 숙소에 기대하는 것을 배웠습니다. 제주에서의 소중한 시간을 정성껏 준비해 드릴게요. 영어로도 소통할 수 있으니 편하게 메시지 주세요. 곧 뵙기를 기대합니다!',
        en: 'Hi! I was a mobile software developer in Seoul before coming home to Jeju, where I now seek out and share the island\'s hidden spots. I love climbing oreum (volcanic cones), so I\'m happy to recommend the best oreum for each season and the local restaurants nearby.\n\n' +
          'My wife and co-host JA is a woodcraft artist. She works at Sozemok Studio right next to the house and runs the "Ilsang Daban" everyday woodcraft class. The solid-wood beds, the living-room table and the small pieces of furniture in the house were all made by JA.\n\n' +
          'Travelling to more than 25 cities abroad, including Singapore, Hong Kong, Shanghai, Osaka, Paris and San Francisco, taught me what travellers hope for in a place to stay. We\'ll prepare your time in Jeju with care. We speak English too, so feel free to message us. We look forward to meeting you!',
        'zh-Hans': '你好！我曾在首尔做移动软件开发，后来回到家乡济州，一直在寻找并介绍济州各处的隐藏景点。我喜欢爬山丘（오름，寄生火山），可以为你推荐每个季节适合散步的山丘和附近的本地美食。\n\n' +
          '共同房东是我的妻子 JA，一位木工艺术家。她在民宿旁边的小济木木工坊创作，并开设“日常茶饭木工课”。民宿里的原木床、客厅餐桌和各种小家具，全都出自 JA 之手。\n\n' +
          '我去过新加坡、香港、上海、大阪、巴黎、旧金山等 25 个以上的海外城市，也因此了解旅行者对住宿的期待。我们会用心为你准备在济州的珍贵时光。也可以用英语沟通，欢迎随时给我们留言。期待与你见面！',
        'zh-Hant': '你好！我曾在首爾做行動軟體開發，後來回到家鄉濟州，一直在尋找並介紹濟州各處的隱藏景點。我喜歡爬山丘（오름，寄生火山），可以為你推薦每個季節適合散步的山丘和附近的在地美食。\n\n' +
          '共同房東是我的妻子 JA，一位木工藝術家。她在民宿旁邊的小濟木木工坊創作，並開設「日常茶飯木工課」。民宿裡的原木床、客廳餐桌和各種小家具，全都出自 JA 之手。\n\n' +
          '我去過新加坡、香港、上海、大阪、巴黎、舊金山等 25 個以上的海外城市，也因此了解旅行者對住宿的期待。我們會用心為你準備在濟州的珍貴時光。也可以用英語溝通，歡迎隨時給我們留言。期待與你見面！'
      },
      facts: [
        { key: 'special', icon: 'yard',
          value: { ko: '하늘정원, 제주 돌담과 바다, 밤하늘의 별자리, 프라이빗 목공 체험', en: 'Rooftop garden, Jeju stone walls and the sea, stars in the night sky, a private woodworking class', 'zh-Hans': '空中花园、济州石墙与大海、夜空中的星座、私人木工体验', 'zh-Hant': '空中花園、濟州石牆與大海、夜空中的星座、私人木工體驗' } },
        { key: 'work', icon: 'projector',
          value: { ko: 'S/W Engineer', en: 'Software engineer', 'zh-Hans': '软件工程师', 'zh-Hant': '軟體工程師' } },
        { key: 'skill', icon: 'plane',
          value: { ko: '드론으로 사진찍기', en: 'Taking photos with a drone', 'zh-Hans': '用无人机拍照', 'zh-Hant': '用無人機拍照' } },
        { key: 'dream', icon: 'globe',
          value: { ko: '남극', en: 'Antarctica', 'zh-Hans': '南极', 'zh-Hant': '南極' } }
      ],
      interests: {
        ko: ['독서', '맛집', '박물관', '야외활동', '여행', '영화', '요리'],
        en: ['Reading', 'Good food', 'Museums', 'Outdoors', 'Travel', 'Movies', 'Cooking'],
        'zh-Hans': ['阅读', '美食', '博物馆', '户外活动', '旅行', '电影', '烹饪'],
        'zh-Hant': ['閱讀', '美食', '博物館', '戶外活動', '旅行', '電影', '烹飪']
      }
    },
    features: [
      { icon: 'spa', title: { ko: '루프탑 스파', en: 'Rooftop spa', 'zh-Hans': '屋顶水疗', 'zh-Hant': '屋頂水療' },
        detail: { ko: '4~10월 운영 · 2박 이상 무료', en: 'Apr–Oct · free for 2+ nights', 'zh-Hans': '4–10月开放 · 连住2晚以上免费', 'zh-Hant': '4–10月開放 · 連住2晚以上免費' } },
      { icon: 'projector', title: { ko: '120인치 4K 빔프로젝터', en: '120" 4K projector', 'zh-Hans': '120英寸4K投影仪', 'zh-Hant': '120吋4K投影機' },
        detail: { ko: '넷플릭스 계정 제공', en: 'Netflix account provided', 'zh-Hans': '提供 Netflix 账号', 'zh-Hant': '提供 Netflix 帳號' } },
      { icon: 'yard', title: { ko: '프라이빗 마당', en: 'Private yard', 'zh-Hans': '私人庭院', 'zh-Hant': '私人庭院' },
        detail: { ko: '마당과 루프탑에서 별 보기', en: 'Stargazing from the yard and rooftop', 'zh-Hans': '在庭院和屋顶看星星', 'zh-Hant': '在庭院和屋頂看星星' } },
      { icon: 'woodwork', title: { ko: '목공 클래스', en: 'Woodworking class', 'zh-Hans': '木工课程', 'zh-Hant': '木工課程' },
        detail: { ko: '옆집 소제목공방 · 유료, 사전 예약', en: 'Studio next door · paid, book ahead', 'zh-Hans': '隔壁木工坊 · 付费，需预约', 'zh-Hant': '隔壁木工坊 · 付費，需預約' } },
      { icon: 'ev', title: { ko: '전기차 충전기 2대', en: '2 EV chargers', 'zh-Hans': '2个电动车充电桩', 'zh-Hant': '2座電動車充電樁' },
        detail: { ko: '2박 이상 · 밤 10시 이후 무료', en: 'Free after 10 pm for 2+ nights', 'zh-Hans': '连住2晚以上 · 晚上10点后免费', 'zh-Hant': '連住2晚以上 · 晚上10點後免費' } },
      { icon: 'parking', title: { ko: '무료 주차', en: 'Free parking', 'zh-Hans': '免费停车', 'zh-Hant': '免費停車' },
        detail: { ko: '건물 내 주차장', en: 'On the premises', 'zh-Hans': '院内停车场', 'zh-Hant': '院內停車場' } },
      { icon: 'wifi', title: { ko: '초고속 와이파이', en: 'Fast Wi-Fi', 'zh-Hans': '高速 Wi-Fi', 'zh-Hant': '高速 Wi-Fi' },
        detail: { ko: '250Mbps 이상', en: '250+ Mbps', 'zh-Hans': '250Mbps 以上', 'zh-Hant': '250Mbps 以上' } },
      { icon: 'kitchen', title: { ko: '주방', en: 'Kitchen', 'zh-Hans': '厨房', 'zh-Hant': '廚房' },
        detail: { ko: '조리도구 완비', en: 'Fully equipped', 'zh-Hans': '厨具齐全', 'zh-Hant': '廚具齊全' } }
    ],
    notes: [
      { ko: '실내·마당·루프탑 모두 금연', en: 'No smoking anywhere, including the yard and rooftop', 'zh-Hans': '室内、庭院、屋顶全面禁烟', 'zh-Hant': '室內、庭院、屋頂全面禁菸' },
      { ko: '생선구이·고기 굽기 등 냄새가 강한 요리 불가', en: 'No strong-smelling cooking (grilled fish, barbecue)', 'zh-Hans': '禁止烹饪气味浓烈的食物（烤鱼、烤肉等）', 'zh-Hant': '禁止烹調氣味濃烈的食物（烤魚、烤肉等）' },
      { ko: '반려동물 동반 불가', en: 'No pets', 'zh-Hans': '不可携带宠物', 'zh-Hant': '不可攜帶寵物' },
      { ko: '스파는 이용 하루 전까지 메시지로 요청', en: 'Request the spa by message at least 1 day ahead', 'zh-Hans': '水疗请至少提前一天发消息预约', 'zh-Hant': '水療請至少提前一天傳訊息預約' }
    ],
    /* For search engines; the same facts are told to guests in the questions below. */
    checkin: '16:00',
    checkout: '10:00',
    beds: [{ type: 'Queen', count: 1 }, { type: 'Super single', count: 2 }], // the same in both stays
    /* Frequently asked questions: shown on the page and given to search engines. Facts only. */
    faq: [
      { q: { ko: '함덕해수욕장과 공항에서 얼마나 걸리나요?', en: 'How far is it from Hamdeok Beach and the airport?', 'zh-Hans': '离咸德海水浴场和机场有多远？', 'zh-Hant': '離咸德海水浴場和機場有多遠？' },
        a: { ko: '함덕해수욕장까지 차로 약 5분, 제주국제공항에서는 차로 약 40분 걸려요. 해안도로와 제주올레길도 가까운 조용한 바닷가 마을이에요.', en: 'Hamdeok Beach is about 5 minutes by car, and Jeju International Airport about 40 minutes. It is a quiet seaside village near the coastal road and the Jeju Olle Trail.', 'zh-Hans': '到咸德海水浴场车程约5分钟，从济州国际机场车程约40分钟。这里是靠近海岸公路和济州偶来小路的安静海边村庄。', 'zh-Hant': '到咸德海水浴場車程約5分鐘，從濟州國際機場車程約40分鐘。這裡是靠近海岸公路和濟州偶來小路的安靜海邊村莊。' } },
      { q: { ko: '제주 동쪽 여행에서는 어디에 묵는 게 좋을까요?', en: 'Where should I stay in east Jeju?', 'zh-Hans': '去济州岛东部旅行，住在哪里比较好？', 'zh-Hant': '去濟州島東部旅行，住哪裡比較好？' },
        a: { ko: '함덕·조천은 제주 동쪽을 둘러보기 좋은 출발점이에요. 소제목스테이는 함덕해수욕장까지 차로 약 5분이라 바다와 동쪽 오름을 함께 다니기 좋아요. 하루 일정은 [제주 동쪽 2박 3일 코스](https://www.sozemokstay.com/guide/east-jeju-3-days/)를 참고해 주세요.', en: 'The Hamdeok and Jocheon area is a good base for east Jeju. Sozemok Stay is about 5 minutes by car from Hamdeok Beach, so you can easily combine the sea with the volcanic hills of the east. For a day-by-day plan, see our [East Jeju 3-day itinerary](https://www.sozemokstay.com/en/guide/east-jeju-3-days/).', 'zh-Hans': '咸德和朝天一带是游览济州岛东部的好据点。小济木民宿距咸德海水浴场车程约5分钟，看海和爬东部小火山都很方便。每日行程可参考[济州东部3天2夜行程](https://www.sozemokstay.com/zh-hans/guide/east-jeju-3-days/)。', 'zh-Hant': '咸德和朝天一帶是遊覽濟州島東部的好據點。小濟木民宿距咸德海水浴場車程約5分鐘，看海和爬東部小火山都很方便。每日行程可參考[濟州東部3天2夜行程](https://www.sozemokstay.com/zh-hant/guide/east-jeju-3-days/)。' } },
      { q: { ko: '제주올레길을 걷기 좋은 숙소인가요?', en: 'Is it a good place to stay for walking the Jeju Olle Trail?', 'zh-Hans': '适合走济州偶来小路时入住吗？', 'zh-Hant': '適合走濟州偶來小路時入住嗎？' },
        a: { ko: '네, 소제목스테이 #1과 소제목스테이 #2 모두 제주올레길 19코스까지 걸어서 1분이에요. 소제목스테이 #1에서는 넓은 창으로 올레길이 보여요. 19코스는 조천에서 김녕까지 약 19km이고 함덕해수욕장과 서우봉을 지나가요.', en: 'Yes. Sozemok Stay #1 and Sozemok Stay #2 are both a 1-minute walk from Jeju Olle Trail Route 19, and you can see the trail through the wide windows of Sozemok Stay #1. Route 19 runs about 19 km from Jocheon to Gimnyeong, passing Hamdeok Beach and Seoubong.', 'zh-Hans': '适合。从小济木民宿 #1 和小济木民宿 #2 步行1分钟即可到达济州偶来小路19号路线，在小济木民宿 #1 还能透过宽大的窗户看到这条小路。19号路线从朝天到金宁，全长约19公里，途经咸德海水浴场和犀牛峰。', 'zh-Hant': '適合。從小濟木民宿 #1 和小濟木民宿 #2 步行1分鐘即可到達濟州偶來小路19號路線，在小濟木民宿 #1 還能透過寬大的窗戶看到這條小路。19號路線從朝天到金寧，全長約19公里，途經咸德海水浴場和犀牛峰。' } },
      { q: { ko: '소제목스테이 주소는 어디인가요?', en: 'What is the address of Sozemok Stay?', 'zh-Hans': '小济木民宿的地址是什么？', 'zh-Hant': '小濟木民宿的地址是什麼？' },
        a: { ko: '숙소인 소제목스테이 #1과 소제목스테이 #2의 주소는 제주특별자치도 제주시 조천읍 조흥길 87-43이에요. 조흥길 87-41은 바로 옆 소제목공방(목공 작업실)의 주소이니, 숙소를 찾아오실 때는 87-43으로 와 주세요.', en: 'Sozemok Stay #1 and Sozemok Stay #2 are at 87-43 Joheung-gil, Jocheon-eup, Jeju-si, Jeju-do, Korea. 87-41 Joheung-gil is the woodworking studio next door (Sozemok Studio), so please use 87-43 to find the stay.', 'zh-Hans': '小济木民宿 #1 和小济木民宿 #2 的地址是济州市朝天邑朝兴路87-43号（제주시 조천읍 조흥길 87-43）。87-41号是隔壁小济木木工坊的地址，前往民宿时请使用87-43号。', 'zh-Hant': '小濟木民宿 #1 和小濟木民宿 #2 的地址是濟州市朝天邑朝興路87-43號（제주시 조천읍 조흥길 87-43）。87-41號是隔壁小濟木木工坊的地址，前往民宿時請使用87-43號。' } },
      { q: { ko: '독채 숙소인가요? 몇 명까지 묵을 수 있나요?', en: 'Is it a private house, and how many guests can stay?', 'zh-Hans': '是包栋民宿吗？最多可以住几个人？', 'zh-Hant': '是包棟民宿嗎？最多可以住幾個人？' },
        a: { ko: '네, 소제목스테이 #1과 소제목스테이 #2는 각각 최대 4명이 머무는 독채예요. 침실 2개, 침대 3개, 욕실 2개가 있어 가족이나 친구끼리 지내기 좋아요.', en: 'Yes. Sozemok Stay #1 and Sozemok Stay #2 are each a private home for up to 4 guests, with 2 bedrooms, 3 beds and 2 bathrooms: ideal for a family or a group of friends.', 'zh-Hans': '是的，小济木民宿 #1 和小济木民宿 #2 都是包栋入住的独栋民宿，每栋最多可住4人，各有2间卧室、3张床和2间卫生间，适合家庭或朋友入住。', 'zh-Hant': '是的，小濟木民宿 #1 和小濟木民宿 #2 都是包棟入住的獨棟民宿，每棟最多可住4人，各有2間臥室、3張床和2間衛浴，適合家庭或朋友入住。' } },
      { q: { ko: '체크인과 체크아웃은 몇 시인가요?', en: 'What time are check-in and check-out?', 'zh-Hans': '入住和退房时间是几点？', 'zh-Hant': '入住和退房時間是幾點？' },
        a: { ko: '체크인은 오후 4시, 체크아웃은 오전 10시예요. 얼리 체크인과 레이트 체크아웃은 숙소 상황에 따라 무료로 제공이 가능하니 미리 문의해 주세요.', en: 'Check-in is at 4 pm and check-out is at 10 am. Early check-in and late check-out may be offered free of charge, depending on availability, so please ask us in advance.', 'zh-Hans': '入住时间为下午4点，退房时间为上午10点。视民宿当天情况，可免费提早入住或延迟退房，请提前咨询。', 'zh-Hant': '入住時間為下午4點，退房時間為上午10點。視民宿當天情況，可免費提早入住或延後退房，請提前詢問。' } },
      { q: { ko: '층별 구조는 어떻게 되어 있나요?', en: 'What is on each floor?', 'zh-Hans': '各楼层是怎样的布局？', 'zh-Hant': '各樓層是怎樣的格局？' },
        a: { ko: '1층에는 120인치 4K 빔프로젝터로 영화를 볼 수 있는 거실과 주방, 욕실이 있어요. 2층에는 서로 분리된 침실 2개와 욕실이 있고, 루프탑에는 4월부터 10월까지 운영하는 야외 스파가 있어요. 스파는 2박 이상 머무시면 무료예요.', en: 'The 1st (ground) floor has a living room with a 120-inch 4K projector for movies, a kitchen and a bathroom. The 2nd floor has 2 separate bedrooms and another bathroom. The rooftop has an outdoor spa, open from April to October and free for stays of 2 nights or more.', 'zh-Hans': '1楼有可用120英寸4K投影仪看电影的客厅、厨房和卫生间。2楼有2间彼此独立的卧室和1间卫生间。屋顶设有户外水疗，4月至10月开放，连住2晚以上免费。', 'zh-Hant': '1樓有可用120吋4K投影機看電影的客廳、廚房和衛浴。2樓有2間彼此獨立的臥室和1間衛浴。屋頂設有戶外水療，4月至10月開放，連住2晚以上免費。' } },
      { q: { ko: '침실과 침대는 어떻게 되어 있나요?', en: 'What are the bedrooms and beds like?', 'zh-Hans': '卧室和床是怎样安排的？', 'zh-Hant': '臥室和床是怎樣安排的？' },
        a: { ko: '소제목스테이 #1과 소제목스테이 #2 모두 침실 2개가 서로 떨어져 있어요. 침실 1에는 퀸 침대 1개, 침실 2에는 슈퍼싱글 침대 2개가 있고, 욕실도 2개라 여럿이 써도 편해요.', en: 'In both Sozemok Stay #1 and Sozemok Stay #2, the 2 bedrooms are separate from each other. Bedroom 1 has 1 queen bed and bedroom 2 has 2 super single beds. With 2 bathrooms, it is comfortable for a group.', 'zh-Hans': '小济木民宿 #1 和小济木民宿 #2 的2间卧室都彼此独立。卧室1有1张大床（Queen），卧室2有2张加大单人床（Super Single）。另有2间卫生间，多人入住也很方便。', 'zh-Hant': '小濟木民宿 #1 和小濟木民宿 #2 的2間臥室都彼此獨立。臥室1有1張雙人加大床（Queen），臥室2有2張加大單人床（Super Single）。另有2間衛浴，多人入住也很方便。' } },
      { q: { ko: '아이나 부모님과 함께 머물기 좋은가요?', en: 'Is it a good stay for families with kids or parents?', 'zh-Hans': '适合亲子住宿，或带父母入住吗？', 'zh-Hant': '適合親子住宿，或帶父母入住嗎？' },
        a: { ko: '네, 가족 여행이나 부모님과 함께하는 여행에 잘 맞아요. 침실 2개가 나뉘어 있고 욕실이 2개라 세대가 함께 지내기 편하고, 아기 의자도 준비해 드려요. 침실은 2층에 있어 계단을 이용하셔야 해요.', en: 'Yes, it suits family trips and trips with your parents. Two separate bedrooms and 2 bathrooms give everyone their own space, and we provide a high chair. Please note that the bedrooms are upstairs on the 2nd floor.', 'zh-Hans': '适合，无论是亲子旅行还是陪父母出游。2间卧室彼此独立，并有2间卫生间，几代人同住也很舒适，我们还提供儿童餐椅。请注意，卧室在2楼，需要走楼梯。', 'zh-Hant': '適合，無論是親子旅行還是陪父母出遊。2間臥室彼此獨立，並有2間衛浴，幾代人同住也很舒適，我們還提供兒童餐椅。請注意，臥室在2樓，需要走樓梯。' } },
      { q: { ko: '8명 대가족이나 두 가족이 함께 묵을 수 있나요?', en: 'Can a group of 8 or two families stay together?', 'zh-Hans': '8人大家庭或两家人可以一起入住吗？', 'zh-Hant': '8人大家庭或兩家人可以一起入住嗎？' },
        a: { ko: '네, 소제목스테이 #1과 소제목스테이 #2를 동시에 예약하시면 최대 8명이 함께 머물 수 있어요. 두 숙소는 같은 곳에 있고, 에어비앤비에서 각각 예약해 주세요.', en: 'Yes. Book Sozemok Stay #1 and Sozemok Stay #2 for the same dates and up to 8 people can stay together. The two homes are in the same place; please book each one on Airbnb.', 'zh-Hans': '可以。同时预订小济木民宿 #1 和小济木民宿 #2，最多8人可以一起入住。两栋位于同一处，请在爱彼迎分别预订。', 'zh-Hant': '可以。同時預訂小濟木民宿 #1 和小濟木民宿 #2，最多8人可以一起入住。兩棟位於同一處，請在 Airbnb 分別預訂。' } },
      { q: { ko: '숙소에서 세탁할 수 있나요?', en: 'Can I do laundry at the stay?', 'zh-Hans': '民宿里可以洗衣服吗？', 'zh-Hant': '民宿裡可以洗衣服嗎？' },
        a: { ko: '네, 세탁기와 빨래를 널 수 있는 건조대가 있어요.', en: 'Yes, there is a washing machine and a drying rack for hanging your laundry.', 'zh-Hans': '可以，民宿备有洗衣机和晾衣架。', 'zh-Hant': '可以，民宿備有洗衣機和曬衣架。' } },
      { q: { ko: '렌터카 없이도 갈 수 있나요?', en: 'Can I stay without a rental car?', 'zh-Hans': '不自驾也可以入住吗？', 'zh-Hant': '不自駕也可以入住嗎？' },
        a: { ko: '네, 카카오택시나 우버 택시를 불러 이동하실 수 있어요. 다만 제주 곳곳을 둘러보시려면 렌터카를 추천해요. 숙소 주차는 무료예요.', en: 'Yes, you can get around with Kakao T or Uber taxis. We do recommend a rental car if you want to explore Jeju, and parking here is free.', 'zh-Hans': '可以，您可以用 Kakao T 或 Uber 叫出租车出行。不过，如果想游览济州岛各地，我们建议租车自驾，民宿可免费停车。', 'zh-Hant': '可以，您可以用 Kakao T 或 Uber 叫計程車。不過，如果想遊覽濟州島各地，我們建議租車自駕，民宿可免費停車。' } },
      { q: { ko: '루프탑 스파는 언제 이용할 수 있나요?', en: 'When can I use the rooftop spa?', 'zh-Hans': '屋顶水疗什么时候可以使用？', 'zh-Hant': '屋頂水療什麼時候可以使用？' },
        a: { ko: '루프탑 스파는 4월부터 10월까지 운영하고, 2박 이상 머무시면 무료예요. 이용 하루 전까지 메시지로 요청해 주세요.', en: 'The rooftop spa runs from April to October and is free for stays of 2 nights or more. Please request it by message at least 1 day ahead.', 'zh-Hans': '屋顶水疗于4月至10月开放，连住2晚以上免费。请至少提前一天发消息预约。', 'zh-Hant': '屋頂水療於4月至10月開放，連住2晚以上免費。請至少提前一天傳訊息預約。' } },
      { q: { ko: '목공예 체험은 어떻게 할 수 있나요?', en: 'How do I join the woodworking class?', 'zh-Hans': '怎样参加木工体验？', 'zh-Hant': '怎樣參加木工體驗？' },
        a: { ko: '숙소 바로 옆 소제목공방(@sozemok)에서 \'일상다반 목공예 클래스\'를 운영해요. 유료이며 사전 예약이 필요하니 카카오톡 채널로 문의해 주세요.', en: 'Sozemok Studio (@sozemok), right next to the house, runs the "Ilsang Daban" everyday woodcraft class. It is paid and needs booking ahead, so please ask us on the KakaoTalk channel.', 'zh-Hans': '民宿旁边的小济木木工坊（@sozemok）开设“日常茶饭木工课”。课程收费，需要提前预约，请通过 KakaoTalk 频道咨询。', 'zh-Hant': '民宿旁邊的小濟木木工坊（@sozemok）開設「日常茶飯木工課」。課程收費，需要提前預約，請透過 KakaoTalk 頻道諮詢。' } },
      { q: { ko: '주차와 전기차 충전이 되나요?', en: 'Is there parking and EV charging?', 'zh-Hans': '可以停车和给电动车充电吗？', 'zh-Hant': '可以停車和幫電動車充電嗎？' },
        a: { ko: '건물 안 주차장에 무료로 주차할 수 있어요. 전기차 충전기도 2대 있고, 2박 이상 머무시면 밤 10시 이후 무료로 충전할 수 있어요.', en: 'Yes. Parking on the premises is free, and there are 2 EV chargers, free to use after 10 pm for stays of 2 nights or more.', 'zh-Hans': '可以。院内停车场可免费停车，另有2个电动车充电桩，连住2晚以上时晚上10点后可免费充电。', 'zh-Hant': '可以。院內停車場可免費停車，另有2座電動車充電樁，連住2晚以上時晚上10點後可免費充電。' } },
      { q: { ko: '반려동물과 함께 가거나 흡연할 수 있나요?', en: 'Are pets or smoking allowed?', 'zh-Hans': '可以带宠物或吸烟吗？', 'zh-Hant': '可以帶寵物或吸菸嗎？' },
        a: { ko: '반려동물은 함께할 수 없고, 실내와 마당, 루프탑 모두 금연이에요.', en: 'No. Pets are not allowed, and smoking is not allowed anywhere, including the yard and rooftop.', 'zh-Hans': '不可以。不可携带宠物，室内、庭院和屋顶全面禁烟。', 'zh-Hant': '不可以。不可攜帶寵物，室內、庭院和屋頂全面禁菸。' } },
      { q: { ko: '예약과 문의는 어떻게 하나요?', en: 'How do I book or ask a question?', 'zh-Hans': '怎样预订或咨询？', 'zh-Hant': '怎樣預訂或諮詢？' },
        a: { ko: '예약은 에어비앤비에서 숙소별로 할 수 있어요. [소제목스테이 #1 예약 페이지](https://www.airbnb.com/rooms/663234591122607413), [소제목스테이 #2 예약 페이지](https://www.airbnb.com/rooms/663340773809645952). 짧은 주소는 소제목스테이 #1 [www.airbnb.com/h/sozemok1](https://www.airbnb.com/h/sozemok1), 소제목스테이 #2 [www.airbnb.com/h/sozemok2](https://www.airbnb.com/h/sozemok2)예요. 궁금한 점은 카카오톡 채널이나 에어비앤비 메시지로 편하게 물어보세요. 영어로도 소통할 수 있어요.', en: 'Each home has its own Airbnb page: [Book Sozemok Stay #1](https://www.airbnb.com/rooms/663234591122607413) and [Book Sozemok Stay #2](https://www.airbnb.com/rooms/663340773809645952). Short addresses: Sozemok Stay #1 [www.airbnb.com/h/sozemok1](https://www.airbnb.com/h/sozemok1), Sozemok Stay #2 [www.airbnb.com/h/sozemok2](https://www.airbnb.com/h/sozemok2). For questions, message us on the KakaoTalk channel or through Airbnb. We speak English too.', 'zh-Hans': '请在爱彼迎（Airbnb）分别预订：[小济木民宿 #1 预订页面](https://www.airbnb.com/rooms/663234591122607413)、[小济木民宿 #2 预订页面](https://www.airbnb.com/rooms/663340773809645952)。短网址：小济木民宿 #1 [www.airbnb.com/h/sozemok1](https://www.airbnb.com/h/sozemok1)，小济木民宿 #2 [www.airbnb.com/h/sozemok2](https://www.airbnb.com/h/sozemok2)。如有疑问，欢迎通过 KakaoTalk 频道或 Airbnb 消息联系我们，也可以用英语沟通。', 'zh-Hant': '請在 Airbnb 分別預訂：[小濟木民宿 #1 預訂頁面](https://www.airbnb.com/rooms/663234591122607413)、[小濟木民宿 #2 預訂頁面](https://www.airbnb.com/rooms/663340773809645952)。短網址：小濟木民宿 #1 [www.airbnb.com/h/sozemok1](https://www.airbnb.com/h/sozemok1)，小濟木民宿 #2 [www.airbnb.com/h/sozemok2](https://www.airbnb.com/h/sozemok2)。如有疑問，歡迎透過 KakaoTalk 頻道或 Airbnb 訊息聯絡我們，也可以用英語溝通。' } }
    ],
    location: {
      label: '소제목스테이',
      query: '제주 함덕 소제목스테이',
      address: '제주특별자치도 제주시 조천읍 조흥길 87-43', // exact address; empty = show Airbnb's approximate point below
      addressEn: '87-43 Joheung-gil, Jocheon-eup, Jeju-si, Jeju-do, Korea',
      lat: 33.5452,
      lng: 126.6428,
      area: { ko: '제주 함덕', en: 'Hamdeok, Jeju', 'zh-Hans': '济州 咸德', 'zh-Hant': '濟州 咸德' },
      nearby: [
        { icon: 'car', text: { ko: '함덕해수욕장 · 차로 약 5분', en: 'Hamdeok Beach · about 5 min by car', 'zh-Hans': '咸德海水浴场 · 车程约5分钟', 'zh-Hant': '咸德海水浴場 · 車程約5分鐘' } },
        { icon: 'plane', text: { ko: '제주국제공항 · 차로 약 40분', en: 'Jeju International Airport · about 40 min by car', 'zh-Hans': '济州国际机场 · 车程约40分钟', 'zh-Hant': '濟州國際機場 · 車程約40分鐘' } },
        { icon: 'ocean', text: { ko: '제주올레길 19코스 도보 1분 · 해안도로 근처', en: '1-minute walk to Jeju Olle Trail Route 19, near the coastal road', 'zh-Hans': '步行1分钟到济州偶来小路19号路线，靠近海岸公路', 'zh-Hant': '步行1分鐘到濟州偶來小路19號路線，靠近海岸公路' } },
        { icon: 'walk', text: { ko: '조용한 바닷가 시골 마을', en: 'A quiet seaside village', 'zh-Hans': '安静的海边村庄', 'zh-Hant': '安靜的海邊村莊' } }
      ]
    }
  };

  var STAYS = [
    {
      id: 'sozemok-1',
      name: 'sozemok #1',
      number: 1,
      airbnbUrl: 'https://www.airbnb.co.kr/h/sozemok1',
      shortUrl: 'https://www.airbnb.com/h/sozemok1',
      roomId: '663234591122607413',
      topPercent: 5,
      specs: { guests: 4, bedrooms: 2, beds: 3, baths: 2 },
      photos: photos([
        'b1bb36fb-c862-436f-a6d0-b0fe6ee4c7f7.jpg',
        '7dae3e5d-63d4-4137-91e2-c662c07e7974.jpg',
        '05e8b6ff-416b-41e3-8d38-572d26c9c71f.jpg',
        'hosting/Hosting-663234591122607413/original/77618018-57ad-41e8-84dc-3da476cfafd8.jpeg',
        'miso/Hosting-663234591122607413/original/d060020d-ac4f-4284-a37a-ee784f974ee2.jpeg'
      ]),
      theme: {
        ko: '넓은 창에 올레길을 담아둔 소제목스테이 #1',
        en: 'Sozemok Stay #1: Olle Trail views through wide windows',
        'zh-Hans': '把偶来小路装进宽大窗景的小济木民宿 #1',
        'zh-Hant': '把偶來小路裝進寬大窗景的小濟木民宿 #1'
      },
      summary: {
        ko: '제주올레길 19코스가 보이는 정원 뷰와 바다 뷰, 올레길까지 걸어서 1분. 침실 2개·욕실 2개의 2층 독채에 루프탑까지, 가족이나 친구 4명이 머물기 좋아요.',
        en: 'Garden and sea views, with Jeju Olle Trail Route 19 in sight and a 1-minute walk away. A private two-storey home with a rooftop, 2 bedrooms and 2 baths, made for a family with kids or 4 friends.',
        'zh-Hans': '庭院景观与海景，窗外可见济州偶来小路19号路线，步行仅1分钟。两层独栋加屋顶露台，2间卧室、2间卫生间，适合亲子家庭或4位朋友包栋入住。',
        'zh-Hant': '庭院景觀與海景，窗外可見濟州偶來小路19號路線，步行僅1分鐘。兩層獨棟加屋頂露台，2間臥室、2間衛浴，適合親子家庭或4位朋友包棟入住。'
      },
    },
    {
      id: 'sozemok-2',
      name: 'sozemok #2',
      number: 2,
      airbnbUrl: 'https://www.airbnb.co.kr/h/sozemok2',
      shortUrl: 'https://www.airbnb.com/h/sozemok2',
      roomId: '663340773809645952',
      topPercent: 5,
      specs: { guests: 4, bedrooms: 2, beds: 3, baths: 2 },
      photos: photos([
        '6fccc2f1-0fd5-48c5-9c6a-14ac2ab2dfcc.jpg',
        'miso/Hosting-663340773809645952/original/62991c5b-f3cd-4be7-884a-0c9b8b509074.jpeg',
        'c5ab1e5f-5064-4741-8ecc-5271bc6fb8e0.jpg',
        'hosting/Hosting-663340773809645952/original/07b66521-ca7e-4787-bcf5-680a27e434f6.jpeg'
      ]),
      theme: {
        ko: '집안 가득 작은 곶자왈을 담아둔 소제목스테이 #2',
        en: 'Sozemok Stay #2: a little Gotjawal forest that fills the home',
        'zh-Hans': '把一小片Gotjawal森林装满家中的小济木民宿 #2',
        'zh-Hant': '把一小片Gotjawal森林裝滿家中的小濟木民宿 #2'
      },
      summary: {
        ko: '산 뷰와 바다 뷰, 제주올레길 19코스까지 걸어서 1분. 침실 2개·욕실 2개의 2층 독채에 루프탑까지. 소제목스테이 #1과 같은 곳에 있어 두 가족이 함께 머물기도 좋아요.',
        en: 'Mountain and sea views, a 1-minute walk from Jeju Olle Trail Route 19. A private two-storey home with a rooftop, 2 bedrooms and 2 baths. It shares a location with Sozemok Stay #1, so two families can stay together.',
        'zh-Hans': '山景与海景，步行1分钟到济州偶来小路19号路线。两层独栋加屋顶露台，2间卧室、2间卫生间。与小济木民宿 #1 位于同一处，两家人也可以一起入住。',
        'zh-Hant': '山景與海景，步行1分鐘到濟州偶來小路19號路線。兩層獨棟加屋頂露台，2間臥室、2間衛浴。與小濟木民宿 #1 位於同一處，兩家人也可以一起入住。'
      },
    }
  ];

  var api = { SITE: SITE, STAYS: STAYS };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SozemokData = api;
})(this);
