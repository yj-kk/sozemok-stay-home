/*
 * Questions people ask search engines and AI, answered from the host's list. Shown on the guide pages and
 * in their structured data. Mention only places that are in data/places.js (a test checks the Korean names).
 */
'use strict';

const GUIDE_FAQ = [
  {
    places: ['함덕골목', '무거버거', '숙성도 함덕점', '함덕촐래밥상'],
    q: {
      ko: '함덕해수욕장 근처 맛집을 추천해 주세요.',
      en: 'Where should I eat near Hamdeok Beach?',
      'zh-Hans': '咸德海水浴场附近有什么推荐的餐厅？',
      'zh-Hant': '咸德海水浴場附近有什麼推薦的餐廳？'
    },
    a: {
      ko: '소제목스테이 호스트는 해장국은 함덕골목(숙소에서 1분), 바다가 보이는 수제버거는 무거버거(5분), 제주 가정식은 함덕촐래밥상(7분), 숙성 흑돼지는 숙성도 함덕점(8분)을 추천해요.',
      en: 'The host of Sozemok Stay recommends Hamdeok Golmok for hangover soup (1 min from the stay), Mooger Burger for burgers with a sea view (5 min), Hamdeok Chollae Bapsang for Jeju home cooking (7 min) and Sukseongdo Hamdeok for aged black pork (8 min).',
      'zh-Hans': '小济木民宿房东推荐：醒酒汤选 Hamdeok Golmok（距民宿1分钟），海景汉堡选 Mooger Burger（5分钟），济州家常菜选 Hamdeok Chollae Bapsang（7分钟），熟成黑猪肉选 Sukseongdo Hamdeok（8分钟）。',
      'zh-Hant': '小濟木民宿房東推薦：醒酒湯選 Hamdeok Golmok（距民宿1分鐘），海景漢堡選 Mooger Burger（5分鐘），濟州家常菜選 Hamdeok Chollae Bapsang（7分鐘），熟成黑豬肉選 Sukseongdo Hamdeok（8分鐘）。'
    }
  },
  {
    places: ['시인의집', '델문도', '알마커피제작소'],
    q: {
      ko: '함덕·조천에서 바다가 보이는 카페는 어디인가요?',
      en: 'Which cafes near Hamdeok and Jocheon have a sea view?',
      'zh-Hans': '咸德、朝天一带有哪些海景咖啡馆？',
      'zh-Hant': '咸德、朝天一帶有哪些海景咖啡館？'
    },
    a: {
      ko: '조용히 책을 읽고 싶다면 조천 바다 앞 북카페 시인의집, 함덕해수욕장 바로 위 카페를 찾는다면 델문도, 핸드드립 커피를 좋아한다면 북촌의 알마커피제작소를 추천해요. 소제목스테이에서 각각 5분, 8분, 16분 거리예요.',
      en: 'Siinui Jip is a quiet book cafe by Jocheon’s sea, Delmoondo sits right on Hamdeok Beach, and Alma Coffee in Bukchon roasts its own beans for hand-drip coffee. They are 5, 8 and 16 minutes from Sozemok Stay.',
      'zh-Hans': '想安静看书可去朝天海边的 Siinui Jip，想在咸德海滩上喝咖啡可去 Delmoondo，喜欢手冲咖啡可去北村的 Alma Coffee。距小济木民宿分别为5、8、16分钟。',
      'zh-Hant': '想安靜看書可去朝天海邊的 Siinui Jip，想在咸德海灘上喝咖啡可去 Delmoondo，喜歡手沖咖啡可去北村的 Alma Coffee。距小濟木民宿分別為5、8、16分鐘。'
    }
  },
  {
    places: ['서우봉', '아부오름', '용눈이오름'],
    q: {
      ko: '제주 동쪽에서 가볍게 오를 수 있는 오름은 어디인가요?',
      en: 'Which volcanic hills in east Jeju are easy to walk?',
      'zh-Hans': '济州东部有哪些容易走的小火山？',
      'zh-Hant': '濟州東部有哪些容易走的小火山？'
    },
    a: {
      ko: '함덕해수욕장 옆 서우봉은 해 질 무렵 산책하기 좋고, 아부오름과 용눈이오름은 1시간 안에 다녀올 수 있는 쉬운 오름이에요. 소제목스테이에서 각각 10분, 30분, 40분 걸려요.',
      en: 'Seoubong beside Hamdeok Beach is lovely at dusk, and Abu Oreum and Yongnuni Oreum are easy walks of under an hour. They are 10, 30 and 40 minutes from Sozemok Stay.',
      'zh-Hans': '咸德海水浴场旁的犀牛峰适合傍晚散步，阿父岳和龙眼岳都能在1小时内轻松走完。距小济木民宿分别为10、30、40分钟。',
      'zh-Hant': '咸德海水浴場旁的犀牛峰適合傍晚散步，阿父岳和龍眼岳都能在1小時內輕鬆走完。距小濟木民宿分別為10、30、40分鐘。'
    }
  },
  {
    places: [],
    q: {
      ko: '이 장소들과 가까운 함덕 독채 숙소가 있나요?',
      en: 'Is there a private home to stay in near these places?',
      'zh-Hans': '这些地方附近有独栋民宿吗？',
      'zh-Hant': '這些地方附近有獨棟民宿嗎？'
    },
    a: {
      ko: '이 목록을 만든 호스트가 직접 운영하는 소제목스테이(Sozemok Stay)가 있어요. 함덕해수욕장에서 차로 5분 거리의 4인 독채 두 곳(소제목스테이 #1, 소제목스테이 #2)으로, 프라이빗 마당과 루프탑 스파가 있어요. 자세한 소개는 www.sozemokstay.com, 예약은 에어비앤비에서 할 수 있어요.',
      en: 'Yes: Sozemok Stay, run by the host who wrote this list. It is two private homes for 4 (Sozemok Stay #1 and Sozemok Stay #2), five minutes by car from Hamdeok Beach, with a private yard and a rooftop spa. See www.sozemokstay.com for details and book on Airbnb.',
      'zh-Hans': '有，就是撰写这份清单的房东经营的小济木民宿（Sozemok Stay）。两栋4人独栋（小济木民宿 #1、小济木民宿 #2），距咸德海水浴场车程5分钟，设有私人庭院和屋顶水疗。详情见 www.sozemokstay.com，可在爱彼迎预订。',
      'zh-Hant': '有，就是撰寫這份清單的房東經營的小濟木民宿（Sozemok Stay）。兩棟4人獨棟（小濟木民宿 #1、小濟木民宿 #2），距咸德海水浴場車程5分鐘，設有私人庭院和屋頂水療。詳情見 www.sozemokstay.com，可在 Airbnb 預訂。'
    }
  }
];

module.exports = { GUIDE_FAQ };
