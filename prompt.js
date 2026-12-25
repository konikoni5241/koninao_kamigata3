/* =========================================================
   prompt.js ― 分析結果を PROMPT_SHEET（config.js の文章）に入れて、その人専用のプロンプトを作る
   ---------------------------------------------------------
   ・乱数は使いません。同じ写真・同じ回答なら、同じプロンプトになります。
   ・人によって変わるところ
       {analysis} 顔タイプ・目立つ特徴・測った数字 / {wish} なりたい雰囲気・今の長さ・朝の時間
       {styles} 10種類の点数とマーク / {best} {second} {third} {bestname} 順位 / {finish} 1位の仕上げ方
       {axes} レーダーチャートの5項目 / {advice} 総合アドバイスの内容 / {goal} 目指す姿
   ・点数・マーク・順位は diagnosis.js が決めたもの。サイトの画面と同じ数字が入る
   ========================================================= */
(function (global) {
  "use strict";
  const D = global.HairDiagnosis;

  /* なりたい雰囲気ごとの、レーダーチャートの項目（清潔感・小顔感・垢抜け度 は全員共通）と目指す姿 */
  const VIBES = {
    ikemen: { axes: "男らしさ・華やかさ", goal: "誰が見ても王道のイケメンに見える" }, sawayaka: { axes: "爽やかさ・親しみやすさ", goal: "爽やかで好印象に見える" },
    korea: { axes: "トレンド感・透明感", goal: "韓国アイドルのように洗練されて見える" }, iroke: { axes: "色気・大人っぽさ", goal: "大人っぽい色気が出る" },
    wild: { axes: "男らしさ・力強さ", goal: "ワイルドで力強く見える" }, natural: { axes: "自然さ・親しみやすさ", goal: "自然体なのにおしゃれに見える" }
  };
  const TIME = { 1: "ほぼ0分（乾かすだけでまとまる髪型が理想）", 5: "5分以内", 10: "10分くらい", 20: "15分以上でもOK" };

  /* f = 解析結果（value, excluded）, res = HairDiagnosis.rank の結果, items = 画面に出す測定項目, template = config.js の PROMPT_SHEET */
  function build({ f, res, answers, items, styles, template }) {
    const ft = res.face, V = VIBES[answers.vibe], vibe = D.VIBE_NAME[answers.vibe], len = global.HAIR_LENGTH[answers.length];
    const rows = items.filter((it) => !f.excluded[it.k]).map((it) => { const z = ft.z[it.k]; return `* ${it.name}：${it.f(f.value[it.k])}（${z >= 0.6 ? it.up : z <= -0.6 ? it.down : "標準的"}）`; });
    const traits = res.top[0].parts.filter((p) => p.a >= 0.35).sort((a, b) => b.a - a.a).slice(0, 2);
    const trait = traits.length ? traits.map((p) => p.rule.trait).join("、") : "大きなかたよりがない、バランス型の輪郭";
    const [b1, b2, b3] = res.top, line = (r) => `${r.style.name} ${r.mark}${r.score}点`, main = b1.parts.slice().sort((a, b) => b.a - a.a)[0];
    const fill = {
      analysis: [`* 顔タイプ：${ft.label}`, `* 目立つ特徴：${trait}`, ...rows].join("\n"),
      wish: [`* なりたい雰囲気：${vibe}`, `* 今の髪の長さ：${len}`, `* 朝のセットにかけられる時間：${TIME[answers.time]}`].join("\n"),
      styles: styles.map((s, i) => { const r = res.all.find((x) => x.style === s); return `${i + 1}. ${s.name}　${r.mark} ${r.score}点（${s.feature}）`; }).join("\n"),
      best: line(b1), second: line(b2), third: line(b3), bestname: b1.style.name,
      finish: main && main.a >= 0.35 ? main.rule.tweak : `${b1.style.feature}。やりすぎず自然に仕上げてください。`,
      axes: "清潔感・小顔感・垢抜け度・" + V.axes,
      advice: `${D.reasons(b1, f.value, ft, answers).map((x) => x.text).find((x) => !x.includes("工夫がいる"))}セットのコツは、${b1.style.set}`,
      goal: V.goal
    };
    return { text: template.trim().replace(/\{(\w+)\}/g, (m, k) => k in fill ? fill[k] : m), trait };
  }
  global.HairPrompt = { build };
})(typeof window !== "undefined" ? window : globalThis);
