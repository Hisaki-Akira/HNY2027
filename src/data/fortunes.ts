interface Copy { rank: string; verse: string; work: string; people: string; health: string }
export interface Fortune { weight: number; ja: Copy; en: Copy }

export const LABELS = {
  ja: { work: '仕事・学び', people: '人との縁', health: '健やかさ' },
  en: { work: 'Work and study', people: 'People', health: 'Health' },
};

export const FORTUNES: Fortune[] = [
  { weight: 16, ja: { rank: '大吉', verse: '朝日は、早起きの丘から届く', work: '温めていた案を外へ。', people: '声をかけた人が味方になる。', health: 'よく歩くと、よく眠れる。' },
    en: { rank: 'Great blessing', verse: 'The first light reaches the early hill', work: 'Show the idea you have kept.', people: 'The one you call becomes an ally.', health: 'Walk well, sleep well.' } },
  { weight: 24, ja: { rank: '中吉', verse: '群れの歩みは、ゆるくて遠い', work: '急がず続ければ形になる。', people: '聞き役が信を呼ぶ。', health: '温かい食事を大切に。' },
    en: { rank: 'Middle blessing', verse: 'A slow flock travels far', work: 'Steady work takes shape.', people: 'Listening earns trust.', health: 'Favor warm meals.' } },
  { weight: 24, ja: { rank: '小吉', verse: '細い道にも、若草は萌える', work: '小さな改善が効いてくる。', people: '旧い友から便りがある。', health: '肩の力を抜く時間を。' },
    en: { rank: 'Small blessing', verse: 'Young grass grows on a narrow path', work: 'Small fixes add up.', people: 'An old friend writes.', health: 'Make time to unclench.' } },
  { weight: 20, ja: { rank: '吉', verse: '雲は流れ、山は動かず', work: '基本に戻ると道が開く。', people: '礼を言葉にする。', health: '水をこまめに。' },
    en: { rank: 'Blessing', verse: 'Clouds pass, the mountain stays', work: 'Return to the basics.', people: 'Say your thanks aloud.', health: 'Drink water often.' } },
  { weight: 11, ja: { rank: '末吉', verse: '春を待つ毛は、厚くあれ', work: '下準備の年。後半に実る。', people: '返事は一晩置いて。', health: '冷えに気をつけて。' },
    en: { rank: 'Blessing to come', verse: 'Keep your fleece thick until spring', work: 'Prepare now, reap later.', people: 'Sleep before you reply.', health: 'Keep warm.' } },
  { weight: 5, ja: { rank: '凶', verse: '霧の朝は、足もとを見よ', work: '確認を一つ増やせば防げる。', people: '言い過ぎに注意。', health: '無理をせず休む。' },
    en: { rank: 'Caution', verse: 'On a misty morning, watch your step', work: 'One more check prevents it.', people: 'Say a little less.', health: 'Rest before you must.' } },
];

export function drawFortune(): number {
  const r = crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 * 100;
  let acc = 0;
  return FORTUNES.findIndex((f) => (acc += f.weight) > r);
}
