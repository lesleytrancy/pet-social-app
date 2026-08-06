export type LibraryId = 'primary' | 'cet' | 'ielts' | 'daily';

export interface Word {
  id: string;
  en: string;
  zh: string;
  phonetic: string;
}

export interface WordLibrary {
  id: LibraryId;
  name: string;
  emoji: string;
  desc: string;
  accent: string;
  words: Word[];
}

export interface LibraryStats {
  avg: number;
  max: number;
  /** 社区玩家分数分布（柱状图用） */
  distribution: { label: string; range: [number, number]; count: number }[];
}

export const wordLibraries: Record<LibraryId, WordLibrary> = {
  primary: {
    id: 'primary',
    name: '小学',
    emoji: '🎒',
    desc: '基础词汇 · 轻松入门',
    accent: '#7FD8BE',
    words: [
      { id: 'apple', en: 'apple', zh: '苹果', phonetic: '/ˈæpl/' },
      { id: 'book', en: 'book', zh: '书，本子', phonetic: '/bʊk/' },
      { id: 'cat', en: 'cat', zh: '猫', phonetic: '/kæt/' },
      { id: 'dog', en: 'dog', zh: '狗', phonetic: '/dɒɡ/' },
      { id: 'fish', en: 'fish', zh: '鱼', phonetic: '/fɪʃ/' },
      { id: 'happy', en: 'happy', zh: '快乐的', phonetic: '/ˈhæpi/' },
      { id: 'jump', en: 'jump', zh: '跳跃', phonetic: '/dʒʌmp/' },
      { id: 'milk', en: 'milk', zh: '牛奶', phonetic: '/mɪlk/' },
      { id: 'pen', en: 'pen', zh: '钢笔', phonetic: '/pen/' },
      { id: 'rain', en: 'rain', zh: '雨', phonetic: '/reɪn/' },
      { id: 'sun', en: 'sun', zh: '太阳', phonetic: '/sʌn/' },
      { id: 'tree', en: 'tree', zh: '树', phonetic: '/triː/' },
      { id: 'water', en: 'water', zh: '水', phonetic: '/ˈwɔːtə(r)/' },
      { id: 'yellow', en: 'yellow', zh: '黄色的', phonetic: '/ˈjeləʊ/' },
      { id: 'friend', en: 'friend', zh: '朋友', phonetic: '/frend/' },
      { id: 'school', en: 'school', zh: '学校', phonetic: '/skuːl/' },
      { id: 'teacher', en: 'teacher', zh: '老师', phonetic: '/ˈtiːtʃə(r)/' },
      { id: 'mother', en: 'mother', zh: '母亲', phonetic: '/ˈmʌðə(r)/' },
      { id: 'window', en: 'window', zh: '窗户', phonetic: '/ˈwɪndəʊ/' },
      { id: 'flower', en: 'flower', zh: '花', phonetic: '/ˈflaʊə(r)/' },
    ],
  },
  cet: {
    id: 'cet',
    name: '四六级',
    emoji: '📚',
    desc: '进阶词汇 · 备考挑战',
    accent: '#FF8FA3',
    words: [
      { id: 'abundant', en: 'abundant', zh: '丰富的，大量的', phonetic: '/əˈbʌndənt/' },
      { id: 'barrier', en: 'barrier', zh: '障碍，屏障', phonetic: '/ˈbæriə(r)/' },
      { id: 'candidate', en: 'candidate', zh: '候选人', phonetic: '/ˈkændɪdət/' },
      { id: 'deliberate', en: 'deliberate', zh: '故意的；深思熟虑的', phonetic: '/dɪˈlɪbərət/' },
      { id: 'efficient', en: 'efficient', zh: '高效的', phonetic: '/ɪˈfɪʃnt/' },
      { id: 'fluctuate', en: 'fluctuate', zh: '波动，起伏', phonetic: '/ˈflʌktʃueɪt/' },
      { id: 'genuine', en: 'genuine', zh: '真正的，真诚的', phonetic: '/ˈdʒenjuɪn/' },
      { id: 'hesitate', en: 'hesitate', zh: '犹豫，踌躇', phonetic: '/ˈhezɪteɪt/' },
      { id: 'investigate', en: 'investigate', zh: '调查，研究', phonetic: '/ɪnˈvestɪɡeɪt/' },
      { id: 'jeopardize', en: 'jeopardize', zh: '危及，损害', phonetic: '/ˈdʒepədaɪz/' },
      { id: 'legitimate', en: 'legitimate', zh: '合法的，合理的', phonetic: '/lɪˈdʒɪtɪmət/' },
      { id: 'mandatory', en: 'mandatory', zh: '强制的，义务的', phonetic: '/ˈmændətəri/' },
      { id: 'negotiate', en: 'negotiate', zh: '谈判，协商', phonetic: '/nɪˈɡəʊʃieɪt/' },
      { id: 'obstacle', en: 'obstacle', zh: '障碍，阻碍', phonetic: '/ˈɒbstəkl/' },
      { id: 'prominent', en: 'prominent', zh: '突出的，著名的', phonetic: '/ˈprɒmɪnənt/' },
      { id: 'qualify', en: 'qualify', zh: '使具备资格', phonetic: '/ˈkwɒlɪfaɪ/' },
      { id: 'reinforce', en: 'reinforce', zh: '加强，增援', phonetic: '/ˌriːɪnˈfɔːs/' },
      { id: 'sufficient', en: 'sufficient', zh: '足够的，充足的', phonetic: '/səˈfɪʃnt/' },
      { id: 'tedious', en: 'tedious', zh: '乏味的，冗长的', phonetic: '/ˈtiːdiəs/' },
      { id: 'utilize', en: 'utilize', zh: '利用，使用', phonetic: '/ˈjuːtəlaɪz/' },
    ],
  },
  ielts: {
    id: 'ielts',
    name: '雅思',
    emoji: '🎓',
    desc: '高阶词汇 · 学术达人',
    accent: '#C9A0DC',
    words: [
      { id: 'accommodate', en: 'accommodate', zh: '容纳；适应', phonetic: '/əˈkɒmədeɪt/' },
      { id: 'biodiversity', en: 'biodiversity', zh: '生物多样性', phonetic: '/ˌbaɪəʊdaɪˈvɜːsəti/' },
      { id: 'circumstance', en: 'circumstance', zh: '情况，环境', phonetic: '/ˈsɜːkəmstəns/' },
      { id: 'diverse', en: 'diverse', zh: '多样的，不同的', phonetic: '/daɪˈvɜːs/' },
      { id: 'ecosystem', en: 'ecosystem', zh: '生态系统', phonetic: '/ˈiːkəʊsɪstəm/' },
      { id: 'formidable', en: 'formidable', zh: '可怕的，强大的', phonetic: '/ˈfɔːmɪdəbl/' },
      { id: 'generate', en: 'generate', zh: '产生，引起', phonetic: '/ˈdʒenəreɪt/' },
      { id: 'hypothesis', en: 'hypothesis', zh: '假设，假说', phonetic: '/haɪˈpɒθəsɪs/' },
      { id: 'implement', en: 'implement', zh: '实施，执行', phonetic: '/ˈɪmplɪment/' },
      { id: 'jurisdiction', en: 'jurisdiction', zh: '司法权，管辖权', phonetic: '/ˌdʒʊərɪsˈdɪkʃn/' },
      { id: 'legislation', en: 'legislation', zh: '立法，法律', phonetic: '/ˌledʒɪsˈleɪʃn/' },
      { id: 'methodology', en: 'methodology', zh: '方法论', phonetic: '/ˌmeθəˈdɒlədʒi/' },
      { id: 'notion', en: 'notion', zh: '概念，观念', phonetic: '/ˈnəʊʃn/' },
      { id: 'perceive', en: 'perceive', zh: '察觉，理解', phonetic: '/pəˈsiːv/' },
      { id: 'qualitative', en: 'qualitative', zh: '定性的', phonetic: '/ˈkwɒlɪtətɪv/' },
      { id: 'reluctant', en: 'reluctant', zh: '不情愿的，勉强的', phonetic: '/rɪˈlʌktənt/' },
      { id: 'sophisticated', en: 'sophisticated', zh: '复杂的，精密的', phonetic: '/səˈfɪstɪkeɪtɪd/' },
      { id: 'threshold', en: 'threshold', zh: '门槛，临界点', phonetic: '/ˈθreʃhəʊld/' },
      { id: 'undermine', en: 'undermine', zh: '破坏，削弱', phonetic: '/ˌʌndəˈmaɪn/' },
      { id: 'viable', en: 'viable', zh: '可行的', phonetic: '/ˈvaɪəbl/' },
    ],
  },
  daily: {
    id: 'daily',
    name: '日常',
    emoji: '☕',
    desc: '生活词汇 · 实用至上',
    accent: '#FFB86B',
    words: [
      { id: 'coffee', en: 'coffee', zh: '咖啡', phonetic: '/ˈkɒfi/' },
      { id: 'email', en: 'email', zh: '电子邮件', phonetic: '/ˈiːmeɪl/' },
      { id: 'traffic', en: 'traffic', zh: '交通', phonetic: '/ˈtræfɪk/' },
      { id: 'weather', en: 'weather', zh: '天气', phonetic: '/ˈweðə(r)/' },
      { id: 'weekend', en: 'weekend', zh: '周末', phonetic: '/ˌwiːkˈend/' },
      { id: 'breakfast', en: 'breakfast', zh: '早餐', phonetic: '/ˈbrekfəst/' },
      { id: 'subway', en: 'subway', zh: '地铁', phonetic: '/ˈsʌbweɪ/' },
      { id: 'grocery', en: 'grocery', zh: '食品杂货', phonetic: '/ˈɡrəʊsəri/' },
      { id: 'meeting', en: 'meeting', zh: '会议', phonetic: '/ˈmiːtɪŋ/' },
      { id: 'deadline', en: 'deadline', zh: '截止日期', phonetic: '/ˈdedlaɪn/' },
      { id: 'schedule', en: 'schedule', zh: '日程，安排', phonetic: '/ˈʃedjuːl/' },
      { id: 'neighbor', en: 'neighbor', zh: '邻居', phonetic: '/ˈneɪbə(r)/' },
      { id: 'laundry', en: 'laundry', zh: '洗衣店；待洗衣物', phonetic: '/ˈlɔːndri/' },
      { id: 'vacation', en: 'vacation', zh: '假期', phonetic: '/vəˈkeɪʃn/' },
      { id: 'restaurant', en: 'restaurant', zh: '餐厅', phonetic: '/ˈrestrɒnt/' },
      { id: 'shopping', en: 'shopping', zh: '购物', phonetic: '/ˈʃɒpɪŋ/' },
      { id: 'exercise', en: 'exercise', zh: '锻炼，运动', phonetic: '/ˈeksəsaɪz/' },
      { id: 'smartphone', en: 'smartphone', zh: '智能手机', phonetic: '/ˈsmɑːtfəʊn/' },
      { id: 'commute', en: 'commute', zh: '通勤', phonetic: '/kəˈmjuːt/' },
      { id: 'receipt', en: 'receipt', zh: '收据', phonetic: '/rɪˈsiːt/' },
    ],
  },
};

/** 模拟同词库社区玩家的分数统计 */
export const mockStats: Record<LibraryId, LibraryStats> = {
  primary: {
    avg: 12,
    max: 28,
    distribution: [
      { label: '0-5', range: [0, 5], count: 18 },
      { label: '6-10', range: [6, 10], count: 42 },
      { label: '11-15', range: [11, 15], count: 55 },
      { label: '16-20', range: [16, 20], count: 38 },
      { label: '21-25', range: [21, 25], count: 15 },
      { label: '26+', range: [26, 999], count: 6 },
    ],
  },
  cet: {
    avg: 8,
    max: 22,
    distribution: [
      { label: '0-5', range: [0, 5], count: 35 },
      { label: '6-10', range: [6, 10], count: 48 },
      { label: '11-15', range: [11, 15], count: 32 },
      { label: '16-20', range: [16, 20], count: 18 },
      { label: '21-25', range: [21, 25], count: 7 },
      { label: '26+', range: [26, 999], count: 2 },
    ],
  },
  ielts: {
    avg: 6,
    max: 18,
    distribution: [
      { label: '0-5', range: [0, 5], count: 48 },
      { label: '6-10', range: [6, 10], count: 42 },
      { label: '11-15', range: [11, 15], count: 22 },
      { label: '16-20', range: [16, 20], count: 10 },
      { label: '21-25', range: [21, 25], count: 3 },
      { label: '26+', range: [26, 999], count: 1 },
    ],
  },
  daily: {
    avg: 10,
    max: 25,
    distribution: [
      { label: '0-5', range: [0, 5], count: 25 },
      { label: '6-10', range: [6, 10], count: 45 },
      { label: '11-15', range: [11, 15], count: 50 },
      { label: '16-20', range: [16, 20], count: 30 },
      { label: '21-25', range: [21, 25], count: 12 },
      { label: '26+', range: [26, 999], count: 4 },
    ],
  },
};

/** 判定分数落在哪个分布区间 */
export function getScoreBucket(score: number): number {
  if (score <= 5) return 0;
  if (score <= 10) return 1;
  if (score <= 15) return 2;
  if (score <= 20) return 3;
  if (score <= 25) return 4;
  return 5;
}
