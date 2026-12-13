/**
 * 21 块健身核心肌群配置：
 * - id: 唯一标识
 * - name: 中文显示名称（3D 标签与弹窗标题）
 * - region: 所属部位分组
 * - labelSide: 3D 标签优先吸附在哪一侧（'right' | 'left' | 'center'），左右对称肌群只挂 1 个干净标签，避免重复拥挤
 * - facing: 标签朝向单位向量 [x, y, z]，用于随旋转视角自动显隐（仅在面向镜头时显示）
 * - labelOffset: 标签锚点微调 [dx, dy, dz]（米），让引导线落点更美观
 * - meshes: 对应 assets/anatomy.glb 中的精确网格名称（运行时会统一转小写并把下划线替换为空格匹配）
 * - primary: 主力动作（不超过 2 个，仅包含 name 与 url）
 * - secondary: 辅助动作（不超过 3 个，仅包含 name 与 url）
 *
 * 所有 url 均指向 MuscleWiki 简体中文 2D 双视角动作轨迹页，并经 HTTP 200 核验。
 */

const MW = 'https://musclewiki.com/zh-cn/exercise/';

export const MUSCLE_GROUPS = [
  // ==================== 胸（2） ====================
  {
    id: 'chest_upper',
    name: '上胸',
    region: '胸',
    labelSide: 'left',
    facing: [0, 0.15, 1],
    labelOffset: [0, 0.015, 0.02],
    meshes: [
      'clavicular part of left pectoralis major',
      'clavicular part of right pectoralis major',
    ],
    primary: [
      { name: '上斜卧推', url: `${MW}barbell-incline-bench-press` },
    ],
    secondary: [
      { name: '低位绳索夹胸', url: `${MW}cable-incline-chest-fly` },
    ],
  },
  {
    id: 'chest_mid_lower',
    name: '中下胸',
    region: '胸',
    labelSide: 'right',
    facing: [0, -0.05, 1],
    labelOffset: [0, -0.01, 0.02],
    meshes: [
      'sternocostal part of left pectoralis major',
      'sternocostal part of right pectoralis major',
      'abdominal part of left pectoralis major',
      'abdominal part of right pectoralis major',
    ],
    primary: [
      { name: '平板卧推', url: `${MW}barbell-bench-press` },
      { name: '双杠臂屈伸', url: `${MW}parralel-bar-dips` },
    ],
    secondary: [
      { name: '器械夹胸', url: `${MW}machine-pec-fly` },
    ],
  },

  // ==================== 肩（3） ====================
  {
    id: 'deltoid_front',
    name: '三角肌前束',
    region: '肩',
    labelSide: 'right',
    facing: [-0.35, 0.1, 0.93],
    labelOffset: [-0.01, 0.01, 0.015],
    meshes: [
      'clavicular part of left deltoid',
      'clavicular part of right deltoid',
    ],
    primary: [
      { name: '肩上推举', url: `${MW}dumbbell-seated-overhead-press` },
    ],
    secondary: [
      { name: '前平举', url: `${MW}dumbbell-front-raise` },
    ],
  },
  {
    id: 'deltoid_side',
    name: '三角肌中束',
    region: '肩',
    labelSide: 'left',
    facing: [0.92, 0.15, 0.36],
    labelOffset: [0.015, 0.01, 0],
    meshes: [
      'acromial part of left deltoid',
      'acromial part of right deltoid',
    ],
    primary: [
      { name: '哑铃侧平举', url: `${MW}dumbbell-lateral-raise` },
    ],
    secondary: [
      { name: '绳索侧平举', url: `${MW}cable-behind-the-back-lateral-raise` },
    ],
  },
  {
    id: 'deltoid_rear',
    name: '三角肌后束',
    region: '肩',
    labelSide: 'left',
    facing: [0.4, 0.1, -0.91],
    labelOffset: [0.01, 0, -0.015],
    meshes: [
      'spinal part of left deltoid',
      'spinal part of right deltoid',
    ],
    primary: [
      { name: '反向飞鸟', url: `${MW}machine-reverse-fly` },
    ],
    secondary: [
      { name: '绳索面拉', url: `${MW}cable-rope-kneeling-face-pull` },
    ],
  },

  // ==================== 背（5） ====================
  {
    id: 'traps_upper',
    name: '斜方肌上束',
    region: '背',
    labelSide: 'right',
    facing: [-0.15, 0.35, -0.92],
    labelOffset: [0.015, -0.045, -0.01],
    meshes: [
      'descending part of left trapezius',
      'descending part of right trapezius',
    ],
    primary: [
      { name: '耸肩', url: `${MW}dumbbell-shrug` },
    ],
    secondary: [
      { name: '直立划船', url: `${MW}barbell-upright-row` },
    ],
  },
  {
    id: 'mid_back',
    name: '中背',
    region: '背',
    labelSide: 'center',
    facing: [0, 0.05, -1],
    labelOffset: [0, 0.01, -0.02],
    meshes: [
      'transverse part of left trapezius',
      'transverse part of right trapezius',
      'left rhomboid major',
      'right rhomboid major',
      'left rhomboid minor',
      'right rhomboid minor',
    ],
    primary: [
      { name: '上背划船', url: `${MW}barbell-bent-over-row` },
    ],
    secondary: [
      { name: '宽肘坐姿拉', url: `${MW}cable-seated-bar-face-pull` },
      { name: '反向划船', url: `${MW}inverted-row` },
    ],
  },
  {
    id: 'traps_lower',
    name: '斜方肌下束',
    region: '背',
    labelSide: 'right',
    facing: [-0.1, 0, -0.99],
    labelOffset: [0.035, -0.01, -0.02],
    meshes: [
      'ascending part of left trapezius',
      'ascending part of right trapezius',
    ],
    primary: [
      { name: 'Y 字举', url: `${MW}cable-y-raise` },
    ],
    secondary: [
      { name: '绳索面拉', url: `${MW}cable-rope-kneeling-face-pull` },
    ],
  },
  {
    id: 'lats',
    name: '背阔肌',
    region: '背',
    labelSide: 'left',
    facing: [0.35, 0, -0.93],
    labelOffset: [0.015, 0, -0.015],
    meshes: [
      'left latissimus dorsi',
      'right latissimus dorsi',
      'left teres major',
      'right teres major',
    ],
    primary: [
      { name: '引体向上', url: `${MW}pull-ups` },
      { name: '高位下拉', url: `${MW}machine-pulldown` },
    ],
    secondary: [
      { name: '下背划船', url: `${MW}machine-seated-cable-row` },
      { name: '直臂下压', url: `${MW}cable-kneeling-straight-arm-pull-in` },
    ],
  },
  {
    id: 'lower_back',
    name: '下背',
    region: '背',
    labelSide: 'center',
    facing: [0, 0, -1],
    labelOffset: [0, -0.11, -0.02],
    meshes: [
      'left iliocostalis lumborum',
      'right iliocostalis lumborum',
      'left longissimus thoracis',
      'right longissimus thoracis',
      'left iliocostalis thoracis',
      'right iliocostalis thoracis',
      'left multifidus lumborum',
      'right multifidus lumborum',
      'left spinalis thoracis',
      'right spinalis thoracis',
      'spinalis',
    ],
    primary: [
      { name: '硬拉', url: `${MW}barbell-deadlift` },
    ],
    secondary: [
      { name: '山羊挺身', url: `${MW}machine-back-extension` },
    ],
  },

  // ==================== 臂（3） ====================
  {
    id: 'biceps',
    name: '肱二头肌',
    region: '臂',
    labelSide: 'left',
    facing: [0.35, 0, 0.93],
    labelOffset: [0.01, 0, 0.015],
    meshes: [
      'long head of left biceps brachii',
      'long head of right biceps brachii',
      'short head of left biceps brachii',
      'short head of right biceps brachii',
      'left brachialis',
      'right brachialis',
    ],
    primary: [
      { name: '杠铃弯举', url: `${MW}barbell-curl` },
    ],
    secondary: [
      { name: '牧师凳弯举', url: `${MW}ez-bar-preacher-curl` },
      { name: '上斜哑铃弯举', url: `${MW}dumbbell-incline-curl` },
    ],
  },
  {
    id: 'triceps',
    name: '肱三头肌',
    region: '臂',
    labelSide: 'right',
    facing: [-0.4, 0, -0.91],
    labelOffset: [-0.015, 0, -0.015],
    meshes: [
      'long head of left triceps brachii',
      'long head of right triceps brachii',
      'lateral head of left triceps brachii',
      'lateral head of right triceps brachii',
      'medial head of left triceps brachii',
      'medial head of right triceps brachii',
    ],
    primary: [
      { name: '窄距卧推', url: `${MW}barbell-close-grip-bench-press` },
    ],
    secondary: [
      { name: '绳索下压', url: `${MW}cable-rope-pushdown` },
      { name: '仰卧臂屈伸', url: `${MW}barbell-skullcrusher` },
    ],
  },
  {
    id: 'forearms',
    name: '前臂肌群',
    region: '臂',
    labelSide: 'right',
    facing: [-0.45, 0, 0.89],
    labelOffset: [-0.01, 0, 0.01],
    meshes: [
      'left brachioradialis',
      'right brachioradialis',
      'left extensor carpi radialis longus',
      'right extensor carpi radialis longus',
      'left extensor carpi radialis brevis',
      'right extensor carpi radialis brevis',
      'left extensor carpi ulnaris',
      'right extensor carpi ulnaris',
      'left extensor carpi ulnaris (2)',
      'right extensor carpi ulnaris (2)',
      'left extensor digitorum',
      'right extensor digitorum',
      'left extensor digiti minimi',
      'right extensor digiti minimi',
      'left extensor indicis',
      'right extensor indicis',
      'left flexor carpi radialis',
      'right flexor carpi radialis',
      'humeral head of left flexor carpi ulnaris',
      'humeral head of right flexor carpi ulnaris',
      'ulnar head of left flexor carpi ulnaris',
      'ulnar head of right flexor carpi ulnaris',
      'left flexor digitorum superficialis',
      'right flexor digitorum superficialis',
      'left flexor digitorum superficialis (2)',
      'right flexor digitorum superficialis (2)',
      'left flexor digitorum profundus',
      'right flexor digitorum profundus',
      'left palmaris longus',
      'right palmaris longus',
      'humeral head of left pronator teres',
      'humeral head of right pronator teres',
      'ulnar head of left pronator teres',
      'ulnar head of right pronator teres',
      'left pronator quadratus',
      'right pronator quadratus',
      'left supinator',
      'right supinator',
    ],
    primary: [
      { name: '锤式弯举', url: `${MW}dumbbell-hammer-curl` },
    ],
    secondary: [
      { name: '腕弯举', url: `${MW}barbell-wrist-curl` },
      { name: '反手弯举', url: `${MW}barbell-reverse-curl` },
    ],
  },

  // ==================== 核心（2） ====================
  {
    id: 'abs',
    name: '腹直肌',
    region: '核心',
    labelSide: 'center',
    facing: [0, 0, 1],
    labelOffset: [0, 0.02, 0.02],
    meshes: [
      'left rectus abdominis',
      'right rectus abdominis',
    ],
    primary: [
      { name: '悬垂举腿', url: `${MW}hanging-knee-raises` },
    ],
    secondary: [
      { name: '绳索卷腹', url: `${MW}cable-rope-kneeling-crunch` },
      { name: '卷腹', url: `${MW}crunches` },
    ],
  },
  {
    id: 'obliques',
    name: '腹外斜肌',
    region: '核心',
    labelSide: 'left',
    facing: [0.72, 0, 0.69],
    labelOffset: [0.032, -0.01, 0.015],
    meshes: [
      'left external oblique',
      'right external oblique',
    ],
    primary: [
      { name: '绳索伐木', url: `${MW}cable-wood-chopper` },
    ],
    secondary: [
      { name: '俄罗斯转体', url: `${MW}russian-twist` },
      { name: '侧平板', url: `${MW}side-plank-up-down` },
    ],
  },

  // ==================== 下肢（6） ====================
  {
    id: 'glutes',
    name: '臀大肌',
    region: '下肢',
    labelSide: 'right',
    facing: [-0.2, -0.05, -0.98],
    labelOffset: [-0.01, 0, -0.02],
    meshes: [
      'left gluteus maximus',
      'right gluteus maximus',
    ],
    primary: [
      { name: '臀推', url: `${MW}barbell-hip-thrust` },
    ],
    secondary: [
      { name: '保加利亚分腿蹲', url: `${MW}dumbbell-bulgarian-split-squat` },
      { name: '器械后踢', url: `${MW}machine-glute-kickback` },
    ],
  },
  {
    id: 'glute_medius',
    name: '臀中肌',
    region: '下肢',
    labelSide: 'left',
    facing: [0.78, 0.05, -0.62],
    labelOffset: [0.02, 0.01, -0.01],
    meshes: [
      'left gluteus medius',
      'right gluteus medius',
    ],
    primary: [
      { name: '器械髋外展', url: `${MW}machine-hip-abduction` },
    ],
    secondary: [
      { name: '绳索侧抬腿', url: `${MW}cable-standing-hip-abduction` },
    ],
  },
  {
    id: 'quads',
    name: '股四头肌',
    region: '下肢',
    labelSide: 'left',
    facing: [0.15, 0, 0.99],
    labelOffset: [0.01, 0.02, 0.02],
    meshes: [
      'left rectus femoris',
      'right rectus femoris',
      'left vastus lateralis',
      'right vastus lateralis',
      'left vastus medialis',
      'right vastus medialis',
      'left vastus intermedius',
      'right vastus intermedius',
    ],
    primary: [
      { name: '深蹲', url: `${MW}barbell-squat` },
      { name: '倒蹬腿举', url: `${MW}machine-leg-press` },
    ],
    secondary: [
      { name: '坐姿腿屈伸', url: `${MW}machine-leg-extension` },
    ],
  },
  {
    id: 'adductors',
    name: '大腿内收肌',
    region: '下肢',
    labelSide: 'right',
    facing: [-0.1, 0, 0.99],
    labelOffset: [0.025, 0.08, 0.02],
    meshes: [
      'left adductor longus',
      'right adductor longus',
      'left adductor magnus',
      'right adductor magnus',
      'left adductor brevis',
      'right adductor brevis',
      'left adductor minimus',
      'right adductor minimus',
      'left gracilis',
      'right gracilis',
      'left pectineus',
      'right pectineus',
    ],
    primary: [
      { name: '器械髋内收', url: `${MW}machine-hip-adduction` },
    ],
    secondary: [
      { name: '相扑深蹲', url: `${MW}dumbbell-sumo-squat` },
    ],
  },
  {
    id: 'hamstrings',
    name: '腘绳肌',
    region: '下肢',
    labelSide: 'left',
    facing: [0.1, 0, -0.99],
    labelOffset: [0.01, 0, -0.02],
    meshes: [
      'long head of left biceps femoris',
      'long head of right biceps femoris',
      'short head of left biceps femoris',
      'short head of right biceps femoris',
      'left semitendinosus',
      'right semitendinosus',
      'left semimembranosus',
      'right semimembranosus',
    ],
    primary: [
      { name: '罗马尼亚硬拉', url: `${MW}barbell-romanian-deadlift` },
    ],
    secondary: [
      { name: '坐姿腿弯举', url: `${MW}machine-seated-leg-curl` },
    ],
  },
  {
    id: 'calves',
    name: '小腿后侧',
    region: '下肢',
    labelSide: 'right',
    facing: [-0.1, 0, -0.99],
    labelOffset: [-0.01, 0.02, -0.02],
    meshes: [
      'lateral head of left gastrocnemius',
      'lateral head of right gastrocnemius',
      'medial head of left gastrocnemius',
      'medial head of right gastrocnemius',
      'left soleus',
      'right soleus',
    ],
    primary: [
      { name: '站姿提踵', url: `${MW}standing-calf-raise` },
    ],
    secondary: [
      { name: '坐姿提踵', url: `${MW}seated-calf-raise` },
    ],
  },
];
