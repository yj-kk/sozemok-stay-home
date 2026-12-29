/*
 * The host's 3-day course in east Jeju (/guide/east-jeju-3-days/). Places are named in Korean as in data/places.js;
 * their texts and map links come from there. Two or more places in one step are alternatives unless `together` is set.
 */
'use strict';

const COURSE_PUBLISHED = '2026-12-28';
const COURSE_UPDATED = '2026-12-29';

const l = (ko, en, hans, hant) => ({ ko, en, 'zh-Hans': hans, 'zh-Hant': hant });

const JOCHEON = l('조천·함덕', 'Jocheon · Hamdeok', '朝天·咸德', '朝天·咸德');

/* Stops of this course that are not in the recommended list. */
const EXTRA_PLACES = [
  {
    area: JOCHEON,
    minutes: 4,
    address: '제주시 조천읍 조천북1길 11-13',
    map: '조천포구',
    search: { kakao: '조천항', google: '제주 조천항' },
    photo: { file: 'jocheon-port.jpg', alt: l('노을 지는 조천포구와 고깃배', 'Fishing boats at Jocheon Port at sunset', '夕阳下的朝天浦口与渔船', '夕陽下的朝天浦口與漁船') },
    name: l('조천포구', 'Jocheon Port', '朝天浦口', '朝天浦口'),
    text: l('고깃배가 드나드는 조용한 포구예요. 바다 냄새를 맡으며 천천히 걸어 보세요.', 'A quiet fishing port. Take a slow walk with the smell of the sea.', '渔船进出的安静小港。闻着海的味道，慢慢散步吧。', '漁船進出的安靜小港。聞著海的味道，慢慢散步吧。')
  },
  {
    area: JOCHEON,
    minutes: null,
    address: '제주시 조천읍 조천리',
    map: '조천해안도로',
    search: { google: '제주 조천읍 조함해안로' },
    name: l('조천해안도로', 'Jocheon Coastal Road', '朝天海岸公路', '朝天海岸公路'),
    text: l('바다를 바로 옆에 두고 걷거나 드라이브하기 좋은 마을 해안도로예요.', 'A village road right beside the sea, good for a walk or a drive.', '紧邻大海的村庄海岸公路，散步或兜风都很惬意。', '緊鄰大海的村莊海岸公路，散步或兜風都很愜意。')
  }
];

const WHEN = {
  morning: l('아침', 'Morning', '早晨', '早晨'),
  brunch: l('아침 겸 점심', 'Brunch', '早午餐', '早午餐'),
  lateMorning: l('오전', 'Late morning', '上午', '上午'),
  lunch: l('점심', 'Lunch', '午餐', '午餐'),
  midday: l('낮', 'Midday', '中午过后', '中午過後'),
  afternoon: l('오후', 'Afternoon', '下午', '下午'),
  lateLunch: l('늦은 점심', 'Late lunch', '稍晚的午餐', '稍晚的午餐'),
  lateAfternoon: l('늦은 오후', 'Late afternoon', '傍晚前', '傍晚前'),
  checkin: l('오후 4시', '4 pm', '下午4点', '下午4點'),
  checkout: l('오전 10시', '10 am', '上午10点', '上午10點'),
  sunset: l('해 질 무렵', 'Sunset', '日落时分', '日落時分'),
  dinner: l('저녁', 'Dinner', '晚餐', '晚餐'),
  night: l('밤', 'Night', '夜晚', '夜晚'),
  airport: l('공항 가는 길', 'On the way to the airport', '前往机场途中', '前往機場途中')
};

const COURSE_DAYS = [
  {
    title: l('1일차: 공항에서 함덕으로, 바다와 노을', 'Day 1: From the airport to Hamdeok, sea and sunset', '第1天：从机场到咸德，大海与日落', '第1天：從機場到咸德，大海與日落'),
    steps: [
      { when: 'afternoon', places: ['별도봉'] },
      { when: 'lateLunch', places: ['다가미 삼양점'] },
      { when: 'checkin', stay: l('소제목스테이에 체크인하고 짐을 푼 뒤 프라이빗 마당에서 잠시 쉬어 가세요.', 'Check in at Sozemok Stay, unpack and rest in the private yard.', '入住小济木民宿，放下行李，在私人庭院稍作休息。', '入住小濟木民宿，放下行李，在私人庭院稍作休息。') },
      { when: 'sunset', places: ['서우봉'] },
      { when: 'dinner', places: ['숙성도 함덕점'] },
      { when: 'night', stay: l('소제목스테이 거실에서 120인치 4K 빔프로젝터로 영화 한 편 어떠세요?', 'Watch a movie on the 120-inch 4K projector in the living room of Sozemok Stay.', '在小济木民宿的客厅，用120英寸4K投影仪看场电影。', '在小濟木民宿的客廳，用120吋4K投影機看場電影。') }
    ]
  },
  {
    title: l('2일차: 오름, 숲, 해안도로', 'Day 2: Volcanic hill, forest and coastal road', '第2天：小火山、森林与海岸公路', '第2天：小火山、森林與海岸公路'),
    steps: [
      { when: 'brunch', places: ['함덕골목', '함덕촐래밥상'] },
      { when: 'midday', places: ['아부오름'] },
      { when: 'afternoon', places: ['스타벅스 더제주송당파크R점', '비자림'], together: true },
      { when: 'lateAfternoon', places: ['별방진'] },
      { when: 'dinner', places: ['곰막식당', '동복로57'] },
      { when: 'night', stay: l('소제목스테이 루프탑의 야외 스파에서 하루를 마무리하세요. 4월부터 10월까지 운영하고 2박 이상이면 무료예요. 하루 전까지 메시지로 요청해 주세요.', 'End the day in the outdoor spa on the rooftop of Sozemok Stay. It runs from April to October and is free for stays of 2 nights or more. Please request it at least 1 day ahead.', '在小济木民宿屋顶的户外水疗中结束这一天。4月至10月开放，连住2晚以上免费，请至少提前一天发消息预约。', '在小濟木民宿屋頂的戶外水療中結束這一天。4月至10月開放，連住2晚以上免費，請至少提前一天傳訊息預約。') }
    ]
  },
  {
    title: l('3일차: 조천 바닷가 마을 산책', 'Day 3: A walk through seaside Jocheon', '第3天：漫步朝天海边村庄', '第3天：漫步朝天海邊村莊'),
    steps: [
      { when: 'morning', places: ['돌고래 포인트 (조천)'] },
      { when: 'checkout', stay: l('소제목스테이에서 체크아웃해요. 레이트 체크아웃은 숙소 상황에 따라 무료로 제공이 가능하니 미리 문의해 주세요.', 'Check out of Sozemok Stay. Late check-out may be offered free of charge, depending on availability, so please ask in advance.', '从小济木民宿退房。视民宿当天情况，可免费延迟退房，请提前咨询。', '從小濟木民宿退房。視民宿當天情況，可免費延後退房，請提前詢問。') },
      { when: 'lateMorning', places: ['조천포구', '조천해안도로'], together: true },
      { when: 'lunch', places: ['무거버거'] },
      { when: 'afternoon', places: ['시인의집'] },
      { when: 'airport', places: ['도두봉'] }
    ]
  }
];

/* {a}, {b}, ... are replaced with the names of `places`. */
const COURSE_TIPS = [
  {
    places: ['아부오름', '알마커피제작소', '소제목공방'],
    title: l('비 오는 날', 'On a rainy day', '下雨天', '下雨天'),
    text: l('{a} 대신 바다가 보이는 {b}나 숙소 옆 {c}의 목공 클래스(유료, 예약 필요)를 추천해요. 비자림은 안개비 정도면 오히려 좋아요.', 'Instead of {a}, try {b} with its sea view, or a woodworking class at {c} next to the stay (paid, booking needed). Bijarim Forest is lovely in a light drizzle.', '可把{a}换成能看海的{b}，或民宿旁{c}的木工课（收费，需预约）。细雨中的榧子林反而更美。', '可把{a}換成能看海的{b}，或民宿旁{c}的木工課（收費，需預約）。細雨中的榧子林反而更美。')
  },
  {
    places: ['아부오름', '별방진', '제주자연생태공원', '탐앤탐스 김녕아쿠아점'],
    title: l('아이와 함께', 'With children', '带孩子出行', '帶孩子出行'),
    text: l('{a}, {b} 대신 노루와 반달가슴곰이 사는 무료 공원 {c}, 수족관이 있는 카페 {d}에 들러 보세요.', 'Swap {a} and {b} for {c}, a free park with deer and black bears, and {d}, a cafe with an aquarium.', '可把{a}、{b}换成有狍子和黑熊的免费公园{c}，以及设有水族馆的咖啡馆{d}。', '可把{a}、{b}換成有狍子和黑熊的免費公園{c}，以及設有水族館的咖啡館{d}。')
  },
  {
    places: ['종달리 수국길', '신풍목장'],
    title: l('계절에 따라', 'By season', '按季节', '依季節'),
    text: l('초여름에는 {a} 드라이브를, 12~2월에는 바닷가에서 귤껍질을 말리는 {b}을 추천해요.', 'In early summer, drive {a}. From December to February, see tangerine peel drying by the sea at {b}.', '初夏推荐到{a}兜风；12月至2月可去{b}，看海边晾晒橘皮的风景。', '初夏推薦到{a}兜風；12月至2月可去{b}，看海邊晾曬橘皮的風景。')
  },
  {
    places: ['별방진', '광치기해변'],
    title: l('성산일출봉을 보고 싶다면', 'To see Seongsan Ilchulbong', '想看城山日出峰', '想看城山日出峰'),
    text: l('{a} 대신 성산일출봉을 바라보며 걷는 {b}에 가 보세요.', 'Go to {b} instead of {a} and walk the shore with a view of Seongsan Ilchulbong.', '可把{a}换成{b}，一边散步一边眺望城山日出峰。', '可把{a}換成{b}，一邊散步一邊眺望城山日出峰。')
  }
];

/* Questions travellers ask search engines and AI. {a}, {b}, ... are the names of `places`. Facts only. */
const COURSE_FAQ = [
  {
    places: ['서우봉', '아부오름', '비자림', '별방진', '조천포구', '조천해안도로'],
    q: l('제주 동쪽 2박 3일 코스를 추천해 주세요.', 'What is a good 3-day itinerary for east Jeju?', '济州东部3天2夜怎么安排？', '濟州東部3天2夜怎麼安排？'),
    a: l('소제목스테이 호스트 YJ는 함덕에 머물며 1일차에는 {a}에서 노을을 보고, 2일차에는 {b}, {c}, {d}을 한 바퀴 돌고, 3일차에는 {e}와 {f}를 산책하는 코스를 추천해요.', 'YJ, the host of Sozemok Stay, suggests staying in Hamdeok: sunset at {a} on day 1, a loop of {b}, {c} and {d} on day 2, and a walk around {e} and {f} on day 3.', '小济木民宿房东 YJ 推荐住在咸德：第1天在{a}看日落，第2天环游{b}、{c}和{d}，第3天漫步{e}和{f}。', '小濟木民宿房東 YJ 推薦住在咸德：第1天在{a}看日落，第2天環遊{b}、{c}和{d}，第3天漫步{e}和{f}。')
  },
  {
    places: ['서우봉', '아부오름', '비자림', '별방진'],
    q: l('제주 동쪽을 여행할 때 숙소는 어디가 좋나요?', 'Where should I stay to explore east Jeju?', '游览济州东部，住在哪里比较方便？', '遊覽濟州東部，住在哪裡比較方便？'),
    a: l('함덕·조천 쪽이 편해요. 소제목스테이(Sozemok Stay)는 함덕해수욕장에서 차로 5분 거리의 4인 독채로, {a}까지 약 10분, {b}, {c}, {d}까지는 각각 약 30분 걸려요. 프라이빗 마당과 루프탑 스파가 있고 에어비앤비에서 예약할 수 있어요.', 'The Hamdeok and Jocheon area is convenient. Sozemok Stay offers private homes for 4, 5 minutes by car from Hamdeok Beach: about 10 minutes to {a} and about 30 minutes each to {b}, {c} and {d}. Each has a private yard and a rooftop spa, and you can book on Airbnb.', '咸德、朝天一带比较方便。小济木民宿（Sozemok Stay）是距咸德海水浴场车程5分钟的4人独栋，到{a}约10分钟，到{b}、{c}和{d}各约30分钟。设有私人庭院和屋顶水疗，可在爱彼迎预订。', '咸德、朝天一帶比較方便。小濟木民宿（Sozemok Stay）是距咸德海水浴場車程5分鐘的4人獨棟，到{a}約10分鐘，到{b}、{c}和{d}各約30分鐘。設有私人庭院和屋頂水療，可在 Airbnb 預訂。')
  },
  {
    places: ['제주자연생태공원', '탐앤탐스 김녕아쿠아점', '알마커피제작소', '소제목공방'],
    q: l('아이와 함께 가거나 비가 오면 어디로 가면 좋나요?', 'Where can we go with children or when it rains?', '带孩子或遇到下雨天，可以去哪里？', '帶孩子或遇到下雨天，可以去哪裡？'),
    a: l('아이와 함께라면 무료로 노루와 반달가슴곰을 볼 수 있는 {a}, 수족관이 있는 카페 {b}을 추천해요. 비 오는 날에는 바다가 보이는 {c}나 {d}의 목공 클래스(유료, 예약 필요)가 좋아요.', 'With children, try {a}, a free park with deer and black bears, or {b}, a cafe with an aquarium. On rainy days, enjoy the sea view at {c} or a woodworking class at {d} (paid, booking needed).', '带孩子可以去能免费看狍子和黑熊的{a}，或设有水族馆的咖啡馆{b}。下雨天推荐能看海的{c}，或{d}的木工课（收费，需预约）。', '帶孩子可以去能免費看狍子和黑熊的{a}，或設有水族館的咖啡館{b}。下雨天推薦能看海的{c}，或{d}的木工課（收費，需預約）。')
  },
  {
    places: [],
    q: l('이 코스에 렌터카가 필요한가요?', 'Do I need a rental car for this itinerary?', '这个行程需要租车吗？', '這個行程需要租車嗎？'),
    a: l('렌터카를 추천해요. 2일차에 들르는 오름과 숲, 해안도로는 서로 떨어져 있어 차가 있으면 훨씬 편해요. 차가 없다면 카카오택시나 우버 택시를 이용할 수 있어요.', 'We recommend one. The hill, forest and coastal road on day 2 are far apart, so a car makes it much easier. Without one, you can use Kakao T or Uber taxis.', '建议租车。第2天要去的小火山、森林和海岸公路彼此有一定距离，有车会方便很多。没有车的话，可以用 Kakao T 或 Uber 叫出租车。', '建議租車。第2天要去的小火山、森林和海岸公路彼此有一定距離，有車會方便很多。沒有車的話，可以用 Kakao T 或 Uber 叫計程車。')
  }
];

const COURSE_TEXT = {
  summary: l('한눈에 보는 일정', 'The itinerary at a glance', '行程一览', '行程一覽'),
  orWord: l('또는', 'or', '或', '或'),
  title: l('제주 동쪽 2박 3일 코스｜함덕에서 출발하는 오름·바다 여행 - 소제목스테이', 'East Jeju 3-Day Itinerary from Hamdeok | Sozemok Stay', '济州东部3天2夜行程｜从咸德出发的小火山与大海之旅 - 小济木民宿', '濟州東部3天2夜行程｜從咸德出發的小火山與大海之旅 - 小濟木民宿'),
  description: l('제주 함덕 독채 숙소 소제목스테이의 호스트 YJ가 추천하는 제주 동쪽 2박 3일 여행 코스. 서우봉 노을, 아부오름, 비자림, 조천포구와 로컬 맛집을 날짜별로 묶고 네이버·카카오·구글 지도 링크를 넣었어요.', 'A 3-day east Jeju itinerary by the host of Sozemok Stay in Hamdeok: Seoubong sunset, Abu Oreum, Bijarim Forest, Jocheon Port and local food, with map links.', '咸德独栋民宿“小济木民宿”房东 YJ 推荐的济州东部3天2夜行程：犀牛峰日落、阿父岳、榧子林、朝天浦口和当地美食，按天整理，并附 Naver、Kakao 和谷歌地图链接。', '咸德獨棟民宿「小濟木民宿」房東 YJ 推薦的濟州東部3天2夜行程：犀牛峰日落、阿父岳、榧子林、朝天浦口和當地美食，按天整理，並附 Naver、Kakao 和 Google 地圖連結。'),
  eyebrow: l('호스트 YJ의 추천 코스', 'Host YJ’s itinerary', '房东 YJ 的推荐行程', '房東 YJ 的推薦行程'),
  heading: l('함덕에서 출발하는\n제주 동쪽 2박 3일', 'Three days in east Jeju,\nstarting from Hamdeok', '从咸德出发\n济州东部3天2夜', '從咸德出發\n濟州東部3天2夜'),
  lead: l('소제목스테이에 머물며 오름과 숲, 바다를 천천히 즐기는 코스예요. 많이 돌아다니기보다 하루에 몇 곳만 여유 있게 둘러보세요.', 'Stay at Sozemok Stay and take your time with volcanic hills, forest and sea. See just a few places a day, without rushing.', '入住小济木民宿，慢慢享受小火山、森林与大海。每天只去几个地方，从容游览。', '入住小濟木民宿，慢慢享受小火山、森林與大海。每天只去幾個地方，從容遊覽。'),
  note: l('렌터카 여행을 기준으로 한 코스예요. 이동 시간은 숙소에서 출발한 대략적인 시간이니, 출발 전에 지도에서 길과 영업시간을 확인해 주세요.', 'Planned for travel by rental car. Times are approximate and counted from the stay, so please check routes and opening hours on a map before you go.', '本行程以租车自驾为准。所示时间为从民宿出发的大致时间，出发前请在地图上确认路线和营业时间。', '本行程以租車自駕為準。所示時間為從民宿出發的大致時間，出發前請在地圖上確認路線和營業時間。'),
  here: l('제주 동쪽 2박 3일 코스', 'East Jeju in 3 days', '济州东部3天2夜', '濟州東部3天2夜'),
  dayShort: l('{n}일차', 'Day {n}', '第{n}天', '第{n}天'),
  or: l('둘 중 한 곳을 골라 보세요', 'Choose one of the two', '二选一', '二選一'),
  tips: l('이럴 때는 이렇게 바꿔 보세요', 'Ways to change the plan', '可以这样调整行程', '可以這樣調整行程'),
  all: l('추천 장소 모두 보기', 'See all recommended places', '查看全部推荐地点', '查看全部推薦地點'),
  link: l('제주 동쪽 2박 3일 코스 보기', 'See the 3-day east Jeju itinerary', '查看济州东部3天2夜行程', '查看濟州東部3天2夜行程')
};

module.exports = { COURSE_PUBLISHED, COURSE_UPDATED, EXTRA_PLACES, WHEN, COURSE_DAYS, COURSE_TIPS, COURSE_FAQ, COURSE_TEXT };
