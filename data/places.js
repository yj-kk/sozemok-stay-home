/*
 * The host's own recommendations around Sozemok Stay, shown on the guide pages (/guide/ and so on).
 * Used only at build time. No prices, opening hours or phone numbers: the map links have those.
 *
 * minutes: rough travel time from the stay. tag: local | hot | value. featured: also shown on the home page.
 * name / text: [ko, en, zh-Hans, zh-Hant]; a missing Chinese name falls back to the English one.
 * photo: { file in img/places, alt: [ko, en, zh-Hans, zh-Hant] } optional; only photos the host took or may use.
 * map: search words for the map links, when the Korean name alone is not enough.
 * search: { google / kakao / naver } search words for one map only, when it lists the place under another name.
 *         { embed } search words for the map shown in the page, when Google finds several spots for the usual words.
 */
'use strict';

const LANG_ORDER = ['ko', 'en', 'zh-Hans', 'zh-Hant'];

/* Shown as "last checked" on the page and in the sitemap. Update it when the list changes. */
const GUIDE_UPDATED = '2026-12-29';

const AREAS = {
  jocheon: ['조천·함덕', 'Jocheon · Hamdeok', '朝天·咸德', '朝天·咸德'],
  bukchon: ['북촌', 'Bukchon', '北村', '北村'],
  dongbok: ['동복', 'Dongbok', '东福', '東福'],
  gimnyeong: ['김녕', 'Gimnyeong', '金宁', '金寧'],
  samyang: ['삼양', 'Samyang', '三阳', '三陽'],
  jejusi: ['제주시', 'Jeju City', '济州市', '濟州市'],
  gujwa: ['구좌', 'Gujwa', '旧左', '舊左'],
  gyorae: ['교래', 'Gyorae', '桥来', '橋來'],
  seongsan: ['성산', 'Seongsan', '城山', '城山'],
  pyoseon: ['표선', 'Pyoseon', '表善', '表善'],
  seogwipo: ['서귀포', 'Seogwipo', '西归浦', '西歸浦'],
  daejeong: ['대정', 'Daejeong', '大静', '大靜'],
  hangyeong: ['한경', 'Hangyeong', '翰京', '翰京']
};

const FOOD = [
  { area: 'jocheon', minutes: 1, tag: 'local', featured: true, address: '제주시 조천읍 조천북6길 62',
    photo: { file: 'hamdeok-golmok.jpg', alt: ['함덕골목의 해장국', 'Hangover soup at Hamdeok Golmok', 'Hamdeok Golmok 的醒酒汤', 'Hamdeok Golmok 的醒酒湯'] },
    name: ['함덕골목', 'Hamdeok Golmok'],
    text: ['소제목스테이에서 1분 거리의 해장국 맛집. 줄 서서 먹는 곳이에요.', 'Hangover soup one minute from Sozemok Stay. Locals line up for it.', '距小济木民宿1分钟的醒酒汤名店，常常要排队。', '距小濟木民宿1分鐘的醒酒湯名店，常常要排隊。'] },
  { area: 'jocheon', minutes: 4, tag: 'local', address: '제주시 조천읍 조천북1길 35-6',
    name: ['조천수산', 'Jocheon Susan'],
    text: ['조천 포구 앞 포장 전문 횟집. 자연산은 어선에서 바로 가져와요.', 'Takeaway raw fish by Jocheon Port. Wild catch comes straight off the boats.', '朝天码头前的外带生鱼片店，野生海鲜直接来自渔船。', '朝天碼頭前的外帶生魚片店，野生海鮮直接來自漁船。'] },
  { area: 'jocheon', minutes: 5, tag: 'hot', featured: true, address: '제주시 조천읍 조함해안로 356',
    photo: { file: 'mooger-burger.jpg', alt: ['무거버거의 수제버거', 'A burger at Mooger Burger', 'Mooger Burger 的手工汉堡', 'Mooger Burger 的手工漢堡'] },
    name: ['무거버거', 'Mooger Burger'],
    text: ['바다가 보이는 수제버거집. 마늘·당근·시금치버거가 있고, 넷플릭스 「먹보와 털보」에도 나왔어요.', 'Burgers with a sea view: garlic, carrot or spinach. Featured in Netflix’s “The Hungry and the Hairy”.', '海景手工汉堡店，有大蒜、胡萝卜和菠菜汉堡，也曾在 Netflix 节目中出现。', '海景手工漢堡店，有大蒜、胡蘿蔔和菠菜漢堡，也曾在 Netflix 節目中出現。'] },
  { area: 'jocheon', minutes: 5, tag: 'local', featured: true, address: '제주시 조천읍 함덕5길 36',
    photo: { file: 'jomnyeo-haenyeochon.jpg', alt: ['좀녀해녀촌의 물회', 'Cold raw seafood soup (mulhoe) at Jomnyeo Haenyeochon', 'Jomnyeo Haenyeochon 的冷拌生鲜汤（물회）', 'Jomnyeo Haenyeochon 的冷拌生鮮湯（물회）'] },
    name: ['좀녀해녀촌', 'Jomnyeo Haenyeochon'],
    text: ['함덕해수욕장 근처 어촌계 직영 식당. 바다를 보며 해녀한상을 3~4명이 나눠 먹기 좋고, 날것이 부담되면 익혀 달라고 하세요.', 'Run by the fishing village near Hamdeok Beach. The haenyeo (women divers’) set suits 3–4 people with a sea view; ask them to cook the seafood if you don’t eat it raw.', '咸德海水浴场附近由渔村直营的餐厅。海女套餐适合3~4人边看海边分享，不吃生食可请店家煮熟。', '咸德海水浴場附近由漁村直營的餐廳。海女套餐適合3~4人邊看海邊分享，不吃生食可請店家煮熟。'] },
  { area: 'jocheon', minutes: 5, tag: 'value', address: '제주시 조천읍 조함해안로 526', search: { kakao: '제주 함덕 루스트플레이스' },
    name: ['루스트플레이스 함덕점', 'Roost Place Hamdeok'],
    text: ['함덕해수욕장과 서우봉이 보이는 가성비 좋은 패밀리 레스토랑. 해 지기 직전이 가장 예뻐요.', 'Good-value family restaurant overlooking Hamdeok Beach and Seoubong. Best just before sunset.', '可眺望咸德海水浴场和犀牛峰的高性价比家庭餐厅，日落前最美。', '可眺望咸德海水浴場和犀牛峰的高CP值家庭餐廳，日落前最美。'] },
  { area: 'jocheon', minutes: 6, tag: 'local', address: '제주시 조천읍 신북로 489',
    name: ['회춘', 'Hoechun'],
    text: ['옛 구옥의 분위기가 남아 있는 깔끔한 한정식집이에요.', 'A neat Korean set-meal restaurant in an old local house.', '保留老屋韵味的清爽韩定食餐厅。', '保留老屋韻味的清爽韓定食餐廳。'] },
  { area: 'jocheon', minutes: 7, tag: 'local', address: '제주시 조천읍 함대로 57',
    photo: { file: 'hamdeok-chollae-bapsang.jpg', alt: ['함덕촐래밥상의 각재기국', 'Horse mackerel soup at Hamdeok Chollae Bapsang', 'Hamdeok Chollae Bapsang 的竹荚鱼汤', 'Hamdeok Chollae Bapsang 的竹筴魚湯'] },
    name: ['함덕촐래밥상', 'Hamdeok Chollae Bapsang'],
    text: ['맛과 가성비를 모두 잡은 제주 로컬 식당. 각재기국에 고등어구이와 제육볶음이 함께 나오고, 멜튀김은 별미예요.', 'Tasty, good-value Jeju home cooking: horse mackerel soup with grilled mackerel and spicy pork. Try the fried anchovies.', '美味又实惠的济州本地餐厅：竹荚鱼汤配烤青花鱼和辣炒猪肉，炸鳀鱼也值得一试。', '美味又實惠的濟州在地餐廳：竹筴魚湯配烤鯖魚和辣炒豬肉，炸鯷魚也值得一試。'] },
  { area: 'jocheon', minutes: 8, tag: 'hot', address: '제주시 조천읍 함덕로 40',
    name: ['숙성도 함덕점', 'Sukseongdo Hamdeok'],
    text: ['함덕해수욕장 앞 숙성 흑돼지 맛집. 기다리는 손님이 많아 예약을 추천해요.', 'Aged black pork by Hamdeok Beach. It gets busy, so book ahead.', '咸德海水浴场前的熟成黑猪肉名店，人气很高，建议提前预约。', '咸德海水浴場前的熟成黑豬肉名店，人氣很高，建議提前預約。'] },
  { area: 'jocheon', minutes: 8, tag: 'local', address: '제주시 조천읍 함덕14길 3', search: { kakao: '제주 표선제주닭집', embed: '제주시 조천읍 함덕14길 3' },
    name: ['표선제주닭집 함덕점', 'Pyoseon Jeju Dakjip Hamdeok'],
    text: ['함덕해수욕장 근처 치킨집. 시장치킨은 양이 넉넉해요.', 'Fried chicken near Hamdeok Beach. The market-style chicken is a generous portion.', '咸德海水浴场附近的炸鸡店，市场炸鸡分量十足。', '咸德海水浴場附近的炸雞店，市場炸雞份量十足。'] },
  { area: 'jocheon', minutes: 8, tag: 'local', address: '제주시 조천읍 신북로 544',
    name: ['김여사네김밥', 'Kim Yeosane Gimbap'],
    text: ['딱히 먹고 싶은 게 떠오르지 않을 때 좋은 가성비 최고 김밥집이에요.', 'The best-value gimbap for when you can’t decide what to eat.', '不知道吃什么时的好选择，性价比极高的紫菜包饭店。', '不知道吃什麼時的好選擇，CP值極高的紫菜飯捲店。'] },
  { area: 'jocheon', minutes: 10, tag: 'local', address: '제주시 조천읍 함덕로 14',
    name: ['산방식당 함덕점', 'Sanbang Sikdang Hamdeok'],
    text: ['제주에서 시작한 밀면 전문점. 물밀면과 비빔밀면이 있어요.', 'Jeju’s own wheat noodle chain: cold noodles in broth or with spicy sauce.', '济州本地的小麦冷面专门店，有汤冷面和拌冷面。', '濟州在地的小麥冷麵專門店，有湯冷麵和拌冷麵。'] },
  { area: 'dongbok', minutes: 15, tag: 'local', address: '제주시 구좌읍 동복로 57-10', search: { google: '제주 동복로57 게장정식' },
    photo: { file: 'dongbok-ro-57.jpg', alt: ['동복로57의 동복정식 상차림', 'The Dongbok set at Dongbok-ro 57', 'Dongbok-ro 57 的东福定食', 'Dongbok-ro 57 的東福定食'] },
    name: ['동복로57', 'Dongbok-ro 57'],
    text: ['우럭튀김과 깔끔한 반찬, 보말미역국이 나오는 동복정식이 맛있어요.', 'The Dongbok set is great: fried rockfish, neat side dishes and seaweed soup with sea snails.', '东福定食很好吃，有炸平鲉鱼、清爽小菜和海螺海带汤。', '東福定食很好吃，有炸平鮋魚、清爽小菜和海螺海帶湯。'] },
  { area: 'dongbok', minutes: 15, tag: 'hot', address: '제주시 구좌읍 구좌해안로 64',
    photo: { file: 'gommak-sikdang.jpg', alt: ['곰막식당의 회국수', 'Raw-fish noodles at Gommak Sikdang', 'Gommak Sikdang 的生鱼片拌面', 'Gommak Sikdang 的生魚片拌麵'] },
    name: ['곰막식당', 'Gommak Sikdang'],
    text: ['동복해안도로 옆 회국수 맛집. 석양이 멋져요.', 'Raw-fish noodles beside the Dongbok coastal road, with a lovely sunset.', '东福海岸公路旁的生鱼片拌面名店，夕阳很美。', '東福海岸公路旁的生魚片拌麵名店，夕陽很美。'] },
  { area: 'samyang', minutes: 15, tag: 'local', address: '제주시 선사로8길 22',
    name: ['다가미 삼양점', 'Dagami Samyang'],
    text: ['제주 3대 김밥으로 꼽히는 곳. 야채가 듬뿍 든 큼직한 김밥이에요.', 'Counted among Jeju’s top three gimbap shops. Big rolls packed with vegetables.', '被称为济州三大紫菜包饭之一，蔬菜满满、个头很大。', '被稱為濟州三大紫菜飯捲之一，蔬菜滿滿、個頭很大。'] },
  { area: 'jejusi', minutes: 18, tag: 'hot', address: '제주시 동회천1길 23',
    name: ['맥파이 브루어리', 'Magpie Brewing Co.'],
    text: ['양조장에서 직접 만든 신선한 수제 맥주와 피자. 날씨 좋은 날엔 야외 자리를 추천해요.', 'Fresh craft beer made on site, with pizza. Sit outside when the weather is good.', '酒厂自酿的新鲜精酿啤酒配披萨，天气好时推荐户外座位。', '酒廠自釀的新鮮精釀啤酒配披薩，天氣好時推薦戶外座位。'] },
  { area: 'jejusi', minutes: 20, tag: 'local', address: '제주시 중산간동로 188-6',
    name: ['새미언덕', 'Saemi Eondeok'],
    text: ['깔끔한 생선구이 정식집. 후식으로 제주 전통 발효 음료 쉰다리가 나와요.', 'Neat grilled-fish set meals, finished with swindari, Jeju’s traditional fermented drink.', '清爽的烤鱼定食，餐后有济州传统发酵饮料“쉰다리”。', '清爽的烤魚定食，餐後有濟州傳統發酵飲料「쉰다리」。'] },
  { area: 'jejusi', minutes: 20, tag: 'local', address: '제주시 번영로 540',
    name: ['봉자커피', 'Bongja Coffee'],
    text: ['식당에 들르기 애매할 때, 이동하면서 먹기 좋은 흑돼지김밥을 추천해요.', 'Pick up black pork gimbap here when you’d rather eat on the road.', '不方便进餐厅时，推荐边走边吃的黑猪肉紫菜包饭。', '不方便進餐廳時，推薦邊走邊吃的黑豬肉紫菜飯捲。'] },
  { area: 'gimnyeong', minutes: 24, tag: 'hot', address: '제주시 구좌읍 김녕로21길 23',
    name: ['까망도그', 'Kkamang Dog'],
    text: ['문어나 소시지가 든 까만 핫도그를 사서 김녕 바닷가에 앉아 먹어 보세요. 은근히 든든해요.', 'Grab a black corn dog (octopus or sausage) and eat it by Gimnyeong’s sea. Surprisingly filling.', '买一根黑色热狗（章鱼或香肠），坐在金宁海边吃，意外地管饱。', '買一根黑色熱狗（章魚或香腸），坐在金寧海邊吃，意外地有飽足感。'] },
  { area: 'pyoseon', minutes: 50, tag: 'local', address: '서귀포시 표선면 민속해안로 73',
    name: ['광어다', 'Gwangeoda'],
    text: ['바다가 보이는 곳. 바로 튀겨 나오는 광어탕수어가 별미라 근처를 지날 때 들러 볼 만해요.', 'Sea views and freshly fried sweet-and-sour flounder. Worth a stop if you’re nearby.', '海景餐厅，现炸的糖醋比目鱼很特别，路过附近时值得一去。', '海景餐廳，現炸的糖醋比目魚很特別，路過附近時值得一去。'] }
];

const CAFES = [
  { area: 'jocheon', minutes: 5, tag: 'local', featured: true, address: '제주시 조천읍 조천3길 27',
    photo: { file: 'siinui-jip.jpg', alt: ['시인의집 앞 조천 바다', 'The sea at Jocheon in front of Siinui Jip', 'Siinui Jip 前的朝天大海', 'Siinui Jip 前的朝天大海'] },
    name: ['시인의집', 'Siinui Jip (Poet’s House)'],
    text: ['조천 바다가 보이는 조용한 북카페. 날씨 좋은 날 폴딩도어가 열리면 바로 앞 바다를 느끼며 커피와 책을 즐길 수 있어요.', 'A quiet book cafe facing Jocheon’s sea. On fine days the folding doors open and you read right by the water.', '面朝朝天大海的安静书店咖啡馆。天气好时打开折叠门，可以伴着海风喝咖啡、看书。', '面朝朝天大海的安靜書店咖啡館。天氣好時打開折疊門，可以伴著海風喝咖啡、看書。'] },
  { area: 'jocheon', minutes: 5, tag: 'value', address: '제주시 조천읍 조함해안로 450',
    name: ['빽다방 함덕점', 'Paik’s Coffee Hamdeok'],
    text: ['부담 없는 가격에 함덕해수욕장과 서우봉을 볼 수 있어요.', 'Low prices with a view of Hamdeok Beach and Seoubong.', '价格实惠，还能欣赏咸德海水浴场和犀牛峰的美景。', '價格實惠，還能欣賞咸德海水浴場和犀牛峰的美景。'] },
  { area: 'jocheon', minutes: 8, tag: 'hot', featured: true, address: '제주시 조천읍 조함해안로 519-10',
    photo: { file: 'delmoondo.jpg', alt: ['델문도 근처 함덕해수욕장의 밤', 'Hamdeok Beach at night, near Delmoondo', 'Delmoondo 附近的咸德海水浴场夜景', 'Delmoondo 附近的咸德海水浴場夜景'] },
    name: ['델문도', 'Delmoondo'],
    text: ['함덕해수욕장 해변 바로 위에 자리한 인기 카페예요.', 'The popular cafe set right on Hamdeok Beach.', '就坐落在咸德海滩上的人气咖啡馆。', '就坐落在咸德海灘上的人氣咖啡館。'] },
  { area: 'samyang', minutes: 15, tag: 'hot', address: '제주시 선사로8길 13-6',
    name: ['에오마르', 'Eomar'],
    text: ['삼양해수욕장 모래사장 바로 앞. 음료값은 조금 비싸지만 바다에서 놀다 쉬어 가기 좋아요.', 'Right on Samyang’s sand. Drinks are pricey, but it’s a good break from the beach.', '就在三阳海滩沙滩前。饮料偏贵，但很适合玩水后休息。', '就在三陽海灘沙灘前。飲料偏貴，但很適合玩水後休息。'] },
  { area: 'dongbok', minutes: 15, tag: 'hot', address: '제주시 구좌읍 동복로 85', search: { kakao: '제주 런던베이글뮤지엄' },
    name: ['런던베이글뮤지엄 제주점', 'London Bagel Museum Jeju'],
    text: ['동복해안도로의 인기 베이글집. 예약하고 가는 걸 추천해요.', 'The famous bagel shop on the Dongbok coast. Reserve before you go.', '东福海岸公路上的人气贝果店，建议先预约。', '東福海岸公路上的人氣貝果店，建議先預約。'] },
  { area: 'bukchon', minutes: 16, tag: 'local', address: '제주시 조천읍 북촌11길 23',
    name: ['알마커피제작소', 'Alma Coffee'],
    text: ['직접 로스팅하는 핸드드립 전문점. 2층은 조용하고 바다가 보여요.', 'Roasts its own beans for hand-drip coffee. The upstairs is quiet with a sea view.', '自家烘焙的手冲咖啡专门店，二楼安静且能看海。', '自家烘焙的手沖咖啡專門店，二樓安靜且能看海。'] },
  { area: 'bukchon', minutes: 16, tag: 'local', address: '제주시 조천읍 북촌15길 60',
    name: ['아라파파 북촌점', 'Arapapa Bukchon'],
    text: ['빵이 맛있는 카페. 바닷가 정원이 넓어 날씨 좋은 날엔 야외 자리를 추천해요.', 'Great bread and a wide seaside garden. Sit outside on a fine day.', '面包很好吃，海边花园宽敞，天气好时推荐户外座位。', '麵包很好吃，海邊花園寬敞，天氣好時推薦戶外座位。'] },
  { area: 'gimnyeong', minutes: 24, tag: 'value', address: '제주시 구좌읍 일주동로 1921',
    name: ['탐앤탐스 김녕아쿠아점', 'Tom N Toms Gimnyeong Aqua'],
    text: ['수족관이 있고 옥상에서 바다가 시원하게 보여요. 아이들과 함께 가기 좋아요.', 'Has an aquarium and wide sea views from the roof. Good with children.', '店内有水族馆，屋顶可眺望开阔大海，适合带孩子去。', '店內有水族館，屋頂可眺望開闊大海，適合帶孩子去。'] },
  { area: 'gujwa', minutes: 30, tag: 'hot', address: '제주시 구좌읍 비자림로 1191',
    name: ['스타벅스 더제주송당파크R점', 'Starbucks The Jeju Songdang Park R', '星巴克 The Jeju Songdang Park R', '星巴克 The Jeju Songdang Park R'],
    text: ['규모가 아주 큰 스타벅스. 커피를 마시고 돌공원을 산책해 보세요. 일찍 가면 한결 여유로워요.', 'A very large Starbucks with a stone park to stroll. Go early to avoid the crowd.', '规模很大的星巴克，喝完咖啡可以逛逛石头公园，早点去更清静。', '規模很大的星巴克，喝完咖啡可以逛逛石頭公園，早點去更清靜。'] }
];

const NATURE = [
  { area: 'jocheon', minutes: 1, address: '제주시 조천읍 신흥리 776', map: '제주시 조천읍 신흥리 776',
    name: ['돌고래 포인트 (조천)', 'Dolphin-watching spot (Jocheon)', '观海豚点（朝天）', '觀海豚點（朝天）'],
    text: ['조천 관곶에서 올레길 안쪽으로 걸어 들어가요. 운이 좋으면 돌고래를 만날 수 있어요.', 'Walk in along the Olle trail from Gwangot in Jocheon. With luck you’ll see dolphins.', '从朝天冠串沿偶来小路往里走，运气好就能看到海豚。', '從朝天冠串沿偶來小路往裡走，運氣好就能看到海豚。'] },
  { area: 'jocheon', minutes: 10, featured: true, address: '제주시 조천읍 함덕리 250-2', search: { embed: '서우봉 제주시 조천읍 함덕리 250-2' },
    photo: { file: 'seoubong.jpg', alt: ['서우봉 유채꽃 너머로 보이는 함덕 바다', 'The sea at Hamdeok beyond canola flowers on Seoubong', '犀牛峰油菜花后的咸德大海', '犀牛峰油菜花後的咸德大海'] },
    name: ['서우봉', 'Seoubong', '犀牛峰', '犀牛峰'],
    text: ['해 질 무렵 함덕해수욕장의 석양을 보며 산책하기 좋은 오름이에요.', 'A gentle hill for a walk at dusk, watching the sun set over Hamdeok Beach.', '适合傍晚散步、欣赏咸德海水浴场日落的小火山丘。', '適合傍晚散步、欣賞咸德海水浴場日落的小火山丘。'] },
  { area: 'jejusi', minutes: 22, address: '제주시 별도봉길 7', search: { embed: '별도봉 제주시 화북일동' },
    photo: { file: 'byeoldobong.jpg', alt: ['바닷가에서 바라본 별도봉 쪽 노을', 'Sunset over the sea, looking toward Byeoldobong', '从海边眺望别刀峰方向的日落', '從海邊眺望別刀峰方向的日落'] },
    name: ['별도봉', 'Byeoldobong', '别刀峰', '別刀峰'],
    text: ['호스트가 고등학생 때 도시락을 들고 올라가 점심을 먹던 곳. 사라봉까지 이어지는 산책 코스를 추천해요.', 'Your host climbed it with a lunch box in high school. Take the path that continues to Sarabong.', '房东高中时常带便当上山吃午餐的地方，推荐一路走到沙罗峰的步道。', '房東高中時常帶便當上山吃午餐的地方，推薦一路走到沙羅峰的步道。'] },
  { area: 'jejusi', minutes: 24, address: '제주시 사라봉길 41', search: { embed: '사라봉공원' },
    name: ['사라봉', 'Sarabong', '沙罗峰', '沙羅峰'],
    text: ['해 질 무렵 석양을 보러 가기 좋은 곳이에요.', 'Go at dusk for the sunset.', '推荐傍晚去看日落。', '推薦傍晚去看日落。'] },
  { area: 'gyorae', minutes: 24, address: '제주시 조천읍 남조로 1793',
    name: ['삼다수숲길', 'Samdasoo Forest Trail', '三多水林荫路', '三多水林蔭路'],
    text: ['사람이 많지 않아 조용히 걷기 좋은 숲길. 1시간 30분 정도의 짧은 코스를 추천해요.', 'A quiet forest walk with few people. Try the shorter course, about 90 minutes.', '人少安静的森林步道，推荐约1小时30分的短路线。', '人少安靜的森林步道，推薦約1小時30分的短路線。'] },
  { area: 'gujwa', minutes: 30, address: '제주시 구좌읍 송당리 산 175-2',
    name: ['아부오름', 'Abu Oreum', '阿父岳', '阿父岳'],
    text: ['1시간 안에 가볍게 다녀오기 좋은 쉬운 오름이에요.', 'An easy volcanic cone you can walk in under an hour.', '1小时内可轻松走完的简单小火山。', '1小時內可輕鬆走完的簡單小火山。'] },
  { area: 'jejusi', minutes: 30, address: '제주시 명림로 584',
    name: ['절물자연휴양림', 'Jeolmul Recreation Forest', '寺水自然休养林', '寺水自然休養林'],
    text: ['제주시 근처의 대표 휴양림. 아이들과 산책하기 좋아요. 주차비가 있어요.', 'The best-known forest park near Jeju City, lovely with children. Parking is charged.', '济州市附近具代表性的休养林，适合带孩子散步，停车需付费。', '濟州市附近具代表性的休養林，適合帶孩子散步，停車需付費。'] },
  { area: 'gujwa', minutes: 30, address: '제주시 구좌읍 비자숲길 55',
    name: ['비자림', 'Bijarim Forest', '榧子林', '榧子林'],
    text: ['안개비 내리는 날 1시간쯤 걷기 좋은 비자나무 숲이에요.', 'A nutmeg-yew forest for an hour’s walk, best in misty rain.', '适合在蒙蒙细雨中漫步约1小时的榧子树林。', '適合在濛濛細雨中漫步約1小時的榧子樹林。'] },
  { area: 'gujwa', minutes: 30, address: '제주시 구좌읍 종달리 630-1', map: '제주시 구좌읍 종달리 630-1',
    name: ['종달리 수국길', 'Jongdal-ri Hydrangea Road', '终达里绣球花路', '終達里繡球花路'],
    text: ['초여름 수국이 필 때 드라이브하기 좋은 해안도로예요.', 'A coastal drive lined with hydrangeas in early summer.', '初夏绣球花盛开时，适合兜风的海岸公路。', '初夏繡球花盛開時，適合兜風的海岸公路。'] },
  { area: 'gujwa', minutes: 30, address: '제주시 구좌읍 하도리 3354',
    name: ['별방진', 'Byeolbangjin Fortress', '别防镇', '別防鎮'],
    text: ['해안도로를 지나다 잠시 걷기 좋은 옛 성곽이에요.', 'An old coastal fortress wall, good for a short walk on the way past.', '沿海岸公路经过时，可稍作停留散步的古城墙。', '沿海岸公路經過時，可稍作停留散步的古城牆。'] },
  { area: 'jejusi', minutes: 30, address: '제주시 도두일동 1741-6',
    name: ['도두봉', 'Dodubong', '道头峰', '道頭峰'],
    text: ['공항 근처의 낮은 오름. 한라산과 바다, 활주로가 한눈에 보여요.', 'A low hill by the airport with views of Hallasan, the sea and the runway.', '机场附近的小山丘，可一览汉拿山、大海和机场跑道。', '機場附近的小山丘，可一覽漢拏山、大海和機場跑道。'] },
  { area: 'gujwa', minutes: 40, address: '제주시 구좌읍 종달리 4650',
    name: ['용눈이오름', 'Yongnuni Oreum', '龙眼岳', '龍眼岳'],
    text: ['제주를 대표하는 오름 가운데 하나. 1시간 안에 쉽게 다녀올 수 있어요.', 'One of Jeju’s signature volcanic cones: easy, under an hour.', '济州代表性的小火山之一，1小时内可轻松走完。', '濟州代表性的小火山之一，1小時內可輕鬆走完。'] },
  { area: 'seongsan', minutes: 40, address: '서귀포시 성산읍 고성리 224-1', search: { embed: '서귀포시 성산읍 고성리 224-1' },
    name: ['광치기해변', 'Gwangchigi Beach', '广峙其海滩', '廣峙其海灘'],
    text: ['성산일출봉을 바라보며 걷기 좋은 바닷가예요.', 'A beach walk facing Seongsan Ilchulbong.', '可边散步边眺望城山日出峰的海滩。', '可邊散步邊眺望城山日出峰的海灘。'] },
  { area: 'seongsan', minutes: 40, address: '서귀포시 성산읍 일주동로 5417', search: { embed: '신풍목장' },
    name: ['신풍목장', 'Sinpung Ranch', '新丰牧场', '新豐牧場'],
    text: ['12~2월이면 바닷가 목장에 귤껍질을 말리는 풍경이 펼쳐져요. 올레길로 걷기 좋지만 바람이 차니 따뜻하게 입으세요.', 'From December to February, tangerine peel dries across this seaside ranch on the Olle trail. It’s windy, so dress warmly.', '12月至2月，海边牧场上会铺满晾晒的橘皮。适合沿偶来小路散步，但风大，请穿暖。', '12月至2月，海邊牧場上會鋪滿晾曬的橘皮。適合沿偶來小路散步，但風大，請穿暖。'] },
  { area: 'seogwipo', minutes: 50, address: '서귀포시 색달동 2889-1',
    name: ['엉덩물계곡', 'Eongdeongmul Valley', '엉덩물溪谷', '엉덩물溪谷'],
    text: ['유채꽃을 보기 좋은 계곡. 입장과 주차가 무료예요.', 'A valley known for canola blossoms. Entry and parking are free.', '赏油菜花的好去处，入场和停车免费。', '賞油菜花的好去處，入場和停車免費。'] },
  { area: 'daejeong', minutes: 60, address: '서귀포시 대정읍 상모리 179-4',
    name: ['송악산', 'Songaksan', '松岳山', '松岳山'],
    text: ['산방산과 가파도, 마라도가 보이는 올레길 산책 코스예요.', 'An Olle trail walk with views of Sanbangsan, Gapado and Marado.', '可眺望山房山、加波岛和马罗岛的偶来小路步道。', '可眺望山房山、加波島和馬羅島的偶來小路步道。'] },
  { area: 'daejeong', minutes: 60, address: '서귀포시 대정읍 신도리 2412-6', map: '서귀포시 대정읍 신도리 2412-6',
    name: ['돌고래 포인트 (대정)', 'Dolphin-watching spot (Daejeong)', '观海豚点（大静）', '觀海豚點（大靜）'],
    text: ['대정 노을해안로 일대. 바닷가를 따라가며 돌고래를 찾아보세요.', 'Along Noeul Coastal Road in Daejeong. Follow the shore and watch for dolphins.', '大静晚霞海岸公路一带，沿着海边寻找海豚吧。', '大靜晚霞海岸公路一帶，沿著海邊尋找海豚吧。'] }
];

const SIGHTS = [
  { area: 'jocheon', minutes: 0, tag: 'local', address: '제주시 조천읍 조흥길 87-41',
    booking: 'https://m.booking.naver.com/booking/6/bizes/823502/items/4858218',
    name: ['소제목공방', 'Sozemok Studio', '小济木木工坊', '小濟木木工坊'],
    text: ['차와 함께하는 프라이빗 목공 클래스. 다반이나 젓가락, 접시를 만들어요. 예약이 필요해요. 숙소(87-43) 바로 옆 조흥길 87-41에 있어요.', 'A private woodworking class with tea. Make a tea tray, chopsticks or a plate. Booking needed. It is at 87-41 Joheung-gil, next door to the stay (87-43).', '配茶享用的私人木工课，可制作茶盘、筷子或盘子，需预约。位于朝兴路87-41号，就在民宿（87-43号）隔壁。', '配茶享用的私人木工課，可製作茶盤、筷子或盤子，需預約。位於朝興路87-41號，就在民宿（87-43號）隔壁。'] },
  { area: 'seongsan', minutes: 30, address: '서귀포시 성산읍 금백조로 446',
    name: ['제주자연생태공원', 'Jeju Natural Ecological Park', '济州自然生态公园', '濟州自然生態公園'],
    text: ['어린 자녀와 가기 좋은 무료 공원. 노루와 반달가슴곰이 살아요.', 'A free park for young children, home to roe deer and Asiatic black bears.', '适合带小朋友去的免费公园，有狍子和亚洲黑熊。', '適合帶小朋友去的免費公園，有麅鹿和亞洲黑熊。'] },
  { area: 'seogwipo', minutes: 60, address: '서귀포시 칠십리로214번길 17-17',
    name: ['소라의성', 'Soraui Seong (Seashell Castle)'],
    text: ['정방폭포 근처 올레길에서 만나는 무료 북카페. 바다 전망이 훌륭해 쉬어 가기 좋아요.', 'A free book cafe on the Olle trail near Jeongbang Falls, with a superb sea view.', '正房瀑布附近偶来小路上的免费书吧，海景绝佳，适合歇脚。', '正房瀑布附近偶來小路上的免費書吧，海景絕佳，適合歇腳。'] },
  { area: 'seogwipo', minutes: 60, address: '서귀포시 남성중로153번길 15',
    name: ['기당미술관', 'Gidang Art Museum', '奇堂美术馆', '奇堂美術館'],
    text: ['제주의 바람과 말을 그린 변시지 화백의 작품을 볼 수 있어요. 한라산이 보이는 북카페도 있어요.', 'Paintings of Jeju’s wind and horses by Byun Shi-ji, plus a book cafe with a view of Hallasan.', '展出描绘济州风与马的画家边时志的作品，还有能看到汉拿山的书吧。', '展出描繪濟州風與馬的畫家邊時志的作品，還有能看到漢拏山的書吧。'] },
  { area: 'seogwipo', minutes: 60, address: '서귀포시 이중섭로 27-3',
    name: ['이중섭미술관', 'Lee Jung-seop Art Museum', '李仲燮美术馆', '李仲燮美術館'],
    text: ['이중섭 화백의 그림을 보고 주변 소품샵을 구경하며 걷기 좋아요. 지금은 본관이 휴관 중이라 근처 임시전시관(이중섭로 33)을 이용해 주세요. 방문 전에 운영 여부를 확인하세요.', 'See Lee Jung-seop’s paintings, then browse the small shops nearby. The main building is closed for now; a temporary gallery is nearby at 33 Lee Jung-seop-ro. Check that it’s open before you go.', '欣赏李仲燮的画作，再逛逛周边的小杂货店。目前主馆休馆，请前往附近的临时展馆（李仲燮路33号），出发前请确认是否开放。', '欣賞李仲燮的畫作，再逛逛周邊的小雜貨店。目前主館休館，請前往附近的臨時展館（李仲燮路33號），出發前請確認是否開放。'] },
  { area: 'seogwipo', minutes: 60, address: '서귀포시 안덕면 산록남로762번길 113',
    name: ['방주교회', 'Bangju Church', '方舟教会', '方舟教會'],
    text: ['건축가 이타미 준이 설계한 교회. 사진 찍기 좋은 곳이에요.', 'A church designed by architect Itami Jun, and a lovely photo spot.', '由建筑师伊丹润设计的教堂，很适合拍照。', '由建築師伊丹潤設計的教堂，很適合拍照。'] },
  { area: 'hangyeong', minutes: 60, address: '제주시 한경면 저지14길 35', search: { embed: '제주현대미술관' },
    name: ['제주현대미술관', 'Jeju Museum of Contemporary Art', '济州现代美术馆', '濟州現代美術館'],
    text: ['문화예술공공수장고와 김창열미술관이 가까이 있어 한 번에 둘러보기 좋아요.', 'The Public Art Storage and the Kim Tschang-Yeul museum are close by, so see all three together.', '公共艺术收藏库和金昌烈美术馆就在附近，可一次参观。', '公共藝術收藏庫和金昌烈美術館就在附近，可一次參觀。'] },
  { area: 'hangyeong', minutes: 60, address: '제주시 한경면 저지12길 84-2',
    name: ['문화예술공공수장고', 'Jeju Public Art Storage', '济州文化艺术公共收藏库', '濟州文化藝術公共收藏庫'],
    text: ['미술관 전시 작품을 주제로 한 360도 미디어아트가 볼거리예요.', 'Come for the 360-degree media art based on the museum’s works.', '以美术馆展品为主题的360度媒体艺术是亮点。', '以美術館展品為主題的360度媒體藝術是亮點。'] },
  { area: 'hangyeong', minutes: 60, address: '제주시 한림읍 용금로 883-5',
    name: ['김창열미술관', 'Kim Tschang-Yeul Art Museum', '金昌烈美术馆', '金昌烈美術館'],
    text: ['물방울 화가로 알려진 김창열 화백의 작품을 볼 수 있어요.', 'Works by Kim Tschang-Yeul, known as the painter of water drops.', '展出以“水滴画家”闻名的金昌烈的作品。', '展出以「水滴畫家」聞名的金昌烈的作品。'] }
];

function byLang(list) {
  return Object.fromEntries(LANG_ORDER.map((lang, i) => [lang, list[i] || list[1]]));
}

function place(raw) {
  return { ...raw, name: byLang(raw.name), text: byLang(raw.text), area: byLang(AREAS[raw.area]), ...(raw.photo ? { photo: { ...raw.photo, alt: byLang(raw.photo.alt) } } : {}) };
}

const PLACE_GROUPS = [
  { id: 'food', schemaType: 'Restaurant', places: FOOD.map(place) },
  { id: 'cafe', schemaType: 'CafeOrCoffeeShop', places: CAFES.map(place) },
  { id: 'nature', schemaType: 'TouristAttraction', places: NATURE.map(place) },
  { id: 'sights', schemaType: 'TouristAttraction', places: SIGHTS.map(place) }
];

module.exports = { PLACE_GROUPS, GUIDE_UPDATED };
