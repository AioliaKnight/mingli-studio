export interface SixtyJiaziEntry {
  ganZhi: string;
  naYin: string;
  specialTags: string[];
  archetype: string;
  classicalNote: string;
}

/**
 * 完整六十甲子日柱精批資料庫（源自《三命通會·論日柱》與傳統六十甲子納音體系，全 60 柱零缺漏）
 */
export const SIXTY_JIAZI_DB: Record<string, SixtyJiaziEntry> = {
  甲子: { ganZhi: "甲子", naYin: "海中金", specialTags: ["六秀日傾向", "坐正印"], archetype: "沐浴清流・聰明重信", classicalNote: "甲木坐子水正印相生，性情溫雅重名譽，思慮細膩善規劃，貴人運佳，宜防思多行少。" },
  乙丑: { ganZhi: "乙丑", naYin: "海中金", specialTags: ["坐財庫", "金神候選"], archetype: "寒梅蓄金・務實沉穩", classicalNote: "乙木坐丑土偏財兼暗藏殺庫，外柔內韌、理財講求實效，中年後積累力顯著增強。" },
  丙寅: { ganZhi: "丙寅", naYin: "爐中火", specialTags: ["長生正印", "文武兼資"], archetype: "旭日登林・仁厚開朗", classicalNote: "丙火坐寅木長生印地，心地光明慷慨，執行力與學習力俱佳，利於專業權威與領導。" },
  丁卯: { ganZhi: "丁卯", naYin: "爐中火", specialTags: ["坐偏印", "溫潤才思"], archetype: "星火依木・敏銳文雅", classicalNote: "丁火坐卯木病地逢偏印，直覺與美感極強，善精微洞察，須防內心多慮與情緒起伏。" },
  戊辰: { ganZhi: "戊辰", naYin: "大林木", specialTags: ["魁罡日候選", "坐財庫"], archetype: "厚土藏水・大氣守信", classicalNote: "戊土坐辰土比肩水庫，重信守諾、承壓能力強，擅長長期資源整合與穩健經營。" },
  己巳: { ganZhi: "己巳", naYin: "大林木", specialTags: ["金神日", "帝旺正印"], archetype: "暖土生金・精明幹練", classicalNote: "己土坐巳火帝旺印地，反應敏捷有商業手腕，重視體面與專業口碑，宜防急功近利。" },
  庚午: { ganZhi: "庚午", naYin: "路旁土", specialTags: ["坐正官", "沐浴桃花"], archetype: "烈火煉金・清貴自重", classicalNote: "庚金坐午火正官正印，外剛內敏、自尊心強，經火鍛煉成大器，利制度與管理舞台。" },
  辛未: { ganZhi: "辛未", naYin: "路旁土", specialTags: "坐偏印財庫".split(","), archetype: "溫玉藏鋒・外圓內方", classicalNote: "辛金坐未土燥土印庫，審美與細節標準高，對核心利益堅持原則，利精品與專精路線。" },
  壬申: { ganZhi: "壬申", naYin: "劍鋒金", specialTags: ["長生偏印", "通達機變"], archetype: "金生麗水・智謀縱橫", classicalNote: "壬水坐申金長生，頭腦極快、應變力與企圖心強，擅長跨界整合與把握大趨勢機會。" },
  癸酉: { ganZhi: "癸酉", naYin: "劍鋒金", specialTags: ["坐偏印", "金白水清"], archetype: "清泉出石・靈慧內斂", classicalNote: "癸水坐酉金偏印，心思澄澈、重質感與獨立空間，研究與洞察力出眾，忌過度挑剔。" },

  甲戌: { ganZhi: "甲戌", naYin: "山頭火", specialTags: ["坐偏財火庫", "自坐養地"], archetype: "青山藏財・剛直務實", classicalNote: "甲木坐戌土偏財傷官庫，重義氣且有商業開拓力，凡事講求實在結果，宜留意伴侶溝通。" },
  乙亥: { ganZhi: "乙亥", naYin: "山頭火", specialTags: ["十靈日", "坐正印"], archetype: "水木清華・仁慈多才", classicalNote: "乙木坐亥水死地逢正印，悟性高且具同情心，擅長人文、顧問與策劃，宜加強果斷執行。" },
  丙子: { ganZhi: "丙子", naYin: "澗下水", specialTags: ["陰差陽錯日", "水火既濟"], archetype: "江暉映月・聰明自制", classicalNote: "丙火坐子水正官，理性與熱情兼具，具公眾魅力與克己自律，感情上須多給彼此彈性。" },
  丁丑: { ganZhi: "丁丑", naYin: "澗下水", specialTags: ["陰差陽錯日", "坐財庫"], archetype: "暗爐蓄金・低調積富", classicalNote: "丁火坐丑土食神財庫，城府沉穩不張揚，擅長在幕後累積資產與技術壁壘，晚景厚實。" },
  戊寅: { ganZhi: "戊寅", naYin: "城頭土", specialTags: ["長生七殺", "獨立擔當"], archetype: "高山矗立・剛毅果決", classicalNote: "戊土坐寅木長生七殺，不畏艱險具開拓魄力，責任感重，宜借印星火氣化殺生權。" },
  己卯: { ganZhi: "己卯", naYin: "城頭土", specialTags: ["坐七殺", "敏銳機警"], archetype: "沃土承風・靈活務實", classicalNote: "己土坐卯木七殺，危機意識強、行動講究效率，擅長在競爭環境中找縫隙突圍。" },
  庚辰: { ganZhi: "庚辰", naYin: "白蠟金", specialTags: ["魁罡日", "十靈日"], archetype: "魁罡鎮岳・果斷威嚴", classicalNote: "庚金坐辰土偏印魁罡，聰明絕頂、愛憎分明具強大掌控力，宜掌實權，忌情緒過剛。" },
  辛巳: { ganZhi: "辛巳", naYin: "白蠟金", specialTags: ["坐正官", "清貴自律"], archetype: "珠玉逢輝・優雅精準", classicalNote: "辛金坐巳火正官死地，重形象與策略秩序，執行細緻可靠，利於體系內晉升與品牌經營。" },
  壬午: { ganZhi: "壬午", naYin: "楊柳木", specialTags: ["祿馬同鄉", "財官雙美"], archetype: "水火交融・機運豐沛", classicalNote: "壬水坐午火正財正官（祿馬同鄉），腦筋靈活善理財，事業與財富聯動緊密，宜穩控節奏。" },
  癸未: { ganZhi: "癸未", naYin: "楊柳木", specialTags: ["坐七殺木庫", "外柔內剛"], archetype: "甘露潤燥・韌性十足", classicalNote: "癸水坐未土七殺財庫，表面溫和實則主見極強，抗壓度高，適合在長期耕耘中出頭。" },

  甲申: { ganZhi: "甲申", naYin: "泉中水", specialTags: ["坐七殺", "絕處逢生"], archetype: "斧鑿成棟・歷練成材", classicalNote: "甲木坐申金七殺偏印，一生多在挑戰與轉型中成長，抗壓強、重實戰，愈磨愈顯鋒芒。" },
  乙酉: { ganZhi: "乙酉", naYin: "泉中水", specialTags: ["坐七殺", "機敏銳利"], archetype: "金剪修枝・俐落直率", classicalNote: "乙木坐酉金絕地七殺，反應極快、敢衝敢拚，對是非判斷敏銳，宜學會柔性溝通減摩擦。" },
  丙戌: { ganZhi: "丙戌", naYin: "屋上土", specialTags: ["坐食神火庫", "熱情忠誠"], archetype: "夕陽映山・才華厚實", classicalNote: "丙火坐戌土墓庫，重誠信且具深厚專業積澱，表達力與感召力俱佳，宜防固執己見。" },
  丁亥: { ganZhi: "丁亥", naYin: "屋上土", specialTags: ["天乙貴人日", "十靈日"], archetype: "星宿臨江・貴人暗助", classicalNote: "丁火自坐亥水天乙貴人與正官正印，品性儒雅有智慧，逢難常得關鍵貴人解圍。" },
  戊子: { ganZhi: "戊子", naYin: "霹靂火", specialTags: ["六秀日", "天下沒有窮戊子"], archetype: "山環碧水・聚財有道", classicalNote: "戊土坐子水正財，古稱「天下沒有窮戊子」，理財務實、重視安全邊際與資產複利。" },
  己丑: { ganZhi: "己丑", naYin: "霹靂火", specialTags: ["金神候選", "通根厚土"], archetype: "厚德載物・穩紮穩打", classicalNote: "己土坐丑土比肩食財庫，腳踏實地、耐力驚人，不走偏鋒卻能在長跑中穩居上風。" },
  庚寅: { ganZhi: "庚寅", naYin: "松柏木", specialTags: ["坐偏財", "開拓進取"], archetype: "利斧開林・商戰果敢", classicalNote: "庚金坐寅木偏財長生，事業野心與商業嗅覺俱強，善開拓新局，宜防衝動過度消耗。" },
  辛卯: { ganZhi: "辛卯", naYin: "松柏木", specialTags: ["坐偏財", "審美敏銳"], archetype: "珠玉映春・優雅求財", classicalNote: "辛金坐卯木偏財，品味獨到、善以靈巧策略與人脈資源變現，宜注意情緒細膩度。" },
  壬辰: { ganZhi: "壬辰", naYin: "長流水", specialTags: ["魁罡日", "坐水庫"], archetype: "潛龍在淵・氣度恢弘", classicalNote: "壬水坐辰土魁罡七殺庫，視野宏大、不甘平庸，極具領導統御與危機處理魄力。" },
  癸巳: { ganZhi: "癸巳", naYin: "長流水", specialTags: ["天乙貴人日", "財官印全"], archetype: "玉露承陽・機緣天成", classicalNote: "癸水自坐巳火天乙貴人，暗藏財官印三奇，聰慧靈活善借勢，人生關鍵轉折多貴人。" },

  甲午: { ganZhi: "甲午", naYin: "沙中金", specialTags: ["坐傷官正財", "木火通明"], archetype: "林火生輝・才華洋溢", classicalNote: "甲木坐午火傷官生財，創意表達與舞台表現力強，重視生活品質，宜防心性過急。" },
  乙未: { ganZhi: "乙未", naYin: "沙中金", specialTags: ["坐偏財木庫", "溫潤有根"], archetype: "芳草植園・人脈豐盈", classicalNote: "乙木坐未土養地偏財庫，待人圓融有分寸，擅長經營長期信任關係與穩健理財。" },
  丙申: { ganZhi: "丙申", naYin: "山下火", specialTags: ["坐偏財七殺", "商業敏銳"], archetype: "烈陽照金・靈動多變", classicalNote: "丙火坐申金病地逢偏財七殺，思維跳躍、擅長跨界商機與靈活應變，宜守定力防分心。" },
  丁酉: { ganZhi: "丁酉", naYin: "山下火", specialTags: ["天乙貴人日", "長生偏財"], archetype: "金燈映玉・貴氣雅緻", classicalNote: "丁火自坐酉金長生與天乙貴人，審美卓絕、財緣細水長流，利文創、金融與顧問領域。" },
  戊戌: { ganZhi: "戊戌", naYin: "平地木", specialTags: ["魁罡日", "厚重堅毅"], archetype: "群山連綿・剛正守節", classicalNote: "戊土坐戌土魁罡印庫，性格剛直守信、抗壓極強，適合掌管核心系統與長期重任。" },
  己亥: { ganZhi: "己亥", naYin: "平地木", specialTags: ["坐正財正官", "溫厚得利"], archetype: "良田引水・務實興家", classicalNote: "己土坐亥水正財正官，處事圓融低調、重實際回報，在商業合作中深得他人信賴。" },
  庚子: { ganZhi: "庚子", naYin: "壁上土", specialTags: ["坐傷官", "金水清靈"], archetype: "寒潭映劍・聰穎犀利", classicalNote: "庚金坐子水傷官，才思敏捷、語言與分析力極強，具反共識獨見，忌言詞過銳傷和氣。" },
  辛丑: { ganZhi: "辛丑", naYin: "壁上土", specialTags: ["坐偏印金庫", "沉潛蓄力"], archetype: "雪嶺藏玉・沉穩精進", classicalNote: "辛金坐丑土養地金庫，耐得住寂寞深耕專業，重品質與細節，屬於厚積薄發型格局。" },
  壬寅: { ganZhi: "壬寅", naYin: "金箔金", specialTags: ["坐食神偏財", "才華生財"], archetype: "江水育林・開朗創富", classicalNote: "壬水坐寅木食神生財，心胸寬廣、創意與商業轉化力兼備，適合內容、品牌與新創領域。" },
  癸卯: { ganZhi: "癸卯", naYin: "金箔金", specialTags: ["天乙貴人日", "長生食神"], archetype: "春雨滋苗・溫文爾雅", classicalNote: "癸水自坐卯木長生天乙貴人與食神，氣質清雅、才藝與人緣出眾，處事細緻得體。" },

  甲辰: { ganZhi: "甲辰", naYin: "覆燈火", specialTags: ["十靈日", "坐偏財水庫"], archetype: "蟠龍得水・宏觀大器", classicalNote: "甲木坐辰土偏財印庫，氣度寬廣、懂得借勢與資源配置，事業格局具長期延展性。" },
  乙巳: { ganZhi: "乙巳", naYin: "覆燈火", specialTags: ["坐傷官正財", "才思敏捷"], archetype: "藤蘿向陽・靈巧善變", classicalNote: "乙木坐巳火沐浴傷官，反應極快、擅長表達行銷與人際協調，宜防過度消耗精力。" },
  丙午: { ganZhi: "丙午", naYin: "天河水", specialTags: ["陰差陽錯日", "帝旺羊刃"], archetype: "日中麗天・魄力非凡", classicalNote: "丙火坐午火帝旺羊刃，熱情豪爽、行動極具爆發力與號召力，須修心降躁、防急進。" },
  丁未: { ganZhi: "丁未", naYin: "天河水", specialTags: ["陰差陽錯日", "坐食神木庫"], archetype: "餘焰溫厚・內斂有志", classicalNote: "丁火坐未土冠帶食神，待人真誠有韌性，專業執行力強，宜保持開闊心胸接納多元觀點。" },
  戊申: { ganZhi: "戊申", naYin: "大驛土", specialTags: ["坐食神偏財", "土金毓秀"], archetype: "山藏寶礦・才藝變現", classicalNote: "戊土坐申金病地食神長生，務實又有專業輸出能力，善將技能轉化為穩定資產與現金流。" },
  己酉: { ganZhi: "己酉", naYin: "大驛土", specialTags: ["長生食神", "文雅精明"], archetype: "沃土生珠・溫潤才智", classicalNote: "己土坐酉金長生食神，思維清晰有條理、講究生活與工作品質，利於專業顧問與創作。" },
  庚戌: { ganZhi: "庚戌", naYin: "釵釧金", specialTags: ["魁罡日", "十靈日"], archetype: "金石為開・堅定不移", classicalNote: "庚金坐戌土魁罡偏印，原則性與抗壓性極高，敢承大責、重視忠誠，宜多添柔軟身段。" },
  辛亥: { ganZhi: "辛亥", naYin: "釵釧金", specialTags: ["十靈日", "金水傷官"], archetype: "珠沉碧海・清雅高智", classicalNote: "辛金坐亥水沐浴傷官，才華清越、直覺敏銳且追求極致美感，適合高附加價值專業。" },
  壬子: { ganZhi: "壬子", naYin: "桑柘木", specialTags: ["帝旺羊刃", "氣勢奔騰"], archetype: "大江東去・獨立強悍", classicalNote: "壬水坐子水帝旺羊刃，精力充沛、膽識過人、不拘小節，適合在高變動賽道中破局。" },
  癸丑: { ganZhi: "癸丑", naYin: "桑柘木", specialTags: ["坐七殺金庫", "沉著自律"], archetype: "玄石蓄泉・冷靜堅韌", classicalNote: "癸水坐丑土冠帶七殺偏印，危機意識與規劃能力強，外表平靜內心深謀遠慮。" },

  甲寅: { ganZhi: "甲寅", naYin: "大溪水", specialTags: ["專祿日", "剛健獨立"], archetype: "雙木成林・自立自強", classicalNote: "甲木坐寅木專祿，根氣深厚、主見明確且充滿生命力，適合獨當一面開創專屬事業。" },
  乙卯: { ganZhi: "乙卯", naYin: "大溪水", specialTags: ["專祿日", "柔中帶剛"], archetype: "青竹連枝・堅韌靈活", classicalNote: "乙木坐卯木專祿，人脈廣、適應力強，外表隨和實則意志堅定，利長期品牌與協作。" },
  丙辰: { ganZhi: "丙辰", naYin: "沙中土", specialTags: ["十靈日", "坐食神水庫"], archetype: "晴雲映澤・溫厚通達", classicalNote: "丙火坐辰土冠帶食神，熱情而不失穩重，懂人情世故且具前瞻眼光，貴人與福澤俱佳。" },
  丁巳: { ganZhi: "丁巳", naYin: "沙中土", specialTags: ["帝旺劫財", "銳氣進取"], archetype: "雙焰生明・果決專注", classicalNote: "丁火坐巳火帝旺，洞察力與行動意志極強，善在競爭中脫穎而出，須防急躁透支。" },
  戊午: { ganZhi: "戊午", naYin: "天上火", specialTags: ["帝旺羊刃", "六秀日"], archetype: "赤峰映日・氣場剛盛", classicalNote: "戊土坐午火帝旺正印，精力充沛、重名譽與承諾，具強大領導氣場，宜見水潤澤調和。" },
  己未: { ganZhi: "己未", naYin: "天上火", specialTags: ["通根厚土", "寬厚務實"], archetype: "平原沃野・承載萬物", classicalNote: "己土坐未土冠帶比肩，包容度高、重視團隊與家庭根基，性格沉穩可靠，利長期經營。" },
  庚申: { ganZhi: "庚申", naYin: "石榴木", specialTags: ["專祿日", "剛毅果斷"], archetype: "雙劍合璧・銳意破局", classicalNote: "庚金坐申金專祿，思維果斷、執行力如雷霆，講義氣重效率，宜佐水火調和剛性。" },
  辛酉: { ganZhi: "辛酉", naYin: "石榴木", specialTags: ["專祿日", "精雕細琢"], archetype: "純金耀彩・完美主義", classicalNote: "辛金坐酉金專祿，極度重視專業標準與細節質感，品味高雅，忌對己對人過度嚴苛。" },
  壬戌: { ganZhi: "壬戌", naYin: "大海水", specialTags: ["陰差陽錯日", "坐財庫七殺"], archetype: "滄海映山・豪邁深沉", classicalNote: "壬水坐戌土財庫七殺，格局大、敢承擔風險與大案，理財與戰略眼光獨到，重信守諾。" },
  癸亥: { ganZhi: "癸亥", naYin: "大海水", specialTags: ["陰差陽錯日", "玄武當權"], archetype: "百川歸海・深智圓融", classicalNote: "癸水坐亥水帝旺劫財，直覺與悟性極高、思慮周全，擅長幕後運籌與掌握底層規律。" },
};
