// About 페이지 원고 데이터
// 숫자·문구는 여기서만 고치면 페이지 전체에 반영됩니다.

export type Stat = { value: string; unit?: string; label: string }

export const heroCopy = {
    eyebrow: 'Think Forest Master · 기획의 숲 지기',
    titleLines: ['현장의 목소리를', '구조로 바꾸는 기획자'],
    lead: [
        '12년 동안 커머스 현장에서 사람들의 이야기를 듣고,',
        '그 문제를 정책과 시스템, 그리고 사업으로 바꿔왔습니다.',
    ],
    belief: '기획은 아이디어가 아니라, 성과로 이어지는 설계라고 믿습니다.',
    name: '기리',
    role: '서비스 기획자 · PM · Operation Manager',
}

export const stats: Stat[] = [
    /* 작은 숫자 → 큰 숫자 순서(왼쪽 → 오른쪽) */
    { value: '2', unit: '개월', label: '0에서부터 서비스 출시 후 유료화까지' },
    { value: '12', unit: '년', label: '커머스 현장부터 사업까지' },
    { value: '30', unit: '억', label: 'IR자료 작성, 투자 유치 성공' },
    { value: '1', unit: '억원+', label: '1억원 이상 대형 프로젝트 다회 매니징' },
    { value: '150,000,000', unit: '₩/월', label: '대기업 커머스 비용 절감' },
]

export const principles = [
    {
        no: '01',
        title: '현장에서 먼저 듣습니다',
        body: '책상 위 데이터보다 현장의 목소리가 문제를 더 빨리 알려줍니다. 매장 매니저, MD, 배달기사, 발주사 실무자가 언제나 기획의 출발점이었습니다.',
        proof: '파트너사 약 1만 곳 교육 · 40여 개 점포 정기 인터뷰',
    },
    {
        no: '02',
        title: '사람 대신 구조를 고칩니다',
        body: '같은 실수가 반복된다면 사람이 아니라 구조의 문제입니다. 교육으로 덮기보다 정책, 기본값, 자동화로 다시 일어나지 않게 만듭니다.',
        proof: '스마트픽 적용 상품 40% → 80% · 반복 업무 매크로 자동화',
    },
    {
        no: '03',
        title: '0에서 1을 만듭니다',
        body: '기획서에서 멈추지 않습니다. 계약서와 IR, 운영 정책, 자사몰, 이 사이트까지 직접 만들며 결과가 나올 때까지 끝까지 갑니다.',
        proof: '창립 이래 첫 매출 · 2개월 유료화 · 브랜드 런칭',
    },
]

export type GrowthStage = {
    stage: string
    stageEn: string
    period: string
    org: string
    role: string
    summary: string
    highlights: string[]
}

export const growth: GrowthStage[] = [
    {
        stage: '뿌리',
        stageEn: 'Roots',
        period: '2014.11 — 2021.07',
        org: "대기업 'L그룹' e커머스 사업부",
        role: 'SCM팀 → 스마트픽팀 · 배송정책 / O4O 운영기획',
        summary: '배송과 O4O 현장 한가운데에서, 문제를 흐름으로 읽는 법을 배웠습니다.',
        highlights: [
            '결품률 3% → 1.5% (배송 할당 정책 개선)',
            '스마트픽 적용 상품 40% → 80%',
            "그룹 '한 시간 배송' 런칭 · QR 픽업 파일럿",
        ],
    },
    {
        stage: '줄기',
        stageEn: 'Trunk',
        period: '2021.07 — 2023.07',
        org: "패션 커머스 스타트업 'G사'",
        role: '서비스기획팀 → 기획팀 · 백오피스 / 신규 콘텐츠 기획',
        summary: '어드민을 관리 도구에서 매출을 만드는 도구로 바꿨습니다.',
        highlights: [
            '기획전 참여 업체 매출 신장 300~2,000%',
            '창립 이래 첫 매출 · 200개 업체 입점',
            '대기업 N사 30억 투자 유치 IR',
        ],
    },
    {
        stage: '가지와 열매',
        stageEn: 'Branches',
        period: '2023.07 — 현재',
        org: "스타트업 'N사'",
        role: '신규사업본부 기획팀장 · PM / 브랜드 사업 Operation Manager',
        summary: '서비스를 넘어 플랫폼, 외주 프로젝트, 브랜드 사업까지 가지를 뻗고 있습니다.',
        highlights: [
            '통합 메시지 플랫폼 · 월 이익 수천만 원대로 전환',
            'Revind · Artch 신규 서비스 기획 총괄',
            '마우이앤선즈 코리아 브랜드 런칭',
        ],
    },
]

/* 프로젝트를 한 회사 — About '걸어온 길' 목록 오른쪽 칸에 로고로 나온다. 로고 파일: public/about_img/logos/<key>.png */
export type CompanyKey = 'lotteon' | 'lunasoft' | 'greengrey' | 'nitsoft' | 'nestbrands'
export const COMPANIES: Record<CompanyKey, { name: string; logo: string; ratio: number }> = {
    lotteon: { name: '롯데쇼핑 e커머스 (LOTTE ON)', logo: '/about_img/logos/lotteon.png', ratio: 480 / 109 },
    lunasoft: { name: '루나소프트', logo: '/about_img/logos/lunasoft.png', ratio: 480 / 95 },
    greengrey: { name: '그린앤그레이', logo: '/about_img/logos/greengrey.png', ratio: 480 / 82 },
    nitsoft: { name: 'NITSOFT', logo: '/about_img/logos/nitsoft.png', ratio: 480 / 53 },
    nestbrands: { name: 'Nest Brands', logo: '/about_img/logos/nestbrands.png', ratio: 480 / 51 },
}

export type FeaturedCase = {
    company: CompanyKey
    rank: number // About '걸어온 길' 목록 순번(1 = 맨 위). 대략 최신이 위로, 순서는 직접 정한 대로
    id: string
    href?: string
    tag: string
    org: string
    title: string
    problem: string
    approach: string
    result: string
    metric: string
}

export const featuredCases: FeaturedCase[] = [
    {
        id: 'message-platform',
        href: '/about/case-study/message-platform',
        tag: 'Platform',
        org: "스타트업 'N사' · 자사 서비스",
        title: '통합 메시지 플랫폼 기획',
        rank: 5,
        company: 'nitsoft',
        problem: '낡은 서비스, 매출은 있지만 이익이 거의 없는 구조',
        approach: '채널별 정책을 고객 언어로 재분류하고 승인·과금·로그를 하나로',
        result: '통합 이후 처음으로 의미 있는 이익, 고객과 매출 동반 성장',
        metric: '0에서부터 월 수천만 원대 이익의 플랫폼으로',
    },
    {
        id: 'cellook-exhibition',
        href: '/about/case-study/cellook-backoffice',
        tag: 'Content · Commerce',
        org: "패션 커머스 스타트업 'G사'",
        title: "여성의류 플랫폼 'CELLOOK' 기획전 시스템 구축",
        rank: 8,
        company: 'greengrey',
        problem: '입점몰을 끌어들일 매력도, 플랫폼의 수익 모델도 없음',
        approach: '공유하기 쉬운 웹 기획전 + 카카오톡 채널 메시지로 트래픽 확보',
        result: '서비스의 메인 콘텐츠로 자리 잡음',
        metric: '참여 업체 매출 최대 2,000%',
    },
    {
        id: 'lotte-o4o',
        href: '/about/case-study/lotte-o4o',
        tag: 'O4O · Operation',
        org: "대기업 'L그룹' e커머스 사업부",
        title: "O4O 서비스 '스마트픽' 운영 기획",
        rank: 13,
        company: 'lotteon',
        problem: '매장 매니저가 상품마다 체크를 놓쳐 서비스가 돌지 않음',
        approach: '상품 단위 체크를 카테고리 단위 기본값으로, 알림은 카카오톡 자동화로',
        result: '휴먼 에러를 시스템으로 흡수, 월 약 50만 원 비용 절감',
        metric: '적용 상품 40% → 80%',
    },
    {
        id: 'rebind-service',
        href: '/about/case-study/rebind-service',
        tag: 'New Service',
        org: 'Revind · 기획 총괄',
        title: '멀티링크 서비스 Re:vind',
        rank: 7,
        company: 'nitsoft',
        problem: '도메인 지식 없이 강력한 선발주자가 있는 시장에 진입',
        approach: '경쟁사 역기획으로 꾸미기 자유도와 쇼핑몰 친화 기능에 집중',
        result: '지금도 운영 중인 유료 서비스',
        metric: '2개월 만에 유료화',
    },
    {
        id: 'maui-and-sons',
        tag: 'Brand Launch',
        org: "스타트업 'N사' · 브랜드 사업",
        title: "미국 헤리티지 브랜드 '마우이앤선즈' 코리아 런칭",
        rank: 2,
        company: 'nestbrands',
        problem: '미국 서프 헤리티지 브랜드를 한국에서 0부터 다시 시작',
        approach: '서브라이선스 계약부터 자사몰, 상품·배송·교환·적립금·회원 정책까지 직접 설계',
        result: '법인 설립 약 2개월 만에 1차 드롭, 이어서 2차 드롭 오픈',
        metric: '2026 FW 두 번의 드롭',
    },
    {
        id: 's-group-platform',
        href: '/about/case-study/s-group-platform',
        tag: 'SI · PM',
        org: "대기업 'S'건설사 · 약 1억 원 규모",
        title: '대기업 DX 교육 플랫폼 리뉴얼',
        rank: 3,
        company: 'nitsoft',
        problem: '폐쇄적인 구조와 일방향 교육 경험, 낯선 건설 도메인',
        approach: '발주사의 언어를 먼저 익히고, 권한 체계와 양방향 소통 구조를 재설계',
        result: 'PM으로 발주사의 결정을 돕는 기준점 역할',
        metric: '약 1억 원 규모, 상주 파견 밀착 근무',
    },
]

export type OtherProject = { title: string; company: CompanyKey; rank: number; org: string; tag: string; note: string; metric?: string; href?: string } // metric이 있으면 About 목록에 한 줄 설명으로 나온다

export const otherProjects: OtherProject[] = [
    {
        title: '작가 매칭 서비스 Art:ch',
        rank: 6,
        company: 'nitsoft',
        org: '기획 총괄',
        tag: 'Service',
        note: '박람회·전시를 직접 다니며 작가 50명 이상 영입, 침구 브랜드·대기업 협업 매출',
        href: '/about/case-study/arch-service',
    },
    {
        title: '통합 마케팅/디자인 플랫폼 서비스 기획',
        rank: 1,
        company: 'nestbrands',
        org: '약 1억 원 규모',
        tag: 'Platform · AI',
        note: "누구나 쉽게 쓰는 '이미지 편집' 기능이 메인, 화면 약 200개 규모의 요구사항정의서 작성, 진행 중",
    },
    {
        title: '자산운용사 홈페이지 구축',
        rank: 4,
        company: 'nitsoft',
        org: '약 1천만 원 규모',
        tag: 'Web',
        note: '말로 설명되지 않는 대표의 취향을 실무자를 통해 읽어내 브랜드 방향·IA·화면 설계',
    },
    {
        title: '대기업 투자 유치 IR 자료 작성',
        rank: 10,
        company: 'lunasoft',
        metric: '30억 투자 유치 성공',
        org: "패션 커머스 스타트업 'G사'",
        tag: 'IR',
        note: 'COO·CFO의 의견을 하나의 논리로 묶어 대기업 N사 30억 원 투자 유치',
        href: '/about/case-study/green-gray',
    },
    {
        title: '대기업 커머스 주문수행율 개선',
        rank: 14,
        company: 'lotteon',
        metric: '결품률 3.0% → 1.5%로 개선, 월 1.5억 비용 절감',
        org: "대기업 'L그룹'",
        tag: 'Operation',
        note: '배송 할당 정책과 패널티 정책을 바꿔 결품률 3% → 1.5%',
        href: '/about/case-study/lotte-order',
    },
    {
        title: "대기업 '한 시간 배송' 서비스 런칭",
        rank: 11,
        company: 'lotteon',
        org: "대기업 'L그룹' 그룹 TF",
        tag: 'New Service',
        note: '배달기사의 이야기를 듣고 상품 구성을 다시 짜 잠실 권역 서비스 오픈',
    },
    {
        title: '대기업 QR 픽업 서비스 및 라이브커머스 파일럿 테스트',
        rank: 12,
        company: 'lotteon',
        org: "대기업 'L그룹' 백화점 파견",
        tag: 'O4O',
        note: 'QR 픽업 존을 기획부터 전시까지 맡고, 라이브커머스 운영 조직 신설로 이어짐',
    },
    {
        title: '커머스 회사 반복업무 자동화',
        rank: 9,
        company: 'greengrey',
        org: "패션 커머스 스타트업 'G사'",
        tag: 'Automation',
        note: '쇼핑몰 300곳의 반복 수기 작업을 매크로로 자동화하고 사내 교육',
    },
]

export const ctaCopy = {
    eyebrow: 'Walk Together',
    titleLines: ['기획부터 운영, 사업까지', '함께 걸을 사람이 필요하다면'],
    body: '더 자세한 경력기술서와 포트폴리오를 보내드릴게요.',
    button: '경력기술서 요청하기',
}

/* ---------- About 본문 (소개 양식) ---------- */

/* 맨 위 큰 소개 문장 — 두 문장 */
export const intro = {
    first: '현장의 소리를 찾아다니는 Problem Solver',
    second: '현장의 목소리에서 문제를 찾아 정책과 시스템,\n그리고 사업으로 바꿉니다.', // \n = 줄바꿈 (.statement가 white-space: pre-line)
}

/* 경력 서술 — 지금 하는 일부터 거꾸로 */
export const narrative = [
    '첫 커리어는 롯데쇼핑 e커머스 SCM팀에서 시작했습니다. 배송 지표를 개선하라는 과제를 받았고, 답은 책상 위가 아니라 현장에 있었습니다. 현장 근로자들을 직접 인터뷰하고, 40여 개 백화점을 정기적으로 찾고, 1만여 곳의 파트너사를 만나며 문제를 찾아 하나씩 고쳐 나갔습니다.',
    '그때 얻은 믿음은 지금도 같습니다. 현장의 목소리가 담기지 않은 기획은 오래가지 못한다는 것. 이 원칙 하나로 대기업 커머스 서비스부터 스타트업의 신규 서비스, 외주 프로젝트까지 다양한 서비스를 기획해 왔습니다.',
    '저는 "해 주세요"라는 요청을 처리하는 데서 멈추지 않습니다. 더 나은 사업을 만들기 위해 스스로 문제를 찾아 현장으로 가고, 고친 결과는 눈에 보이는 숫자로 증명합니다.',
]

export type ExperienceRow = { period: string; org: string; type: string; role: string }

export const experienceTitle = '12년, 현장에서 사업까지.'
export const experience: ExperienceRow[] = [
    /* 최신이 위로 */
    { period: '2026.07 — 현재', org: 'Nest Brands (NITSOFT 자회사)', type: '운영팀장', role: '마우이앤선즈 브랜드 쇼핑몰 개발 및 운영, 외주 서비스 기획' },
    { period: '2023.07 — 2026.06', org: 'NITSOFT', type: '기획팀장', role: '메시지 플랫폼 기획 및 외주 서비스 기획' },
    { period: '2022.03 — 2023.07', org: '그린앤그레이 (루나소프트 자회사)', type: '개발팀', role: "여성의류 플랫폼 '셀룩' 서비스 백오피스 및 신규 콘텐츠 기획" },
    { period: '2021.07 — 2022.03', org: '루나소프트', type: '서비스기획팀', role: "여성의류 플랫폼 '쇼아' 서비스 백오피스 기획" },
    { period: '2018.09 — 2021.07', org: '롯데쇼핑 e커머스', type: '스마트픽팀', role: '서비스 운영 · 기획' },
    { period: '2014.11 — 2018.09', org: '롯데쇼핑 e커머스', type: 'SCM팀', role: '백화점QCM 파트리더 / 배송정책 기획 · 관리' },
]

/* 가운데 한 줄 선언 */
export const pull = "기획은 단순 아이디어에서 멈추는 것이 아니라, 성과로 이어지게 만드는 설계입니다.\n기획은 사업이 '되게' 만들기 위해 끊임없는 테스트를 통해 숫자로 증명하는 것입니다."
/** pull에서 흰색으로 남길 구절 — 나머지는 회색 */
export const pullKeep = ['성과로 이어지게 만드는 설계', '숫자로 증명하는 것']

/* 하는 일 — 세 묶음 */
export const services = [
    { title: '서비스 기획', items: ['현장 인터뷰 · 리서치', '경쟁사 역기획', '요구사항 정의', 'IA · 화면 설계', '정책 설계', '백오피스 기획', '신규 서비스 0→1'] },
    { title: '운영 · 프로젝트', items: ['PM · 일정과 범위 관리', '발주사 커뮤니케이션', '운영 정책', '배송 · O4O 운영', '업무 자동화', '사내 · 파트너 교육'] },
    { title: '사업', items: ['IR 자료', '수익 모델 설계', '계약 · 라이선스', '브랜드 런칭', '자사몰 구축', '콘텐츠 · 기획전'] },
]

/* 일하는 방식 앞의 한 줄 */
export const beliefStatement = '현장에서 듣고, 구조를 고치고, 끝까지 만듭니다.'
