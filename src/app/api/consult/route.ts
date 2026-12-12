import { NextResponse } from "next/server";
import type { UnifiedAnalysisResponse } from "@/lib/types";
import { TAROT_78_VISUAL_JUNG_DB } from "@/lib/data/tarotVisualJungDB";

interface ConsultRequest {
  question: string;
  userName?: string;
  analysis: UnifiedAnalysisResponse;
}

interface ConsultResponse {
  mode: "llm_enhanced" | "nine_system_engine";
  topicLabel: string;
  verdictHeadline: string;
  answer: string;
  evidences: string[];
  actionStep: string;
}

function detectIntent(q: string): "career" | "wealth" | "love" | "timing" | "decade" | "stress" | "fengshui_rune" | "tarot_jung" | "general" {
  const s = q.toLowerCase();
  if (/塔羅|靈魂牌|年度牌|榮格|原型|陰影面|光明面|圖像/.test(s)) return "tarot_jung";
  if (/風水|方位|辦公桌|床頭|飛星|八宅|五黃|文昌|盧恩|符文|月宿|靈數|歲運/.test(s)) return "fengshui_rune";
  if (/工作|轉職|換工作|創業|升遷|職場|事業|合夥|副業|跳槽|專案/.test(s)) return "career";
  if (/財|錢|投資|股票|加密|幣|買房|理財|賺錢|副業|收入|虧損|槓桿/.test(s)) return "wealth";
  if (/感情|愛情|桃花|結婚|婚姻|伴侶|對象|分手|正緣|曖昧|夫妻/.test(s)) return "love";
  if (/大運|十年|未來|幾歲|人生階段|黃金|晚年/.test(s)) return "decade";
  if (/月|今年|下個月|三個月|何時|時機|簽約|搬家|吉日/.test(s)) return "timing";
  if (/壓力|焦慮|卡關|累|健康|睡眠|迷惘|破局|內耗|低潮/.test(s)) return "stress";
  return "general";
}

function buildDeterministicConsult(req: ConsultRequest): ConsultResponse {
  const { question, analysis } = req;
  const name = req.userName?.trim() || "緣主";
  const intent = detectIntent(question);
  const syn = analysis.masterSynthesis;
  const prof = analysis.personalProfile;
  const dm = analysis.bazi.dayMaster;
  const year = analysis.meta.targetYear;
  const sortedMonths = [...prof.monthlyForecast].sort((a, b) => b.score - a.score);
  const top2 = sortedMonths.slice(0, 2);
  const low2 = sortedMonths.slice(-2);
  const peakDecade = [...prof.goldenDecades].sort((a, b) => b.score - a.score)[0];

  if (intent === "career") {
    const careerTopic = prof.topics.find((t) => t.key === "career")!;
    return {
      mode: "nine_system_engine",
      topicLabel: "事業轉型與賽道決策",
      verdictHeadline: `${year} 年屬【${syn.currentPhaseTag}】，事業策略宜「${syn.currentPhaseTag === "順風擴張期" || syn.currentPhaseTag === "結構突破期" ? "聚焦主戰場主動突破" : "先固本盤、小步驗證再跳槽"}」`,
      answer: `${name}你好，針對你的問題「${question}」，交叉比對十脈原局與 ${year} 流年：\n\n1. 原局定位：你的八字為【${dm.patternName}】（喜用 ${dm.xiYong.join("、")}），搭配紫微官祿宮與星盤天頂【${analysis.natalChart.midheavenSign}】，核心優勢在於「${careerTopic.idealMatchOrTrack}」。\n2. 流年節奏：${syn.currentPhaseSummary}\n3. 決策把關：執行前務必對照人類圖【${analysis.humanDesign.authority.split("（")[0]}】與策略「${analysis.humanDesign.strategy}」——凡讓你內在立刻感到「${analysis.humanDesign.notSelf}」的邀約，即便條件看似優渥也應果斷婉拒。`,
      evidences: [
        `八字：${dm.gan}${dm.element}（${dm.strengthLabel}）· ${dm.patternName}`,
        `紫微：${analysis.ziwei.patternBadges[0]} · 流年壓力 ${analysis.ziwei.targetYearInfo.pressureScore}/100`,
        `星盤天頂：${analysis.natalChart.midheavenSign}｜奇門利方：${analysis.qimen.auspiciousDirection}`,
      ],
      actionStep: `優先把重要求職面談、提案或新專案上線安排在 ${year} 年最旺的【${top2.map((m) => `${m.monthLabel}(${m.ganZhi})`).join("、")}】，避開【${low2.map((m) => m.monthLabel).join("、")}】衝動裸辭或無緩衝跳躍。`,
    };
  }

  if (intent === "wealth") {
    const wealthTopic = prof.topics.find((t) => t.key === "wealth")!;
    return {
      mode: "nine_system_engine",
      topicLabel: "財富格局與投資風控",
      verdictHeadline: `財富評分 ${wealthTopic.score}/100｜核心紀律：順【${dm.xiYong.join("、")}】放大籌碼，防【${dm.jiShen[0]}】月回撤`,
      answer: `${name}你好，關於「${question}」，從八字財星、紫微三財宮（財帛／兄弟／田宅）與 ${year} 流年 K 線綜合解讀：\n\n1. 生財基因：${wealthTopic.summary}\n2. 風險預警：目前紫微年度壓力為 ${analysis.ziwei.targetYearInfo.pressureScore}/100，${analysis.ziwei.huaJiAlerts[0]?.description || "逢忌神流月須防帳面獲利回吐"}。\n3. 資金節奏：${year} 年最適合主動布局與收割現金流的月份是【${top2.map((m) => `${m.monthLabel}(${m.score}分)`).join("、")}】，而【${low2.map((m) => `${m.monthLabel}(${m.score}分)`).join("、")}】則務必嚴格控倉、忌融資加槓桿。`,
      evidences: [
        `八字喜用：${dm.xiYong.join("、")}｜忌神：${dm.jiShen.join("、")}`,
        `紫微三財：${wealthTopic.archetypeBadge}`,
        `人類圖決策：${analysis.humanDesign.authority.split("（")[0]}`,
      ],
      actionStep: `落實「核心定投底倉＋小比例波段」雙軌制，忌神承壓月（${low2.map((m) => m.monthLabel).join("、")}）只做防守收息與覆盤，不追高殺低。`,
    };
  }

  if (intent === "love") {
    const loveTopic = prof.topics.find((t) => t.key === "love")!;
    return {
      mode: "nine_system_engine",
      topicLabel: "親密關係與伴侶合拍度",
      verdictHeadline: `關係契合關鍵：滿足【月亮${analysis.natalChart.moonSign}】安全感 × 找對補益【${dm.xiYong[0]}】氣場的對象`,
      answer: `${name}你好，關於「${question}」，合參八字日支夫妻宮【${analysis.bazi.pillars[2].zhi}】、紫微夫妻宮與金星／月亮配置：\n\n1. 關係本質：${loveTopic.summary}\n2. 互動盲區：${loveTopic.deepParagraphs[0]}\n3. 破局解方：真正能與你走得長遠的伴侶或重要合夥人，重點在於「價值觀同頻＋五行互補（對方帶【${dm.xiYong.join("／")}】氣場）」，且願意在金錢與生活邊界上透明溝通。`,
      evidences: [
        `八字日柱：${analysis.bazi.pillars[2].ganZhi}（日支夫妻宮 ${analysis.bazi.pillars[2].zhi}）`,
        `紫微與星盤：${loveTopic.archetypeBadge} · 月亮${analysis.natalChart.moonSign}`,
        `人類圖非我警示：${analysis.humanDesign.notSelf}`,
      ],
      actionStep: `若有特定對象，建議立即前往「合盤擇吉」輸入雙方生辰跑一次雙人五行互補與日柱合沖驗證；單身者則可在【${top2.map((m) => m.monthLabel).join("、")}】多參與高品質同頻社群。`,
    };
  }

  if (intent === "decade") {
    return {
      mode: "nine_system_engine",
      topicLabel: "人生大運與黃金十年路線",
      verdictHeadline: `現行【${syn.currentDaYunBrief.split("（")[0]}】｜人生最高爆發運落在【${peakDecade?.ageRange || "中壯年"}・${peakDecade?.ganZhi || ""}大運】`,
      answer: `${name}你好，拉高至人生十年大運維度回答「${question}」：\n\n1. 當前所處位置：${syn.currentDaYunBrief}。\n2. 黃金爆發窗口：縱觀你八步大運，能量最順應喜用【${dm.xiYong.join("、")}】的黃金十年落在【${peakDecade?.ageRange}（${peakDecade?.yearRange}，${peakDecade?.ganZhi}大運，評分 ${peakDecade?.score} 分）】——${peakDecade?.focus || "極利擴大事業與資產規模"}。\n3. 跨期策略：在喜用大運要敢於建立資產與個人品牌規模；在忌神或過渡大運則專注修煉系統、累積口碑與守住本金，絕不因一時逆風否定整盤格局。`,
      evidences: [
        `現行大運：${syn.currentDaYunBrief}`,
        `高峰大運：${peakDecade?.ganZhi}（${peakDecade?.ageRange} · ${peakDecade?.rating}）`,
        `全盤綜合氣場：${syn.overallScore}/100（${syn.overallGrade}）`,
      ],
      actionStep: `前往「運勢 K 線」與「個人剖析」的黃金十年圖譜，把未來 3–5 年的重大轉職、置產或創業節點對齊到陽線與喜用波段。`,
    };
  }

  if (intent === "timing") {
    return {
      mode: "nine_system_engine",
      topicLabel: `${year} 流月時機與行動擇吉`,
      verdictHeadline: `${year} 年三大衝刺月【${top2.map((m) => m.monthLabel).join("、")}】｜今日小六壬【${analysis.dailyFortune.palace}・${analysis.dailyFortune.score}分】`,
      answer: `${name}你好，關於「${question}」，為你直接對齊宏觀流年、中觀流月與微觀當日節奏：\n\n1. 年度定調：${syn.currentPhaseSummary}\n2. 流月晴雨：${prof.bestMonthsSummary}；反之 ${prof.cautionMonthsSummary}。\n3. 當下氣運：今日小六壬落【${analysis.dailyFortune.palace}（${analysis.dailyFortune.luckLevel}）】——${analysis.dailyFortune.meaning} 奇門遁甲亦提示有利方位在【${analysis.qimen.auspiciousDirection}】。`,
      evidences: [
        `最佳推進月：${top2.map((m) => `${m.monthLabel}(${m.ganZhi}·${m.score}分)`).join(" / ")}`,
        `風控守成月：${low2.map((m) => `${m.monthLabel}(${m.ganZhi}·${m.score}分)`).join(" / ")}`,
        `今日小六壬：${analysis.dailyFortune.palace}｜奇門：${analysis.qimen.dunType}${analysis.qimen.juNumber}局`,
      ],
      actionStep: `若需精確到「哪一天、幾點鐘」簽約或發布，請切換至「合盤擇吉」生成未來 7 日專屬吉日吉時表。`,
    };
  }

  if (intent === "fengshui_rune") {
    const fs = analysis.fengShui;
    const br = analysis.birthRune;
    const vn = analysis.vedicNakshatra;
    const ap = analysis.annualProfection;
    const nm = analysis.numerology;
    return {
      mode: "nine_system_engine",
      topicLabel: `${year} 風水方位・本命盧恩與跨文化天賦`,
      verdictHeadline: fs
        ? `本命【${fs.kuaName}·${fs.lifeGroup}】｜${year} 大旺方在【${fs.annualHighlights.topProsperityDir.split("（")[0]}】｜本命盧恩【${br ? `${br.rune.glyph} ${br.rune.nameZh.split("（")[0]}` : "古弗薩克"}】`
        : `${year} 跨系統空間佈局與本命天賦總覽`,
      answer: `${name}你好，整合玄空九宮飛星、八宅命卦、北歐古弗薩克本命盧恩與印度／希臘古占為你回答「${question}」：\n\n1. 空間風水重點：${fs ? `你屬【${fs.kuaName}（${fs.lifeGroup}）】，${year} 年【${fs.centerStarName}】入中；最旺事業喜慶在【${fs.annualHighlights.topProsperityDir}】，正財在【${fs.annualHighlights.topWealthDir}】，文昌在【${fs.annualHighlights.topStudyDir}】，務必避開【${fs.annualHighlights.avoidFiveYellowDir}】動土或堆放雜物。` : "請前往「風水擇吉」查看專屬九宮飛星羅盤。"}\n2. 北歐盧恩與印度月宿：${br ? `你的本命盧恩是【${br.rune.glyph} ${br.rune.nameEn} · ${br.rune.nameZh}】（${br.rune.aett}），代表「${br.rune.oldNorseMeaning}」；` : ""}${vn ? `印度占星 27 月宿落【第 ${vn.index} 宿 ${vn.nameZh}（${vn.nameEn}）】——${vn.gift}。` : ""}\n3. 年度推進節奏：${ap ? `古典希臘歲運今年啟動【第 ${ap.activatedHouse} 宮 ${ap.profectedSign}】，年度主星為【${ap.timeLord}】（${ap.theme}）；` : ""}${nm ? `生命靈數 ${nm.lifePathNumber} 號逢流年數 ${nm.personalYearNumber}（${nm.personalYearTheme}）。` : ""}`,
      evidences: [
        fs ? `八宅 × 飛星：${fs.kuaName}（${fs.lifeGroup}）｜旺方 ${fs.annualHighlights.topProsperityDir}` : `奇門利方：${analysis.qimen.auspiciousDirection}`,
        br ? `本命盧恩：${br.rune.glyph} ${br.rune.nameEn}（${br.solarWindow}）` : `本命塔羅：${analysis.natalTarot.soulCard.name}`,
        vn ? `印度月宿：${vn.nameZh} (${vn.nameEn})｜希臘歲運：第 ${ap?.activatedHouse || 1} 宮` : `八字喜用：${dm.xiYong.join("、")}`,
      ],
      actionStep: fs
        ? `立刻將主要辦公位或常用閱讀區靠向【${fs.annualHighlights.topProsperityDir.split("（")[0]}】或【${fs.annualHighlights.topWealthDir.split("（")[0]}】，並前往「塔羅盧恩」切換至北歐盧恩神諭石抽一組諾恩三女神陣驗證當下決策。`
        : `前往「風水擇吉」與「塔羅盧恩」檢視完整互動羅盤與北歐古弗薩克符文陣。`,
    };
  }

  if (intent === "tarot_jung") {
    const soul = analysis.natalTarot.soulCard;
    const yr = analysis.natalTarot.yearCard;
    const soulVJ = TAROT_78_VISUAL_JUNG_DB[`major-${soul.number}`];
    const yrVJ = TAROT_78_VISUAL_JUNG_DB[`major-${yr.number}`];
    return {
      mode: "nine_system_engine",
      topicLabel: `${year} 本命靈魂牌 × 榮格心理原型解碼`,
      verdictHeadline: `本命【${soul.roman}. ${soul.name}（${soulVJ?.jungianArchetype || soul.element + "象"}）】× 流年【${yr.roman}. ${yr.name}】`,
      answer: `${name}你好，結合你的本命塔羅靈魂牌、${year} 流年年度牌與榮格心理原型雙面鏡來回應「${question}」：\n\n1. 本命靈魂原型：你的靈魂牌為【${soul.roman}. ${soul.name}（${soulVJ?.jungianFamily || "核心原型"}）】。光明顯化在於「${soulVJ?.lightExpression || soul.meaning}」；但當壓力升高時最容易滑入陰影盲點：「${soulVJ?.shadowExpression || "留意失衡消耗"}」。\n2. ${year} 年度主旋律：流年牌走入【${yr.roman}. ${yr.name}（${yrVJ?.jungianArchetype || yr.element + "象"}）】——畫面核心意象提醒你留意「${yrVJ?.symbolicElements.map((s) => s.symbol).join("、") || yr.name}」，成熟做法是「${yrVJ?.lightExpression || yr.meaning}」。\n3. 東西氣場呼應：${analysis.natalTarot.tarotElementAdvice}`,
      evidences: [
        `本命靈魂牌：${soul.roman}. ${soul.name}（${soulVJ?.jungianFamily || soul.astro}）`,
        `${year} 流年牌：${yr.roman}. ${yr.name}（${yrVJ?.jungianArchetype || yr.astro}）`,
        `八字喜用：${dm.xiYong.join("、")}｜人類圖權威：${analysis.humanDesign.authority.split("（")[0]}`,
      ],
      actionStep: `前往「塔羅盧恩」抽一組「陰影療癒探索陣」或「五張小十字陣」，細看單牌的榮格光明／陰影雙面鏡，並把今日的第一直覺記在覺察筆記裡。`,
    };
  }

  if (intent === "stress") {
    return {
      mode: "nine_system_engine",
      topicLabel: "卡關解套與身心調候",
      verdictHeadline: `目前流年壓力值 ${analysis.ziwei.targetYearInfo.pressureScore}/100｜破局鑰匙在於退出「${analysis.humanDesign.notSelf}」循環`,
      answer: `${name}你好，當你感到卡關、緊繃或內耗時，十脈命盤其實已經指明真正的能量漏口：\n\n1. 壓力來源：紫微流年壓力為 ${analysis.ziwei.targetYearInfo.pressureScore}/100，加上八字忌神【${dm.jiShen.join("、")}】引動時，最容易讓人陷入過度用力卻事倍功半。\n2. 調候藥引：依《窮通寶典》建議：${dm.tiaoHou}。\n3. 立刻止血法：人類圖顯示你此刻只要回歸【${analysis.humanDesign.authority}】並做減法（砍掉 2 件最消耗你情緒卻沒回報的支線），能量會在兩週內顯著回升。`,
      evidences: [
        `紫微年度壓力：${analysis.ziwei.targetYearInfo.pressureScore}/100`,
        `《窮通寶典》調候：補【${dm.xiYong.join("、")}】氣場`,
        `人類圖權威：${analysis.humanDesign.authority}`,
      ],
      actionStep: `今天就做一次「注意力大掃除」：暫停一切引發「${analysis.humanDesign.notSelf}」的無效社交與熬夜，多接觸「${syn.luckyElementsGuide.colors.split("｜")[0]}」與自然日照。`,
    };
  }

  // General holistic question
  return {
    mode: "nine_system_engine",
    topicLabel: "十脈合參綜合問事",
    verdictHeadline: `【${syn.archetypeTitle}】· 綜合氣場 ${syn.overallScore}/100（${syn.currentPhaseTag}）`,
    answer: `${name}你好，針對「${question}」，整合你的十脈命理體系核心判讀如下：\n\n1. 全盤定調：${syn.poeticCouplet[0]}，${syn.poeticCouplet[1]}。你正處於「${syn.currentPhaseTag}」，${syn.currentPhaseSummary}\n2. 優勢放大：你的最強長板在於【${syn.coreStrengths[0]?.title}】與【${syn.coreStrengths[1]?.title}】。\n3. 避雷底線：牢記防線「${syn.riskGuardrails[0]?.title}」，並把年度關鍵衝刺押在【${top2.map((m) => m.monthLabel).join("、")}】。`,
    evidences: [
      `全盤共振度：${analysis.crossVerification.overallResonanceScore}%（${analysis.crossVerification.strongSignalsCount} 項強共識）`,
      `現行大運：${syn.currentDaYunBrief}`,
      `喜用五行：${dm.xiYong.join("、")}｜奇門利方：${analysis.qimen.auspiciousDirection}`,
    ],
    actionStep: `依循【${analysis.humanDesign.strategy}】與【${analysis.humanDesign.authority.split("（")[0]}】推進本週最重要的一件事，並善用「京房六爻」針對單一具體選項即時占決。`,
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ConsultRequest;
    if (!body.question?.trim() || !body.analysis) {
      return NextResponse.json({ error: "請輸入想諮詢的問題並先完成命盤推演" }, { status: 400 });
    }

    const baseReply = buildDeterministicConsult(body);

    // Optional Automatic Upgrade: If OPENAI_API_KEY is configured in Vercel env,
    // enrich the deterministic structured chart context with live LLM reasoning.
    const openaiKey = process.env.OPENAI_API_KEY;
    if (openaiKey) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          signal: AbortSignal.timeout(12000),
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: process.env.OPENAI_MODEL || "gpt-4o-mini",
            temperature: 0.65,
            max_tokens: 650,
            messages: [
              {
                role: "system",
                content:
                  "你是「天機玄樞」首席東方古法與現代跨體系命理顧問。請嚴格依據提供的真實命盤數據以繁體中文回答，語氣溫潤專業、不誇大恐嚇、必給出明確結論與具體行動建議（300字內，勿使用原始 markdown 井字號）。",
              },
              {
                role: "user",
                content: `命盤摘要：\n${body.analysis.masterSynthesis.plainTextBrief}\n\n流月重點：${body.analysis.personalProfile.bestMonthsSummary}；${body.analysis.personalProfile.cautionMonthsSummary}\n\n緣主提問：${body.question}`,
              },
            ],
          }),
        });
        if (res.ok) {
          const j = await res.json();
          const llmText = j.choices?.[0]?.message?.content?.trim();
          if (llmText) {
            return NextResponse.json({
              ...baseReply,
              mode: "llm_enhanced",
              answer: llmText,
            });
          }
        }
      } catch {
        // Gracefully fall back to deterministic nine-system engine
      }
    }

    return NextResponse.json(baseReply);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "問事推演異常" },
      { status: 500 }
    );
  }
}
