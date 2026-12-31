// 映匣播放器布局 · 弹簧・分页工具｜Spring Drawer · iPhone / iPad
// 抽屉有三个看得见的分页：播放、声字、画面。想去哪页直接点，不用轮流翻。
export const name = "弹簧・分页工具｜Spring Drawer (iPhone/iPad)";
export const author = "Community";
export const version = "4.0";

// ---- 外观：想换颜色先改这里 ----
// ink 进度与主键，base 底板，glass 玻璃（"regular"、"clear"，留空是纯色底），radius 圆角。
const look = { ink: "#ff8d92", base: "#28141a", glass: "clear", radius: 22 };

// ---- 这一套的排法 ----
const arrange = (ui, player, extra) => {
  if (ui.inline) return ui.page();
  const { room, w, key, take, group, plate, play, trio, more, slot, slotRoom, rail } = ui;
  const tab = extra;
  const top = ui.header({ tools: "PictureInPicture" });
  const beside = w >= 700, main = plate(H(4, trio(54, 46, 6), more()), 8, 32);
  const line = H(4, slot(), Spacer(), fade(group([...take("Episodes Channels Next Guide Subtitles", beside ? (room - 230) / 2 - 60 : room - slotRoom - 60), key("FullScreen")])));
  const pages = ["Next Episodes Channels Guide BackToLive SkipIntro SkipBack SkipForward Speed ChangeSource Favorite", "Subtitles Audio Danmaku Unmute", "PictureSize PictureAspect Rotate PictureInPicture AirPlay"];
  const drawer = () => {
    const space = Math.min(beside && !ui.cramped ? room - 104 : room, 460) - 16, each = Math.floor((space - 8 - (ui.cramped ? 96 : 0)) / 3);
    const tabs = ["播放", "声字", "画面"].map((text, i) => Button(Text(text).font(15, "semibold").color(i === tab.value ? look.base : "#ffffff").frame({ width: each, height: 44 }).background(i === tab.value ? look.ink : "#ffffff1f", 14),
      () => tab.set(i), { label: text + (i === tab.value ? "，当前分页" : "分页") }));
    const names = pages[tab.value].split(" ").filter(n => !ui.taken.has(n)), rows = [[]]; let left = space;
    for (const n of names) { const need = ui.idle(n) ? 0 : ui.wide(n) + 6; if (need > left) { rows.push([]); left = space; } rows[rows.length - 1].push(n); left -= need; }
    // 这一页的键已经在外面时说清楚，不给空白页。
    const none = (names.every(ui.idle) || ui.bottom === "none") && Text(ui.bottom === "none" ? "加载中，功能会陆续出现" : "这一组都在外面了").font(14, "medium").color("#ffffffb3").frame({ height: 44 });
    // 矮窗口里抽屉整块接替底部，播放和收起就排在分页两侧。
    const head = ui.cramped ? H(4, ui.holds && play(44), ...tabs, more()) : H(4, ...tabs);
    return plate(V(4, head, ...rows.map(r => r.length && H(6, ...r.map(n => key(n)))), none), 8).animation("spring");
  };
  const box = ui.open.value && !ui.plan && fade(drawer());
  if (beside) return ui.screen({ top, sheet: box, low: V(6, box, ZStack({ align: "bottom" }, line.maxWidth("fill"), fade(main)), ...rail()) });
  return ui.screen({ top, sheet: box, low: V(6, box, fade(main), line, ...rail()) });
};

export default ({ player, state }) => {
  const open = state(false), extra = state(0), taken = new Set();
  arrange(kit(player, open, taken, true), player, extra);   // 第一遍只登记外面放了哪些键
  return arrange(kit(player, open, taken), player, extra);
};

// ---- 共用底座：只负责安全，不决定长相 ----
const PART = { Back, Title, TitleStatus, Status, AirPlay, PictureSize, PictureAspect, Favorite, PictureInPicture, ChangeSource,
  SkipIntro, Audio, Settings, SkipBack, SkipForward, Next, Episodes, Channels, Guide, BackToLive, Unmute, Danmaku, Subtitles,
  Speed, Rotate, FullScreen };
// 工具页的顺序：选片、声音字幕、画面、投放。
const TOOLS = "Next Episodes Channels Guide BackToLive SkipIntro SkipBack SkipForward Unmute Danmaku Subtitles Audio Speed ChangeSource PictureSize PictureAspect Rotate PictureInPicture AirPlay Favorite Settings FullScreen".split(" ");
const H = (spacing, ...views) => HStack({ spacing }, ...views);
const V = (spacing, ...views) => VStack({ spacing }, ...views);
const fade = view => view.hidesWhileScrubbing();
const gapBox = (width, height) => Rectangle().fill("clear").width(width).height(height);

const kit = (player, open, taken, plan) => {
  const { width: w, height: h, inline, upright, bottom, live, classic, lockOnRight, timeBeside } = player;
  const M = inline ? 8 : 16, room = w - 2 * M;
  const short = !inline && h < 460;            // 手机横屏（安全区内约 320–419pt 高）
  const vod = bottom === "timeline" || bottom === "connecting" && !live;
  const holds = player.transport || player.channelSteps || bottom !== "none";
  const used = new Set();   // 这一遍已放的键；`taken` 是第一遍登记的，工具页据此补齐剩下的。
  // 与当前内容无关的键不预留宽度，但仍放进工具页：片源真的提供时就会出现。
  const idle = name => (live ? "Next Episodes SkipIntro Speed" : "Channels Guide").split(" ").includes(name)
    || name === "BackToLive" && bottom !== "replay" || name === "Unmute" && !player.muted || name === "Rotate" && player.pad
    || inline && (name === "Danmaku" || name === "Subtitles");
  const wide = (name, side = 44) => name === "Speed" ? side * 1.4 : /^(Episodes|Channels|Guide|BackToLive)$/.test(name) ? side * 1.22 : side;
  const key = (name, side = 44) => {
    used.add(name); if (plan) taken.add(name);
    const view = PART[name]({ names: false }).size(side).plain();
    // 点播连接中，快退快进还没出现，先留位，接通时其他键不会跳。
    if ((name === "SkipBack" || name === "SkipForward") && bottom === "connecting" && !live) view.keepsPlace();
    return look.icons && name !== "Subtitles" ? view.color(look.icons) : view;   // 字幕开着时是橙色，保留原色
  };
  // 按优先级放进 `space`，放不下的自动进工具页，所以不会有功能消失。
  const take = (names, space, side = 44, spacing = 2) => {
    const picked = [];
    for (const name of names.split(" ")) {
      if (!PART[name] || used.has(name) || idle(name)) continue;
      const need = wide(name, side) + (picked.length ? spacing : 0);
      if (need <= space) { picked.push(key(name, side)); space -= need; }
    }
    return picked;
  };
  const plate = (view, pad = 4, radius = look.radius) => {
    const box = view.padding({ horizontal: pad, vertical: inline ? 0 : Math.min(pad, 4) });
    return classic || !look.glass ? box.background(look.base + (classic ? "a6" : "d1"), radius)
      : box.glass({ style: look.glass, tint: look.base + "a6", radius });
  };
  // 只装播控的底板：点播连接中先不画，免得露出一块空板，位置照留。
  const deck = (view, pad = 4, radius) => vod && !player.transport ? view.padding({ horizontal: pad, vertical: inline ? 0 : Math.min(pad, 4) }) : plate(view, pad, radius);
  const group = (views, pad, radius) => views.length ? plate(H(2, ...views), pad, radius) : null;
  // 播放键加载时留位，不留空底板；`solid` 是实心主键。
  const play = (side = 52, solid = false) => {
    const button = PlayPause().size(side).plain().color(solid ? look.base : look.ink);
    return ZStack(holds && gapBox(side, side), solid ? button.background(look.ink, side / 2) : button);
  };
  const step = player.channelSteps && !player.transport ? 24 : 0;   // 换台加载时，中间要留给原生的加载点
  const trio = (side = 52, wing = 44, spacing = 6, solid = false) => H(spacing + step, key("SkipBack", wing), play(side, solid), key("SkipForward", wing));
  let dotted = false;
  const more = (side = 44) => Button(Icon(open.value ? "xmark" : "ellipsis").size(side * 0.4).color(look.icons || "#ffffff").frame({ width: side, height: side }),
    () => open.toggle(), { label: open.value ? "收起全部工具" : "全部工具" });
  // 一次摊开全部剩余工具，不翻页。
  const panel = (space = room, side = 44, names = TOOLS, lead = [], bare = false) => {
    if (plan) return Object.assign(gapBox(1, 1), { rows: 0 });
    const rows = [[...lead]]; let left = space - 12 - lead.length * (side + 2);
    const rest = names.filter(name => !taken.has(name));
    for (const name of [...rest.filter(n => !idle(n)), "", ...rest.filter(idle)]) {   // 当前多半用不到的另起一排，没有时整排消失
      const need = name ? wide(name, side) + 2 : short ? 0 : Infinity;
      if (need > left) { rows.push([]); left = space - 12; }
      if (name) { rows[rows.length - 1].push(name); left -= need; }
    }
    // 片源支持哪些键脚本看不到，加一句说明，免得剩得少时点开像坏了。
    const list = V(2, !inline && Text("只显示当前片源支持的功能").font(12, "medium").color("#ffffffb3"), ...rows.filter(r => r.length).map(r => H(2, ...r.map(n => typeof n === "string" ? key(n, side) : n))));
    const view = bare ? list : plate(list, 6, 18).animation("spring");
    view.rows = rows.length;
    return view;
  };
  // 原生时间标签画在进度条上方 42pt 处（SeekBarView.layoutSubviews），这里给它留位；直播换成 LIVE。
  const slotWidth = w < 420 ? 126 : 146;
  const slot = () => bottom === "live" ? LiveBadge().size(13) : vod && !timeBeside ? gapBox(slotWidth, 36) : null;
  const slotRoom = bottom === "live" ? 60 : vod && !timeBeside ? slotWidth + 6 : 0;
  const rail = (more = {}) => {
    const bar = SeekBar({ timeRow: false, track: "#ffffff4d", thickness: 4, knob: 14, ...look.bar, ...more })
      .font(w < 420 ? 11 : 13, "semibold").color(look.ink).padding({ top: 4, bottom: inline ? 4 : 8 });
    // 原生可拖范围只有 32pt，外面再包一圈一起拖，合计 44pt。时间旁置时两端是文字，不能包。
    return [!(live && bottom === "connecting") && (timeBeside ? bar : bar.onDrag(player.scrub)), ReplayBar().padding({ bottom: inline ? 4 : 8 })];
  };
  const header = ({ tools = "AirPlay PictureInPicture ChangeSource", title = true, dots = false, side = 44, settings = true } = {}) => {
    const back = Back().size(side), last = [settings && key("Settings", side), dots && (dotted = true, more(side))].filter(Boolean);
    let space = room - side - last.length * side - 20;
    if (!inline && !upright) space -= 104 + (title ? 110 : 0);
    const kept = take("Unmute " + tools, space, side);
    const bar = H(10, back, title && !upright && !inline && Title().font(16, "semibold").minWidth(60), Spacer(),
      !upright && !inline && Status(), group([...kept, ...last]));
    return (title && upright && !inline ? V(6, bar, H(8, Title().font(16, "semibold"), Spacer(), TitleStatus())) : bar).topBar();
  };
  // 顶栏、中间、底部、锁屏和截图。底部整块随拖动让开预览图，进度条除外。
  const cramped = !inline && h < 700;
  const screen = ({ top, mid, low, extra, sheet, shade = [140, 170] }) => {
    // 矮窗口（手机横屏、小竖屏）打开工具时，工具页整块接替底部，带上播放和收起，不去挤锁屏、截图和播控。
    if (open.value && cramped && !plan) {
      low = fade(sheet || panel(room, 44, TOOLS, [holds && play(44), !dotted && more()].filter(Boolean))).padding({ bottom: 4 });
      mid = extra = null;
    }
    return ZStack(
    Shade("top", inline ? 76 : shade[0]), Shade("bottom", inline ? 104 : shade[1]),
    top && fade(top).padding({ horizontal: M, top: inline ? 6 : 12 }).align("top"),
    mid && fade(mid).padding({ horizontal: M + 52 }).align("center"),
    extra,
    low && low.padding({ horizontal: M, bottom: inline ? 2 : 6 }).align("bottom"),
    Lock().size(44).padding({ horizontal: M }).align(lockOnRight ? "trailing" : "leading"),
    SaveFrame().size(44).padding({ horizontal: M }).align(lockOnRight ? "leading" : "trailing"));
  };
  // 手机小横屏（宽不到 700）排不下两排时，用这一条。
  const strip = (names, side = 52, solid = false) => {
    const core = trio(side, 44, 4, solid), tail = [more(), key("FullScreen")];
    return V(4, H(4, slot(), Spacer(), fade(plate(H(2, core, ...take(names, room - slotRoom - side - 88 - 92 - 24), ...tail), 6))), ...rail());
  };
  // 内嵌小窗：所有布局共用同一套可靠排法，只换颜色。
  const page = () => {
    const top = header({ tools: "PictureInPicture ChangeSource AirPlay", title: false }), side = h < 200 ? 40 : 44;
    const spare = h - 50 - (bottom === "replay" ? 60 : 42) - side - 4, middle = Math.min(50, spare);
    const tight = middle < 38;   // 只有最小的内嵌回看会这样：播控并进底排
    const kept = tight ? [] : take("Next Episodes Channels Guide BackToLive Speed PictureSize Favorite", room - slotRoom - 2 * side - 12, side);
    const center = trio(tight ? 40 : middle, tight ? 36 : Math.min(44, middle), tight ? 2 : 16);
    const row = H(4, slot(), tight && fade(center), Spacer(), fade(group([...kept, more(side), key("FullScreen", side)])));
    const sheet = open.value && fade(panel(room, side));
    // 打开工具时整块换成工具页，进度条先让开。
    return screen({ top, low: sheet ? sheet.padding({ bottom: 6 }) : V(0, !tight && fade(center).padding({ bottom: 2 + Math.max(0, (spare - middle) / 2) }), row, ...rail()) });
  };
  return { ...player, w, h, M, room, short, vod, open, plan, holds, cramped, taken, key, take, plate, deck, group, play, trio, more, panel, slot, slotRoom, rail, header, screen, strip, page, step, idle, wide };
};
