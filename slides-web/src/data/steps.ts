export type AgentState =
  | 'greeting'
  | 'curious'
  | 'observing'
  | 'aha'
  | 'thinking'
  | 'connecting'
  | 'celebrating';

export type AgentMode = 'expressive' | 'signal';

export type StepId =
  | 'S1-1'
  | 'S1-2'
  | 'S1-3'
  | 'S1-4'
  | 'S1-5'
  | 'S1-6'
  | 'S2-1'
  | 'S2-2'
  | 'S2-3'
  | 'S3-1'
  | 'S3-2'
  | 'S3-3'
  | 'S3-4'
  | 'S3-5'
  | 'S4-1'
  | 'S4-2'
  | 'S4-3'
  | 'S5-1'
  | 'S5-2';

export interface SlideStep {
  index: number;
  id: StepId;
  code: string;
  hashSlug: string;
  scene: 1 | 2 | 3 | 4 | 5;
  sceneLabel: string;
  title: string;
  agentState: AgentState;
  agentMode: AgentMode;
  agentPos: { x: number; y: number };
}

export const STEPS: SlideStep[] = [
  {
    index: 0,
    id: 'S1-1',
    code: 'S1.1',
    hashSlug: '1-1',
    scene: 1,
    sceneLabel: '開場 · 破題',
    title: '重新思考通訊的本質',
    agentState: 'greeting',
    agentMode: 'expressive',
    agentPos: { x: 960, y: 616 },
  },
  {
    index: 1,
    id: 'S1-2',
    code: 'S1.2',
    hashSlug: '1-2',
    scene: 1,
    sceneLabel: '開場 · 破題',
    title: 'Q1：LINE Message 算無線嗎？',
    agentState: 'curious',
    agentMode: 'expressive',
    agentPos: { x: 760, y: 472 },
  },
  {
    index: 2,
    id: 'S1-3',
    code: 'S1.3',
    hashSlug: '1-3',
    scene: 1,
    sceneLabel: '開場 · 破題',
    title: 'LINE 跨海真實路徑',
    agentState: 'aha',
    agentMode: 'signal',
    agentPos: { x: 1682, y: 495 },
  },
  {
    index: 3,
    id: 'S1-4',
    code: 'S1.4',
    hashSlug: '1-4',
    scene: 1,
    sceneLabel: '開場 · 破題',
    title: 'Q2：光通訊是有線還是無線？',
    agentState: 'curious',
    agentMode: 'expressive',
    agentPos: { x: 336, y: 624 },
  },
  {
    index: 4,
    id: 'S1-5',
    code: 'S1.5',
    hashSlug: '1-5',
    scene: 1,
    sceneLabel: '開場 · 破題',
    title: '同一種光的兩種形式',
    agentState: 'aha',
    agentMode: 'expressive',
    agentPos: { x: 960, y: 344 },
  },
  {
    index: 5,
    id: 'S1-6',
    code: 'S1.6',
    hashSlug: '1-6',
    scene: 1,
    sceneLabel: '開場 · 破題',
    title: '傳聲筒 vs 面對面講話',
    agentState: 'thinking',
    agentMode: 'expressive',
    agentPos: { x: 960, y: 378 },
  },
  {
    index: 6,
    id: 'S2-1',
    code: 'S2.1',
    hashSlug: '2-1',
    scene: 2,
    sceneLabel: '第一幕 · 共同物理基礎',
    title: 'Maxwell 方程式與邊界條件',
    agentState: 'observing',
    agentMode: 'signal',
    agentPos: { x: 176, y: 630 },
  },
  {
    index: 7,
    id: 'S2-2',
    code: 'S2.2',
    hashSlug: '2-2',
    scene: 2,
    sceneLabel: '第一幕 · 共同物理基礎',
    title: 'Shannon 通訊系統與通道容量',
    agentState: 'observing',
    agentMode: 'signal',
    agentPos: { x: 106, y: 477 },
  },
  {
    index: 8,
    id: 'S2-3',
    code: 'S2.3',
    hashSlug: '2-3',
    scene: 2,
    sceneLabel: '第一幕 · 共同物理基礎',
    title: 'B–SNR 情境取捨與看見連結',
    agentState: 'aha',
    agentMode: 'expressive',
    agentPos: { x: 106, y: 979 },
  },
  {
    index: 9,
    id: 'S3-1',
    code: 'S3.1',
    hashSlug: '3-1',
    scene: 3,
    sceneLabel: '第二幕 · 重新理解連結',
    title: '抽離媒介：從通訊模型到集合交集',
    agentState: 'connecting',
    agentMode: 'signal',
    agentPos: { x: 960, y: 524 },
  },
  {
    index: 10,
    id: 'S3-2',
    code: 'S3.2',
    hashSlug: '3-2',
    scene: 3,
    sceneLabel: '第二幕 · 重新理解連結',
    title: '連結的數學定義 I(A;B) > 0',
    agentState: 'aha',
    agentMode: 'signal',
    agentPos: { x: 435, y: 529 },
  },
  {
    index: 11,
    id: 'S3-3',
    code: 'S3.3',
    hashSlug: '3-3',
    scene: 3,
    sceneLabel: '第二幕 · 重新理解連結',
    title: '不拘媒介、對稱與 Graph',
    agentState: 'connecting',
    agentMode: 'expressive',
    agentPos: { x: 1315, y: 654 },
  },
  {
    index: 12,
    id: 'S3-4',
    code: 'S3.4',
    hashSlug: '3-4',
    scene: 3,
    sceneLabel: '第二幕 · 重新理解連結',
    title: '社會鏈：從神經元到世界',
    agentState: 'observing',
    agentMode: 'expressive',
    agentPos: { x: 1732, y: 264 },
  },
  {
    index: 13,
    id: 'S3-5',
    code: 'S3.5',
    hashSlug: '3-5',
    scene: 3,
    sceneLabel: '第二幕 · 重新理解連結',
    title: '科技鏈：演進與前沿媒介',
    agentState: 'observing',
    agentMode: 'expressive',
    agentPos: { x: 1716, y: 422 },
  },
  {
    index: 14,
    id: 'S4-1',
    code: 'S4.1',
    hashSlug: '4-1',
    scene: 4,
    sceneLabel: '第三幕 · 跳脫框架',
    title: '當下知識與技術條件的抉擇',
    agentState: 'greeting',
    agentMode: 'expressive',
    agentPos: { x: 268, y: 737 },
  },
  {
    index: 15,
    id: 'S4-2',
    code: 'S4.2',
    hashSlug: '4-2',
    scene: 4,
    sceneLabel: '第三幕 · 跳脫框架',
    title: '人的觀察與思考建立連結',
    agentState: 'connecting',
    agentMode: 'expressive',
    agentPos: { x: 960, y: 214 },
  },
  {
    index: 16,
    id: 'S4-3',
    code: 'S4.3',
    hashSlug: '4-3',
    scene: 4,
    sceneLabel: '第三幕 · 跳脫框架',
    title: '跳脫既有工具與規格設限',
    agentState: 'curious',
    agentMode: 'expressive',
    agentPos: { x: 960, y: 412 },
  },
  {
    index: 17,
    id: 'S5-1',
    code: 'S5.1',
    hashSlug: '5-1',
    scene: 5,
    sceneLabel: '收尾',
    title: '重新思考通訊的本質 · 觀點收束',
    agentState: 'observing',
    agentMode: 'expressive',
    agentPos: { x: 212, y: 204 },
  },
  {
    index: 18,
    id: 'S5-2',
    code: 'S5.2',
    hashSlug: '5-2',
    scene: 5,
    sceneLabel: '收尾',
    title: '未來工程師的期許與致謝',
    agentState: 'celebrating',
    agentMode: 'expressive',
    agentPos: { x: 435, y: 749 },
  },
];

export function resolveStepIndex(input: string | number): number {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return 0;
    return Math.max(0, Math.min(STEPS.length - 1, Math.trunc(input)));
  }

  const normalized = input.trim().replace(/^#/, '').replace(/^step=/i, '');
  if (!normalized) return 0;
  const found = STEPS.findIndex(
    (s) =>
      s.hashSlug.toLowerCase() === normalized.toLowerCase() ||
      s.id.toLowerCase() === normalized.toLowerCase() ||
      s.code.toLowerCase() === normalized.toLowerCase(),
  );
  return found >= 0 ? found : 0;
}
