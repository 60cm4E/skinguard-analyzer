// SkinGuard — 코메도제닉 성분 데이터베이스
// 출처: Fulton (1989), DiNardo & Downs (1990), INCIDecoder
// 주의: 개별 성분의 등급은 순수 성분 기준이며, 실제 제품에서의 농도와 배합에 따라 달라질 수 있습니다.

const INGREDIENTS_DB = [
  {
    id: 1,
    inci: 'Water',
    ko: '정제수',
    comedogenic: 0,
    irritant: 0,
    category: 'solvent',
    description: '화장품의 기본 용매로 사용되는 정제된 물',
    aliases: ['Aqua', 'Purified Water', 'Eau', '물', '증류수']
  },
  {
    id: 2,
    inci: 'Glycerin',
    ko: '글리세린',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '수분을 끌어당겨 피부를 촉촉하게 유지하는 보습제',
    aliases: ['Glycerol', 'Glycerine', '글리세롤']
  },
  {
    id: 3,
    inci: 'Hyaluronic Acid',
    ko: '히알루론산',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '자기 무게의 1000배 수분을 보유할 수 있는 강력한 보습 성분',
    aliases: ['Sodium Hyaluronate', 'HA', '소듐히알루로네이트', '히알루론산나트륨']
  },
  {
    id: 4,
    inci: 'Niacinamide',
    ko: '나이아신아마이드',
    comedogenic: 0,
    irritant: 0,
    category: 'vitamin',
    description: '피부 장벽 강화, 미백, 모공 축소에 효과적인 비타민 B3',
    aliases: ['Nicotinamide', 'Vitamin B3', '니코틴아마이드', '비타민B3']
  },
  {
    id: 5,
    inci: 'Butylene Glycol',
    ko: '부틸렌글라이콜',
    comedogenic: 1,
    irritant: 0,
    category: 'humectant',
    description: '보습 및 제품 텍스처 개선에 사용되는 다가 알코올',
    aliases: ['BG', '1,3-Butanediol', '부틸렌글리콜']
  },
  {
    id: 6,
    inci: 'Dimethicone',
    ko: '디메티콘',
    comedogenic: 1,
    irritant: 0,
    category: 'silicone',
    description: '피부에 보호막을 형성하여 수분 손실을 방지하는 실리콘 오일',
    aliases: ['Polydimethylsiloxane', 'PDMS', '디메치콘', '폴리디메틸실록산']
  },
  {
    id: 7,
    inci: 'Cetearyl Alcohol',
    ko: '세테아릴알코올',
    comedogenic: 2,
    irritant: 0,
    category: 'emollient',
    description: '제품의 질감을 부드럽게 하고 안정화시키는 지방 알코올',
    aliases: ['Cetostearyl Alcohol', '세토스테아릴알코올']
  },
  {
    id: 8,
    inci: 'Cetyl Alcohol',
    ko: '세틸알코올',
    comedogenic: 2,
    irritant: 0,
    category: 'emollient',
    description: '피부를 부드럽게 하고 제품 안정성을 높이는 지방 알코올',
    aliases: ['Palmityl Alcohol', 'Hexadecan-1-ol', '팔미틸알코올']
  },
  {
    id: 9,
    inci: 'Stearic Acid',
    ko: '스테아르산',
    comedogenic: 2,
    irritant: 0,
    category: 'emollient',
    description: '유화 안정제 및 피부 연화제로 사용되는 지방산',
    aliases: ['Octadecanoic Acid', '스테아린산']
  },
  {
    id: 10,
    inci: 'Isopropyl Myristate',
    ko: '이소프로필미리스테이트',
    comedogenic: 5,
    irritant: 3,
    category: 'emollient',
    description: '피부 흡수를 돕지만 모공을 막을 수 있는 합성 에스테르',
    aliases: ['IPM', 'Myristic Acid Isopropyl Ester']
  },
  {
    id: 11,
    inci: 'Cocos Nucifera Oil',
    ko: '코코넛오일',
    comedogenic: 4,
    irritant: 0,
    category: 'oil',
    description: '보습력이 좋지만 코메도제닉 지수가 높은 식물성 오일',
    aliases: ['Coconut Oil', '야자유', '코코넛 오일']
  },
  {
    id: 12,
    inci: 'Isopropyl Palmitate',
    ko: '이소프로필팔미테이트',
    comedogenic: 4,
    irritant: 2,
    category: 'emollient',
    description: '피부 침투력이 높은 합성 에스테르로 모공 막힘 위험이 있음',
    aliases: ['IPP', 'Palmitic Acid Isopropyl Ester']
  },
  {
    id: 13,
    inci: 'Ethylhexyl Palmitate',
    ko: '에틸헥실팔미테이트',
    comedogenic: 4,
    irritant: 0,
    category: 'emollient',
    description: '가벼운 사용감의 에몰리언트지만 코메도제닉 위험이 있음',
    aliases: ['Octyl Palmitate', '2-Ethylhexyl Palmitate', '옥틸팔미테이트']
  },
  {
    id: 14,
    inci: 'Acetylated Lanolin',
    ko: '아세틸화라놀린',
    comedogenic: 4,
    irritant: 0,
    category: 'emollient',
    description: '양모에서 추출한 라놀린을 변형한 피부 연화제',
    aliases: ['Acetylated Lanolin Alcohol', '아세틸레이티드라놀린']
  },
  {
    id: 15,
    inci: 'Sodium Lauryl Sulfate',
    ko: '소듐라우릴설페이트',
    comedogenic: 1,
    irritant: 5,
    category: 'surfactant',
    description: '강력한 세정력을 가진 계면활성제로 피부 자극이 매우 강함',
    aliases: ['SLS', 'Sodium Dodecyl Sulfate', 'SDS', '소듐도데실설페이트']
  },
  {
    id: 16,
    inci: 'Isopropyl Isostearate',
    ko: '이소프로필이소스테아레이트',
    comedogenic: 5,
    irritant: 0,
    category: 'emollient',
    description: '코메도제닉 지수가 매우 높은 합성 에스테르 에몰리언트',
    aliases: ['Isostearic Acid Isopropyl Ester']
  },
  {
    id: 17,
    inci: 'Myristyl Myristate',
    ko: '미리스틸미리스테이트',
    comedogenic: 5,
    irritant: 0,
    category: 'emollient',
    description: '코메도제닉 지수가 매우 높아 여드름 피부에 부적합',
    aliases: ['Tetradecyl Myristate']
  },
  {
    id: 18,
    inci: 'Lauric Acid',
    ko: '라우르산',
    comedogenic: 4,
    irritant: 1,
    category: 'acid',
    description: '항균 효과가 있지만 코메도제닉 지수가 높은 지방산',
    aliases: ['Dodecanoic Acid', '라우릭애시드', '도데칸산']
  },
  {
    id: 19,
    inci: 'Oleic Acid',
    ko: '올레산',
    comedogenic: 3,
    irritant: 2,
    category: 'acid',
    description: '피부 침투를 돕지만 피부 장벽을 약화시킬 수 있는 지방산',
    aliases: ['Cis-9-Octadecenoic Acid', '올레익애시드']
  },
  {
    id: 20,
    inci: 'Centella Asiatica Extract',
    ko: '센텔라아시아티카추출물',
    comedogenic: 1,
    irritant: 0,
    category: 'botanical',
    description: '피부 진정 및 재생에 탁월한 병풀 추출물',
    aliases: ['Cica', 'Gotu Kola Extract', '병풀추출물', '시카']
  },
  {
    id: 21,
    inci: 'Salicylic Acid',
    ko: '살리실산',
    comedogenic: 0,
    irritant: 3,
    category: 'acid',
    description: '모공 속 각질을 녹여내는 지용성 BHA 각질 제거제',
    aliases: ['BHA', 'Beta Hydroxy Acid', '베타히드록시산']
  },
  {
    id: 22,
    inci: 'Melaleuca Alternifolia Leaf Oil',
    ko: '티트리오일',
    comedogenic: 1,
    irritant: 2,
    category: 'botanical',
    description: '항균 및 항염 효과가 있는 천연 에센셜 오일',
    aliases: ['Tea Tree Oil', 'Tea Tree Essential Oil', '티트리잎오일']
  },
  {
    id: 23,
    inci: 'Aloe Barbadensis Leaf Extract',
    ko: '알로에베라잎추출물',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '피부 진정 및 보습 효과가 뛰어난 식물 추출물',
    aliases: ['Aloe Vera', 'Aloe Vera Extract', '알로에베라', '알로에추출물']
  },
  {
    id: 24,
    inci: 'Ceramide NP',
    ko: '세라마이드엔피',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '피부 장벽을 구성하는 핵심 지질로 장벽 회복에 도움',
    aliases: ['Ceramide 3', 'N-Stearoyl Phytosphingosine', '세라마이드3']
  },
  {
    id: 25,
    inci: 'Panthenol',
    ko: '판테놀',
    comedogenic: 0,
    irritant: 0,
    category: 'vitamin',
    description: '비타민 B5 유도체로 피부 재생과 보습에 효과적',
    aliases: ['D-Panthenol', 'Provitamin B5', 'Dexpanthenol', '덱스판테놀', '프로비타민B5']
  },
  {
    id: 26,
    inci: 'Retinol',
    ko: '레티놀',
    comedogenic: 0,
    irritant: 3,
    category: 'vitamin',
    description: '세포 턴오버를 촉진하고 주름 개선에 효과적인 비타민 A',
    aliases: ['Vitamin A', 'Vitamin A Alcohol', '비타민A']
  },
  {
    id: 27,
    inci: 'Adenosine',
    ko: '아데노신',
    comedogenic: 0,
    irritant: 0,
    category: 'peptide',
    description: '한국 식약처 인정 주름 개선 기능성 성분',
    aliases: ['9-β-D-Ribofuranosyladenine']
  },
  {
    id: 28,
    inci: 'Madecassoside',
    ko: '마데카소사이드',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '센텔라아시아티카에서 추출한 피부 재생 및 진정 성분',
    aliases: ['Madecassol', '마데카솔']
  },
  {
    id: 29,
    inci: 'Snail Secretion Filtrate',
    ko: '달팽이분비여과물',
    comedogenic: 0,
    irritant: 0,
    category: 'other',
    description: '피부 재생, 보습, 탄력 개선에 도움을 주는 달팽이 점액 여과물',
    aliases: ['Snail Mucin', '달팽이뮤신', '달팽이점액여과물', 'Snail Extract']
  },
  {
    id: 30,
    inci: 'Propolis Extract',
    ko: '프로폴리스추출물',
    comedogenic: 0,
    irritant: 1,
    category: 'botanical',
    description: '항균 및 항염 효과가 있는 벌집 유래 천연 추출물',
    aliases: ['Bee Propolis', '프로폴리스', '봉교추출물']
  },
  {
    id: 31,
    inci: 'Camellia Sinensis Leaf Extract',
    ko: '녹차잎추출물',
    comedogenic: 1,
    irritant: 0,
    category: 'botanical',
    description: '항산화 효과가 뛰어난 녹차 추출물로 피부 보호에 효과적',
    aliases: ['Green Tea Extract', '녹차추출물', '그린티추출물']
  },
  {
    id: 32,
    inci: '1,2-Hexanediol',
    ko: '1,2-헥산다이올',
    comedogenic: 0,
    irritant: 1,
    category: 'solvent',
    description: '보존 효과를 보조하며 제품의 안정성을 높이는 용매',
    aliases: ['Hexylene Glycol', '헥산디올']
  },
  {
    id: 33,
    inci: 'Cyclomethicone',
    ko: '사이클로메치콘',
    comedogenic: 0,
    irritant: 0,
    category: 'silicone',
    description: '가볍고 빠르게 증발하는 실리콘으로 산뜻한 사용감 제공',
    aliases: ['Cyclopentasiloxane', 'Cyclotetrasiloxane', '사이클로펜타실록산']
  },
  {
    id: 34,
    inci: 'Mineral Oil',
    ko: '미네랄오일',
    comedogenic: 2,
    irritant: 0,
    category: 'emollient',
    description: '피부 위에 보호막을 형성하여 수분 증발을 막는 오일',
    aliases: ['Paraffinum Liquidum', 'Liquid Paraffin', '유동파라핀', '광물유']
  },
  {
    id: 35,
    inci: 'Petrolatum',
    ko: '페트롤라툼',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '강력한 밀폐 효과로 피부 수분 손실을 방지하는 보호제',
    aliases: ['Petroleum Jelly', 'Vaseline', '바셀린', '석유젤리']
  },
  {
    id: 36,
    inci: 'Tocopheryl Acetate',
    ko: '토코페릴아세테이트',
    comedogenic: 0,
    irritant: 0,
    category: 'antioxidant',
    description: '안정화된 비타민 E로 항산화 및 피부 보호 효과',
    aliases: ['Vitamin E Acetate', '비타민E아세테이트', 'Tocopherol Acetate']
  },
  {
    id: 37,
    inci: 'Tocopherol',
    ko: '토코페롤',
    comedogenic: 0,
    irritant: 0,
    category: 'antioxidant',
    description: '천연 비타민 E로 항산화 효과가 뛰어난 피부 보호 성분',
    aliases: ['Vitamin E', 'D-Alpha-Tocopherol', '비타민E', '천연비타민E']
  },
  {
    id: 38,
    inci: 'Ascorbic Acid',
    ko: '아스코르브산',
    comedogenic: 0,
    irritant: 2,
    category: 'vitamin',
    description: '강력한 항산화 및 미백 효과를 가진 비타민 C',
    aliases: ['Vitamin C', 'L-Ascorbic Acid', '비타민C']
  },
  {
    id: 39,
    inci: 'Ascorbyl Glucoside',
    ko: '아스코르빌글루코사이드',
    comedogenic: 0,
    irritant: 1,
    category: 'vitamin',
    description: '안정화된 비타민 C 유도체로 미백 및 항산화 효과',
    aliases: ['AA2G', 'Ascorbic Acid 2-Glucoside']
  },
  {
    id: 40,
    inci: 'Sodium Ascorbyl Phosphate',
    ko: '소듐아스코르빌포스페이트',
    comedogenic: 0,
    irritant: 1,
    category: 'vitamin',
    description: '수용성 비타민 C 유도체로 피부 자극이 적고 안정적',
    aliases: ['SAP', '인산아스코르빌나트륨']
  },
  {
    id: 41,
    inci: 'Phenoxyethanol',
    ko: '페녹시에탄올',
    comedogenic: 0,
    irritant: 1,
    category: 'preservative',
    description: '파라벤 대체로 널리 사용되는 방부제',
    aliases: ['2-Phenoxyethanol', '페녹시에타놀']
  },
  {
    id: 42,
    inci: 'Ethylhexylglycerin',
    ko: '에틸헥실글리세린',
    comedogenic: 0,
    irritant: 1,
    category: 'preservative',
    description: '피부 컨디셔닝 및 방부 보조 효과를 가진 성분',
    aliases: ['Octoxyglycerin', '옥톡시글리세린']
  },
  {
    id: 43,
    inci: 'Methylparaben',
    ko: '메틸파라벤',
    comedogenic: 0,
    irritant: 1,
    category: 'preservative',
    description: '화장품에 널리 사용되는 방부제로 안전성 논란이 있음',
    aliases: ['Methyl 4-Hydroxybenzoate', '메틸4-히드록시벤조에이트']
  },
  {
    id: 44,
    inci: 'Propylparaben',
    ko: '프로필파라벤',
    comedogenic: 0,
    irritant: 1,
    category: 'preservative',
    description: '메틸파라벤보다 강력한 방부력을 가진 파라벤 방부제',
    aliases: ['Propyl 4-Hydroxybenzoate', '프로필4-히드록시벤조에이트']
  },
  {
    id: 45,
    inci: 'Butylparaben',
    ko: '부틸파라벤',
    comedogenic: 0,
    irritant: 2,
    category: 'preservative',
    description: '논란이 있는 파라벤 방부제로 일부 국가에서 제한 사용',
    aliases: ['Butyl 4-Hydroxybenzoate', '부틸4-히드록시벤조에이트']
  },
  {
    id: 46,
    inci: 'Disodium EDTA',
    ko: '디소듐이디티에이',
    comedogenic: 0,
    irritant: 0,
    category: 'other',
    description: '금속 이온을 포집하여 제품의 안정성을 높이는 킬레이트제',
    aliases: ['EDTA Disodium', 'Edetate Disodium', '이디티에이이나트륨']
  },
  {
    id: 47,
    inci: 'Carbomer',
    ko: '카보머',
    comedogenic: 0,
    irritant: 0,
    category: 'thickener',
    description: '젤 타입 제형을 만드는 고분자 점증제',
    aliases: ['Carbopol', 'Polyacrylic Acid', '카르보머', '카보폴']
  },
  {
    id: 48,
    inci: 'Xanthan Gum',
    ko: '잔탄검',
    comedogenic: 0,
    irritant: 0,
    category: 'thickener',
    description: '천연 유래 다당류 점증제로 제품의 점도를 높임',
    aliases: ['Xanthan', '크산탄검']
  },
  {
    id: 49,
    inci: 'Polysorbate 80',
    ko: '폴리소르베이트80',
    comedogenic: 3,
    irritant: 1,
    category: 'emulsifier',
    description: '유화제로 사용되지만 코메도제닉 위험이 있는 계면활성제',
    aliases: ['Tween 80', 'Polyoxyethylene Sorbitan Monooleate', '트윈80']
  },
  {
    id: 50,
    inci: 'Polysorbate 20',
    ko: '폴리소르베이트20',
    comedogenic: 2,
    irritant: 0,
    category: 'emulsifier',
    description: '수용성 유화제로 에센셜 오일 분산에 사용',
    aliases: ['Tween 20', 'Polyoxyethylene Sorbitan Monolaurate', '트윈20']
  },
  {
    id: 51,
    inci: 'Sorbitan Oleate',
    ko: '소르비탄올레이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emulsifier',
    description: '유중수적(W/O) 유화제로 사용되는 비이온성 계면활성제',
    aliases: ['Span 80', '스판80', '소르비탄모노올레이트']
  },
  {
    id: 52,
    inci: 'Glyceryl Stearate',
    ko: '글리세릴스테아레이트',
    comedogenic: 2,
    irritant: 0,
    category: 'emulsifier',
    description: '크림 및 로션의 유화를 돕는 비이온성 유화제',
    aliases: ['GMS', 'Glyceryl Monostearate', '글리세릴모노스테아레이트']
  },
  {
    id: 53,
    inci: 'PEG-100 Stearate',
    ko: '피이지-100스테아레이트',
    comedogenic: 1,
    irritant: 0,
    category: 'emulsifier',
    description: '수중유적(O/W) 유화에 사용되는 비이온성 유화제',
    aliases: ['Polyoxyethylene Stearate']
  },
  {
    id: 54,
    inci: 'Ceteareth-20',
    ko: '세테아레스-20',
    comedogenic: 2,
    irritant: 0,
    category: 'emulsifier',
    description: '크림과 로션의 유화에 사용되는 PEG 유도체 유화제',
    aliases: ['Polyoxyethylene Cetostearyl Ether']
  },
  {
    id: 55,
    inci: 'Squalane',
    ko: '스쿠알란',
    comedogenic: 1,
    irritant: 0,
    category: 'emollient',
    description: '인체 피지와 유사한 구조로 흡수가 빠르고 가벼운 오일',
    aliases: ['Hydrogenated Squalene', '수소첨가스쿠알렌']
  },
  {
    id: 56,
    inci: 'Jojoba Oil',
    ko: '호호바오일',
    comedogenic: 2,
    irritant: 0,
    category: 'oil',
    description: '인체 피지와 유사한 왁스 에스테르로 피부 친화력이 높음',
    aliases: ['Simmondsia Chinensis Seed Oil', '시몬드시아치넨시스씨오일']
  },
  {
    id: 57,
    inci: 'Argania Spinosa Kernel Oil',
    ko: '아르간오일',
    comedogenic: 0,
    irritant: 0,
    category: 'oil',
    description: '비타민 E가 풍부한 모로코산 오일로 보습 및 영양 공급',
    aliases: ['Argan Oil', '아르가니아스피노사커널오일']
  },
  {
    id: 58,
    inci: 'Rosa Canina Fruit Oil',
    ko: '로즈힙오일',
    comedogenic: 1,
    irritant: 0,
    category: 'oil',
    description: '비타민 A와 C가 풍부하여 흉터 개선 및 피부 재생에 효과적',
    aliases: ['Rosehip Oil', 'Rosehip Seed Oil', '로즈힙씨오일']
  },
  {
    id: 59,
    inci: 'Helianthus Annuus Seed Oil',
    ko: '해바라기씨오일',
    comedogenic: 0,
    irritant: 0,
    category: 'oil',
    description: '리놀레산이 풍부하여 피부 장벽 강화에 도움을 주는 오일',
    aliases: ['Sunflower Seed Oil', '해바라기유', '선플라워씨드오일']
  },
  {
    id: 60,
    inci: 'Olea Europaea Fruit Oil',
    ko: '올리브오일',
    comedogenic: 2,
    irritant: 0,
    category: 'oil',
    description: '올레산이 풍부한 식물성 오일로 보습 및 영양 공급',
    aliases: ['Olive Oil', 'Olive Fruit Oil', '올리브열매오일']
  },
  {
    id: 61,
    inci: 'Prunus Amygdalus Dulcis Oil',
    ko: '스위트아몬드오일',
    comedogenic: 2,
    irritant: 0,
    category: 'oil',
    description: '부드럽고 가벼운 사용감의 식물성 캐리어 오일',
    aliases: ['Sweet Almond Oil', 'Almond Oil', '아몬드오일']
  },
  {
    id: 62,
    inci: 'Vitis Vinifera Seed Oil',
    ko: '포도씨오일',
    comedogenic: 1,
    irritant: 0,
    category: 'oil',
    description: '리놀레산이 풍부하고 가벼운 사용감의 식물성 오일',
    aliases: ['Grape Seed Oil', 'Grapeseed Oil', '그레이프씨드오일']
  },
  {
    id: 63,
    inci: 'Persea Gratissima Oil',
    ko: '아보카도오일',
    comedogenic: 2,
    irritant: 0,
    category: 'oil',
    description: '비타민 E, 오메가-9이 풍부한 영양 오일',
    aliases: ['Avocado Oil', '아보카도유']
  },
  {
    id: 64,
    inci: 'Ricinus Communis Seed Oil',
    ko: '피마자유',
    comedogenic: 1,
    irritant: 0,
    category: 'oil',
    description: '점성이 높은 식물성 오일로 보습 및 밀폐 효과',
    aliases: ['Castor Oil', '캐스터오일']
  },
  {
    id: 65,
    inci: 'Butyrospermum Parkii Butter',
    ko: '시어버터',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '피부 장벽을 강화하고 깊은 보습을 제공하는 식물성 버터',
    aliases: ['Shea Butter', 'Shea Nut Butter', '카리테버터']
  },
  {
    id: 66,
    inci: 'Theobroma Cacao Seed Butter',
    ko: '코코아버터',
    comedogenic: 4,
    irritant: 0,
    category: 'emollient',
    description: '보습력이 높지만 모공을 막을 수 있는 식물성 버터',
    aliases: ['Cocoa Butter', '카카오버터', '카카오씨버터']
  },
  {
    id: 67,
    inci: 'Lanolin',
    ko: '라놀린',
    comedogenic: 1,
    irritant: 0,
    category: 'emollient',
    description: '양모에서 추출한 피부 연화제로 뛰어난 보습 효과',
    aliases: ['Wool Wax', 'Wool Fat', '양모지', '울왁스']
  },
  {
    id: 68,
    inci: 'Beeswax',
    ko: '밀랍',
    comedogenic: 2,
    irritant: 0,
    category: 'wax',
    description: '천연 왁스로 제품의 질감과 안정성을 높이고 보호막을 형성',
    aliases: ['Cera Alba', 'Cera Flava', '비즈왁스', '세라알바']
  },
  {
    id: 69,
    inci: 'Candelilla Wax',
    ko: '칸데릴라왁스',
    comedogenic: 1,
    irritant: 0,
    category: 'wax',
    description: '식물성 왁스로 립 제품과 스틱형 화장품에 사용',
    aliases: ['Euphorbia Cerifera Wax', '유포르비아세리페라왁스']
  },
  {
    id: 70,
    inci: 'Carnauba Wax',
    ko: '카르나우바왁스',
    comedogenic: 1,
    irritant: 0,
    category: 'wax',
    description: '경도가 높은 식물성 왁스로 제품에 광택과 구조를 부여',
    aliases: ['Copernicia Cerifera Wax', '카나우바왁스']
  },
  {
    id: 71,
    inci: 'Cetearyl Glucoside',
    ko: '세테아릴글루코사이드',
    comedogenic: 0,
    irritant: 0,
    category: 'emulsifier',
    description: '천연 유래 비이온성 유화제로 피부 자극이 적음',
    aliases: ['Cetostearyl Glucoside']
  },
  {
    id: 72,
    inci: 'Glycolic Acid',
    ko: '글리콜산',
    comedogenic: 0,
    irritant: 3,
    category: 'acid',
    description: '가장 작은 분자의 AHA로 각질 제거 및 피부결 개선에 효과적',
    aliases: ['AHA', 'Alpha Hydroxy Acid', 'Hydroxyacetic Acid', '알파히드록시산']
  },
  {
    id: 73,
    inci: 'Lactic Acid',
    ko: '젖산',
    comedogenic: 0,
    irritant: 2,
    category: 'acid',
    description: '부드러운 각질 제거와 보습 효과를 동시에 제공하는 AHA',
    aliases: ['Milk Acid', '유산', '락틱애시드']
  },
  {
    id: 74,
    inci: 'Mandelic Acid',
    ko: '만델산',
    comedogenic: 0,
    irritant: 1,
    category: 'acid',
    description: '분자가 커서 자극이 적은 AHA로 민감성 피부에 적합',
    aliases: ['Amygdalic Acid', '아몬드산', '만델릭애시드']
  },
  {
    id: 75,
    inci: 'Azelaic Acid',
    ko: '아젤라산',
    comedogenic: 0,
    irritant: 1,
    category: 'acid',
    description: '여드름, 주사 치료 및 미백에 효과적인 디카르복시산',
    aliases: ['Nonanedioic Acid', '아젤라익애시드']
  },
  {
    id: 76,
    inci: 'Tranexamic Acid',
    ko: '트라넥사믹애시드',
    comedogenic: 0,
    irritant: 0,
    category: 'acid',
    description: '색소침착 개선 및 미백 효과가 있는 아미노산 유도체',
    aliases: ['TXA', 'Trans-4-Aminomethylcyclohexanecarboxylic Acid', '트라넥삼산']
  },
  {
    id: 77,
    inci: 'Kojic Acid',
    ko: '코직산',
    comedogenic: 0,
    irritant: 2,
    category: 'acid',
    description: '멜라닌 생성을 억제하여 미백 효과를 나타내는 성분',
    aliases: ['Kojic Acid', '코지산']
  },
  {
    id: 78,
    inci: 'Citric Acid',
    ko: '시트르산',
    comedogenic: 0,
    irritant: 2,
    category: 'acid',
    description: 'pH 조절제로 사용되며 약한 각질 제거 효과',
    aliases: ['구연산', 'Citric Acid Anhydrous']
  },
  {
    id: 79,
    inci: 'Sodium Hydroxide',
    ko: '수산화나트륨',
    comedogenic: 0,
    irritant: 4,
    category: 'other',
    description: 'pH 조절제로 소량 사용되며 단독으로는 강한 자극',
    aliases: ['NaOH', 'Caustic Soda', 'Lye', '가성소다']
  },
  {
    id: 80,
    inci: 'Triethanolamine',
    ko: '트리에탄올아민',
    comedogenic: 0,
    irritant: 2,
    category: 'other',
    description: 'pH 조절 및 유화 보조에 사용되는 아민 성분',
    aliases: ['TEA', 'Trolamine', '트리에타놀아민']
  },
  {
    id: 81,
    inci: 'Allantoin',
    ko: '알란토인',
    comedogenic: 0,
    irritant: 0,
    category: 'other',
    description: '피부 진정 및 세포 재생을 촉진하는 피부 보호 성분',
    aliases: ['5-Ureidohydantoin', '요소히단토인']
  },
  {
    id: 82,
    inci: 'Betaine',
    ko: '베타인',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '사탕무에서 추출한 천연 보습제로 피부를 촉촉하게 유지',
    aliases: ['Trimethylglycine', 'TMG', '트리메틸글리신']
  },
  {
    id: 83,
    inci: 'Propanediol',
    ko: '프로판다이올',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '옥수수 유래 천연 보습제로 제품의 흡수를 돕는 용매',
    aliases: ['1,3-Propanediol', 'Bio-PDO', '프로판디올']
  },
  {
    id: 84,
    inci: 'Propylene Glycol',
    ko: '프로필렌글라이콜',
    comedogenic: 0,
    irritant: 2,
    category: 'humectant',
    description: '보습 및 제품 침투력을 높이는 다가 알코올',
    aliases: ['PG', '1,2-Propanediol', '프로필렌글리콜']
  },
  {
    id: 85,
    inci: 'Polyglyceryl-10 Laurate',
    ko: '폴리글리세릴-10라우레이트',
    comedogenic: 0,
    irritant: 0,
    category: 'emulsifier',
    description: '자극이 적은 천연 유래 유화제',
    aliases: ['Decaglycerol Monolaurate']
  },
  {
    id: 86,
    inci: 'Sodium Laureth Sulfate',
    ko: '소듐라우레스설페이트',
    comedogenic: 0,
    irritant: 3,
    category: 'surfactant',
    description: 'SLS보다 순한 세정제이지만 여전히 자극 가능성이 있음',
    aliases: ['SLES', 'Sodium Lauryl Ether Sulfate', '소듐라우릴에테르설페이트']
  },
  {
    id: 87,
    inci: 'Cocamidopropyl Betaine',
    ko: '코카미도프로필베타인',
    comedogenic: 0,
    irritant: 1,
    category: 'surfactant',
    description: '코코넛 유래 순한 양쪽성 계면활성제로 거품을 생성',
    aliases: ['CAPB', '코카미도프로필베타인']
  },
  {
    id: 88,
    inci: 'Decyl Glucoside',
    ko: '데실글루코사이드',
    comedogenic: 0,
    irritant: 0,
    category: 'surfactant',
    description: '식물 유래 순한 비이온성 계면활성제',
    aliases: ['Decyl Polyglucose', '데실폴리글루코스']
  },
  {
    id: 89,
    inci: 'Coco-Glucoside',
    ko: '코코글루코사이드',
    comedogenic: 0,
    irritant: 0,
    category: 'surfactant',
    description: '코코넛 유래 천연 비이온성 계면활성제로 순함',
    aliases: ['Coconut Glucoside']
  },
  {
    id: 90,
    inci: 'Sodium Cocoyl Isethionate',
    ko: '소듐코코일이세티오네이트',
    comedogenic: 0,
    irritant: 1,
    category: 'surfactant',
    description: '피부와 유사한 pH에서 작용하는 순한 음이온 계면활성제',
    aliases: ['SCI', 'Baby Foam', '아기거품']
  },
  {
    id: 91,
    inci: 'Retinyl Palmitate',
    ko: '레티닐팔미테이트',
    comedogenic: 0,
    irritant: 1,
    category: 'vitamin',
    description: '레티놀보다 순한 비타민 A 유도체로 피부 재생 촉진',
    aliases: ['Vitamin A Palmitate', '비타민A팔미테이트']
  },
  {
    id: 92,
    inci: 'Retinal',
    ko: '레티날',
    comedogenic: 0,
    irritant: 2,
    category: 'vitamin',
    description: '레티놀보다 강력하고 레티노산에 가까운 비타민 A 유도체',
    aliases: ['Retinaldehyde', '레티날데하이드']
  },
  {
    id: 93,
    inci: 'Bakuchiol',
    ko: '바쿠치올',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '천연 레티놀 대안으로 항노화 효과가 있는 식물 성분',
    aliases: ['Babchi Extract', '보골지추출물']
  },
  {
    id: 94,
    inci: 'Ceramide AP',
    ko: '세라마이드에이피',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '피부 장벽 회복을 돕는 필수 세라마이드',
    aliases: ['Ceramide 6 II', 'Ceramide 6II', '세라마이드6II']
  },
  {
    id: 95,
    inci: 'Ceramide EOP',
    ko: '세라마이드이오피',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '피부 장벽을 구성하는 중요한 세라마이드',
    aliases: ['Ceramide 1', '세라마이드1']
  },
  {
    id: 96,
    inci: 'Cholesterol',
    ko: '콜레스테롤',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '피부 장벽을 구성하는 지질로 세라마이드와 시너지 효과',
    aliases: ['Cholesterin']
  },
  {
    id: 97,
    inci: 'Phytosphingosine',
    ko: '피토스핑고신',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '피부 장벽 강화 및 항균 효과를 가진 스핑고이드 베이스',
    aliases: ['4-Hydroxysphinganine']
  },
  {
    id: 98,
    inci: 'Madecassic Acid',
    ko: '마데카스산',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '센텔라아시아티카 유래 성분으로 콜라겐 합성 촉진',
    aliases: ['Madecassic Acid']
  },
  {
    id: 99,
    inci: 'Asiaticoside',
    ko: '아시아티코사이드',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '센텔라아시아티카 유래 성분으로 피부 재생 촉진',
    aliases: ['Asiaticoside']
  },
  {
    id: 100,
    inci: 'Asiatic Acid',
    ko: '아시아틱산',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '센텔라아시아티카 유래 성분으로 항산화 및 진정 효과',
    aliases: ['Asiatic Acid']
  },
  {
    id: 101,
    inci: 'Mugwort Extract',
    ko: '쑥추출물',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '항염 및 진정 효과가 뛰어난 한방 성분',
    aliases: ['Artemisia Princeps Extract', 'Artemisia Vulgaris Extract', '아르테미시아추출물']
  },
  {
    id: 102,
    inci: 'Bifida Ferment Lysate',
    ko: '비피다발효용해물',
    comedogenic: 0,
    irritant: 0,
    category: 'other',
    description: '피부 면역력 강화 및 재생에 도움을 주는 발효 성분',
    aliases: ['Bifida Lysate', '비피더스발효여과물']
  },
  {
    id: 103,
    inci: 'Galactomyces Ferment Filtrate',
    ko: '갈락토미세스발효여과물',
    comedogenic: 0,
    irritant: 0,
    category: 'other',
    description: '피부 톤 개선 및 보습에 효과적인 효모 발효 성분',
    aliases: ['Galactomyces', 'Pitera', '갈락토미세스', '피테라']
  },
  {
    id: 104,
    inci: 'Saccharomyces Ferment Filtrate',
    ko: '사카로미세스발효여과물',
    comedogenic: 0,
    irritant: 0,
    category: 'other',
    description: '효모 발효 여과물로 피부 장벽 강화 및 보습 효과',
    aliases: ['Yeast Ferment', '이스트발효여과물']
  },
  {
    id: 105,
    inci: 'Rice Ferment Filtrate',
    ko: '쌀발효여과물',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '쌀겨를 발효시킨 여과물로 미백 및 보습 효과',
    aliases: ['Sake Filtrate', 'Oryza Sativa Ferment Filtrate', '사케필트레이트']
  },
  {
    id: 106,
    inci: 'Dimethicone/Vinyl Dimethicone Crosspolymer',
    ko: '디메티콘/비닐디메티콘크로스폴리머',
    comedogenic: 0,
    irritant: 0,
    category: 'silicone',
    description: '실키한 사용감을 제공하는 실리콘 엘라스토머',
    aliases: ['Silicone Elastomer']
  },
  {
    id: 107,
    inci: 'Cyclopentasiloxane',
    ko: '사이클로펜타실록산',
    comedogenic: 0,
    irritant: 0,
    category: 'silicone',
    description: '가볍고 빠르게 증발하는 휘발성 실리콘',
    aliases: ['D5', 'Cyclomethicone']
  },
  {
    id: 108,
    inci: 'Cyclohexasiloxane',
    ko: '사이클로헥사실록산',
    comedogenic: 0,
    irritant: 0,
    category: 'silicone',
    description: '가벼운 사용감을 제공하는 휘발성 실리콘',
    aliases: ['D6']
  },
  {
    id: 109,
    inci: 'Dimethiconol',
    ko: '디메티코놀',
    comedogenic: 1,
    irritant: 0,
    category: 'silicone',
    description: '모발 및 피부에 윤기를 부여하는 실리콘 유도체',
    aliases: ['Hydroxyl-terminated PDMS']
  },
  {
    id: 110,
    inci: 'Amodimethicone',
    ko: '아모디메티콘',
    comedogenic: 0,
    irritant: 0,
    category: 'silicone',
    description: '모발 손상 부위에 선택적으로 흡착하는 변성 실리콘',
    aliases: ['Amino Dimethicone']
  },
  {
    id: 111,
    inci: 'Ethylhexyl Methoxycinnamate',
    ko: '에틸헥실메톡시신나메이트',
    comedogenic: 0,
    irritant: 1,
    category: 'uv_filter',
    description: 'UVB 차단에 널리 사용되는 유기 자외선 차단 성분',
    aliases: ['Octinoxate', 'Octyl Methoxycinnamate', 'OMC', '옥티녹세이트']
  },
  {
    id: 112,
    inci: 'Butyl Methoxydibenzoylmethane',
    ko: '부틸메톡시디벤조일메탄',
    comedogenic: 0,
    irritant: 1,
    category: 'uv_filter',
    description: 'UVA 차단에 효과적인 유기 자외선 차단 성분',
    aliases: ['Avobenzone', 'Parsol 1789', '아보벤존']
  },
  {
    id: 113,
    inci: 'Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine',
    ko: '비스에틸헥실옥시페놀메톡시페닐트리아진',
    comedogenic: 0,
    irritant: 0,
    category: 'uv_filter',
    description: '광안정성이 뛰어난 광범위 자외선 차단 성분',
    aliases: ['Tinosorb S', 'Bemotrizinol', '티노소르브S', '베모트리지놀']
  },
  {
    id: 114,
    inci: 'Diethylamino Hydroxybenzoyl Hexyl Benzoate',
    ko: '디에틸아미노히드록시벤조일헥실벤조에이트',
    comedogenic: 0,
    irritant: 0,
    category: 'uv_filter',
    description: 'UVA 차단에 효과적인 차세대 유기 자외선 차단 성분',
    aliases: ['Uvinul A Plus', 'DHHB', '유비눌에이플러스']
  },
  {
    id: 115,
    inci: 'Zinc Oxide',
    ko: '징크옥사이드',
    comedogenic: 0,
    irritant: 0,
    category: 'mineral',
    description: 'UVA/UVB를 물리적으로 차단하는 무기 자외선 차단 성분',
    aliases: ['ZnO', '산화아연']
  },
  {
    id: 116,
    inci: 'Titanium Dioxide',
    ko: '티타늄디옥사이드',
    comedogenic: 0,
    irritant: 0,
    category: 'mineral',
    description: 'UVB와 단파장 UVA를 물리적으로 차단하는 무기 자외선 차단제',
    aliases: ['TiO2', '이산화티탄', 'CI 77891']
  },
  {
    id: 117,
    inci: 'Ethylhexyl Triazone',
    ko: '에틸헥실트리아존',
    comedogenic: 0,
    irritant: 0,
    category: 'uv_filter',
    description: '높은 UVB 차단 효과를 가진 광안정성이 우수한 차단제',
    aliases: ['Uvinul T 150', 'Octyl Triazone', '유비눌T150']
  },
  {
    id: 118,
    inci: 'Homosalate',
    ko: '호모살레이트',
    comedogenic: 0,
    irritant: 1,
    category: 'uv_filter',
    description: 'UVB 차단에 사용되는 유기 자외선 흡수제',
    aliases: ['Homomenthyl Salicylate', 'HMS']
  },
  {
    id: 119,
    inci: 'Octocrylene',
    ko: '옥토크릴렌',
    comedogenic: 0,
    irritant: 1,
    category: 'uv_filter',
    description: 'UVB 차단 및 다른 UV 필터 안정화에 사용되는 성분',
    aliases: ['Octocrilene']
  },
  {
    id: 120,
    inci: 'Isopropyl Alcohol',
    ko: '이소프로필알코올',
    comedogenic: 0,
    irritant: 4,
    category: 'solvent',
    description: '빠르게 증발하는 용매로 피부 건조와 자극을 유발할 수 있음',
    aliases: ['IPA', 'Isopropanol', 'Rubbing Alcohol', '이소프로판올']
  },
  {
    id: 121,
    inci: 'Denatured Alcohol',
    ko: '변성알코올',
    comedogenic: 0,
    irritant: 3,
    category: 'solvent',
    description: '빠른 건조감을 주지만 피부 장벽을 약화시킬 수 있는 알코올',
    aliases: ['Alcohol Denat.', 'SD Alcohol', 'Ethanol', '에탄올']
  },
  {
    id: 122,
    inci: 'Cetyl Ethylhexanoate',
    ko: '세틸에틸헥사노에이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emollient',
    description: '가벼운 사용감의 합성 에스테르이지만 코메도제닉 위험 있음',
    aliases: ['Cetyl 2-Ethylhexanoate', 'Cetyl Octanoate']
  },
  {
    id: 123,
    inci: 'Isocetyl Stearate',
    ko: '이소세틸스테아레이트',
    comedogenic: 4,
    irritant: 0,
    category: 'emollient',
    description: '코메도제닉 지수가 높은 합성 에스테르 에몰리언트',
    aliases: ['Isocetyl Stearic Acid']
  },
  {
    id: 124,
    inci: 'Isostearyl Isostearate',
    ko: '이소스테아릴이소스테아레이트',
    comedogenic: 4,
    irritant: 0,
    category: 'emollient',
    description: '높은 보습력이 있지만 코메도제닉 위험이 큰 에스테르',
    aliases: ['Isostearic Acid Isostearyl Ester']
  },
  {
    id: 125,
    inci: 'Myristyl Lactate',
    ko: '미리스틸락테이트',
    comedogenic: 4,
    irritant: 2,
    category: 'emollient',
    description: '피부 연화 효과가 있지만 모공을 막을 수 있는 성분',
    aliases: ['Myristic Acid Lactate']
  },
  {
    id: 126,
    inci: 'PPG-2 Myristyl Ether Propionate',
    ko: '피피지-2미리스틸에테르프로피오네이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emollient',
    description: '합성 에몰리언트로 코메도제닉 위험이 있음',
    aliases: ['Crodamol PMP']
  },
  {
    id: 127,
    inci: 'Decyl Oleate',
    ko: '데실올레이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emollient',
    description: '가벼운 사용감의 에스테르이지만 코메도제닉 위험 있음',
    aliases: ['Oleic Acid Decyl Ester']
  },
  {
    id: 128,
    inci: 'Octyl Stearate',
    ko: '옥틸스테아레이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emollient',
    description: '피부 연화 효과가 있지만 코메도제닉 위험이 있는 에스테르',
    aliases: ['2-Ethylhexyl Stearate', 'Ethylhexyl Stearate']
  },
  {
    id: 129,
    inci: 'Isodecyl Oleate',
    ko: '이소데실올레이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emollient',
    description: '비교적 가벼운 에스테르이지만 코메도제닉 위험이 있음',
    aliases: ['Oleic Acid Isodecyl Ester']
  },
  {
    id: 130,
    inci: 'PEG-16 Lanolin',
    ko: '피이지-16라놀린',
    comedogenic: 4,
    irritant: 0,
    category: 'emollient',
    description: 'PEG 처리된 라놀린으로 코메도제닉 위험이 높음',
    aliases: ['Polyoxyethylene Lanolin']
  },
  {
    id: 131,
    inci: 'Wheat Germ Oil',
    ko: '소맥배아유',
    comedogenic: 5,
    irritant: 0,
    category: 'oil',
    description: '비타민 E가 풍부하지만 코메도제닉 지수가 매우 높은 오일',
    aliases: ['Triticum Vulgare Germ Oil', '밀배아오일']
  },
  {
    id: 132,
    inci: 'Linseed Oil',
    ko: '아마씨유',
    comedogenic: 4,
    irritant: 0,
    category: 'oil',
    description: '오메가-3가 풍부하지만 코메도제닉 지수가 높은 오일',
    aliases: ['Linum Usitatissimum Seed Oil', 'Flaxseed Oil', '아마인유']
  },
  {
    id: 133,
    inci: 'Mink Oil',
    ko: '밍크오일',
    comedogenic: 3,
    irritant: 0,
    category: 'oil',
    description: '동물성 오일로 보습력이 높지만 코메도제닉 위험 있음',
    aliases: ['Mustela Oil']
  },
  {
    id: 134,
    inci: 'Sesame Oil',
    ko: '참깨오일',
    comedogenic: 2,
    irritant: 0,
    category: 'oil',
    description: '항산화 성분이 풍부한 식물성 오일',
    aliases: ['Sesamum Indicum Seed Oil', '세서미오일', '참기름']
  },
  {
    id: 135,
    inci: 'Hemp Seed Oil',
    ko: '대마씨오일',
    comedogenic: 0,
    irritant: 0,
    category: 'oil',
    description: '오메가-3, 6 비율이 이상적인 비코메도제닉 오일',
    aliases: ['Cannabis Sativa Seed Oil', '헴프씨드오일']
  },
  {
    id: 136,
    inci: 'Safflower Oil',
    ko: '홍화유',
    comedogenic: 0,
    irritant: 0,
    category: 'oil',
    description: '리놀레산이 풍부하여 피부 장벽 강화에 효과적인 오일',
    aliases: ['Carthamus Tinctorius Seed Oil', '잇꽃씨오일']
  },
  {
    id: 137,
    inci: 'Neem Oil',
    ko: '님오일',
    comedogenic: 1,
    irritant: 1,
    category: 'oil',
    description: '항균 및 항염 효과를 가진 인도 전통 약용 오일',
    aliases: ['Azadirachta Indica Seed Oil', '님씨오일']
  },
  {
    id: 138,
    inci: 'Marula Oil',
    ko: '마룰라오일',
    comedogenic: 0,
    irritant: 0,
    category: 'oil',
    description: '항산화 성분이 풍부한 아프리카산 고급 오일',
    aliases: ['Sclerocarya Birrea Seed Oil', '마루라오일']
  },
  {
    id: 139,
    inci: 'Tamanu Oil',
    ko: '타마누오일',
    comedogenic: 2,
    irritant: 0,
    category: 'oil',
    description: '항염 및 상처 치유 효과가 있는 열대 식물 오일',
    aliases: ['Calophyllum Inophyllum Seed Oil', '칼로필럼오일']
  },
  {
    id: 140,
    inci: 'Evening Primrose Oil',
    ko: '달맞이꽃종자유',
    comedogenic: 2,
    irritant: 0,
    category: 'oil',
    description: '감마리놀렌산이 풍부하여 피부 진정에 도움을 주는 오일',
    aliases: ['Oenothera Biennis Oil', '이브닝프림로즈오일']
  },
  {
    id: 141,
    inci: 'Sorbitan Stearate',
    ko: '소르비탄스테아레이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emulsifier',
    description: '유중수적 유화에 사용되는 비이온성 유화제',
    aliases: ['Span 60', '스판60']
  },
  {
    id: 142,
    inci: 'PEG-8 Stearate',
    ko: '피이지-8스테아레이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emulsifier',
    description: 'PEG 유도체 유화제로 코메도제닉 위험이 있음',
    aliases: ['Polyoxyethylene 8 Stearate']
  },
  {
    id: 143,
    inci: 'Algae Extract',
    ko: '해조류추출물',
    comedogenic: 3,
    irritant: 0,
    category: 'botanical',
    description: '미네랄이 풍부하지만 코메도제닉 위험이 있는 해양 추출물',
    aliases: ['Seaweed Extract', '해초추출물', '씨위드추출물']
  },
  {
    id: 144,
    inci: 'Caprylic/Capric Triglyceride',
    ko: '카프릴릭/카프릭트리글리세라이드',
    comedogenic: 1,
    irritant: 0,
    category: 'emollient',
    description: '코코넛 유래 가벼운 에몰리언트로 피부 흡수가 빠름',
    aliases: ['CCT', 'MCT Oil', '중쇄지방산트리글리세라이드']
  },
  {
    id: 145,
    inci: 'Isononyl Isononanoate',
    ko: '이소노닐이소노나노에이트',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '가볍고 산뜻한 사용감의 합성 에몰리언트',
    aliases: ['Isononanoic Acid Isononyl Ester']
  },
  {
    id: 146,
    inci: 'C12-15 Alkyl Benzoate',
    ko: '씨12-15알킬벤조에이트',
    comedogenic: 1,
    irritant: 0,
    category: 'emollient',
    description: '가벼운 사용감의 에몰리언트로 자외선 차단제 분산에 사용',
    aliases: ['Alkyl Benzoate']
  },
  {
    id: 147,
    inci: 'Diisopropyl Adipate',
    ko: '디이소프로필아디페이트',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '가벼운 사용감의 합성 에몰리언트로 빠르게 흡수',
    aliases: ['DIPA']
  },
  {
    id: 148,
    inci: 'Coco-Caprylate/Caprate',
    ko: '코코카프릴레이트/카프레이트',
    comedogenic: 1,
    irritant: 0,
    category: 'emollient',
    description: '코코넛 유래 가벼운 에몰리언트로 실리콘 대체제로 인기',
    aliases: ['Coco-Caprylate']
  },
  {
    id: 149,
    inci: 'Hydrogenated Polyisobutene',
    ko: '수소첨가폴리이소부텐',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '비극성 에몰리언트로 립 제품과 메이크업에 사용',
    aliases: ['Hydrogenated Poly(Isobutylene)']
  },
  {
    id: 150,
    inci: 'Panthenyl Triacetate',
    ko: '판테닐트리아세테이트',
    comedogenic: 0,
    irritant: 0,
    category: 'vitamin',
    description: '판테놀의 지용성 유도체로 피부 보습 및 재생 효과',
    aliases: ['Vitamin B5 Triacetate']
  },
  {
    id: 151,
    inci: 'Copper Tripeptide-1',
    ko: '구리트리펩타이드-1',
    comedogenic: 0,
    irritant: 0,
    category: 'peptide',
    description: '콜라겐 합성 촉진 및 피부 재생에 효과적인 구리 펩타이드',
    aliases: ['GHK-Cu', 'Copper Peptide', '구리펩타이드']
  },
  {
    id: 152,
    inci: 'Palmitoyl Tripeptide-1',
    ko: '팔미토일트리펩타이드-1',
    comedogenic: 0,
    irritant: 0,
    category: 'peptide',
    description: '콜라겐 합성을 촉진하여 주름 개선에 효과적인 펩타이드',
    aliases: ['Pal-GHK', 'Matrixyl 3000 Component']
  },
  {
    id: 153,
    inci: 'Palmitoyl Tetrapeptide-7',
    ko: '팔미토일테트라펩타이드-7',
    comedogenic: 0,
    irritant: 0,
    category: 'peptide',
    description: '항염 효과로 피부 노화를 방지하는 펩타이드',
    aliases: ['Matrixyl 3000 Component']
  },
  {
    id: 154,
    inci: 'Acetyl Hexapeptide-8',
    ko: '아세틸헥사펩타이드-8',
    comedogenic: 0,
    irritant: 0,
    category: 'peptide',
    description: '표정 근육 이완으로 주름을 완화하는 보톡스 유사 펩타이드',
    aliases: ['Argireline', '아르지렐린']
  },
  {
    id: 155,
    inci: 'Palmitoyl Pentapeptide-4',
    ko: '팔미토일펜타펩타이드-4',
    comedogenic: 0,
    irritant: 0,
    category: 'peptide',
    description: '콜라겐과 엘라스틴 합성을 촉진하는 항노화 펩타이드',
    aliases: ['Matrixyl', '마트릭실']
  },
  {
    id: 156,
    inci: 'Epidermal Growth Factor',
    ko: '표피성장인자',
    comedogenic: 0,
    irritant: 0,
    category: 'peptide',
    description: '세포 성장과 재생을 촉진하는 성장인자',
    aliases: ['EGF', 'rh-Oligopeptide-1', '이지에프']
  },
  {
    id: 157,
    inci: 'Licorice Root Extract',
    ko: '감초추출물',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '미백, 항염, 진정 효과가 있는 감초 유래 추출물',
    aliases: ['Glycyrrhiza Glabra Root Extract', 'Glabridin', '글라브리딘']
  },
  {
    id: 158,
    inci: 'Chamomile Extract',
    ko: '캐모마일추출물',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '항염 및 진정 효과가 뛰어난 천연 식물 추출물',
    aliases: ['Matricaria Chamomilla Extract', 'Chamomilla Recutita Extract', '카모마일추출물']
  },
  {
    id: 159,
    inci: 'Rosmarinus Officinalis Leaf Extract',
    ko: '로즈마리잎추출물',
    comedogenic: 1,
    irritant: 1,
    category: 'botanical',
    description: '항산화 및 항균 효과가 있는 허브 추출물',
    aliases: ['Rosemary Extract', '로즈마리추출물']
  },
  {
    id: 160,
    inci: 'Lavandula Angustifolia Oil',
    ko: '라벤더오일',
    comedogenic: 1,
    irritant: 2,
    category: 'fragrance',
    description: '진정 효과가 있지만 에센셜 오일로 자극 가능성이 있음',
    aliases: ['Lavender Oil', 'Lavender Essential Oil', '라벤더에센셜오일']
  },
  {
    id: 161,
    inci: 'Citrus Limon Peel Oil',
    ko: '레몬껍질오일',
    comedogenic: 2,
    irritant: 4,
    category: 'fragrance',
    description: '광독성 위험이 있고 피부 자극이 강한 시트러스 오일',
    aliases: ['Lemon Oil', 'Lemon Peel Oil', '레몬오일']
  },
  {
    id: 162,
    inci: 'Citrus Aurantium Bergamia Fruit Oil',
    ko: '베르가못오일',
    comedogenic: 2,
    irritant: 4,
    category: 'fragrance',
    description: '광독성 위험이 높은 시트러스 에센셜 오일',
    aliases: ['Bergamot Oil', '베르가모트오일']
  },
  {
    id: 163,
    inci: 'Linalool',
    ko: '리날룰',
    comedogenic: 0,
    irritant: 3,
    category: 'fragrance',
    description: '알레르기 반응을 유발할 수 있는 향료 알레르겐 성분',
    aliases: ['DL-Linalool', '리나룰']
  },
  {
    id: 164,
    inci: 'Limonene',
    ko: '리모넨',
    comedogenic: 0,
    irritant: 3,
    category: 'fragrance',
    description: '감귤류에서 발견되는 향료 성분으로 알레르겐',
    aliases: ['D-Limonene', '디리모넨']
  },
  {
    id: 165,
    inci: 'Geraniol',
    ko: '게라니올',
    comedogenic: 0,
    irritant: 3,
    category: 'fragrance',
    description: '장미 향의 향료 성분으로 알레르겐 위험이 있음',
    aliases: ['Geraniol', '제라니올']
  },
  {
    id: 166,
    inci: 'Citronellol',
    ko: '시트로넬롤',
    comedogenic: 0,
    irritant: 2,
    category: 'fragrance',
    description: '장미 향의 향료 알레르겐 성분',
    aliases: ['Beta-Citronellol']
  },
  {
    id: 167,
    inci: 'Eugenol',
    ko: '유제놀',
    comedogenic: 0,
    irritant: 3,
    category: 'fragrance',
    description: '정향에서 추출되는 향료 성분으로 자극과 알레르기 위험',
    aliases: ['4-Allyl-2-Methoxyphenol', '유게놀']
  },
  {
    id: 168,
    inci: 'Coumarin',
    ko: '쿠마린',
    comedogenic: 0,
    irritant: 2,
    category: 'fragrance',
    description: '달콤한 향의 향료 성분으로 알레르겐',
    aliases: ['2H-Chromen-2-one']
  },
  {
    id: 169,
    inci: 'Parfum',
    ko: '향료',
    comedogenic: 0,
    irritant: 3,
    category: 'fragrance',
    description: '다수의 화학 성분이 혼합된 향료로 자극과 알레르기 유발 가능',
    aliases: ['Fragrance', 'Perfume', '프래그런스', '퍼퓸']
  },
  {
    id: 170,
    inci: 'Methylisothiazolinone',
    ko: '메틸이소치아졸리논',
    comedogenic: 0,
    irritant: 5,
    category: 'preservative',
    description: '강력한 방부제이지만 접촉성 피부염을 유발할 수 있음',
    aliases: ['MIT', 'MI', '엠아이티']
  },
  {
    id: 171,
    inci: 'Methylchloroisothiazolinone',
    ko: '메틸클로로이소치아졸리논',
    comedogenic: 0,
    irritant: 5,
    category: 'preservative',
    description: '강력한 방부제로 피부 자극과 알레르기 위험이 매우 높음',
    aliases: ['MCI', 'Kathon CG Component', '엠씨아이']
  },
  {
    id: 172,
    inci: 'Imidazolidinyl Urea',
    ko: '이미다졸리디닐우레아',
    comedogenic: 0,
    irritant: 2,
    category: 'preservative',
    description: '포름알데히드 방출형 방부제로 논란이 있는 성분',
    aliases: ['Germall 115', '저말115']
  },
  {
    id: 173,
    inci: 'DMDM Hydantoin',
    ko: '디엠디엠히단토인',
    comedogenic: 0,
    irritant: 3,
    category: 'preservative',
    description: '포름알데히드를 서서히 방출하는 방부제로 자극 위험이 있음',
    aliases: ['Dimethylol-5,5-Dimethylhydantoin']
  },
  {
    id: 174,
    inci: 'Sodium Benzoate',
    ko: '소듐벤조에이트',
    comedogenic: 0,
    irritant: 0,
    category: 'preservative',
    description: '식품에도 사용되는 순한 방부제',
    aliases: ['벤조산나트륨', 'Benzoic Acid Sodium Salt']
  },
  {
    id: 175,
    inci: 'Potassium Sorbate',
    ko: '포타슘소르베이트',
    comedogenic: 0,
    irritant: 0,
    category: 'preservative',
    description: '식품에도 사용되는 순한 방부제로 곰팡이 억제',
    aliases: ['소르브산칼륨', 'Sorbic Acid Potassium Salt']
  },
  {
    id: 176,
    inci: 'Chlorphenesin',
    ko: '클로르페네신',
    comedogenic: 0,
    irritant: 1,
    category: 'preservative',
    description: '항균 및 방부 효과를 가진 보존제',
    aliases: ['p-Chlorophenyl Glycerol Ether']
  },
  {
    id: 177,
    inci: 'Caprylyl Glycol',
    ko: '카프릴릴글라이콜',
    comedogenic: 0,
    irritant: 1,
    category: 'preservative',
    description: '보습과 항균 효과를 동시에 가진 방부 보조제',
    aliases: ['1,2-Octanediol', '카프릴릴글리콜']
  },
  {
    id: 178,
    inci: 'Sodium PCA',
    ko: '소듐피씨에이',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '피부에 존재하는 천연보습인자(NMF)의 주요 성분',
    aliases: ['Sodium Pyrrolidone Carboxylic Acid', 'NaPCA', '피롤리돈카복실산나트륨']
  },
  {
    id: 179,
    inci: 'Urea',
    ko: '우레아',
    comedogenic: 0,
    irritant: 1,
    category: 'humectant',
    description: '천연보습인자로 각질 연화 및 보습에 효과적',
    aliases: ['Carbamide', '요소', '카르바마이드']
  },
  {
    id: 180,
    inci: 'Trehalose',
    ko: '트레할로스',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '뛰어난 수분 보유력으로 건조 환경에서도 보습 유지',
    aliases: ['Mycose', 'Tremalose']
  },
  {
    id: 181,
    inci: 'Sorbitol',
    ko: '소르비톨',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '수분을 끌어당기는 당알코올 보습제',
    aliases: ['D-Sorbitol', 'Glucitol']
  },
  {
    id: 182,
    inci: 'Honey Extract',
    ko: '꿀추출물',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '항균 및 보습 효과가 뛰어난 천연 보습제',
    aliases: ['Mel Extract', '벌꿀추출물', '허니추출물']
  },
  {
    id: 183,
    inci: 'Hydroxyethyl Urea',
    ko: '하이드록시에틸우레아',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '우레아보다 자극이 적고 보습 효과가 우수한 유도체',
    aliases: ['Hydroxyethyl Carbamide']
  },
  {
    id: 184,
    inci: 'Polyglutamic Acid',
    ko: '폴리글루탐산',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '히알루론산보다 높은 수분 보유력을 가진 아미노산 폴리머',
    aliases: ['PGA', 'γ-PGA', '감마폴리글루탐산']
  },
  {
    id: 185,
    inci: 'Beta-Glucan',
    ko: '베타글루칸',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '면역 강화 및 보습 효과를 가진 다당류 성분',
    aliases: ['β-Glucan', '베타-글루칸']
  },
  {
    id: 186,
    inci: 'Collagen',
    ko: '콜라겐',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '피부 탄력 및 보습에 도움을 주는 단백질 성분',
    aliases: ['Hydrolyzed Collagen', 'Soluble Collagen', '가수분해콜라겐']
  },
  {
    id: 187,
    inci: 'Elastin',
    ko: '엘라스틴',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '피부 탄력을 개선하는 보습 단백질 성분',
    aliases: ['Hydrolyzed Elastin', '가수분해엘라스틴']
  },
  {
    id: 188,
    inci: 'Iron Oxides',
    ko: '철산화물',
    comedogenic: 0,
    irritant: 0,
    category: 'colorant',
    description: '색조 화장품에 사용되는 안전한 무기 색소',
    aliases: ['CI 77491', 'CI 77492', 'CI 77499', '산화철']
  },
  {
    id: 189,
    inci: 'Mica',
    ko: '마이카',
    comedogenic: 0,
    irritant: 0,
    category: 'mineral',
    description: '반짝이는 광택을 부여하는 천연 광물 성분',
    aliases: ['CI 77019', '운모']
  },
  {
    id: 190,
    inci: 'Talc',
    ko: '탈크',
    comedogenic: 0,
    irritant: 1,
    category: 'mineral',
    description: '파우더 제품에 사용되는 부드러운 질감의 광물',
    aliases: ['Magnesium Silicate', '활석']
  },
  {
    id: 191,
    inci: 'Kaolin',
    ko: '카올린',
    comedogenic: 0,
    irritant: 0,
    category: 'mineral',
    description: '피지 흡착 효과가 있는 백색 점토 성분',
    aliases: ['China Clay', 'White Clay', '백토', '고령토']
  },
  {
    id: 192,
    inci: 'Bentonite',
    ko: '벤토나이트',
    comedogenic: 0,
    irritant: 0,
    category: 'mineral',
    description: '피지 흡착 및 클렌징 효과가 있는 천연 점토',
    aliases: ['Montmorillonite', '몬모릴로나이트']
  },
  {
    id: 193,
    inci: 'Hydroxyapatite',
    ko: '히드록시아파타이트',
    comedogenic: 0,
    irritant: 0,
    category: 'mineral',
    description: '치아와 뼈의 주요 구성 성분으로 피부 미네랄 공급',
    aliases: ['Calcium Phosphate', '인산칼슘']
  },
  {
    id: 194,
    inci: 'Centella Asiatica Leaf Water',
    ko: '센텔라아시아티카잎수',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '병풀 잎에서 추출한 진정 효과가 있는 식물수',
    aliases: ['Cica Water', '병풀잎수']
  },
  {
    id: 195,
    inci: 'Rosa Damascena Flower Water',
    ko: '다마스크장미꽃수',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '피부 진정 및 톤 개선에 효과적인 장미수',
    aliases: ['Rose Water', '로즈워터', '장미수']
  },
  {
    id: 196,
    inci: 'Witch Hazel Extract',
    ko: '위치하젤추출물',
    comedogenic: 0,
    irritant: 2,
    category: 'botanical',
    description: '수렴 및 피지 조절 효과가 있지만 알코올 함유 시 자극 가능',
    aliases: ['Hamamelis Virginiana Extract', '하마멜리스추출물']
  },
  {
    id: 197,
    inci: 'Turmeric Extract',
    ko: '강황추출물',
    comedogenic: 1,
    irritant: 1,
    category: 'botanical',
    description: '항염 및 항산화 효과가 있는 전통 약용 추출물',
    aliases: ['Curcuma Longa Root Extract', '커큐마롱가근추출물']
  },
  {
    id: 198,
    inci: 'Ginseng Extract',
    ko: '인삼추출물',
    comedogenic: 1,
    irritant: 0,
    category: 'botanical',
    description: '피부 활력 및 항노화에 효과적인 한방 성분',
    aliases: ['Panax Ginseng Root Extract', '홍삼추출물', '파낙스진생추출물']
  },
  {
    id: 199,
    inci: 'Houttuynia Cordata Extract',
    ko: '어성초추출물',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '항균 및 항염 효과가 있는 한방 추출물',
    aliases: ['Chameleon Plant Extract', '약모밀추출물']
  },
  {
    id: 200,
    inci: 'Bamboo Extract',
    ko: '대나무추출물',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '수분 공급 및 피부 진정에 도움을 주는 식물 추출물',
    aliases: ['Bambusa Vulgaris Extract', '뱀부추출물']
  },
  {
    id: 201,
    inci: 'Acrylates/C10-30 Alkyl Acrylate Crosspolymer',
    ko: '아크릴레이트/씨10-30알킬아크릴레이트크로스폴리머',
    comedogenic: 0,
    irritant: 0,
    category: 'thickener',
    description: '제품의 점도를 높이고 안정화시키는 합성 점증제',
    aliases: ['Pemulen', '피뮬렌']
  },
  {
    id: 202,
    inci: 'Hydroxyethylcellulose',
    ko: '히드록시에틸셀룰로오스',
    comedogenic: 0,
    irritant: 0,
    category: 'thickener',
    description: '셀룰로오스 유도체 점증제로 젤 타입 제형에 사용',
    aliases: ['HEC', '히드록시에틸셀룰로스']
  },
  {
    id: 203,
    inci: 'Cellulose Gum',
    ko: '셀룰로오스검',
    comedogenic: 0,
    irritant: 0,
    category: 'thickener',
    description: '식물 유래 점증제로 제품의 질감을 개선',
    aliases: ['Sodium Carboxymethyl Cellulose', 'CMC']
  },
  {
    id: 204,
    inci: 'Guar Gum',
    ko: '구아검',
    comedogenic: 1,
    irritant: 0,
    category: 'thickener',
    description: '천연 점증제로 제품의 점도를 높이고 질감을 개선',
    aliases: ['Cyamopsis Tetragonoloba Gum', '구아르검']
  },
  {
    id: 205,
    inci: 'Sodium Polyacrylate',
    ko: '소듐폴리아크릴레이트',
    comedogenic: 0,
    irritant: 0,
    category: 'thickener',
    description: '수분을 대량 흡수하는 고분자 점증제',
    aliases: ['Polyacrylic Acid Sodium Salt']
  },
  {
    id: 206,
    inci: 'Resveratrol',
    ko: '레스베라트롤',
    comedogenic: 0,
    irritant: 0,
    category: 'antioxidant',
    description: '포도 등에서 발견되는 강력한 항산화 폴리페놀 성분',
    aliases: ['Trans-Resveratrol', '트랜스레스베라트롤']
  },
  {
    id: 207,
    inci: 'Ferulic Acid',
    ko: '페룰산',
    comedogenic: 0,
    irritant: 0,
    category: 'antioxidant',
    description: '비타민 C, E와 함께 사용 시 항산화 효과를 증폭시키는 성분',
    aliases: ['Ferulic Acid', '페룰릭애시드']
  },
  {
    id: 208,
    inci: 'Ubiquinone',
    ko: '유비퀴논',
    comedogenic: 0,
    irritant: 0,
    category: 'antioxidant',
    description: '세포 에너지 생성에 관여하는 강력한 항산화 성분',
    aliases: ['Coenzyme Q10', 'CoQ10', '코엔자임큐텐']
  },
  {
    id: 209,
    inci: 'Astaxanthin',
    ko: '아스타잔틴',
    comedogenic: 0,
    irritant: 0,
    category: 'antioxidant',
    description: '비타민 E보다 강력한 항산화력을 가진 카로티노이드 색소',
    aliases: ['Haematococcus Pluvialis Extract', '헤마토코쿠스추출물']
  },
  {
    id: 210,
    inci: 'Superoxide Dismutase',
    ko: '초산화물불균등화효소',
    comedogenic: 0,
    irritant: 0,
    category: 'antioxidant',
    description: '활성산소를 분해하는 항산화 효소',
    aliases: ['SOD', '에스오디']
  },
  {
    id: 211,
    inci: 'Green Tea Polyphenols',
    ko: '녹차폴리페놀',
    comedogenic: 0,
    irritant: 0,
    category: 'antioxidant',
    description: '강력한 항산화 효과로 피부를 보호하는 녹차 유래 성분',
    aliases: ['EGCG', 'Epigallocatechin Gallate', '에피갈로카테킨갈레이트']
  },
  {
    id: 212,
    inci: 'Sodium Hyaluronate Crosspolymer',
    ko: '소듐히알루로네이트크로스폴리머',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '저분자 히알루론산으로 피부 깊숙이 침투하여 보습',
    aliases: ['Cross-linked HA', '가교히알루론산']
  },
  {
    id: 213,
    inci: 'Hydrogenated Lecithin',
    ko: '수소첨가레시틴',
    comedogenic: 0,
    irritant: 0,
    category: 'emulsifier',
    description: '피부 장벽과 유사한 구조로 활성 성분 전달에 효과적',
    aliases: ['Hydrogenated Soy Lecithin', '수소첨가대두레시틴']
  },
  {
    id: 214,
    inci: 'Lecithin',
    ko: '레시틴',
    comedogenic: 0,
    irritant: 0,
    category: 'emulsifier',
    description: '천연 유화제로 리포좀 형성에 사용되며 피부 친화적',
    aliases: ['Soy Lecithin', '대두레시틴']
  },
  {
    id: 215,
    inci: 'Sucrose Stearate',
    ko: '수크로스스테아레이트',
    comedogenic: 0,
    irritant: 0,
    category: 'emulsifier',
    description: '설탕 유래 순한 유화제로 민감성 피부에 적합',
    aliases: ['Sugar Ester', '슈가에스테르']
  },
  {
    id: 216,
    inci: 'Polyhydroxystearic Acid',
    ko: '폴리히드록시스테아르산',
    comedogenic: 0,
    irritant: 0,
    category: 'emulsifier',
    description: '자외선 차단제의 안정화에 사용되는 유화 성분',
    aliases: ['PHSA']
  },
  {
    id: 217,
    inci: 'Ethylhexyl Cocoate',
    ko: '에틸헥실코코에이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emollient',
    description: '코코넛 유래 에스테르로 코메도제닉 위험이 있음',
    aliases: ['Octyl Cocoate']
  },
  {
    id: 218,
    inci: 'Isopropyl Lanolate',
    ko: '이소프로필라놀레이트',
    comedogenic: 4,
    irritant: 0,
    category: 'emollient',
    description: '라놀린 유도체로 코메도제닉 위험이 높음',
    aliases: ['Lanolic Acid Isopropyl Ester']
  },
  {
    id: 219,
    inci: 'Butyl Stearate',
    ko: '부틸스테아레이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emollient',
    description: '합성 에스테르 에몰리언트로 코메도제닉 위험이 있음',
    aliases: ['Stearic Acid Butyl Ester']
  },
  {
    id: 220,
    inci: 'Polyethylene Glycol',
    ko: '폴리에틸렌글라이콜',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '보습 및 용매로 사용되는 수용성 폴리머',
    aliases: ['PEG', '피이지', '폴리에틸렌글리콜']
  },
  {
    id: 221,
    inci: 'Centella Asiatica Extract Powder',
    ko: '센텔라아시아티카추출물분말',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '병풀 추출물의 농축 분말로 진정 및 재생 효과',
    aliases: ['Cica Powder', '병풀분말']
  },
  {
    id: 222,
    inci: 'Glutathione',
    ko: '글루타치온',
    comedogenic: 0,
    irritant: 0,
    category: 'antioxidant',
    description: '강력한 항산화 및 미백 효과를 가진 트리펩타이드',
    aliases: ['L-Glutathione', 'GSH', '엘글루타치온']
  },
  {
    id: 223,
    inci: 'Alpha-Arbutin',
    ko: '알파알부틴',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '하이드로퀴논보다 안전한 미백 성분으로 멜라닌 생성 억제',
    aliases: ['α-Arbutin', 'Arbutin', '알부틴']
  },
  {
    id: 224,
    inci: 'Ethyl Ascorbic Acid',
    ko: '에틸아스코르빅애시드',
    comedogenic: 0,
    irritant: 1,
    category: 'vitamin',
    description: '안정성이 높은 비타민 C 유도체로 미백 효과',
    aliases: ['3-O-Ethyl Ascorbic Acid', 'EAA']
  },
  {
    id: 225,
    inci: 'Dipotassium Glycyrrhizate',
    ko: '디포타슘글리시리제이트',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '감초 유래 항염 성분으로 피부 자극 완화에 효과적',
    aliases: ['Glycyrrhizin Dipotassium', '글리시리진산이칼륨']
  },
  {
    id: 226,
    inci: 'Bisabolol',
    ko: '비사볼올',
    comedogenic: 0,
    irritant: 0,
    category: 'botanical',
    description: '캐모마일에서 추출한 항염 및 진정 성분',
    aliases: ['Alpha-Bisabolol', 'Levomenol', '알파비사볼올']
  },
  {
    id: 227,
    inci: 'Pantolactone',
    ko: '판토락톤',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '판테놀 유도체로 보습 및 pH 조절 효과',
    aliases: ['D-Pantolactone']
  },
  {
    id: 228,
    inci: 'Sodium Lactate',
    ko: '소듐락테이트',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '천연보습인자(NMF) 성분으로 피부 수분 유지에 효과적',
    aliases: ['Lactic Acid Sodium Salt', '젖산나트륨']
  },
  {
    id: 229,
    inci: 'Serine',
    ko: '세린',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '피부 천연보습인자를 구성하는 아미노산',
    aliases: ['L-Serine', '엘세린']
  },
  {
    id: 230,
    inci: 'Arginine',
    ko: '아르기닌',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '피부 보습 및 상처 치유에 도움을 주는 아미노산',
    aliases: ['L-Arginine', '엘아르기닌']
  },
  {
    id: 231,
    inci: 'Lysine',
    ko: '라이신',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '콜라겐 합성에 필요한 필수 아미노산',
    aliases: ['L-Lysine', '엘라이신']
  },
  {
    id: 232,
    inci: 'Proline',
    ko: '프롤린',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '콜라겐의 주요 구성 아미노산으로 피부 탄력에 기여',
    aliases: ['L-Proline', '엘프롤린']
  },
  {
    id: 233,
    inci: 'Cetrimonium Chloride',
    ko: '세트리모늄클로라이드',
    comedogenic: 0,
    irritant: 2,
    category: 'surfactant',
    description: '양이온 계면활성제로 컨디셔닝 및 항균 효과',
    aliases: ['CTAC', 'Cetyltrimethylammonium Chloride']
  },
  {
    id: 234,
    inci: 'Behentrimonium Chloride',
    ko: '베헨트리모늄클로라이드',
    comedogenic: 0,
    irritant: 1,
    category: 'surfactant',
    description: '모발 컨디셔닝에 주로 사용되는 양이온 계면활성제',
    aliases: ['BTAC', 'Docosyltrimethylammonium Chloride']
  },
  {
    id: 235,
    inci: 'Coconut Alkanes',
    ko: '코코넛알칸',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '코코넛 유래 천연 에몰리언트로 실리콘 대체제',
    aliases: ['Coco-Caprylate Alternative']
  },
  {
    id: 236,
    inci: 'Hydrogenated Castor Oil',
    ko: '수소첨가피마자유',
    comedogenic: 1,
    irritant: 0,
    category: 'emollient',
    description: '경화된 피마자유로 제품의 질감과 안정성을 개선',
    aliases: ['Castor Wax', '캐스터왁스']
  },
  {
    id: 237,
    inci: 'Stearyl Alcohol',
    ko: '스테아릴알코올',
    comedogenic: 2,
    irritant: 0,
    category: 'emollient',
    description: '피부를 부드럽게 하는 장쇄 지방 알코올',
    aliases: ['Octadecyl Alcohol', '1-Octadecanol']
  },
  {
    id: 238,
    inci: 'Behenyl Alcohol',
    ko: '베헤닐알코올',
    comedogenic: 0,
    irritant: 0,
    category: 'emollient',
    description: '유채씨에서 추출한 지방 알코올로 제품 안정화에 사용',
    aliases: ['Docosanol', '1-Docosanol', '도코사놀']
  },
  {
    id: 239,
    inci: 'Myristyl Alcohol',
    ko: '미리스틸알코올',
    comedogenic: 3,
    irritant: 0,
    category: 'emollient',
    description: '지방 알코올이지만 코메도제닉 위험이 있는 성분',
    aliases: ['1-Tetradecanol', 'Tetradecyl Alcohol']
  },
  {
    id: 240,
    inci: 'Isostearyl Neopentanoate',
    ko: '이소스테아릴네오펜타노에이트',
    comedogenic: 3,
    irritant: 0,
    category: 'emollient',
    description: '가벼운 사용감이지만 코메도제닉 위험이 있는 에스테르',
    aliases: ['Neopentanoic Acid Isostearyl Ester']
  },
  {
    id: 241,
    inci: 'Zinc PCA',
    ko: '징크피씨에이',
    comedogenic: 0,
    irritant: 0,
    category: 'mineral',
    description: '피지 조절 및 항균 효과가 있는 아연 유도체',
    aliases: ['Zinc Pyrrolidone Carboxylate', '아연피씨에이']
  },
  {
    id: 242,
    inci: 'Sulfur',
    ko: '황',
    comedogenic: 0,
    irritant: 2,
    category: 'mineral',
    description: '피지 조절 및 항균 효과가 있는 여드름 치료 성분',
    aliases: ['Colloidal Sulfur', '유황']
  },
  {
    id: 243,
    inci: 'Calamine',
    ko: '칼라민',
    comedogenic: 0,
    irritant: 0,
    category: 'mineral',
    description: '피부 진정 및 가려움 완화에 효과적인 분홍색 광물',
    aliases: ['Zinc Carbonate', '탄산아연']
  },
  {
    id: 244,
    inci: 'Magnesium Aluminum Silicate',
    ko: '마그네슘알루미늄실리케이트',
    comedogenic: 0,
    irritant: 0,
    category: 'thickener',
    description: '천연 점토 유래 점증제 및 안정제',
    aliases: ['Veegum', '비검']
  },
  {
    id: 245,
    inci: 'Silica',
    ko: '실리카',
    comedogenic: 0,
    irritant: 0,
    category: 'mineral',
    description: '피지 흡수 및 매트 효과를 부여하는 무기 분말',
    aliases: ['Silicon Dioxide', 'SiO2', '이산화규소']
  },
  {
    id: 246,
    inci: 'Nylon-12',
    ko: '나일론-12',
    comedogenic: 0,
    irritant: 0,
    category: 'other',
    description: '소프트포커스 효과로 모공을 매끄럽게 보이게 하는 파우더',
    aliases: ['Polyamide-12', '폴리아마이드-12']
  },
  {
    id: 247,
    inci: 'PMMA',
    ko: '피엠엠에이',
    comedogenic: 0,
    irritant: 0,
    category: 'other',
    description: '소프트포커스 효과와 매트감을 부여하는 구형 파우더',
    aliases: ['Polymethyl Methacrylate', '폴리메틸메타크릴레이트']
  },
  {
    id: 248,
    inci: 'Saccharide Isomerate',
    ko: '사카라이드이소머레이트',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '피부에 결합하여 장시간 보습 효과를 유지하는 당 유도체',
    aliases: ['Pentavitin', '펜타비틴']
  },
  {
    id: 249,
    inci: 'Ectoin',
    ko: '엑토인',
    comedogenic: 0,
    irritant: 0,
    category: 'humectant',
    description: '극한 환경 미생물에서 유래한 세포 보호 및 보습 성분',
    aliases: ['1,4,5,6-Tetrahydro-2-methyl-4-pyrimidinecarboxylic Acid']
  },
  {
    id: 250,
    inci: 'Palmitoyl Tripeptide-5',
    ko: '팔미토일트리펩타이드-5',
    comedogenic: 0,
    irritant: 0,
    category: 'peptide',
    description: '콜라겐 생성을 촉진하는 항노화 펩타이드',
    aliases: ['Syn-Coll', '신콜']
  }
];

// 별칭 인덱스 (빠른 검색용)
const ALIAS_INDEX = new Map();
INGREDIENTS_DB.forEach(ingredient => {
  // Index by INCI name (lowercase)
  ALIAS_INDEX.set(ingredient.inci.toLowerCase(), ingredient);
  // Index by Korean name
  ALIAS_INDEX.set(ingredient.ko.toLowerCase(), ingredient);
  // Index by aliases
  ingredient.aliases.forEach(alias => {
    ALIAS_INDEX.set(alias.toLowerCase(), ingredient);
  });
});

function findIngredient(name) {
  const normalized = name.trim().toLowerCase();
  // Exact match first
  if (ALIAS_INDEX.has(normalized)) return ALIAS_INDEX.get(normalized);
  // Partial match
  for (const [key, value] of ALIAS_INDEX) {
    if (key.includes(normalized) || normalized.includes(key)) return value;
  }
  return null;
}
