// ============================================================
// 事件池：js/data/events.js
// 事件结构：{ id, chain?, stage?, forced?, condition(state), weight, negative?, text, options:[{label, check?, effects, next?}] }
// 效果操作 op: attr / item / funds / flag / ending / disease / cure / gfMood / log
// 事件链：同 chain 的事件按 stage 串联，用 state.flags['chain_'+chain] 记录进度
// 字段说明见 docs/内容编辑指南.md
// ============================================================
window.EVENTS = [
  // ================= 通用随机事件 =================
  {
    id: 'rain', weight: 70, text: '天空下起了雨。雨水顺着屋檐流下，你接了一些。',
    options: [
      { label: '收集雨水（+1 不干净的水，雨天睡眠精力恢复-20%）', effects: [{ op: 'item', itemId: 'dirty_water', qty: 1 }, { op: 'flag', key: 'rain', val: true }] }
    ]
  },
  {
    id: 'power_out', weight: 40, condition: function (s) { return !Game.house(s).mods.powerSource; },
    negative: true, text: '供电彻底中断，整片区域陷入黑暗。没有光源的话，行动会变得困难。',
    options: [
      { label: '摸黑适应', effects: [{ op: 'flag', key: 'darkNight', val: true }] },
      { label: '用手电筒照明', needs: function (s) { return Game.hasItem(s, 'flashlight'); }, effects: [{ op: 'log', text: '手电筒让夜晚不再可怕。', cls: 'good' }, { op: 'flag', key: 'darkNight', val: false }] }
    ]
  },
  {
    id: 'survivor_trade', weight: 60, text: '一个神色警惕的幸存者出现在附近，提出用物资交换。',
    options: [
      { label: '上前交易', check: { attr: 'spirit', difficulty: 'normal', social: true, success: [{ op: 'item', itemId: 'can', qty: 1 }, { op: 'funds', val: 20 }, { op: 'log', text: '交易成功，换到了罐头和一点钱。', cls: 'good' }], fail: [{ op: 'log', text: '对方觉得你不怀好意，交易告吹。', cls: 'warn' }] } },
      { label: '婉拒并离开', effects: [{ op: 'log', text: '你选择不冒这个险。' }] }
    ]
  },
  {
    id: 'zombie_wander', weight: 55, negative: true, text: '一只落单的丧尸拖沓着脚步，挡在你的去路上。',
    options: [
      { label: '正面战斗', check: { attr: 'health', difficulty: 'normal', combat: true, success: [{ op: 'item', itemId: 'crackers', qty: 1 }, { op: 'log', text: '你干脆利落地解决了它。', cls: 'good' }], fail: [{ op: 'attr', attr: 'health', val: -15 }, { op: 'log', text: '你受了伤，但总算脱身。', cls: 'bad' }] } },
      { label: '悄悄绕开', check: { attr: 'energy', difficulty: 'normal', stealth: true, success: [{ op: 'log', text: '你屏住呼吸，悄悄绕了过去。', cls: 'good' }], fail: [{ op: 'attr', attr: 'energy', val: -8 }, { op: 'log', text: '动静太大，你仓皇逃开，累得够呛。', cls: 'warn' }] } }
    ]
  },
  {
    id: 'supply_cache', weight: 45, text: '你发现一小堆还没被搜刮走的物资。',
    options: [
      { label: '收入囊中', effects: [{ op: 'item', itemId: 'water', qty: 1 }, { op: 'item', itemId: 'crackers', qty: 1 }, { op: 'log', text: '收获颇丰。', cls: 'good' }] }
    ]
  },
  {
    id: 'corpse_loot', weight: 35, negative: true, text: '墙边靠着一具早已冰冷的尸体，口袋里似乎有东西。',
    options: [
      { label: '搜刮尸体', check: { attr: 'spirit', difficulty: 'hard', success: [{ op: 'item', itemId: 'battery', qty: 2 }, { op: 'clue', chance: 0.5 }, { op: 'attr', attr: 'spirit', val: -5 }, { op: 'log', text: '你找到了电池，但心里很不是滋味。', cls: 'warn' }], fail: [{ op: 'log', text: '你终究下不去手，转身离开。' }] } },
      { label: '不去冒犯逝者', effects: [{ op: 'log', text: '你选择让逝者安息。' }] }
    ]
  },
  {
    id: 'neighbor_call', weight: 40, text: '对面楼里传来微弱的呼救声，看来还有人活着。',
    options: [
      { label: '冒险去帮忙', check: { attr: 'health', difficulty: 'hard', social: true, success: [{ op: 'attr', attr: 'spirit', val: 10 }, { op: 'funds', val: 15 }, { op: 'log', text: '你救下了对方，对方千恩万谢。', cls: 'good' }], fail: [{ op: 'attr', attr: 'health', val: -10 }, { op: 'log', text: '救人不成，你自己也挂了彩。', cls: 'bad' }] } },
      { label: '假装没听见', cruel: true, effects: [{ op: 'attr', attr: 'spirit', val: -8 }, { op: 'log', text: '你关上门，那声音越来越远。', cls: 'warn' }] }
    ]
  },
  {
    id: 'radio_signal', weight: 25, condition: function (s) { return Game.hasItem(s, 'radio') && Game.hasItem(s, 'battery'); },
    text: '收音机传来断断续续的广播声，夹杂着军方的频道呼号。',
    options: [
      { label: '仔细收听', effects: [{ op: 'flag', key: 'radioIntel', val: true }, { op: 'log', text: '你记下了广播里提到的方位。', cls: 'good' }] },
      { label: '节省电池', effects: [{ op: 'log', text: '你关掉了收音机。' }] }
    ]
  },
  {
    id: 'small_joy', weight: 35, text: '傍晚的云被夕阳烧成一片金红色，短暂地，世界显得没那么糟。',
    options: [
      { label: '驻足片刻', effects: [{ op: 'attr', attr: 'spirit', val: 5 }, { op: 'log', text: '心里似乎轻松了一点。', cls: 'good' }] }
    ]
  },
  {
    id: 'rat_raid', weight: 30, negative: true, text: '夜里老鼠钻进了储物区，啃坏了不少东西。',
    options: [
      { label: '清理现场', effects: [{ op: 'lose_item', category: 'food', qty: 1 }, { op: 'log', text: '食物被糟蹋了一些。', cls: 'bad' }] }
    ]
  },
  {
    id: 'get_sick', weight: 30, negative: true, text: '你开始头晕发热——大概是这几天太累了。',
    options: [
      { label: '硬扛', effects: [{ op: 'disease' }, { op: 'attr', attr: 'health', val: -8 }, { op: 'log', text: '你病倒了。', cls: 'bad' }] },
      { label: '吃药休息', needs: function (s) { return Game.hasItem(s, 'vitamins') || Game.hasItem(s, 'antibiotics'); }, effects: [{ op: 'cure' }, { op: 'log', text: '药物压住了病情。', cls: 'good' }] }
    ]
  },
  {
    id: 'work_chance', weight: 40, text: '一个自称有活儿要干的幸存者想雇你帮忙搬运物资。',
    options: [
      { label: '接下这单活', effects: [{ op: 'work' }, { op: 'log', text: '你赚到了一点报酬。', cls: 'good' }] },
      { label: '婉拒', effects: [{ op: 'log', text: '你不想浪费精力。' }] }
    ]
  },
  {
    id: 'leak', weight: 30, negative: true, text: '屋顶漏雨，天花板洇开一片水渍。',
    options: [
      { label: '修补一下', needs: function (s) { return Game.hasItem(s, 'board') || Game.hasItem(s, 'sheet'); }, effects: [{ op: 'attr', attr: 'safety', val: 5 }, { op: 'log', text: '你用材料堵住了漏洞。', cls: 'good' }] },
      { label: '先用桶接着', effects: [{ op: 'attr', attr: 'safety', val: -3 }, { op: 'log', text: '暂时只能将就。', cls: 'warn' }] }
    ]
  },

  // ================= 房屋专属事件 =================
  {
    id: 'villa_lonely', weight: 100, condition: function (s) { return s.houseId === 'villa_suburb' && Game.daysNoContact(s) >= 3; },
    negative: true, text: '这栋大房子安静得可怕。你已经很久没有跟活人说过话了。',
    options: [
      { label: '自言自语排解', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'log', text: '孤独感啃噬着你。', cls: 'warn' }] },
      { label: '收拾房间转移注意力', effects: [{ op: 'attr', attr: 'spirit', val: -2 }, { op: 'attr', attr: 'safety', val: 3 }, { op: 'log', text: '忙起来确实好受一点。', cls: 'warn' }] }
    ]
  },
  {
    id: 'apt_corridor', weight: 60, condition: function (s) { return s.houseId === 'apartment' && s.day > 7; },
    negative: true, text: '楼道里传来沉重的脚步声和低吼——丧尸摸上楼了。',
    options: [
      { label: '堵门', needs: function (s) { return Game.hasItem(s, 'board') || Game.hasItem(s, 'sheet'); }, effects: [{ op: 'attr', attr: 'safety', val: 5 }, { op: 'log', text: '你把门牢牢堵住。', cls: 'good' }] },
      { label: '硬拼', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'log', text: '你解决了它，喘着粗气关上门。', cls: 'good' }], fail: [{ op: 'attr', attr: 'health', val: -15 }, { op: 'log', text: '你挂了彩才把它解决。', cls: 'bad' }] } }
    ]
  },
  {
    id: 'rv_fault', weight: 50, condition: function (s) { return s.houseId === 'rv' && !s.flags.rvFixed; },
    negative: true, text: '房车的冷凝水收集器发出异响，很快彻底罢工了。',
    options: [
      { label: '动手修理', check: { attr: 'energy', difficulty: 'hard', craft: true, success: [{ op: 'flag', key: 'rvFixed', val: true }, { op: 'log', text: '你修好了它，水又有了。', cls: 'good' }], fail: [{ op: 'attr', attr: 'energy', val: -15 }, { op: 'log', text: '零件拆了一地，还是没修好。', cls: 'bad' }] } },
      { label: '暂时用瓶装水', effects: [{ op: 'log', text: '先省着用吧。', cls: 'warn' }] }
    ]
  },
  {
    id: 'house_neighbor', weight: 45, condition: function (s) { return s.houseId === 'house'; },
    text: '隔壁邻居居然还活着，隔着栅栏朝你挥手。',
    options: [
      { label: '寒暄几句', check: { attr: 'spirit', difficulty: 'normal', social: true, success: [{ op: 'attr', attr: 'spirit', val: 8 }, { op: 'item', itemId: 'chocolate', qty: 1 }, { op: 'log', text: '聊了几句，他还分了你一块巧克力。', cls: 'good' }], fail: [{ op: 'attr', attr: 'spirit', val: 3 }, { op: 'log', text: '你们简单说了两句。', cls: 'good' }] } },
      { label: '保持距离', effects: [{ op: 'log', text: '你不想暴露自己的位置。' }] }
    ]
  },
  {
    id: 'dorm_chat', weight: 50, condition: function (s) { return s.houseId === 'dorm' && s.flags.roommates; },
    text: '室友们围坐在一起，聊起以前的事，气氛难得的轻松。',
    options: [
      { label: '加入卧谈会', effects: [{ op: 'attr', attr: 'spirit', val: 10 }, { op: 'log', text: '你笑了，已经很久没这么笑过。', cls: 'good' }] },
      { label: '抓紧时间休息', effects: [{ op: 'attr', attr: 'energy', val: 8 }, { op: 'log', text: '你早早就躺下了。' }] }
    ]
  },
  {
    id: 'dorm_duty', weight: 40, condition: function (s) { return s.houseId === 'dorm' && s.flags.roommates; },
    text: '该轮到值日了，宿舍里一片狼藉。',
    options: [
      { label: '带头打扫', effects: [{ op: 'attr', attr: 'safety', val: 5 }, { op: 'attr', attr: 'energy', val: -5 }, { op: 'log', text: '收拾干净后，住着舒服多了。', cls: 'good' }] },
      { label: '让室友去', effects: [{ op: 'log', text: '室友嘟囔着去打扫了。' }] }
    ]
  },
  {
    id: 'library_shelves', weight: 50, condition: function (s) { return s.houseId === 'library'; },
    text: '书架可以搬去堵门窗——图书管理员留下的桌椅也派得上用场。',
    options: [
      { label: '布置路障', effects: [{ op: 'attr', attr: 'safety', val: 10 }, { op: 'log', text: '门口被书架和桌椅层层堵住。', cls: 'good' }] },
      { label: '翻翻旧书', effects: [{ op: 'item', itemId: 'book', qty: 1 }, { op: 'log', text: '你淘到一本还能看的书。', cls: 'good' }] }
    ]
  },
  {
    id: 'outpost_horde', weight: 35, condition: function (s) { return s.houseId === 'outpost' && !s.flags.hordeBlock; },
    negative: true, text: '瞭望塔上响起了警报：一大群丧尸正在过境！',
    options: [
      { label: '紧闭大门，全员隐蔽', effects: [{ op: 'flag', key: 'hordeBlock', val: true }, { op: 'attr', attr: 'safety', val: -15 }, { op: 'log', text: '尸群过境持续了一天，你们没敢出门。', cls: 'warn' }] }
    ]
  },
  {
    id: 'outpost_supply', weight: 45, condition: function (s) { return s.houseId === 'outpost'; },
    text: '军械库里还有一批没带走的补给。',
    options: [
      { label: '清点入库', effects: [{ op: 'item', itemId: 'mre', qty: 2 }, { op: 'item', itemId: 'bandage', qty: 1 }, { op: 'log', text: '军粮和绷带入库。', cls: 'good' }] }
    ]
  },
  {
    id: 'parking_raid', weight: 40, condition: function (s) { return s.houseId === 'parking'; },
    negative: true, text: '几个不速之客摸进了停车场，盯上了你的物资。',
    options: [
      { label: '亮出武器对峙', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'log', text: '他们悻悻地退走了。', cls: 'good' }], fail: [{ op: 'lose_item', category: 'food', qty: 2 }, { op: 'attr', attr: 'health', val: -10 }, { op: 'log', text: '你寡不敌众，被抢走了食物。', cls: 'bad' }] } },
      { label: '主动分一点物资', effects: [{ op: 'lose_item', category: 'food', qty: 1 }, { op: 'log', text: '破财消灾，他们拿了东西走了。', cls: 'warn' }] }
    ]
  },
  {
    id: 'boat_storm', weight: 40, condition: function (s) { return s.houseId === 'boat'; },
    negative: true, text: '河上刮起暴风雨，船屋摇晃得厉害。',
    options: [
      { label: '加固缆绳', effects: [{ op: 'attr', attr: 'energy', val: -8 }, { op: 'log', text: '缆绳加固完毕，船屋稳住了。', cls: 'good' }] },
      { label: '躲进船舱', effects: [{ op: 'flag', key: 'storm', val: true }, { op: 'log', text: '你在船舱里熬过了一夜。', cls: 'warn' }] }
    ]
  },
  {
    id: 'supermarket_raid', weight: 45, condition: function (s) { return s.houseId === 'supermarket'; },
    negative: true, text: '一群持械幸存者闯进仓库，明摆着来抢的。',
    options: [
      { label: '战斗', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'log', text: '你把他们都赶了出去。', cls: 'good' }], fail: [{ op: 'lose_item', category: 'food', qty: 3 }, { op: 'attr', attr: 'health', val: -15 }, { op: 'flag', key: 'raided', val: true }, { op: 'log', text: '你被打伤了，物资也被抢走不少。', cls: 'bad' }] } },
      { label: '交出部分物资', effects: [{ op: 'lose_item', category: 'food', qty: 2 }, { op: 'flag', key: 'raided', val: true }, { op: 'log', text: '他们扛着东西走了。', cls: 'warn' }] }
    ]
  },

  // ================= 角色专属 =================
  {
    id: 'xiangzi_reunion_1', chain: 'xiangzi_reunion', stage: 1, weight: 60,
    condition: function (s) { return s.characterId === 'xiangzi' && !s.flags.chain_xiangzi_reunion; },
    text: '在废墟里，你撞见一张熟悉的脸——那是多年前一起干活的老伙计。',
    options: [
      { label: '上前相认', effects: [{ op: 'flag', key: 'chain_xiangzi_reunion', val: 1 }, { op: 'log', text: '"真的是你！"老伙计的眼眶一下就红了。', cls: 'good' }] }
    ]
  },
  {
    id: 'xiangzi_reunion_2', chain: 'xiangzi_reunion', stage: 2, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_reunion === 1; },
    text: '老伙计说他有一个藏得极深的物资点，但需要你帮他搬一批货才能告诉你。',
    options: [
      { label: '帮忙搬运', check: { attr: 'energy', difficulty: 'hard', success: [{ op: 'flag', key: 'chain_xiangzi_reunion', val: 2 }, { op: 'attr', attr: 'energy', val: -10 }, { op: 'log', text: '活儿干完了，他信守承诺。', cls: 'good' }], fail: [{ op: 'log', text: '你实在搬不动了，约好改天再来。', cls: 'warn' }] } }
    ]
  },
  {
    id: 'xiangzi_reunion_3', chain: 'xiangzi_reunion', stage: 3, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_reunion === 2; },
    text: '老伙计带你去看了那个秘密物资点，还塞给你一份地图。',
    options: [
      { label: '记下位置', effects: [{ op: 'flag', key: 'chain_xiangzi_reunion', val: 3 }, { op: 'flag', key: 'hiddenCache', val: true }, { op: 'log', text: '从今以后，每几天都能去补给一次。', cls: 'good' }] }
    ]
  },
  {
    id: 'xiaodeng_club', weight: 70, condition: function (s) { return s.characterId === 'xiaodeng' && !s.flags.clubDone; },
    text: '社团活动室居然还没被搜空，里面堆着游戏机和零食。',
    options: [
      { label: '洗劫活动室', effects: [{ op: 'item', itemId: 'game', qty: 1 }, { op: 'item', itemId: 'candy', qty: 3 }, { op: 'flag', key: 'clubDone', val: true }, { op: 'log', text: '收获满满！', cls: 'good' }] }
    ]
  },
  {
    id: 'xiaodeng_cram', weight: 50, condition: function (s) { return s.characterId === 'xiaodeng'; },
    text: '期末周养成的本能：考前突击式囤货！你决定把能拿的都拿走。',
    options: [
      { label: '囤！', effects: [{ op: 'item', itemId: 'crackers', qty: 2 }, { op: 'item', itemId: 'water', qty: 1 }, { op: 'log', text: '囤货成功，心里踏实多了。', cls: 'good' }] }
    ]
  },
  {
    id: 'zhubi_find_game', weight: 70, condition: function (s) { return s.characterId === 'zhubi' && !s.flags.gameFound; },
    text: '你在一堆杂物里翻出了一台还能用的掌机和两块电池！',
    options: [
      { label: '收好', effects: [{ op: 'item', itemId: 'game', qty: 1 }, { op: 'item', itemId: 'battery', qty: 2 }, { op: 'flag', key: 'gameFound', val: true }, { op: 'log', text: '电子薄荷的快乐源泉到手了。', cls: 'good' }] }
    ]
  },
  {
    id: 'gf_mood', weight: 60, condition: function (s) { return !!s.girlfriend; },
    text: '女友坐在角落，情绪明显不高。',
    options: [
      { label: '好好陪她聊聊', check: { attr: 'spirit', difficulty: 'normal', success: [{ op: 'gfMood', val: 15 }, { op: 'attr', attr: 'spirit', val: 8 }, { op: 'log', text: '她终于笑了。', cls: 'good' }], fail: [{ op: 'gfMood', val: -5 }, { op: 'log', text: '你说错话了，气氛更僵了。', cls: 'warn' }] } },
      { label: '让她自己静静', effects: [{ op: 'gfMood', val: -8 }, { op: 'log', text: '她什么都没说。', cls: 'warn' }] }
    ]
  },

  // ================= 新加入的独立事件 =================
  {
    id: 'vending_knock', weight: 45, condition: function (s) { return !s.flags.vendingDone; },
    text: '路边一台自动售货机居然还亮着灯，玻璃柜里隐约能看到几罐可乐和糖果。',
    options: [
      { label: '用刀撬开', needs: function (s) { return Game.hasItem(s, 'knife'); }, effects: [{ op: 'item', itemId: 'cola', qty: 2 }, { op: 'item', itemId: 'candy', qty: 2 }, { op: 'flag', key: 'vendingDone', val: true }, { op: 'log', text: '刀子一撬，哗啦一声，可乐和糖果到手。', cls: 'good' }] },
      { label: '徒手砸开', check: { attr: 'energy', difficulty: 'normal', success: [{ op: 'item', itemId: 'cola', qty: 1 }, { op: 'item', itemId: 'candy', qty: 1 }, { op: 'flag', key: 'vendingDone', val: true }, { op: 'log', text: '你连砸带踹，终于弄开了柜门。', cls: 'good' }], fail: [{ op: 'attr', attr: 'energy', val: -15 }, { op: 'log', text: '玻璃纹丝不动，你倒累得够呛。', cls: 'warn' }] } },
      { label: '拍张照就走', effects: [{ op: 'log', text: '留着给下次路过的幸存者吧。' }] }
    ]
  },
  {
    id: 'stray_cat', weight: 35, condition: function (s) { return !s.flags.catFound && !s.flags.catFed; },
    text: '墙角一个破纸箱里传来虚弱的猫叫，打开一看，是只瘦得皮包骨的小猫。',
    options: [
      { label: '收留它', effects: [{ op: 'item', itemId: 'cat', qty: 1 }, { op: 'flag', key: 'catFound', val: true }, { op: 'log', text: '小猫蹭了蹭你的手，从今天起它跟你混了。', cls: 'good' }] },
      { label: '留下点吃的就离开', needs: function (s) { return Game.hasItem(s, 'crackers') || Game.hasItem(s, 'can'); }, effects: [{ op: 'lose_item', category: 'food', qty: 1 }, { op: 'flag', key: 'catFed', val: true }, { op: 'log', text: '你掰碎食物放下，小猫埋头吃了起来。', cls: 'warn' }] },
      { label: '狠心走开', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'log', text: '身后的叫声越来越小，你不敢回头。', cls: 'bad' }] }
    ]
  },
  {
    id: 'military_drop', weight: 18, condition: function (s) { return !s.flags.airdropped; },
    text: '远处传来引擎轰鸣，一架军用运输机掠过天空，一个物资箱挂着降落伞坠落在几百米外。',
    options: [
      { label: '冒险去捡', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'item', itemId: 'mre', qty: 2 }, { op: 'item', itemId: 'medkit', qty: 1 }, { op: 'flag', key: 'airdropped', val: true }, { op: 'log', text: '你抢在丧尸围上来之前拖走了箱子，收获惊人！', cls: 'good' }], fail: [{ op: 'attr', attr: 'health', val: -12 }, { op: 'log', text: '半路杀出几只丧尸，你只好放弃，还挂了彩。', cls: 'bad' }] } },
      { label: '静观其变', effects: [{ op: 'flag', key: 'airdropped', val: true }, { op: 'log', text: '你远远看着箱子被尸群淹没，心里一沉。', cls: 'warn' }] }
    ]
  },
  {
    id: 'fake_zombie', weight: 40, text: '深夜，窗外传来沙哑的低吼声。你屏息看去——原来是个裹着床单的晾衣架，在风里晃得像个丧尸。',
    options: [
      { label: '握紧武器戒备到天亮', check: { attr: 'spirit', difficulty: 'simple', success: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'log', text: '你盯了一夜，天亮才发现是虚惊一场。', cls: 'warn' }], fail: [{ op: 'attr', attr: 'energy', val: -12 }, { op: 'attr', attr: 'spirit', val: -5 }, { op: 'log', text: '你吓得整夜没合眼，天亮时腿都是软的。', cls: 'bad' }] } },
      { label: '壮着胆子摸过去', check: { attr: 'energy', difficulty: 'hard', success: [{ op: 'log', text: '走近一看：晾衣架。你气得把它扔出了窗外。', cls: 'good' }], fail: [{ op: 'attr', attr: 'spirit', val: -10 }, { op: 'log', text: '你被自己的脚步声吓破胆，跌跌撞撞逃了回去。', cls: 'bad' }] } }
    ]
  },
  {
    id: 'square_speaker', weight: 30, condition: function (s) { return !s.flags.speakerDone; },
    text: '广场中央躺着一台还能开机的广场舞音箱，电量似乎还很足。',
    options: [
      { label: '拆下电池', effects: [{ op: 'item', itemId: 'battery', qty: 2 }, { op: 'flag', key: 'speakerDone', val: true }, { op: 'log', text: '你撬开后盖，收获两块电池。', cls: 'good' }] },
      { label: '开机放一首', effects: [{ op: 'attr', attr: 'spirit', val: 10 }, { op: 'flag', key: 'speakerDone', val: true }, { op: 'log', text: '熟悉的旋律响彻广场，你跟着哼了两句——远处的嘶吼声好像变多了。', cls: 'warn' }] }
    ]
  },
  {
    id: 'neighbor_kid', weight: 35, condition: function (s) { return !s.flags.kidMet; },
    text: '一个七八岁的小孩从门缝里探出头，犹豫片刻，递给你半块巧克力。',
    options: [
      { label: '收下，回赠一块饼干', needs: function (s) { return Game.hasItem(s, 'crackers'); }, effects: [{ op: 'item', itemId: 'chocolate', qty: 1 }, { op: 'lose_item', category: 'food', qty: 1 }, { op: 'attr', attr: 'spirit', val: 8 }, { op: 'flag', key: 'kidMet', val: true }, { op: 'log', text: '小孩咧嘴笑了，你心里也暖了一下。', cls: 'good' }] },
      { label: '只收下巧克力', effects: [{ op: 'item', itemId: 'chocolate', qty: 1 }, { op: 'flag', key: 'kidMet', val: true }, { op: 'log', text: '你道了谢，心里有点不是滋味。', cls: 'info' }] }
    ]
  },
  {
    id: 'trapped_dog', weight: 25, condition: function (s) { return !s.flags.dogSaved; },
    text: '倒塌的货架下压着一只中型犬，它看到你，呜咽着摇了摇尾巴。',
    options: [
      { label: '徒手搬开货架', check: { attr: 'energy', difficulty: 'hard', success: [{ op: 'item', itemId: 'dog_m', qty: 1 }, { op: 'flag', key: 'dogSaved', val: true }, { op: 'log', text: '你咬牙抬起货架，小狗重获自由，紧紧跟着你不放。', cls: 'good' }], fail: [{ op: 'attr', attr: 'energy', val: -15 }, { op: 'log', text: '货架纹丝不动，你只能留下点吃的离开。', cls: 'warn' }] } },
      { label: '用绳索做杠杆', needs: function (s) { return Game.hasItem(s, 'rope'); }, effects: [{ op: 'item', itemId: 'dog_m', qty: 1 }, { op: 'flag', key: 'dogSaved', val: true }, { op: 'log', text: '绳索一拉，货架应声而起，小狗摇着尾巴跟你回家了。', cls: 'good' }] }
    ]
  },
  {
    id: 'ham_radio', weight: 25, condition: function (s) { return !s.flags.radioHost && Game.hasItem(s, 'radio') && Game.hasItem(s, 'battery'); },
    text: '深夜，你拧开收音机，一段陌生频率里传来一个自称"末日电台"的主播，正念着听众来信，语气又丧又暖。',
    options: [
      { label: '静静听完', effects: [{ op: 'attr', attr: 'spirit', val: 10 }, { op: 'flag', key: 'radioHost', val: true }, { op: 'log', text: '"明天还会有人收听的。"主播最后说。你关掉收音机，睡了最近最安稳的一觉。', cls: 'good' }] },
      { label: '换台', effects: [{ op: 'log', text: '你拧回原来的频道，只剩滋滋的电流声。' }] }
    ]
  },
  {
    id: 'rat_bite', weight: 30, negative: true, condition: function (s) { return !s.flags.ratBite; },
    text: '夜里有什么东西咬了你一口——醒来时，脚踝上有两道细小的齿痕，一只肥老鼠正从墙角溜走。',
    options: [
      { label: '立刻消毒包扎', needs: function (s) { return Game.hasItem(s, 'disinfectant') || Game.hasItem(s, 'bandage'); }, effects: [{ op: 'attr', attr: 'health', val: -5 }, { op: 'flag', key: 'ratBite', val: true }, { op: 'log', text: '你处理得够快，伤口应该没事。', cls: 'good' }] },
      { label: '破伤风了再说', effects: [{ op: 'disease' }, { op: 'attr', attr: 'health', val: -10 }, { op: 'flag', key: 'ratBite', val: true }, { op: 'log', text: '几天后伤口开始发炎，你病倒了。', cls: 'bad' }] }
    ]
  },
  {
    id: 'old_photo', weight: 30, condition: function (s) { return !s.flags.photoFound; },
    text: '你在翻找物资时，从一本旧书里抖出一张落满灰的合影，里面的人笑得没心没肺。',
    options: [
      { label: '收好它', effects: [{ op: 'item', itemId: 'photo', qty: 1 }, { op: 'attr', attr: 'spirit', val: 5 }, { op: 'flag', key: 'photoFound', val: true }, { op: 'log', text: '你把它擦干净，放进贴身口袋。', cls: 'good' }] },
      { label: '放回原处', effects: [{ op: 'flag', key: 'photoFound', val: true }, { op: 'log', text: '你轻轻合上书，让它留在原地。' }] }
    ]
  },

  // ================= 新加入的庇护所事件 =================
  {
    id: 'pipe_burst', weight: 35, condition: function (s) { return !s.flags.pipeBurst; },
    text: '厨房的水管突然爆裂，水哗哗地流了一地，你手忙脚乱地找东西堵。',
    options: [
      { label: '用木板/铁皮堵住', needs: function (s) { return s.backpack.concat(s.storage).some(function (i) { return (i.itemId === 'board' || i.itemId === 'sheet') && i.qty > 0; }); }, effects: [{ op: 'attr', attr: 'safety', val: 5 }, { op: 'flag', key: 'pipeBurst', val: true }, { op: 'log', text: '你连堵带钉，总算把水止住了（安全度+5）。', cls: 'good' }] },
      { label: '先接盆水再说', effects: [{ op: 'attr', attr: 'safety', val: -8 }, { op: 'flag', key: 'pipeBurst', val: true }, { op: 'log', text: '水漫了一地，墙根都泡软了（安全度-8）。', cls: 'bad' }] }
    ]
  },
  {
    id: 'power_box', weight: 30, condition: function (s) { return !s.flags.powerBox; },
    text: '屋里突然一黑——配电箱跳闸了，还冒出一股焦糊味。',
    options: [
      { label: '摸黑修理', check: { attr: 'energy', difficulty: 'hard', craft: true, success: [{ op: 'flag', key: 'powerBox', val: true }, { op: 'flag', key: 'powerFixed', val: true }, { op: 'log', text: '你换好保险丝，灯重新亮了起来。', cls: 'good' }], fail: [{ op: 'flag', key: 'powerBox', val: true }, { op: 'flag', key: 'darkNight', val: true }, { op: 'log', text: '没修好，还差点被电了一下，今晚只能摸黑了。', cls: 'bad' }] } },
      { label: '将就一晚', effects: [{ op: 'flag', key: 'powerBox', val: true }, { op: 'flag', key: 'darkNight', val: true }, { op: 'log', text: '没有电的夜晚格外漫长（今晚精力恢复变差）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'night_scout', weight: 30, condition: function (s) { return !s.flags.scoutSeen; },
    text: '夜深了，窗外闪过一个影子，绕着房子转了两圈，似乎在踩点。',
    options: [
      { label: '埋伏驱离', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'attr', attr: 'safety', val: 5 }, { op: 'flag', key: 'scoutSeen', val: true }, { op: 'log', text: '你突然现身，对方吓得连滚带爬逃走了（安全度+5）。', cls: 'good' }], fail: [{ op: 'attr', attr: 'health', val: -8 }, { op: 'flag', key: 'scoutSeen', val: true }, { op: 'log', text: '对方有备而来，你挂了彩才把他赶走（健康-8）。', cls: 'bad' }] } },
      { label: '加固门窗', needs: function (s) { return s.backpack.concat(s.storage).some(function (i) { return (i.itemId === 'board' || i.itemId === 'nails') && i.qty > 0; }); }, effects: [{ op: 'attr', attr: 'safety', val: 5 }, { op: 'flag', key: 'scoutSeen', val: true }, { op: 'log', text: '你连夜把门窗钉牢，心里踏实多了（安全度+5）。', cls: 'good' }] },
      { label: '假装没看见', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'flag', key: 'scoutSeen', val: true }, { op: 'log', text: '你一夜没睡踏实，总觉得有人盯着这里（精神-5）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'stranger_knock', weight: 35, condition: function (s) { return !s.flags.strangerMet; },
    text: '门外传来小心翼翼的敲门声，一个灰头土脸的幸存者说孩子病了，想讨点药。',
    options: [
      { label: '开门给药', needs: function (s) { return s.backpack.concat(s.storage).some(function (i) { return (i.itemId === 'bandage' || i.itemId === 'disinfectant' || i.itemId === 'antibiotics') && i.qty > 0; }); }, effects: [{ op: 'attr', attr: 'spirit', val: 10 }, { op: 'flag', key: 'strangerMet', val: true }, { op: 'log', text: '他千恩万谢，你心里也热乎了一下（精神+10）。', cls: 'good' }] },
      { label: '隔着门给点吃的', needs: function (s) { return s.backpack.concat(s.storage).some(function (i) { var it = Game.item(i.itemId); return it && it.category === 'food' && i.qty > 0; }); }, effects: [{ op: 'lose_item', category: 'food', qty: 1 }, { op: 'attr', attr: 'spirit', val: 5 }, { op: 'flag', key: 'strangerMet', val: true }, { op: 'log', text: '你从门缝递出一点吃的，对方连声道谢（精神+5）。', cls: 'good' }] },
      { label: '装不在', cruel: true, effects: [{ op: 'attr', attr: 'spirit', val: -8 }, { op: 'flag', key: 'strangerMet', val: true }, { op: 'log', text: '敲门声渐渐停了。你攥着药，一夜没睡好（精神-8）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'home_cook', weight: 40, condition: function (s) { return !!s.girlfriend || !!s.roommates || !!s.teammate; },
    text: '难得大家都在家，有人提议把存货凑一凑，做顿正经饭。',
    options: [
      { label: '凑一桌热乎饭', needs: function (s) { return s.backpack.concat(s.storage).reduce(function (n, i) { var it = Game.item(i.itemId); return n + (it && it.category === 'food' ? i.qty : 0); }, 0) >= 2; }, effects: [{ op: 'lose_item', category: 'food', qty: 1 }, { op: 'attr', attr: 'spirit', val: 12 }, { op: 'log', text: '锅碗瓢盆响了一阵，大家围坐一桌，像回到了从前（精神+12）。', cls: 'good' }] },
      { label: '各吃各的', effects: [{ op: 'attr', attr: 'spirit', val: 3 }, { op: 'log', text: '屋里安安静静，只有咀嚼声（精神+3）。' }] }
    ]
  },
  {
    id: 'pet_gift', weight: 35, condition: function (s) { return !!s.pet; },
    text: '宠物半夜弄出动静——它叼回来一个东西，正得意地摇尾巴。',
    options: [
      { label: '看看它带了什么', effects: [{ op: 'item', itemId: 'can', qty: 1 }, { op: 'attr', attr: 'spirit', val: 5 }, { op: 'flag', key: 'petGift', val: true }, { op: 'log', text: '是一罐还没开封的罐头！这趟没白养（罐头×1，精神+5）。', cls: 'good' }] },
      { label: '摸摸它就好', effects: [{ op: 'attr', attr: 'spirit', val: 8 }, { op: 'flag', key: 'petGift', val: true }, { op: 'log', text: '毛茸茸的脑袋蹭过来，你心里软了一块（精神+8）。', cls: 'good' }] }
    ]
  },
  {
    id: 'old_letter', weight: 30, condition: function (s) { return !s.flags.letterRead; },
    text: '修整时，墙缝里掉出一封泛黄的信，落款是这间房子的前任住户。',
    options: [
      { label: '读一读', effects: [{ op: 'attr', attr: 'spirit', val: 5 }, { op: 'clue', chance: 0.3 }, { op: 'flag', key: 'letterRead', val: true }, { op: 'log', text: '信里写着家长里短，也提到一个"据说很安全"的方位（精神+5）。', cls: 'good' }] },
      { label: '放回原处', effects: [{ op: 'flag', key: 'letterRead', val: true }, { op: 'log', text: '你把它塞回墙缝，让往事留在原地。' }] }
    ]
  },
  {
    id: 'rv_solar_dust', weight: 30, condition: function (s) { return s.houseId === 'rv' && !s.flags.solarClean; },
    text: '房车的太阳能板积了一层灰，发电量肉眼可见地变差了。',
    options: [
      { label: '爬上车顶擦干净', check: { attr: 'energy', difficulty: 'normal', success: [{ op: 'attr', attr: 'energy', val: -8 }, { op: 'flag', key: 'solarClean', val: true }, { op: 'log', text: '你擦完最后一格，板面亮得能照出人影（精力-8）。', cls: 'good' }], fail: [{ op: 'attr', attr: 'energy', val: -12 }, { op: 'log', text: '车顶又滑又晃，你差点摔下来，灰也没擦干净（精力-12）。', cls: 'warn' }] } },
      { label: '先不管了', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'flag', key: 'solarClean', val: true }, { op: 'log', text: '看着越来越低的电量，你心里发毛（精神-3）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'library_hidden', weight: 30, condition: function (s) { return s.houseId === 'library' && !s.flags.libraryHidden; },
    text: '书架深处有一块木板松动了，敲了敲，后面似乎是空的。',
    options: [
      { label: '用刀撬开', needs: function (s) { return s.backpack.concat(s.storage).some(function (i) { return i.itemId === 'knife' && i.qty > 0; }); }, effects: [{ op: 'item', itemId: 'book', qty: 1 }, { op: 'clue', chance: 0.5 }, { op: 'flag', key: 'libraryHidden', val: true }, { op: 'log', text: '夹层里藏着几本书，其中一本的扉页画着奇怪的地图（书×1）。', cls: 'good' }] },
      { label: '徒手抠开', check: { attr: 'energy', difficulty: 'hard', craft: true, success: [{ op: 'item', itemId: 'book', qty: 1 }, { op: 'clue', chance: 0.5 }, { op: 'flag', key: 'libraryHidden', val: true }, { op: 'log', text: '你费了好大劲才弄开，收获和用刀一样（书×1）。', cls: 'good' }], fail: [{ op: 'attr', attr: 'energy', val: -8 }, { op: 'log', text: '木板纹丝不动，你的指甲倒是先遭了殃（精力-8）。', cls: 'warn' }] } }
    ]
  },
  {
    id: 'outpost_signal', weight: 30, condition: function (s) { return s.houseId === 'outpost' && !s.flags.signalDecoded; },
    text: '军用电台突然收到一段加密广播，信号断断续续，但明显是正规军发报。',
    options: [
      { label: '尝试解码', check: { attr: 'spirit', difficulty: 'hard', success: [{ op: 'clue', chance: 0.8 }, { op: 'item', itemId: 'mre', qty: 1 }, { op: 'flag', key: 'signalDecoded', val: true }, { op: 'log', text: '你逐字破译，末尾竟附着一个坐标和一份补给品清单（军粮×1）。', cls: 'good' }], fail: [{ op: 'attr', attr: 'energy', val: -10 }, { op: 'log', text: '你盯着电码听到耳鸣，也没解出半个字（精力-10）。', cls: 'bad' }] } },
      { label: '关掉电台', effects: [{ op: 'flag', key: 'signalDecoded', val: true }, { op: 'log', text: '你拔掉天线，世界重归寂静。' }] }
    ]
  },

  // ================= 事件链：送他回家（链前戏 + 7 段链） =================
  // ---------- 链前戏（同一天连续场景，不入链） ----------
  {
    id: 'moocher_meet', weight: 40, negative: true,
    condition: function (s) { return s.flags.lastAction === 'scavenge' && !s.flags.moocherMet && !s.flags.moocherGone; },
    text: '你在废墟里翻找物资时，推开一扇半掩的门，一个衣衫褴褛的人猛地缩到墙角。他看清你是活人，先是愣住，随即扑过来抓住你的手腕："大哥！我……我好几天没吃东西了，被困在这间屋子里出不去。你能不能送我回家？我家有存粮，到家一定好好报答你！咱俩路上也好有个照应。"',
    options: [
      { label: '答应送他回家', effects: [{ op: 'flag', key: 'moocherMet', val: true }, { op: 'log', text: '你点点头，他喜出望外，忙不迭地收拾起自己那点破烂。', cls: 'info' }], next: 'moocher_escort' },
      { label: '拒绝，转身离开', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'log', text: '你摇摇头往外走。他在身后喊："求你了！就这一回！"', cls: 'warn' }], next: 'moocher_beg' }
    ]
  },
  {
    id: 'moocher_beg', negative: true, condition: function (s) { return false; },
    text: '你走出去没多远，他跌跌撞撞追上来，死死拽住你的衣角："我真的没骗你！我家就在前面，存粮够两个人吃一阵子。你送我到家，我把存粮分你一半！求你了，就这一趟！"',
    options: [
      { label: '心软，答应送他', effects: [{ op: 'flag', key: 'moocherMet', val: true }, { op: 'log', text: '你叹口气，还是点了点头。他破涕为笑，跟在你身后。', cls: 'info' }], next: 'moocher_escort' },
      { label: '再次拒绝，甩开他', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'flag', key: 'moocherGone', val: true }, { op: 'log', text: '你用力甩开他的手，头也不回地走了。身后的喊声渐渐被风声吞没。', cls: 'warn' }] }
    ]
  },
  {
    id: 'moocher_escort', negative: true, condition: function (s) { return false; },
    text: '你带着他穿过废墟，绕开两处游荡的丧尸，一路走得小心翼翼。他话不少，边走边问你是哪里人、现在住在哪儿，说以后两家可以互相照应。',
    options: [
      { label: '坦诚相告，互换庇护所位置', effects: [{ op: 'attr', attr: 'energy', val: -8 }, { op: 'spendRound' }, { op: 'attr', attr: 'spirit', val: 5 }, { op: 'flag', key: 'survivorKnowsHome', val: true }, { op: 'log', text: '你告诉他你的落脚点，他也说了自己家的方位。聊着聊着，这段路似乎没那么难走了（精力-8，精神+5，消耗1个行动轮次）。', cls: 'info' }], next: 'moocher_pay' },
      { label: '含糊带过，只聊天气', effects: [{ op: 'attr', attr: 'energy', val: -8 }, { op: 'spendRound' }, { op: 'attr', attr: 'spirit', val: 3 }, { op: 'log', text: '你打着哈哈把话题岔开，只说个大概方向。他也没追问（精力-8，精神+3，消耗1个行动轮次）。', cls: 'info' }], next: 'moocher_pay' }
    ]
  },
  {
    id: 'moocher_pay', negative: true, condition: function (s) { return false; },
    text: '他的"家"是个漏风的杂物间，墙角堆着一点发霉的存粮。他翻出一个脏兮兮的袋子塞进你手里，一脸诚恳："报酬，别嫌少。这些是我为未来做的打算，省着吃也能顶好几天。我没骗你。"你打开一看：两包过期食品，一壶浑浊的水。',
    options: [
      { label: '收下，告辞', effects: [{ op: 'item', itemId: 'expired', qty: 2 }, { op: 'item', itemId: 'dirty_water', qty: 1 }, { op: 'attr', attr: 'spirit', val: -4 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你攥着这袋"报酬"往回走，心里说不清是什么滋味（获得过期食品×2、脏水×1，精神-4）。', cls: 'warn' }] },
      { label: '追问：就这些？', effects: [{ op: 'item', itemId: 'expired', qty: 2 }, { op: 'item', itemId: 'dirty_water', qty: 1 }, { op: 'attr', attr: 'spirit', val: -6 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '他搓着手笑："这些也能吃呀，我这不是还要为以后打算嘛……"你盯着他看了半天，转身走了（获得过期食品×2、脏水×1，精神-6）。', cls: 'warn' }] }
    ]
  },

  // ---------- 事件链：moocher（7 段，相邻至少隔 1 天） ----------
  {
    id: 'moocher_visit', chain: 'moocher', stage: 1, weight: 100, negative: true,
    condition: function (s) { return (s.flags.moocherDay || 0) > 0 && s.day - (s.flags.moocherDay || 0) >= 1 && !s.flags.moocherGone; },
    text: '第二天一早，门外传来敲门声。你开门一看——是他。他提着一包东西，笑得很自来熟："说好的互相照应嘛！我给你带了点家里特产。"你低头一看，是一包过期食品。他的眼睛却越过你，打量着屋里的储物柜。',
    options: [
      { label: '客气收下，留他吃顿饭', effects: [{ op: 'item', itemId: 'expired', qty: 1 }, { op: 'lose_item', category: 'food', qty: 1 }, { op: 'attr', attr: 'spirit', val: -4 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '他吃得很香，一边吃一边夸你这里条件好。你看着空下去的口粮，有点心疼（获得过期食品×1，损失食物×1，精神-4）。', cls: 'warn' }] },
      { label: '婉拒，只让他门口坐坐', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你搬了把椅子让他坐在门口。他倒也不客气，坐下就唠个没完，眼睛还是往屋里瞟（精神-3）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'moocher_settle', chain: 'moocher', stage: 2, weight: 100, negative: true,
    condition: function (s) { return s.flags.chain_moocher === 1 && s.day - (s.flags.moocherDay || 0) >= 1 && !s.flags.moocherGone; },
    text: '他已经在你的庇护所里"安顿"下来了，一早就翻着你的储物柜，嘴里嚼着压缩饼干："你收留了我，这些不都是应该的吗？"',
    options: [
      { label: '忍了，让他留下', effects: [{ op: 'lose_item', category: 'food', qty: 2 }, { op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '他拍拍肚子："明天我肯定帮你找点好东西！"你的储物柜空了一角（损失食物×2，精神-5）。', cls: 'bad' }] },
      { label: '摊牌赶他走', effects: [{ op: 'attr', attr: 'spirit', val: -10 }, { op: 'flag', key: 'moocherGone', val: true }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你连说带推把他弄出门。他在门口骂骂咧咧，你关上门，耳朵根还在发烫（精神-10）。', cls: 'bad' }] }
    ]
  },
  {
    id: 'moocher_favor', chain: 'moocher', stage: 3, weight: 100, negative: true,
    condition: function (s) { return s.flags.chain_moocher === 2 && s.day - (s.flags.moocherDay || 0) >= 1 && !s.flags.moocherGone; },
    text: '他"帮"你守了一夜，天一亮就来邀功："昨晚我可出了大力气！"随后咳了两声，说自己着凉了，想借点药；眼睛又瞟向你的手电筒。',
    options: [
      { label: '借他点药', needs: function (s) { return s.backpack.concat(s.storage).some(function (i) { var it = Game.item(i.itemId); return it && it.category === 'medical' && i.qty > 0; }); }, effects: [{ op: 'lose_item', category: 'medical', qty: 1 }, { op: 'item', itemId: 'expired', qty: 1 }, { op: 'item', itemId: 'dirty_water', qty: 1 }, { op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '他接过药揣进兜里，转身塞给你一包过期饼干和一壶脏水："礼尚往来。"（随机损失医疗品×1，获得过期食品×1、脏水×1，精神-5）', cls: 'bad' }] },
      { label: '拒绝他', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '他撇撇嘴："收留了人还这么抠门。"你权当没听见（精神-5）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'moocher_warehouse', chain: 'moocher', stage: 4, weight: 100, negative: true,
    condition: function (s) { return s.flags.chain_moocher === 3 && s.day - (s.flags.moocherDay || 0) >= 1 && !s.flags.moocherGone; },
    text: '他说自己知道城郊有个快递仓库，灾变前刚到的货，里面应该还有不少吃的："咱俩一起去，搬回来的物资对半分。我这人最讲义气！"',
    options: [
      { label: '不去，让他自己去', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你借口不舒服拒绝了。他嘟囔着出了门，傍晚空着手回来，说仓库被丧尸占了——可他衣服干净得很，不像进过仓库的样子（精神-3）。', cls: 'warn' }] },
      { label: '一起去看看', effects: [{ op: 'attr', attr: 'energy', val: -6 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你带上武器跟他出发，一路绕开几群丧尸，摸到了仓库后门（精力-6）。', cls: 'info' }], next: 'moocher_wh_arrive' }
    ]
  },
  {
    id: 'moocher_wh_arrive', negative: true, condition: function (s) { return false; },
    text: '仓库里光线昏暗，货架上堆满落灰的纸箱。他熟门熟路地钻进去，回头冲你喊："各搜各的，动作快点！"说完就消失在货架深处。',
    options: [
      { label: '各搜各的，抓紧时间', effects: [{ op: 'log', text: '你翻了几箱，找到一些还没过期的罐头和饼干。', cls: 'good' }], next: 'moocher_wh_danger' }
    ]
  },
  {
    id: 'moocher_wh_danger', negative: true, condition: function (s) { return false; },
    text: '你刚把几罐罐头塞进包里，货架尽头突然传来低沉的嘶吼声——是丧尸！而且不止一只。',
    options: [
      { label: '继续搜，赌一把', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'item', itemId: 'can', qty: 2 }, { op: 'item', itemId: 'crackers', qty: 2 }, { op: 'attr', attr: 'spirit', val: 3 }, { op: 'log', text: '你屏住呼吸，抓上东西从侧窗翻了出去。身后丧尸扑了个空——安全撤离（获得罐头×2、饼干×2，精神+3）。', cls: 'good' }], fail: [{ op: 'chance', chance: 0.25, effects: [{ op: 'ending', id: 'death', cause: '被丧尸围堵' }] }, { op: 'attr', attr: 'health', val: -10 }, { op: 'lose_item', category: 'food', qty: 2 }, { op: 'attr', attr: 'spirit', val: -6 }, { op: 'log', text: '你被丧尸堵在货架中间，连滚带爬才脱身，东西丢了大半，还挂了彩（健康-10，损失食物×2，精神-6）。', cls: 'bad' }] }, next: 'moocher_wh_aftermath' },
      { label: '见好就收，马上撤退', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'log', text: '你放弃到手的物资，贴着墙根退了出去，白跑一趟（精神-3）。', cls: 'warn' }], next: 'moocher_wh_aftermath' }
    ]
  },
  {
    id: 'moocher_wh_aftermath', negative: true, condition: function (s) { return false; },
    text: '你回到庇护所，发现他早就到了，正悠闲地喝着水。他看见你，立刻换上一副苦脸："哎呀你可算回来了！我一听动静不对劲就先撤了，本来想喊你的……后来背包带子断了，实在带不了东西，只能空手回来。"',
    options: [
      { label: '翻脸，跟他分道扬镳', effects: [{ op: 'attr', attr: 'spirit', val: -8 }, { op: 'flag', key: 'moocherGone', val: true }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你把话挑明了。他愣了半天，讪讪地收拾东西走了。门关上的那一刻，你长出一口气（精神-8）。', cls: 'warn' }] },
      { label: '忍了，记下这笔账', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你没拆穿他，但"背包坏了"这个借口，你记下了（精神-5）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'moocher_demand', chain: 'moocher', stage: 5, weight: 100, negative: true,
    condition: function (s) { return s.flags.chain_moocher === 4 && s.day - (s.flags.moocherDay || 0) >= 1 && !s.flags.moocherGone; },
    text: '他开始以功臣自居："这几天我可没少出力，总得分我点物资吧？就当借的，以后还你。"',
    options: [
      { label: '给他一些', effects: [{ op: 'funds', val: -30 }, { op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '他眉开眼笑地收下钱，塞给你一张皱巴巴的欠条。你看了看，上面连名字都没签（资金-30，精神-5）。', cls: 'bad' }] },
      { label: '拒绝他', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '他沉下脸，嘀咕着"早知道不跟你了"，摔门进了自己那间角落（精神-5）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'moocher_exchange', chain: 'moocher', stage: 6, weight: 100, negative: true,
    condition: function (s) { return s.flags.chain_moocher === 5 && s.day - (s.flags.moocherDay || 0) >= 1 && !s.flags.moocherGone; },
    text: '他凑过来，一脸热情："我那边还有点存货，咱们互通有无呗？你先挑，我这边保证不坑你。"',
    options: [
      { label: '让他先给', effects: [{ op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你抱着胳膊看着他。他磨蹭半天，开始翻自己的口袋。', cls: 'info' }], next: 'moocher_exchange_show' },
      { label: '你先给', effects: [{ op: 'lose_item', category: 'food', qty: 2 }, { op: 'attr', attr: 'spirit', val: -6 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你把两份食物递过去。他收下后翻了翻口袋，讪笑道："哎呀，今天带的不够，改天一定补给你！"（损失食物×2，精神-6）', cls: 'bad' }] },
      { label: '不换了，省得麻烦', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你摆摆手说算了。他嘴碎了两句，悻悻走开（精神-3）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'moocher_exchange_show', negative: true, condition: function (s) { return false; },
    text: '他磨蹭了好一会儿，终于掏出一包过期食品，讪讪道："我这边也紧，只能给你这些……你那份能给我不？"',
    options: [
      { label: '认了，换', effects: [{ op: 'lose_item', category: 'food', qty: 2 }, { op: 'item', itemId: 'expired', qty: 1 }, { op: 'attr', attr: 'spirit', val: -4 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你用两份食物换回一包过期饼干，越看越亏（损失食物×2，获得过期食品×1，精神-4）。', cls: 'bad' }] },
      { label: '拒绝，不换了', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '他阴阳怪气起来："真是白认识你了，这点小忙都不帮。"你懒得理他（精神-5）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'moocher_end', chain: 'moocher', stage: 7, weight: 100, negative: true,
    condition: function (s) { return s.flags.chain_moocher === 6 && s.day - (s.flags.moocherDay || 0) >= 1 && !s.flags.moocherGone; },
    text: '深夜，储物柜那边传来窸窸窣窣的响动。你睁开眼——他正把你的物资往自己包里塞，一步步挪向门口。',
    options: [
      { label: '当场撞破，摊牌', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'attr', attr: 'spirit', val: -8 }, { op: 'flag', key: 'moocherGone', val: true }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你一把揪住他。他扔下东西夺门而逃，消失在夜色里。你终于清净了（精神-8）。', cls: 'warn' }], fail: [{ op: 'lose_item', category: 'food', qty: 2 }, { op: 'funds', val: -30 }, { op: 'attr', attr: 'spirit', val: -10 }, { op: 'flag', key: 'moocherGone', val: true }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你没能拦住他。他撞开门冲进夜色，带走了你一部分口粮和钱（损失食物×2，资金-30，精神-10）。', cls: 'bad' }] } },
      { label: '装睡放他走', effects: [{ op: 'lose_item', category: 'food', qty: 2 }, { op: 'funds', val: -10 }, { op: 'attr', attr: 'spirit', val: -3 }, { op: 'flag', key: 'moocherGone', val: true }, { op: 'dayFlag', key: 'moocherDay' }, { op: 'log', text: '你闭着眼，听他把东西塞进包里、轻手轻脚离开。门合上的那一刻，你竟松了口气（损失食物×2，资金-10，精神-3）。', cls: 'warn' }] }
    ]
  },

  // ================= 固定事件（forced，不进随机池，按清晨/夜间定时触发） =================
  {
    id: 'fixed_horde_7', forced: true, time: 'morning', day: 7, negative: true,
    text: '清晨，你从窗户看到远处尘土飞扬——大批丧尸正在过境，正朝城区逼近。',
    options: [
      { label: '加固门窗', needs: function (s) { return s.backpack.concat(s.storage).some(function (i) { return (i.itemId === 'board' || i.itemId === 'sheet' || i.itemId === 'nails') && i.qty > 0; }); }, effects: [{ op: 'attr', attr: 'safety', val: 5 }, { op: 'log', text: '你连夜加固门窗，心里踏实了一些（安全度+5）。', cls: 'good' }] },
      { label: '紧闭门窗，减少外出', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'log', text: '你锁好门窗，听着远处此起彼伏的嘶吼，精神有点紧绷（精神-3）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'fixed_market_5', forced: true, time: 'morning', interval: 5,
    condition: function (s) { return !s.flags.richKilled; },
    text: '清晨，一个裹着雨衣的商贩在附近支起小摊，压低声音招呼你："要补给不？我这儿有好货，收东西也大方。"',
    options: [
      { label: '买补给', effects: [{ op: 'flag', key: 'tradeBuy', val: true }, { op: 'log', text: '你走进摊位，看看有什么能买的。', cls: 'info' }] },
      { label: '卖东西', effects: [{ op: 'flag', key: 'tradeSell', val: true }, { op: 'log', text: '你翻出存货，想换点钱。', cls: 'info' }] },
      { label: '以物易物', effects: [{ op: 'flag', key: 'tradeBarter', val: true }, { op: 'log', text: '你打量着摊上的货，盘算着拿什么换。', cls: 'info' }] },
      { label: '不交易', effects: [{ op: 'log', text: '你摆摆手，商贩也不多话。' }] }
    ]
  },  {
    id: 'fixed_cold_14', forced: true, time: 'night', day: 14, negative: true,
    text: '入夜后气温骤降，寒风从窗缝灌进来——寒潮来了。',
    options: [
      { label: '生火取暖', needs: function (s) { return s.backpack.concat(s.storage).some(function (i) { return (i.itemId === 'lighter' || i.itemId === 'board' || i.itemId === 'sheet') && i.qty > 0; }); }, effects: [{ op: 'flag', key: 'coldPrepared', val: true }, { op: 'log', text: '你找出燃料生起火堆，屋里终于暖和起来，这一夜没有挨冻。', cls: 'good' }] },
      { label: '裹紧被子硬扛', effects: [{ op: 'dayFlag', key: 'coldNight' }, { op: 'log', text: '你缩在被子里熬了一夜，手脚冰凉，接下来一晚的恢复都会打折扣。', cls: 'warn' }] }
    ]
  },
  {
    id: 'fixed_signal_21', forced: true, time: 'morning', day: 21,
    text: '清晨，收音机里突然传来一段清晰的军方广播："幸存者请注意，我方救援队正在靠近城市……"',
    options: [
      { label: '仔细收听并记录', effects: [{ op: 'clue', chance: 0.8 }, { op: 'attr', attr: 'spirit', val: 5 }, { op: 'log', text: '你记下广播里的坐标和频段，心里燃起一丝希望（精神+5）。', cls: 'good' }] },
      { label: '调大音量再听一遍', effects: [{ op: 'attr', attr: 'spirit', val: 5 }, { op: 'log', text: '信号断断续续，但"坚持住"三个字你听清了（精神+5）。', cls: 'good' }] }
    ]
  },
  {
    id: 'fixed_typhoon_25', forced: true, time: 'morning', day: 25, negative: true,
    text: '清晨，天色暗得不像话，狂风裹着暴雨砸在窗上——台风登陆了。接下来的两天恐怕不宜外出。',
    options: [
      { label: '加固庇护所', needs: function (s) { return s.backpack.concat(s.storage).some(function (i) { return (i.itemId === 'board' || i.itemId === 'sheet' || i.itemId === 'nails') && i.qty > 0; }); }, effects: [{ op: 'attr', attr: 'safety', val: -6 }, { op: 'attr', attr: 'safety', val: 5 }, { op: 'flag', key: 'typhoon', val: true }, { op: 'flag', key: 'typhoonEndDay', val: 26 }, { op: 'log', text: '台风冲击庇护所（安全度-6），你用建材加固，勉强顶住了大半（安全度+5）。', cls: 'warn' }] },
      { label: '紧闭门窗硬扛', effects: [{ op: 'attr', attr: 'safety', val: -6 }, { op: 'flag', key: 'typhoon', val: true }, { op: 'flag', key: 'typhoonEndDay', val: 26 }, { op: 'log', text: '台风冲击庇护所，门窗吱呀作响（安全度-6）。', cls: 'bad' }] }
    ]
  },

  // ================= 祥子：四套熟人事件链 + 愧疚固定事件 =================
  // ---------- 富哥（第 1 天开场） ----------
  {
    id: 'xiangzi_rich_1', chain: 'xiangzi_rich', stage: 1, forced: true, time: 'start',
    condition: function (s) { return s.characterId === 'xiangzi'; },
    text: '开局第一天，你在废墟里撞见一个衣着光鲜的旧识——富哥"老毕"。他上下打量你，惊讶道："哟，祥子？你还活着！"你攥紧了口袋里的小刀。富二代，你最恨的那种人。',
    options: [
      { label: '强压怒火，冷淡点头', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '你点了点头，没接话。他倒热络："有难处来找我。"（精神-3）', cls: 'warn' }] },
      { label: '阴阳怪气嘲讽他', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '"大少爷还活着呢？命真硬。"他哈哈一笑："你还是老样子。"（精神-5）', cls: 'warn' }] },
      { label: '拔刀——但没捅出去', effects: [{ op: 'attr', attr: 'spirit', val: -8 }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'flag', key: 'richScared', val: true }, { op: 'log', text: '你猛地抽出刀——手腕却发软，刀"当啷"掉在地上。他吓得后退两步："你疯了？！"你弯腰捡起刀，转身就走（精神-8）。', cls: 'bad' }] }
    ]
  },
  {
    id: 'xiangzi_rich_2', chain: 'xiangzi_rich', stage: 2, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_rich === 1 && s.day - (s.flags.xiangziRichDay || 0) >= 1 && !s.flags.richKilled; },
    text: '第二天，有人塞给你一张字条：城东有批物资需要人手搬运，富哥开的价很高，"就当照顾老同学"。',
    options: [
      { label: '接下这单活', effects: [{ op: 'work' }, { op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '你咬着牙干完了活，工钱比平时翻倍，但被呼来喝去的滋味不好受（精神-5）。', cls: 'warn' }] },
      { label: '拒绝', effects: [{ op: 'attr', attr: 'spirit', val: 2 }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '你撕了字条："老子不伺候。"（精神+2）', cls: 'good' }] }
    ]
  },
  {
    id: 'xiangzi_rich_3', chain: 'xiangzi_rich', stage: 3, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_rich === 2 && s.day - (s.flags.xiangziRichDay || 0) >= 1 && !s.flags.richKilled; },
    text: '搬货那天，富哥的货车被一伙劫匪围住，他缩在车里朝你大喊："祥子！救我！"',
    options: [
      { label: '冲上去救人', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'item', itemId: 'mre', qty: 1 }, { op: 'clue', chance: 0.5 }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '你三拳两脚逼退劫匪。富哥惊魂未定，塞给你一包军粮："谢了兄弟！"（获得军粮×1，可能获得线索）', cls: 'good' }], fail: [{ op: 'attr', attr: 'health', val: -10 }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '你挂了彩才把人赶跑，富哥却嫌你来得慢："你怎么不早点上？"（健康-10）', cls: 'bad' }] } },
      { label: '冷眼旁观', effects: [{ op: 'attr', attr: 'spirit', val: 2 }, { op: 'flag', key: 'richGrudge', val: true }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '你站在暗处看着。他自己脱了身，但货被抢走一半。他远远看了你一眼，眼神阴沉（精神+2，他记恨你了）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'xiangzi_rich_4', chain: 'xiangzi_rich', stage: 4, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_rich === 3 && s.day - (s.flags.xiangziRichDay || 0) >= 1 && !s.flags.richKilled; },
    text: '富哥约你见面谈"最后一单大生意"——把一批物资运出城，报酬是一把安全屋钥匙。你们站在废弃天台上，他把钥匙在手里抛着玩。你摸向腰间。这次，没有人会拦住你。',
    options: [
      { label: '完成交易', effects: [{ op: 'item', itemId: 'mre', qty: 2 }, { op: 'clue', chance: 0.8 }, { op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '你按下杀心，接过钥匙。他拍拍你的肩："合作愉快。"你攥着钥匙，心里堵得慌（获得军粮×2，可能获线索，精神-5）。', cls: 'warn' }] },
      { label: '拔刀——这次是真的', check: { attr: 'health', difficulty: 'hard', combat: true, mods: function (s) { return (s.flags.richScared ? 10 : 0) + (s.flags.richGrudge ? 10 : 0); }, success: [{ op: 'item', itemId: 'mre', qty: 2 }, { op: 'item', itemId: 'medkit', qty: 1 }, { op: 'funds', val: 100 }, { op: 'flag', key: 'richKilled', val: true }, { op: 'attr', attr: 'spirit', val: -15 }, { op: 'attr', attr: 'safety', val: -10 }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '刀没入他胸口时，他甚至没反应过来。你从他身上搜出军粮、急救包和一把钱，头也不回地离开。你杀了人。（获得军粮×2、急救包×1、资金+100，精神-15，安全度-10）', cls: 'bad' }], fail: [{ op: 'attr', attr: 'health', val: -12 }, { op: 'flag', key: 'richGrudge', val: true }, { op: 'dayFlag', key: 'xiangziRichDay' }, { op: 'log', text: '他早有防备，一把格开你的刀，转身就逃："你等着！"你没能得手，还挂了彩（健康-12，结仇）。', cls: 'bad' }] } }
    ]
  },

  // ---------- 沪羊羊（第 3 天起外出随机） ----------
  {
    id: 'xiangzi_yang_1', chain: 'xiangzi_yang', stage: 1, weight: 60,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.lastAction === 'scavenge' && s.day >= 3 && !s.flags.yangKilled; },
    text: '搜刮时，你撞见一个穿着名牌冲锋衣的人——沪羊羊。他看见你一身狼狈，又惊又喜："祥子！你怎么成这样了？走走走，哥请你吃顿好的！"他掏出自热火锅。你攥紧拳头：凭什么他什么都不愁？可他的眼神是真心的。',
    options: [
      { label: '强忍怒火跟上', effects: [{ op: 'item', itemId: 'hotpot', qty: 1 }, { op: 'attr', attr: 'spirit', val: -3 }, { op: 'dayFlag', key: 'xiangziYangDay' }, { op: 'log', text: '你跟着他吃了顿火锅，真香，可每一口都堵得慌（获得自热火锅×1，精神-3）。', cls: 'warn' }] },
      { label: '冷脸拒绝', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'xiangziYangDay' }, { op: 'log', text: '你甩开他递过来的东西："不用你施舍。"他愣在原地（精神-5）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'xiangzi_yang_2', chain: 'xiangzi_yang', stage: 2, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_yang === 1 && s.day - (s.flags.xiangziYangDay || 0) >= 1 && !s.flags.yangKilled; },
    text: '沪羊羊提着一袋存货来找你："我那儿金库东西多得是，你拿点走！"他一股脑塞给你，又补了一句："这你以前吃不起吧？"',
    options: [
      { label: '收下', effects: [{ op: 'item', itemId: 'can', qty: 2 }, { op: 'item', itemId: 'water', qty: 2 }, { op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'xiangziYangDay' }, { op: 'log', text: '你收下了，但那句"吃不起"像根刺（获得罐头×2、水×2，精神-5）。', cls: 'warn' }] },
      { label: '甩脸走人', effects: [{ op: 'attr', attr: 'spirit', val: 2 }, { op: 'dayFlag', key: 'xiangziYangDay' }, { op: 'log', text: '你把袋子扔回去："谁稀罕。"他一脸困惑（精神+2）。', cls: 'good' }] }
    ]
  },
  {
    id: 'xiangzi_yang_3', chain: 'xiangzi_yang', stage: 3, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_yang === 2 && s.day - (s.flags.xiangziYangDay || 0) >= 1 && !s.flags.yangKilled; },
    text: '半夜，一伙劫匪盯上了沪羊羊的金库。他冲来找你："祥子！帮帮我！"你站在门口，刀柄在手里转了一圈。',
    options: [
      { label: '帮忙守住', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'flag', key: 'yangCache', val: true }, { op: 'item', itemId: 'can', qty: 2 }, { op: 'dayFlag', key: 'xiangziYangDay' }, { op: 'log', text: '你打跑了劫匪。羊羊感激涕零，把金库暗门的位置告诉了你（获得罐头×2，金库线索）。', cls: 'good' }], fail: [{ op: 'attr', attr: 'health', val: -10 }, { op: 'dayFlag', key: 'xiangziYangDay' }, { op: 'log', text: '劫匪太多，你挂了彩，羊羊的货被抢走一半（健康-10）。', cls: 'bad' }] } },
      { label: '冷眼旁观', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'dayFlag', key: 'xiangziYangDay' }, { op: 'log', text: '你看着金库被搬空。羊羊蹲在门口，第一次没了笑脸（精神-3）。', cls: 'warn' }] },
      { label: '杀了他，抢金库', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'item', itemId: 'can', qty: 4 }, { op: 'item', itemId: 'water', qty: 4 }, { op: 'item', itemId: 'chocolate', qty: 2 }, { op: 'funds', val: 150 }, { op: 'flag', key: 'yangKilled', val: true }, { op: 'attr', attr: 'spirit', val: -12 }, { op: 'dayFlag', key: 'xiangziYangDay' }, { op: 'log', text: '他把后背完全交给了你。刀落下时，他还在喊"祥子"。你搬空了他的金库（获得罐头×4、水×4、巧克力×2、资金+150，精神-12）。', cls: 'bad' }], fail: [{ op: 'attr', attr: 'health', val: -10 }, { op: 'attr', attr: 'spirit', val: -8 }, { op: 'dayFlag', key: 'xiangziYangDay' }, { op: 'log', text: '他惊觉回头，你只划伤了他的手臂。他难以置信地看着你，转身逃进夜色（健康-10，精神-8）。', cls: 'bad' }] } }
    ]
  },

  // ---------- 绝世冰王（第 7 天起外出随机） ----------
  {
    id: 'xiangzi_ice_1', chain: 'xiangzi_ice', stage: 1, weight: 60,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.lastAction === 'scavenge' && s.day >= 7 && !s.flags.iceKilled; },
    text: '搜刮时，绝世冰王搂着女朋友从街角出来，看到你眼睛一亮："祥子兄弟！活着就好！来，我女朋友做的饭，一起吃！"你看着他们，胃里翻涌。',
    options: [
      { label: '敷衍两句走开', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'dayFlag', key: 'xiangziIceDay' }, { op: 'log', text: '"改天吧。"你转身就走，身后传来他热情的声音："那说好了啊！"（精神-3）', cls: 'warn' }] },
      { label: '怼他："现充去死"', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'dayFlag', key: 'xiangziIceDay' }, { op: 'log', text: '你丢下一句"现充去死"。他愣了一下，哈哈一笑："你还是老样子！"你更气了（精神-5）。', cls: 'warn' }] }
    ]
  },
  {
    id: 'xiangzi_ice_2', chain: 'xiangzi_ice', stage: 2, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_ice === 1 && s.day - (s.flags.xiangziIceDay || 0) >= 1 && !s.flags.iceKilled; },
    text: '冰王真来找你"组队"了："末日了，大家得互相照应！你缺吃的跟我说！"',
    options: [
      { label: '接受他的好意', effects: [{ op: 'item', itemId: 'can', qty: 1 }, { op: 'attr', attr: 'spirit', val: 2 }, { op: 'dayFlag', key: 'xiangziIceDay' }, { op: 'log', text: '你接过罐头，别扭地说了声谢谢。他笑得没心没肺（获得罐头×1，精神+2）。', cls: 'good' }] },
      { label: '拒绝', effects: [{ op: 'dayFlag', key: 'xiangziIceDay' }, { op: 'log', text: '你摆摆手："不用。"他耸耸肩："行，有事喊我。"', cls: 'info' }] }
    ]
  },
  {
    id: 'xiangzi_ice_3', chain: 'xiangzi_ice', stage: 3, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_ice === 2 && s.day - (s.flags.xiangziIceDay || 0) >= 1 && !s.flags.iceKilled; },
    text: '冰王和女友外出时被丧尸围在了巷子里，他远远朝你喊："祥子！帮把手！"你握着刀，看着他狼狈的样子。',
    options: [
      { label: '冲进去救人', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'item', itemId: 'mre', qty: 1 }, { op: 'item', itemId: 'battery', qty: 2 }, { op: 'dayFlag', key: 'xiangziIceDay' }, { op: 'log', text: '你杀开一条血路。冰王拍了拍你的肩："好兄弟！"塞给你一包军粮和电池（获得军粮×1、电池×2）。', cls: 'good' }], fail: [{ op: 'attr', attr: 'health', val: -12 }, { op: 'attr', attr: 'spirit', val: -6 }, { op: 'dayFlag', key: 'xiangziIceDay' }, { op: 'log', text: '你伤得不轻才救出他们。冰王只顾着安慰吓哭的女友，你默默包扎伤口（健康-12，精神-6）。', cls: 'bad' }] } },
      { label: '冷眼旁观', effects: [{ op: 'attr', attr: 'spirit', val: 2 }, { op: 'dayFlag', key: 'xiangziIceDay' }, { op: 'log', text: '他自己带伤杀了出来。经过你身边时，他停了一下，没说话（精神+2，但气氛变了）。', cls: 'warn' }] },
      { label: '杀了他，抢物资', check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'item', itemId: 'mre', qty: 2 }, { op: 'item', itemId: 'battery', qty: 2 }, { op: 'funds', val: 80 }, { op: 'flag', key: 'iceKilled', val: true }, { op: 'attr', attr: 'spirit', val: -12 }, { op: 'dayFlag', key: 'xiangziIceDay' }, { op: 'log', text: '你从背后给了他一下。他倒下去时还在往巷口看——那里，他的女友正往这边跑。你捡起他的物资，快步离开（获得军粮×2、电池×2、资金+80，精神-12）。', cls: 'bad' }], fail: [{ op: 'attr', attr: 'health', val: -10 }, { op: 'attr', attr: 'spirit', val: -8 }, { op: 'dayFlag', key: 'xiangziIceDay' }, { op: 'log', text: '他反应极快，反手把你推开，拉着女友逃了。你撞在墙上，刀脱了手（健康-10，精神-8）。', cls: 'bad' }] } }
    ]
  },

  // ---------- 于艾玛（第 10 天起外出随机，最人畜无害的游戏搭子） ----------
  {
    id: 'xiangzi_aima_1', chain: 'xiangzi_aima', stage: 1, weight: 60,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.lastAction === 'scavenge' && s.day >= 10 && !s.flags.aimaKilled; },
    text: '搜刮时，你听见熟悉的游戏音效。一个扎着马尾的姑娘蹲在墙根打掌机，抬头看见你，眼睛一亮："祥子！来一把不？我搞到电池了！"你难得地笑了一下。',
    options: [
      { label: '陪她打一局', effects: [{ op: 'item', itemId: 'candy', qty: 1 }, { op: 'attr', attr: 'spirit', val: 8 }, { op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '你们蹲在废墟里打了三局，你赢了两局。她不服气地塞给你一颗糖："明天再战！"（获得糖果×1，精神+8）', cls: 'good' }] },
      { label: '没心情', effects: [{ op: 'attr', attr: 'spirit', val: -3 }, { op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '你摆摆手。她也不恼："那下次！"（精神-3）', cls: 'warn' }] }
    ]
  },
  {
    id: 'xiangzi_aima_2', chain: 'xiangzi_aima', stage: 2, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_aima === 1 && s.day - (s.flags.xiangziAimaDay || 0) >= 1 && !s.flags.aimaKilled; },
    text: '于艾玛抱着一个塑料袋来找你："末日也要有娱乐精神！分你一半！"里面是游戏卡带和零食。',
    options: [
      { label: '收下', effects: [{ op: 'item', itemId: 'game', qty: 1 }, { op: 'item', itemId: 'candy', qty: 2 }, { op: 'attr', attr: 'spirit', val: 5 }, { op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '你收下了。她笑得眼睛弯弯："以后一起玩！"（获得游戏×1、糖果×2，精神+5）', cls: 'good' }] },
      { label: '拒绝', effects: [{ op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '你摇头："你留着吧。"她嘟囔："那我给你留着！"', cls: 'info' }] }
    ]
  },
  {
    id: 'xiangzi_aima_3', chain: 'xiangzi_aima', stage: 3, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_aima === 2 && s.day - (s.flags.xiangziAimaDay || 0) >= 1 && !s.flags.aimaKilled; },
    text: '于艾玛听说学校里有台稀有卡带，拉着你去："陪我去一趟嘛，就在学校！"',
    options: [
      { label: '陪她去', check: { attr: 'health', difficulty: 'normal', combat: true, success: [{ op: 'item', itemId: 'game', qty: 1 }, { op: 'item', itemId: 'battery', qty: 2 }, { op: 'attr', attr: 'spirit', val: 5 }, { op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '你们在学校的活动室里找到了那盒卡带，还顺到两节电池。她开心得原地转圈（获得游戏×1、电池×2，精神+5）。', cls: 'good' }], fail: [{ op: 'attr', attr: 'health', val: -6 }, { op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '遇上了几只丧尸，你护着她跑了出来，挂了点彩，卡带没找到（健康-6）。', cls: 'bad' }] } },
      { label: '不陪她', effects: [{ op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '她自己去了一趟，傍晚空着手回来，还是笑嘻嘻的："算了，下次！"', cls: 'info' }] }
    ]
  },
  {
    id: 'xiangzi_aima_4', chain: 'xiangzi_aima', stage: 4, weight: 100,
    condition: function (s) { return s.characterId === 'xiangzi' && s.flags.chain_xiangzi_aima === 3 && s.day - (s.flags.xiangziAimaDay || 0) >= 1 && !s.flags.aimaKilled; },
    text: '于艾玛把你叫到天台上，郑重其事地递给你一盒限量卡带："这个给你！你是我最好的游戏搭子！"风把她的马尾吹起来，她笑得没心没肺。你的手摸向腰间——那里，已经沾过三条人命。',
    options: [
      { label: '收下，好好道谢', effects: [{ op: 'item', itemId: 'game', qty: 1 }, { op: 'attr', attr: 'spirit', val: 10 }, { op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '你接过卡带，第一次认真地说了声"谢谢"。她冲你挥手："活下去啊祥子！"（获得游戏×1，精神+10）', cls: 'good' }] },
      { label: '杀了她', needs: function (s) { return !!(s.flags.richKilled && s.flags.yangKilled && s.flags.iceKilled); }, check: { attr: 'health', difficulty: 'hard', combat: true, success: [{ op: 'item', itemId: 'game', qty: 1 }, { op: 'item', itemId: 'candy', qty: 3 }, { op: 'flag', key: 'aimaKilled', val: true }, { op: 'attr', attr: 'spirit', val: -20 }, { op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '她到死都以为你在开玩笑。你从她口袋里摸出那盒卡带和几颗糖，没有回头（获得游戏×1、糖果×3，精神-20）。', cls: 'bad' }], fail: [{ op: 'attr', attr: 'spirit', val: -10 }, { op: 'dayFlag', key: 'xiangziAimaDay' }, { op: 'log', text: '你举刀的动作被她看见，她惊恐地后退，转身跑进夜色："祥子……你、你怎么了？"你站在原地，刀掉在地上（精神-10）。', cls: 'bad' }] } }
    ]
  },

  // ---------- 杀人后的愧疚（一次性固定事件） ----------
  {
    id: 'xiangzi_guilt', forced: true, time: 'morning', negative: true,
    condition: function (s) { return s.characterId === 'xiangzi' && !s.flags.guiltDone && !!(s.flags.richKilled || s.flags.yangKilled || s.flags.iceKilled || s.flags.aimaKilled); },
    text: '清晨，你从噩梦中惊醒——梦里你满手的血，认识的人一个个倒下。窗外天刚亮，你盯着自己的手看了很久。',
    options: [
      { label: '洗掉血迹，继续活着', effects: [{ op: 'attr', attr: 'spirit', val: -5 }, { op: 'flag', key: 'guiltDone', val: true }, { op: 'log', text: '你把手洗了一遍又一遍，直到皮肤发白（精神-5）。', cls: 'bad' }] }
    ]
  }
];
