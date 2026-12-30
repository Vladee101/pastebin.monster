import { randomInt } from 'crypto';

const ADJECTIVES = [
  'bold', 'calm', 'cold', 'cool', 'dark', 'deep', 'easy', 'fair', 'fast', 'fine',
  'firm', 'flat', 'fond', 'free', 'full', 'glad', 'good', 'grey', 'hard', 'holy',
  'huge', 'kind', 'lame', 'lazy', 'lean', 'lost', 'loud', 'lush', 'mean', 'mild',
  'neat', 'nice', 'open', 'pale', 'pink', 'poor', 'posh', 'pure', 'rare', 'rash',
  'real', 'rich', 'ripe', 'rude', 'safe', 'sane', 'sick', 'slim', 'slow', 'soft',
  'sore', 'sour', 'spry', 'tall', 'tame', 'tart', 'taut', 'thin', 'tidy', 'ugly',
  'vast', 'warm', 'wary', 'weak', 'wild', 'wise', 'zany', 'able', 'acid', 'aged',
  'ajar', 'arid', 'avid', 'bald', 'bare', 'bent', 'blue', 'busy', 'cute', 'damp',
  'dear', 'dire', 'dour', 'drab', 'dual', 'dull', 'epic', 'fake', 'foul', 'glum',
  'gold', 'gray', 'grim', 'gory', 'hazy', 'iffy', 'just', 'keen', 'last', 'late',
];

const NOUNS = [
  'tree', 'lake', 'moon', 'star', 'wolf', 'bear', 'lion', 'bird', 'fish', 'frog',
  'duck', 'swan', 'deer', 'hawk', 'crow', 'wave', 'cave', 'rock', 'hill', 'peak',
  'dune', 'reef', 'pond', 'pool', 'lawn', 'park', 'road', 'path', 'gate', 'wall',
  'roof', 'door', 'tent', 'ship', 'boat', 'raft', 'cart', 'bike', 'lane', 'yard',
  'barn', 'farm', 'mill', 'fort', 'dock', 'pier', 'cove', 'isle', 'sand', 'dust',
  'mist', 'rain', 'snow', 'hail', 'wind', 'gust', 'heat', 'dawn', 'dusk', 'noon',
  'week', 'year', 'hour', 'time', 'date', 'plan', 'idea', 'fact', 'myth', 'tale',
  'song', 'tune', 'beat', 'drum', 'horn', 'bell', 'gong', 'harp', 'lute', 'book',
  'page', 'note', 'card', 'mail', 'post', 'memo', 'logo', 'sign', 'mark', 'seal',
  'coin', 'cash', 'bank', 'fund', 'debt', 'cost', 'fare', 'rent', 'wage', 'gift',
];

// All nouns are masculine so any adjective agrees with any noun.
const RU_ADJECTIVES = [
  'тихий', 'быстрый', 'добрый', 'смелый', 'яркий', 'синий', 'белый', 'алый',
  'серый', 'рыжий', 'красный', 'чёрный', 'зелёный', 'жёлтый', 'бурый', 'розовый',
  'золотой', 'медный', 'лиловый', 'лазурный', 'тёплый', 'жаркий', 'свежий', 'зимний',
  'летний', 'лесной', 'речной', 'морской', 'горный', 'лунный', 'звёздный', 'ночной',
  'ранний', 'ясный', 'светлый', 'тёмный', 'снежный', 'ледяной', 'мягкий', 'гладкий',
  'круглый', 'плоский', 'острый', 'узкий', 'широкий', 'высокий', 'низкий', 'тонкий',
  'лёгкий', 'сильный', 'ловкий', 'гибкий', 'резвый', 'бойкий', 'бодрый', 'живой',
  'юный', 'мудрый', 'хитрый', 'верный', 'милый', 'славный', 'гордый', 'вольный',
  'дикий', 'ручной', 'сонный', 'весёлый', 'смешной', 'храбрый', 'дерзкий', 'шумный',
  'звонкий', 'громкий', 'меткий', 'зоркий', 'чуткий', 'редкий', 'новый', 'старый',
  'малый', 'большой', 'первый', 'пятый', 'важный', 'главный', 'тайный', 'дальний',
  'близкий', 'местный', 'южный', 'северный', 'степной', 'полярный', 'лесистый', 'чистый',
  'мокрый', 'сухой', 'пряный', 'сладкий', 'солёный', 'кислый', 'вкусный', 'пёстрый',
  'яростный', 'робкий', 'умный', 'цепкий', 'шустрый',
];

const RU_NOUNS = [
  'кот', 'пёс', 'волк', 'заяц', 'тигр', 'лев', 'слон', 'кит',
  'ёж', 'крот', 'лось', 'медведь', 'барс', 'енот', 'бобр', 'кабан',
  'бык', 'конь', 'зубр', 'олень', 'лис', 'суслик', 'хомяк', 'хорёк',
  'морж', 'тюлень', 'дельфин', 'краб', 'рак', 'сом', 'карп', 'окунь',
  'скат', 'орёл', 'сокол', 'ястреб', 'ворон', 'филин', 'гусь', 'лебедь',
  'аист', 'стриж', 'дятел', 'дрозд', 'грач', 'голубь', 'пингвин', 'жук',
  'шмель', 'комар', 'лес', 'бор', 'дуб', 'клён', 'кедр', 'вяз',
  'ясень', 'тополь', 'куст', 'цветок', 'мак', 'мох', 'лист', 'сад',
  'парк', 'луг', 'холм', 'склон', 'берег', 'остров', 'океан', 'ручей',
  'водопад', 'пруд', 'лёд', 'снег', 'дождь', 'град', 'ветер', 'гром',
  'шторм', 'туман', 'закат', 'рассвет', 'луч', 'свет', 'огонь', 'дым',
  'камень', 'песок', 'город', 'дом', 'замок', 'мост', 'маяк', 'порт',
  'корабль', 'парус', 'катер', 'поезд', 'вагон', 'шар', 'мяч', 'куб',
  'ключ', 'щит', 'меч', 'шлем', 'фонарь', 'компас', 'робот', 'дракон',
];

function pick(words: string[]): string {
  return words[randomInt(0, words.length)];
}

export function generateSlug(language: 'ru' | 'en' = 'en'): string {
  const adjective = pick(language === 'ru' ? RU_ADJECTIVES : ADJECTIVES);
  const noun = pick(language === 'ru' ? RU_NOUNS : NOUNS);
  const number = String(randomInt(1, 1000)).padStart(3, '0');
  return `${adjective}-${noun}-${number}`;
}
