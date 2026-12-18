import type { StepId } from './steps';

export type ScriptBlock =
  | { type: 'line'; text: string }
  | { type: 'cue'; kind: 'emphasis' | 'pause' | 'interact'; label: string }
  | { type: 'branches'; items: Array<{ label: string; text: string }> }
  | { type: 'ordered'; items: string[] };

export interface StepScriptNote {
  stepId: StepId;
  sceneTime: string;
  cueHint?: string;
  blocks: ScriptBlock[];
  nextPreview: string;
}

export const SCRIPT_NOTES: Record<StepId, StepScriptNote> = {
  'S1-1': {
    stepId: 'S1-1',
    sceneTime: '0:00–1:15',
    blocks: [
      { type: 'line', text: '老師、各位同學大家午安。今天想跟大家分享的主題是——' },
      { type: 'cue', kind: 'emphasis', label: '強調' },
      { type: 'line', text: '「重新思考通訊的本質」。' },
      { type: 'line', text: '在進入正題之前，我想先問大家兩個小問題。' },
    ],
    nextPreview: '第一題：用手機傳一則 LINE Message，大家直覺認為這使用了無線通訊，對吧？',
  },
  'S1-2': {
    stepId: 'S1-2',
    sceneTime: '0:00–1:15',
    cueHint: '頁內可點擊「無線 Wireless」或「有線 Wired」觸發短回饋並於 0.65s 自動進入 S1.3',
    blocks: [
      {
        type: 'line',
        text: '第一題：用手機傳一則 LINE Message，大家直覺認為這使用了無線通訊，對吧？',
      },
      { type: 'cue', kind: 'interact', label: '互動：停頓 2 秒掃視台下' },
      {
        type: 'branches',
        items: [
          { label: '分支 A｜多數舉手', text: '很符合我們的直覺——' },
          { label: '分支 B｜沒人舉／識破陷阱', text: '看來修過計網的大家都很敏銳——' },
        ],
      },
    ],
    nextPreview: '答案揭曉，其實它只有頭尾兩小段是無線，中間幾乎都走光纖和海底電纜。',
  },
  'S1-3': {
    stepId: 'S1-3',
    sceneTime: '0:00–1:15',
    blocks: [
      {
        type: 'line',
        text: '答案揭曉，其實它只有頭尾兩小段是無線，中間幾乎都走光纖和海底電纜。',
      },
    ],
    nextPreview: '第二題：那「光通訊」算是有線，還是無線？',
  },
  'S1-4': {
    stepId: 'S1-4',
    sceneTime: '0:00–1:15',
    blocks: [
      { type: 'line', text: '第二題：那「光通訊」算是有線，還是無線？' },
      { type: 'cue', kind: 'interact', label: '互動：停頓 2 秒不催舉手' },
    ],
    nextPreview: '光纖是有線，室內的 Li-Fi 和外太空 Starlink 的衛星雷射鏈路則是無線，背後用的其實是同一種光。',
  },
  'S1-5': {
    stepId: 'S1-5',
    sceneTime: '0:00–1:15',
    blocks: [
      {
        type: 'line',
        text: '光纖是有線，室內的 Li-Fi 和外太空 Starlink 的衛星雷射鏈路則是無線，背後用的其實是同一種光。',
      },
    ],
    nextPreview: '就像小時候玩的傳聲筒是有線通訊；那我現在站在這裡跟大家面對面講話，算無線通訊嗎？',
  },
  'S1-6': {
    stepId: 'S1-6',
    sceneTime: '0:00–1:15',
    blocks: [
      {
        type: 'line',
        text: '就像小時候玩的傳聲筒是有線通訊；那我現在站在這裡跟大家面對面講話，算無線通訊嗎？',
      },
      { type: 'cue', kind: 'pause', label: '停頓' },
      { type: 'line', text: '它們之間真的存在明顯的界線嗎？' },
    ],
    nextPreview: '回到我們日常使用的電子與光通訊，從物理底層來看，全部都遵循同一組 Maxwell 方程式。',
  },
  'S2-1': {
    stepId: 'S2-1',
    sceneTime: '1:15–3:20',
    blocks: [
      {
        type: 'line',
        text: '回到我們日常使用的電子與光通訊，從物理底層來看，不管是銅線裡的電流、光纖裡的光，還是空氣中的電磁波，其實全部都遵循同一組 Maxwell 方程式。',
      },
      {
        type: 'line',
        text: '從畫面上的對照可以很直觀地看到：「有線」是用導體或光纖圍出一條管道，引導波在裡面傳遞；',
      },
      {
        type: 'line',
        text: '「無線」只是把這道邊界拿掉，讓同一道波在自由空間裡向外擴散。',
      },
      { type: 'line', text: '兩者的方程式完全一樣，' },
      { type: 'cue', kind: 'emphasis', label: '強調' },
      {
        type: 'line',
        text: '有線與無線，只是同一組方程式在不同邊界條件下的表現，它們背後共享著同一套基礎。',
      },
    ],
    nextPreview: '再換到通訊系統的角度，看這張 Shannon 提出的經典通訊架構圖：',
  },
  'S2-2': {
    stepId: 'S2-2',
    sceneTime: '1:15–3:20',
    blocks: [
      {
        type: 'line',
        text: '再換到通訊系統的角度，看這張 Shannon 提出的經典通訊架構圖：左邊的 Information Source 發出訊息，經過中間的通道與雜訊，送到右邊的 Destination。',
      },
      {
        type: 'line',
        text: '不管中間這段通道換成哪一種物理媒介，在最經典的 Channel Capacity 模型裡，一條通道能傳多少資訊，核心就看兩件事：',
      },
      { type: 'line', text: '頻寬 Bandwidth 有多寬，' },
      { type: 'line', text: '以及訊號相對於雜訊的 SNR 有多高。' },
    ],
    nextPreview: '在實務上，有線選擇把能量留在管道裡、隔開外界干擾，換來穩定的訊號品質與極寬的可用頻寬；',
  },
  'S2-3': {
    stepId: 'S2-3',
    sceneTime: '1:15–3:20',
    blocks: [
      {
        type: 'line',
        text: '在實務上，有線選擇把能量留在管道裡、隔開外界干擾，換來穩定的訊號品質與極寬的可用頻寬；',
      },
      {
        type: 'line',
        text: '無線選擇了自由移動、不用拉線的便利，能量在空間中散開，頻寬與訊號穩定度就相對受限。',
      },
      {
        type: 'line',
        text: '決定我們使用 Bluetooth、Wi-Fi 和光纖等技術的，只是因應不同情境所做的取捨。',
      },
      { type: 'cue', kind: 'pause', label: '停頓' },
      {
        type: 'line',
        text: '當我們暫時不考慮傳輸媒介、物理實現與技術細節，就會發現有線與無線有一個更高層次的共通點，那就是：',
      },
      { type: 'line', text: '建立連結。' },
      {
        type: 'line',
        text: '**當我們不再執著於連結的形式，就能開始看見連結本身。**',
      },
    ],
    nextPreview: '那麼，把中間的媒介抽掉、只看左右兩端，我們要怎麼重新理解「連結」？',
  },
  'S3-1': {
    stepId: 'S3-1',
    sceneTime: '3:20–6:40',
    blocks: [
      {
        type: 'line',
        text: '那麼，把中間的媒介抽掉、只看左右兩端，我們要怎麼重新理解「連結」？',
      },
      {
        type: 'line',
        text: '把 A 跟 B 兩端各自的不確定性，想像成畫面上的兩個集合。',
      },
      {
        type: 'line',
        text: '如果兩個圓完全分開、交集是空集合，代表不管 A 發生什麼變化，都無法讓我們對 B 多了解一點，兩邊是完全獨立的；',
      },
      {
        type: 'line',
        text: '反過來說，只要兩個集合靠近、產生了交集，代表知道 A 的狀態，就能讓我們對 B 少一點不確定、多一點了解。',
      },
      {
        type: 'line',
        text: '在資訊理論裡，這塊交集的大小就是 Mutual Information，I。',
      },
    ],
    nextPreview: '用數學式子記下來，就是畫面上的 I 大於零。',
  },
  'S3-2': {
    stepId: 'S3-2',
    sceneTime: '3:20–6:40',
    blocks: [
      { type: 'line', text: '用數學式子記下來，就是畫面上的' },
      { type: 'cue', kind: 'emphasis', label: '強調' },
      { type: 'line', text: 'I 大於零。' },
      {
        type: 'line',
        text: '換句話說，**只要兩件事物之間產生了交集，兩者之間就建立起了連結。**',
      },
      { type: 'cue', kind: 'pause', label: '停頓' },
    ],
    nextPreview: '順著這個視角往下想，會看見兩個很有意思的特性。',
  },
  'S3-3': {
    stepId: 'S3-3',
    sceneTime: '3:20–6:40',
    cueHint: '頁內可點擊 Vertex、Edge、Topology、Protocol 切換專屬動畫演繹',
    blocks: [
      { type: 'line', text: '順著這個視角往下想，會看見兩個很有意思的特性。' },
      {
        type: 'line',
        text: '第一，它完全不挑媒介：中間走的是銅線、光纖、電波，還是感測器捕捉到的環境變化、甚至日常的一句對話，只要能讓兩端少一點不確定，就構成了連結。',
      },
      {
        type: 'line',
        text: '第二，集合的交集是對稱的：A 與 B 的交集，和 B 與 A 的交集是同一塊；在關聯的視角下，這就像圖裡連接兩個節點的一條邊。',
      },
      {
        type: 'line',
        text: '當世界上的萬事萬物作為 Vertex，彼此因為 I 大於零而連起一條條 Edge，在各自的 Topology 與 Protocol 之下交換資訊，單一的通道就延伸成了交織在一起的 Graph。',
      },
    ],
    nextPreview: '回到我們自己身上：腦海裡閃過一個念頭，這就構成了成千上萬個神經元之間的連結；',
  },
  'S3-4': {
    stepId: 'S3-4',
    sceneTime: '3:20–6:40',
    blocks: [
      { type: 'line', text: '回到我們自己身上：' },
      {
        type: 'ordered',
        items: [
          '腦海裡閃過一個念頭，這就構成了成千上萬個神經元之間的連結；',
          '生活中人們互相溝通交流，這就構成人與人的連結；',
          '當無數個人際互動疊加起來，這就構成了整個社會；',
          '再繼續往外延伸，當我們去觀察自然、感知環境、回應萬物，這就構成人與整個世界的連結。',
        ],
      },
    ],
    nextPreview: '再回顧科技演進的軌跡：從人們發現並學會運用「電」開始，連起電晶體、組出電腦……',
  },
  'S3-5': {
    stepId: 'S3-5',
    sceneTime: '3:20–6:40',
    cueHint: '時間緩衝：若現場時間偏緊，科技鏈前五站可順順一氣呵成帶過',
    blocks: [
      { type: 'line', text: '再回顧科技演進的軌跡：' },
      {
        type: 'line',
        text: '從人們發現並學會運用「電」開始，連起電晶體、組出電腦，再把全世界的電腦串成 Internet，進而在龐大資料的關聯之上孕育出 AI。',
      },
      { type: 'line', text: '走到今天，我們對媒介的想像還在持續拓寬——' },
      {
        type: 'line',
        text: '像是直接以人體作為傳輸通道的 Human Body Communication、透過量子糾纏運作的 Quantum Network，或是連回我們自身、把大腦神經元接上外部設備的 Brain-Computer Interface，一直到未來各種還沒誕生的技術。',
      },
      { type: 'cue', kind: 'pause', label: '停頓' },
      { type: 'line', text: '形式一直在改變，背後做的始終是同一件事。' },
      {
        type: 'line',
        text: '**當我們開始用連結的角度理解世界，科技就不再侷限於通訊技術的細節，而在於締造連結之後，萬物之間展開的無限可能。**',
      },
    ],
    nextPreview: '聊到這裡，回頭看前面提過的各種方式，不管是有線、無線，還是正在發展的前沿研究……',
  },
  'S4-1': {
    stepId: 'S4-1',
    sceneTime: '6:40–8:45',
    blocks: [
      {
        type: 'line',
        text: '聊到這裡，回頭看前面提過的各種方式，不管是有線、無線，還是正在發展的前沿研究，其實都是人類在當下所能察覺的知識與技術條件裡，做出最合適的抉擇。',
      },
      {
        type: 'line',
        text: '工具每隔幾年就會翻新一次，傳輸的媒介也會不斷改變，最終仍然要回到連線的本質——也就是「連結」本身。',
      },
    ],
    nextPreview: '這也是為什麼前面會說，兩件事物產生交集，就「建立」起了連結。',
  },
  'S4-2': {
    stepId: 'S4-2',
    sceneTime: '6:40–8:45',
    cueHint: '頁內可點擊下方 3 張機制卡片（權重 / 激勵函數 / 反傳遞）切換圖層高亮',
    blocks: [
      {
        type: 'line',
        text: '這也是為什麼前面會說，兩件事物產生交集，就「建立」起了連結。',
      },
      {
        type: 'line',
        text: '自然界裡的運作規律與數學工具或許一直都在，真正去察覺那些交集、賦予連結意義的，其實是人的觀察、思考與想像。',
      },
      { type: 'cue', kind: 'pause', label: '停頓' },
      {
        type: 'line',
        text: '就像大家熟悉的類神經網路：當人們觀察到生物突觸的連結強弱可以化作模型裡的**權重**、神經元跨過門檻的點火反應可以寫成**激勵函數**、從結果誤差回頭修正的學習過程可以推導成**反傳遞**——原本分屬生物與數學的兩端，才真正因為人的思考而建立起有意義的連結。',
      },
    ],
    nextPreview: '平常在系上修課、寫程式、做專題，我們花很多時間鑽研怎麼把一條既有的通道做得更快、更穩、延遲更低……',
  },
  'S4-3': {
    stepId: 'S4-3',
    sceneTime: '6:40–8:45',
    cueHint: '雙拍控制：第 1 拍停在中央「既有工具與規格」方框；說到「換個角度去想」時按一下前進進入第 2 拍 Zoom-out',
    blocks: [
      {
        type: 'line',
        text: '平常在系上修課、寫程式、做專題，我們花很多時間鑽研怎麼把一條既有的通道做得更快、更穩、延遲更低，久而久之，想法有時候難免會被手上的工具或既有的技術分類給框住。',
      },
      { type: 'line', text: '偶爾從規格與實作細節裡抬起頭，換個角度去想：' },
      {
        type: 'line',
        text: '在這個世界上，還有哪些事物、哪些領域，或是人們與環境之間，目前還沒有交集、還處於 I 等於零的狀態，值得我們用科技去把連結建立起來？',
      },
      {
        type: 'line',
        text: '當我們跳脫既有的框架，手上的技術就有了更寬廣的想像空間。',
      },
    ],
    nextPreview: '最後，回到今天一開始的主題——「重新思考通訊的本質」。',
  },
  'S5-1': {
    stepId: 'S5-1',
    sceneTime: '8:45–10:00',
    blocks: [
      { type: 'line', text: '最後，回到今天一開始的主題——「重新思考通訊的本質」。' },
      {
        type: 'line',
        text: '我想每個人聽完，心裡或許都會有屬於自己的答案；而對我來說，順著剛剛這趟脈絡一路想下來：',
      },
      { type: 'cue', kind: 'pause', label: '停頓' },
      {
        type: 'line',
        text: '**當我們不再執著於形式，就能開始看見連結本身；只要兩件事物產生交集，彼此之間就建立了連結。當我們用這樣的視角去觀察與思考，手中的科技就能跨越單純的規格與工具，在萬物之間開啟更多原本不存在的可能。**',
      },
      { type: 'cue', kind: 'pause', label: '停頓' },
    ],
    nextPreview: '身為未來的工程師，我們有幸能為世界牽起這些交集——期許我們都能善用科技的力量，締造人們與世界更多的連結。謝謝大家。',
  },
  'S5-2': {
    stepId: 'S5-2',
    sceneTime: '8:45–10:00',
    blocks: [
      {
        type: 'line',
        text: '**身為未來的工程師，我們有幸能為世界牽起這些交集——期許我們都能善用科技的力量，締造人們與世界更多的連結。**',
      },
      { type: 'cue', kind: 'pause', label: '停頓' },
      { type: 'line', text: '謝謝大家。' },
    ],
    nextPreview: '全場結束 · 開放提問與交流',
  },
};
