# QuickMark 多語系介面穩定性與 i18n-ally 解析優化技術規格書
(i18n Layout Stability & Ally Optimization Spec)

> **優先級**：P1 (UI/UX 穩定性與工程體驗核心改善)  
> **狀態**：已完成 (Completed & Production Ready)  
> **建立日期**：2026-09-16  
> **關聯檔案**：
> - `components/layout/Header.tsx`
> - `app/globals.css`
> - `messages/zh-tw.json` & `messages/en.json`
> - `.vscode/settings.json`

---

## 🎯 一、 背景與解決的核心痛點

在導入 `next-intl` 多語系系統後，開發團隊與使用者在日常操作與編輯器開發中遇到了四個不同層次的 UI/UX 與工程痛點：

1. **開發工具層面**：VS Code 的 `i18n-ally` 擴充套件在同元件多個 `useTranslations` 時出現 **Scope 污染**，誤判文案路徑並顯示缺失（Key Missing）。
2. **文字排版層面**：切換按鈕在英文語系時，「繁中」兩個字元發生**垂直折行（上下堆疊）**。
3. **介面排列層面**：切換語系時，各功能按鈕因中英文長度不同，導致整個頂部導覽列由右至左產生高達 60~70px 的**水平劇烈位移**，中央搜尋框跟著劇烈縮放。
4. **系統與渲染層面**：在 Windows 作業系統中點擊切換語系時，Header 左側會瞬間**先向右 Padding 推擠抖動**，隨後才完成語系載入。

---

## 🔍 二、 問題深度剖析與解決方案

### 📌 痛點 1：i18n-ally 命名空間覆蓋 (Namespace Scope Pollution)

#### 【現象】
在編輯器中游標停留在 `t("zhTw")` 時，提示：
```text
zh: 文案路徑 "Sort.zhTw" 不存在 (i18n-ally-key-missing)
🇿🇭-🇹🇼   -  💬 ✏️
🇪🇳       -  💬 🌏 ✏️
```
即使右下角切換為 ZH-TW 依然顯示破折號 `-`（缺失）。

#### 【成因】
- `i18n-ally` 解析 `next-intl` 時採用正規表達式掃描檔案中的 `useTranslations("...")`。
- 當元件同時宣告：
  ```tsx
  const t = useTranslations("Common");
  const tView = useTranslations("ViewModes");
  const tSort = useTranslations("Sort"); // 👈 最後掃描到的 namespace 為 "Sort"
  ```
  套件將檔案後續所有 `t(...)` 呼叫的 Scope 均覆蓋為 `"Sort"`，導致 `t("zhTw")` 被解析為不存在的 `"Sort.zhTw"`。

#### 【解決方案：全面遷移至點號命名法 (Dot-notation)】
1. `Header.tsx` 統一使用根層級呼叫：
   ```tsx
   const t = useTranslations();
   ```
2. 元件內所有文案全面加上完整路徑：
   - `t("Common.title")`、`t("Common.badge")`
   - `t("Common.enShort")`、`t("Common.zhTwShort")`
   - `t("ViewModes.rich")`、`t("Sort.newest")`
3. 優化 `.vscode/settings.json`：
   ```json
   {
     "i18n-ally.localesPaths": ["messages"],
     "i18n-ally.sourceLanguage": "zh-tw",
     "i18n-ally.keystyle": "nested"
   }
   ```
* **效果**：i18n-ally 100% 精準識別，IDE 自動補全提示所有巢狀命名空間，預設語系文案完整回顯。

---

### 📌 痛點 2：中文字元寬度不足引發垂直折行 (CJK Word-Break)

#### 【現象】
在切換至英文版時，語系切換按鈕內的「繁中」顯示為上下排列（`繁` 在上、`中` 在下）。

#### 【成因】
- 原按鈕設定 `w-14`（56px），扣除左右邊距 `px-2`（16px）、地球圖標（14px）、間距 `gap-1.5`（6px）及邊框，內部文字可用寬度不足 20px。
- 英文字母 `EN` 因無空白預設不折行；但 CJK 中文字元在寬度低於單行最小門檻（2 個中文字 ~24px）且未設置強制單行時，瀏覽器會將「中」折行至第二行。

#### 【解決方案】
```tsx
<button className="flex h-9 w-16 items-center justify-center gap-1 ...">
  <Globe className="h-3.5 w-3.5 shrink-0 stroke-[1.8]" />
  <span className="font-mono text-[11px] font-semibold whitespace-nowrap">
    {locale === "zh-tw" ? t("Common.enShort") : t("Common.zhTwShort")}
  </span>
</button>
```
* 加入 `whitespace-nowrap` 嚴禁折行。
* 按鈕寬度擴展為 `w-16`（64px），地球圖標加上 `shrink-0`，確保中英文均保持舒適水平排列。

---

### 📌 痛點 3：中英文文字長度差異造成的版面跳動 (Horizontal Layout Shift)

#### 【現象】
切換語系時，右側按鈕整批向左或向右位移 60~70px，中央搜尋框被反覆擠壓伸縮。

#### 【成因】
Flexbox 右對齊容器中，各功能按鈕寬度由內部文字長度決定：
- 中文版：「標籤管理」（4字）+「備份 / 還原」（7字元）+「最新建立」（4字）
- 英文版：「Tags」（4字母）+「Backup」（6字母）+「Newest」（6字母）
右側累積的長度落差高達 60~70px，導致每個按鈕的 X 軸座標在切換瞬間產生階梯式位移，中央 `flex-1` 搜尋框隨之劇烈變形。

#### 【解決方案：全元件鏡像寬度鎖定 (Zero Layout Shift)】
1. **排序選單 `<select>` 鎖定寬度**：
   - 設定 `w-[132px]`，無論中文「最新建立」或英文「Newest」，寬度恆定為 132px。
2. **標籤管理與備份還原按鈕鎖定寬度**：
   - 繁人文案精簡對齊為 4 字：「標籤管理」、「備份還原」。
   - 英文文案為「Tags」、「Backup」。
   - 兩顆按鈕皆強制給予 `w-[94px] justify-center`。
3. **深淺主題按鈕鎖定寬度**：
   - 給予 `w-[68px] justify-center`，文字區塊設 `w-7 text-center`。
4. **Logo 徽章鎖定寬度**：
   - 品牌名固定為 `QuickMark`，徽章加上 `inline-flex w-10 justify-center`（40px），「快標」與「Mark」完全等寬。

| 元件名稱 | 原寬度狀態 | 優化後固定規格 | 中文寬度 | 英文寬度 | 差值 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **品牌徽章** | 隨字數彈性變動 | `w-10 justify-center` | 40px | 40px | **0px** |
| **語系切換鈕** | `w-14` (文字折行) | `w-16 justify-center` | 64px | 64px | **0px** |
| **主題切換鈕** | 隨中英文字伸縮 | `w-[68px] justify-center` | 68px | 68px | **0px** |
| **排序下拉選單** | 隨選項長度伸縮 | `w-[132px]` | 132px | 132px | **0px** |
| **標籤管理鈕** | 隨字數彈性變動 | `w-[94px] justify-center` | 94px | 94px | **0px** |
| **備份還原鈕** | 隨字數彈性變動 | `w-[94px] justify-center` | 94px | 94px | **0px** |
| **搜尋列 (中央)** | 被兩側動態推擠 | `max-w-md min-w-[160px] flex-1` | 兩側恆定 | 兩側恆定 | **0px** |

---

### 📌 痛點 4：Windows 客戶端換頁滾動條閃爍 (Scrollbar Gutter Shift during CSR)

#### 【現象】
在 Windows 系統下點擊語系切換時，畫面最左側邊緣會先「往右彈跳約 8~9px」，隨後再彈回原位。

#### 【成因】
1. **作業系統機制差異**：
   - macOS 預設為懸浮式無寬度滾動條（Overlay Scrollbar，寬度 0px）。
   - Windows 系統擁有固定佔位約 **15~17px 的實體垂直滾動條**。
2. **Next.js CSR 換頁過渡態**：
   - 點擊切換時，Next.js App Router 卸載舊路由並準備新路由。
   - 在極短暫的過渡期間，頁面內容高度重置，**滾動條瞬間消失**。
   - 視窗可用寬度突然增加 17px，Header 的 `max-w-7xl mx-auto` 置中計算向右平移了 `17px / 2 = 8.5px`。
   - 新頁面渲染完成後，內容再次超出視窗，滾動條重現，Header 又被拉回左邊 8.5px。

#### 【雙重防護解法】

##### 1. CSS 標準規範：`scrollbar-gutter: stable` (`app/globals.css`)
```css
html {
  scrollbar-gutter: stable;
}
```
* **原理**：強制瀏覽器在任何時候（無論內容是否溢出、無論路由切換中間態）皆固定保留滾動條專屬軌道。視窗寬度永遠不會改變，從根本上抹平 17px 的視窗伸縮。

##### 2. React 18/19 平滑過渡：`useTransition` (`Header.tsx`)
```tsx
const [, startTransition] = React.useTransition();

function handleToggleLanguage() {
  const nextLocale = locale === "zh-tw" ? "en" : "zh-tw";
  startTransition(() => {
    router.replace(pathname, { locale: nextLocale });
  });
}
```
* **原理**：指示 React 在新語系非同步渲染完成前，**保持當前畫面 DOM 結構與高度完整駐留**，杜絕頁面空白坍塌造成的版面閃爍。

---

## 🏆 三、 驗證成果

1. **編輯器體驗**：
   - `i18n-ally` 行內文案正確顯示預設語系（繁體中文），無任何找不到鍵值之紅字警示。
   - VS Code IntelliSense 支援完整路徑（`Common.*`、`Sort.*`）自動補全。
2. **視覺平穩度 (Zero CLS)**：
   - 於 Windows 瀏覽器中反覆點擊切換 `zh-tw` 與 `en`，全站頂部導覽列按鈕、圖標、選單與搜尋框均「像素級釘死」，無任何推擠、折行或向右位移抖動。
