import { useState, useEffect } from "react";

type stepType = 'workOut' | 'rest' | 'stretch' | 'focus'; // ポモドーロ用に'focus'を追加

type StepAsset = {
  id: string;
  name: string;
  duration: number;
  type: stepType;
  img: string;
};

// 保存できる「ルーティン」の型
type Routine = {
  id: string;
  name: string;
  steps: StepAsset[];
};

// 初期表示用のアセット（マスターデータ）
const INITIAL_ASSETS: StepAsset[] = [
  { id: 'asset-1', name: 'HIIT (運動)', duration: 30, type: 'workOut', img: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500&q=80' },
  { id: 'asset-2', name: 'REST (休憩)', duration: 10, type: 'rest', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500&q=80' },
  { id: 'asset-3', name: 'STRETCH', duration: 20, type: 'stretch', img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500&q=80' },
  { id: 'asset-4', name: 'ポモドーロ集中', duration: 1500, type: 'focus', img: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&q=80' },
  { id: 'asset-5', name: 'ポモドーロ休憩', duration: 300, type: 'rest', img: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=500&q=80' }
];

// 初期表示用のデフォルトルーティン
const INITIAL_ROUTINES: Routine[] = [
  {
    id: 'routine-hiit',
    name: 'スタンダードHIIT',
    steps: [INITIAL_ASSETS[0], INITIAL_ASSETS[1], INITIAL_ASSETS[2]]
  },
  {
    id: 'routine-pomodoro',
    name: 'ポモドーロ・テクニック',
    steps: [INITIAL_ASSETS[3], INITIAL_ASSETS[4]]
  }
];

export default function Countdown() {
  // --- 1. LocalStorageからデータを復元する初期化 ---
  const [assets, setAssets] = useState<StepAsset[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("timer_assets");
      return saved ? JSON.parse(saved) : INITIAL_ASSETS;
    }
    return INITIAL_ASSETS;
  });

  const [routines, setRoutines] = useState<Routine[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("timer_routines");
      return saved ? JSON.parse(saved) : INITIAL_ROUTINES;
    }
    return INITIAL_ROUTINES;
  });

  const [timerSteps, setTimerSteps] = useState<StepAsset[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("timer_current_steps");
      return saved ? JSON.parse(saved) : INITIAL_ROUTINES[0].steps;
    }
    return INITIAL_ROUTINES[0].steps;
  });

  // --- 2. 状態管理（タイマー・フォーム・UI制御） ---
  const [idx, setIdx] = useState(0);
  const [remaining, setRemaining] = useState(timerSteps[0]?.duration || 0);
  const [isActive, setIsActive] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  // ポップアップ（設定メニュー）の開閉状態
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // アセット登録用フォーム
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formDuration, setFormDuration] = useState(30);
  const [formType, setFormType] = useState<stepType>("workOut");
  const [formImg, setFormImg] = useState("");

  // ルーティン保存用フォーム
  const [newRoutineName, setNewRoutineName] = useState("");

  // --- 3. LocalStorageへの自動保存同期 ---
  useEffect(() => {
    localStorage.setItem("timer_assets", JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem("timer_routines", JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    localStorage.setItem("timer_current_steps", JSON.stringify(timerSteps));
  }, [timerSteps]);


  // --- 4. タイマーロジック ---
  useEffect(() => {
    if (!isActive) return;
    const id = setInterval(() => {
      setRemaining(prev => prev - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isActive]);

  useEffect(() => {
    if (remaining === 0 && isActive) {
      const next = idx + 1;
      if (next < timerSteps.length) {
        setIdx(next);
        setRemaining(timerSteps[next].duration);
      } else {
        if (isRepeat) {
          setIdx(0);
          setRemaining(timerSteps[0].duration);
        } else {
          setIsActive(false);
          setRemaining(timerSteps[0]?.duration || 0);
          setIdx(0);
          alert("ルーティンが完了しました！お疲れ様でした！");
        }
      }
    }
  }, [isActive, idx, remaining, timerSteps, isRepeat]);

  // timerSteps が変更されたらタイマーをリセットして初期値をセット
  useEffect(() => {
    if (timerSteps.length > 0) {
      setRemaining(timerSteps[0].duration);
      setIdx(0);
      setIsActive(false);
    } else {
      setRemaining(0);
      setIdx(0);
      setIsActive(false);
    }
  }, [timerSteps]);


  // --- 5. アセット保存・編集 ---
  const handleSaveAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const finalImg = formImg.trim() || `https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500&q=80`;

    if (editingAssetId) {
      setAssets(assets.map(a => a.id === editingAssetId ? { ...a, name: formName, duration: formDuration, type: formType, img: finalImg } : a));
      setTimerSteps(timerSteps.map(s => s.id === editingAssetId ? { ...s, name: formName, duration: formDuration, type: formType, img: finalImg } : s));
      setEditingAssetId(null);
    } else {
      const newAsset: StepAsset = {
        id: `asset-${Date.now()}`,
        name: formName,
        duration: formDuration,
        type: formType,
        img: finalImg
      };
      setAssets([...assets, newAsset]);
    }
    setFormName("");
    setFormImg("");
  };

  const startEditAsset = (asset: StepAsset) => {
    setEditingAssetId(asset.id);
    setFormName(asset.name);
    setFormDuration(asset.duration);
    setFormType(asset.type);
    setFormImg(asset.img);
  };

  const handleDeleteAsset = (id: string) => {
    setAssets(assets.filter(a => a.id !== id));
    setTimerSteps(timerSteps.filter(s => s.id !== id));
  };


  // --- 6. ルーティンの保存・読み込み処理 ---
  const handleSaveRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoutineName.trim() || timerSteps.length === 0) return;

    const newRoutine: Routine = {
      id: `routine-${Date.now()}`,
      name: newRoutineName,
      steps: [...timerSteps]
    };

    setRoutines([...routines, newRoutine]);
    setNewRoutineName("");
    alert(`ルーティン「${newRoutine.name}」を保存しました！`);
  };

  const handleLoadRoutine = (routine: Routine) => {
    setTimerSteps(routine.steps);
  };

  const handleDeleteRoutine = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRoutines(routines.filter(r => r.id !== id));
  };


  // --- 7. スタイル装飾用 ---
  const getThemeClass = (type: stepType) => {
    switch (type) {
      case 'workOut': return 'text-red-500 bg-red-50 border-red-200';
      case 'rest': return 'text-green-500 bg-green-50 border-green-200';
      case 'stretch': return 'text-blue-500 bg-blue-50 border-blue-200';
      case 'focus': return 'text-purple-500 bg-purple-50 border-purple-200';
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center relative">
      
      {/* --- ハンバーガーメニューボタン（画面右上に固定） --- */}
      <button 
        onClick={() => setIsMenuOpen(true)}
        className="absolute top-6 right-6 p-3 bg-white rounded-full shadow-md border border-gray-100 text-gray-700 hover:bg-gray-50 active:scale-95 transition-all z-40"
        aria-label="メニューを開く"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* --- メインタイマー画面（常に中央に表示） --- */}
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm text-center border border-gray-100">
        {timerSteps.length > 0 ? (
          <>
            <div className="text-6xl font-black tracking-wider text-gray-800 mb-2 font-mono">
              {formatTime(remaining)}
            </div>

            <div className={`inline-block px-4 py-1.5 rounded-full text-sm font-extrabold tracking-widest uppercase mb-6 border ${getThemeClass(timerSteps[idx]?.type || 'focus')}`}>
              {timerSteps[idx]?.name}
            </div>
            
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-gray-100 shadow-inner mb-6">
              <img src={timerSteps[idx]?.img} alt="" className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded font-bold">
                {idx + 1} / {timerSteps.length}
              </div>
            </div>
          </>
        ) : (
          <div className="py-12 text-gray-400 text-sm">
            <p className="mb-4">組み立てラインにアセットを追加するか、ルーティンをロードしてください。</p>
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="text-xs bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg font-bold border border-indigo-100 hover:bg-indigo-100 transition"
            >
              🛠️ タイマーを設定する
            </button>
          </div>
        )}

        <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl mb-6 border border-gray-200">
          <span className="text-sm font-bold text-gray-600">ルーティンを繰り返す</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={isRepeat} onChange={(e) => setIsRepeat(e.target.checked)} className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
        </div>

        <button 
          onClick={() => setIsActive((a) => !a)}
          disabled={timerSteps.length === 0}
          className={`w-full py-4 rounded-xl font-bold text-lg shadow-md transition-all duration-200 active:scale-98 text-white disabled:opacity-50
            ${isActive ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}
        >
          {isActive ? 'PAUSE' : 'START'}
        </button>
      </div>


      {/* --- ポップアップモーダル（設定・管理メニュー） --- */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-gray-50 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 flex flex-col relative">
            
            {/* モダールのヘッダー部分 */}
            <div className="sticky top-0 bg-white z-10 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-black text-gray-800">🛠️ タイマーカスタマイズ</h2>
              <button 
                onClick={() => setIsMenuOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold p-1 leading-none"
              >
                ✕
              </button>
            </div>

            {/* モダールコンテンツ（元の右側要素） */}
            <div className="p-6 flex flex-col gap-6">
              
              {/* 【上段】ルーティン保存・読み込み */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 保存されているルーティン一覧 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-150 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-800 mb-3">💾 マイ・ルーティン一覧</h3>
                    <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                      {routines.map(routine => (
                        <div 
                          key={routine.id}
                          onClick={() => {
                            handleLoadRoutine(routine);
                            setIsMenuOpen(false); // ロードしたらモーダルを閉じる
                          }}
                          className="flex items-center justify-between p-3 bg-indigo-50/40 hover:bg-indigo-50 border border-indigo-100 hover:border-indigo-300 rounded-xl cursor-pointer transition text-xs"
                        >
                          <span className="font-bold text-gray-700">{routine.name}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-400 font-mono">{routine.steps.length}ステップ</span>
                            <button 
                              onClick={(e) => handleDeleteRoutine(routine.id, e)}
                              className="text-gray-400 hover:text-red-500 font-bold p-1"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {routines.length === 0 && <p className="text-xs text-gray-400 mt-4">保存された自作ルーティンはありません。</p>}
                </div>

                {/* 現在の構成を新規保存 */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-150 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-800 mb-1">✨ 現在の構成をルーティン保存</h3>
                    <p className="text-[11px] text-gray-400 mb-4">ポモドーロやオリジナルHIITとして名前をつけて保存できます。</p>
                    
                    <form onSubmit={handleSaveRoutine} className="flex flex-col gap-3">
                      <input 
                        type="text" 
                        value={newRoutineName} 
                        onChange={(e) => setNewRoutineName(e.target.value)}
                        placeholder="例: ポモドーロ勉強用、朝ヨガ" 
                        required
                        className="p-2.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                      <button 
                        type="submit" 
                        disabled={timerSteps.length === 0}
                        className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-bold text-xs hover:bg-indigo-700 transition disabled:opacity-50"
                      >
                        このセットを保存する
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* 【下段】アセット作成 & 組み立てライン */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 左半分：アセット管理 */}
                <div className="flex flex-col gap-4">
                  
                  {/* アセット作成フォーム */}
                  <form onSubmit={handleSaveAsset} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-150">
                    <h3 className="text-xs font-bold text-gray-800 mb-3">
                      {editingAssetId ? "⚠️ アセットを編集中" : "➕ 新しいアセットを追加"}
                    </h3>
                    <div className="flex flex-col gap-2.5 text-xs">
                      <input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="アセット名 (例: 腕立て、25分集中)" required className="p-2 border rounded-xl" />
                      <div className="grid grid-cols-2 gap-2">
                        <input type="number" min="1" value={formDuration} onChange={(e) => setFormDuration(Number(e.target.value))} placeholder="秒数" className="p-2 border rounded-xl" />
                        <select value={formType} onChange={(e) => setFormType(e.target.value as stepType)} className="p-2 border rounded-xl bg-white">
                          <option value="workOut">ワークアウト</option>
                          <option value="rest">休憩</option>
                          <option value="stretch">ストレッチ</option>
                          <option value="focus">ポモドーロ集中</option>
                        </select>
                      </div>
                      <input type="url" value={formImg} onChange={(e) => setFormImg(e.target.value)} placeholder="画像URL (任意)" className="p-2 border rounded-xl" />
                      <div className="flex gap-2">
                        <button type="submit" className="flex-1 bg-gray-900 text-white py-2 rounded-xl font-bold hover:bg-gray-800">
                          {editingAssetId ? "更新する" : "アセットを作る"}
                        </button>
                        {editingAssetId && (
                          <button type="button" onClick={() => { setEditingAssetId(null); setFormName(""); }} className="bg-gray-200 text-gray-600 px-3 py-2 rounded-xl font-bold">取消</button>
                        )}
                      </div>
                    </div>
                  </form>

                  {/* アセット一覧 */}
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-150">
                    <h3 className="text-xs font-bold text-gray-700 mb-3">アセット一覧（クリックで追加）</h3>
                    <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
                      {assets.map(asset => (
                        <div key={asset.id} className="flex items-center justify-between p-2 bg-gray-50 hover:bg-indigo-50/50 rounded-xl border transition group">
                          <button onClick={() => setTimerSteps([...timerSteps, asset])} className="flex items-center gap-3 flex-1 text-left">
                            <img src={asset.img} alt="" className="w-8 h-8 object-cover rounded-lg border bg-gray-200" />
                            <div>
                              <div className="font-bold text-gray-800 text-xs">{asset.name}</div>
                              <div className="text-[10px] text-gray-400">{formatTime(asset.duration)} / {asset.type}</div>
                            </div>
                          </button>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                            <button onClick={() => startEditAsset(asset)} className="text-[10px] text-indigo-600 hover:bg-indigo-100 p-1 rounded-md">編集</button>
                            <button onClick={() => handleDeleteAsset(asset.id)} className="text-[10px] text-red-500 hover:bg-red-100 p-1 rounded-md">削除</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 右半分：組み立てライン */}
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-150 flex flex-col">
                  <h3 className="text-xs font-bold text-gray-800 mb-1">現在のタイマー構成</h3>
                  <p className="text-[10px] text-gray-400 mb-3">※ 上から順に実行。✕でラインから外します。</p>
                  
                  <div className="flex flex-col gap-2 flex-1 max-h-[380px] overflow-y-auto pr-1">
                    {timerSteps.map((step, index) => (
                      <div 
                        key={index} 
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all bg-gray-50
                          ${index === idx && isActive ? 'ring-2 ring-indigo-500 bg-indigo-50/20' : ''}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="font-mono text-gray-400 w-4 text-center">{index + 1}</div>
                          <img src={step.img} alt="" className="w-8 h-8 object-cover rounded-lg" />
                          <div>
                            <div className="font-bold text-gray-800">{step.name}</div>
                            <div className="text-[10px] text-gray-400">{formatTime(step.duration)}</div>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setTimerSteps(timerSteps.filter((_, i) => i !== index));
                          }} 
                          className="text-gray-400 hover:text-red-500 p-1 text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    {timerSteps.length === 0 && (
                      <div className="py-12 text-center text-gray-400 text-xs">ステップを追加してください。</div>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* モダールのフッター部分 */}
            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-gray-200 flex justify-end">
              <button 
                onClick={() => setIsMenuOpen(false)}
                className="bg-gray-900 text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-gray-800 active:scale-95 transition"
              >
                この構成で完了
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}






// import { useState, useEffect } from "react";

// type stepType = 'workOut' | 'rest' | 'stretch';

// type Step = {
//   name: string;
//   duration: number;
//   type: stepType;
//   img: string;
// };

// const STEPS: Step[] = [
//   { name: 'HIIT', duration: 3, type: 'workOut', img: '/images/hiit.jpg' },
//   { name: 'REST', duration: 2, type: 'rest', img: '/images/rest.jpg' },
//   { name: 'STRETCH', duration: 2, type: 'stretch', img: '/images/stretch.jpg' }
// ];

// export default function Countdown() {
//   const [remaining, setRemaining] = useState(STEPS[0].duration);
//   const [idx, setIdx] = useState(0);
//   const [isActive, setIsActive] = useState(false);

//   useEffect(() => {
//     if (!isActive) return;

//     const id = setInterval(() => {
//       setRemaining(prev => prev - 1);
//     }, 1000);

//     return () => clearInterval(id);
//   }, [isActive]);

//   useEffect(() => {
//     if (remaining === 0 && isActive) {
//       const next = idx + 1;
//       if (next < STEPS.length) {
//         setIdx(next);
//         setRemaining(STEPS[next].duration);
//       } else {
//         setIsActive(false);
//         setRemaining(STEPS[0].duration);
//         setIdx(0);
//       }
//     }
//   }, [isActive, idx, remaining]);

//   // 現在のステップのタイプに応じて、背景色や文字色などのテーマを動的に切り替える
//   const getThemeClass = (type: stepType) => {
//     switch (type) {
//       case 'workOut': return 'text-red-500 bg-red-50';
//       case 'rest': return 'text-green-500 bg-green-50';
//       case 'stretch': return 'text-blue-500 bg-blue-50';
//       default: return 'text-gray-500 bg-gray-50';
//     }
//   };

//   return (
//     <div className="flex flex-col items-center justify-center min-h-screen bg-orange-100 p-6">
//       <div className="bg-orange-300 p-8 rounded-2xl shadow-xl w-full max-w-sm text-center border border-orange-200">
        
//         {/* 現在のフェーズ（タイプによって色が変わるバッジ） */}
//         <div className={`inline-block px-4 py-1.5 rounded-full text-xl font-extrabold tracking-widest uppercase mb-6 ${getThemeClass(STEPS[idx].type)}`}>
//           {STEPS[idx].name}
//         </div>
        
//         {/* タイマーの数字 */}
//         <div className="text-6xl font-black tracking-wider text-white mb-2">
//           {remaining}<span className="text-2xl font-bold text-white ml-1">秒</span>
//         </div>

//         {/* 画像エリア */}
//         <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-gray-100 shadow-inner mb-6">
//           <img 
//             src={STEPS[idx].img} 
//             alt={STEPS[idx].name} 
//             className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" 
//           />
//         </div>

//         {/* コントロールボタン */}
//         <button 
//           onClick={() => setIsActive((a) => !a)}
//           className={`w-full py-4 rounded-xl font-bold text-lg shadow-md transition-all duration-200 active:scale-98 text-white
//             ${isActive 
//               ? 'bg-green-400 hover:bg-green-500 shadow-green-200' 
//               : 'bg-orange-500 hover:bg-orange-600 shadow-orange-200'
//             }`}
//         >
//           {isActive ? 'PAUSE' : 'START'}
//         </button>

//       </div>
//     </div>
//   );
// }