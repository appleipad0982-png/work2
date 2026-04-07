// === 雷達找顏色 完整版 ===

let angle = 0;       // 掃描線角度
let targets = [];    // 目標點陣列
let showMsg = false; // 是否顯示「已新增」提示
let msgTimer = 0;    // 提示計時器

// 目標類型定義
let types = [
  { label: "危險", col: [255, 60, 60] },
  { label: "警告", col: [255, 220, 0] },
  { label: "安全", col: [60, 255, 60] }
];

function setup() {
  createCanvas(720, 600);
  textFont("monospace");
  generateTargets(); // 初始生成目標
}

// 隨機生成 9 個目標點
function generateTargets() {
  targets = [];
  for (let i = 0; i < 9; i++) {
    let r = random(30, 185);
    let a = random(TWO_PI);
    let t = types[int(random(3))];
    targets.push({
      x: r * cos(a),
      y: r * sin(a),
      col: t.col,
      label: t.label,
      brightness: 0
    });
  }
}

// 8 方位換算
function getDirection(deg) {
  let dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[int((deg + 22.5) / 45) % 8];
}

// 滑鼠點擊事件
function mousePressed() {
  // 新增目標：點擊雷達圓內
  let rx = mouseX - 300;
  let ry = mouseY - height / 2;
  if (sqrt(rx * rx + ry * ry) < 200) {
    let t = types[int(random(3))];
    targets.push({ x: rx, y: ry,
                   col: t.col, label: t.label, brightness: 255 });
    showMsg = true;
    msgTimer = millis();
    return;
  }
  
  // 清除按鈕
  let bx = 655, by = 500, bw = 130, bh = 36;
  if (mouseX > bx - bw/2 && mouseX < bx + bw/2 &&
      mouseY > by - bh/2 && mouseY < by + bh/2) {
    generateTargets();
  }
}

// 繪製清除按鈕
function drawClearButton() {
  let bx = 655, by = 500, bw = 130, bh = 36;
  let over = mouseX > bx - bw/2 && mouseX < bx + bw/2 &&
             mouseY > by - bh/2 && mouseY < by + bh/2;
  fill(over ? color(255, 80, 80) : color(150, 30, 30));
  stroke(255, 100, 100);
  strokeWeight(1.5);
  rectMode(CENTER);
  rect(bx, by, bw, bh, 6);
  fill(255);
  noStroke();
  textSize(14);
  textAlign(CENTER, CENTER);
  text("清除並重置", bx, by);
  rectMode(CORNER);
}

function draw() {
  // 半透明背景產生殘影效果
  background(10, 20, 10, 35);
  
  // ── 雷達主體（座標原點移至中心）──
  push();
  translate(300, height / 2);
  
  // 雷達網格（半透明）
  stroke(0, 200, 0, 55);
  strokeWeight(1);
  noFill();
  for (let r = 50; r <= 200; r += 50) circle(0, 0, r * 2);
  line(-200, 0, 200, 0);
  line(0, -200, 0, 200);
  let dg = 200 * cos(radians(45));
  line(-dg, -dg, dg, dg);
  line(-dg, dg, dg, -dg);
  
  // 雷達外圓（警報時閃紅）
  let dangerCount = targets.filter(t => t.label === "危險").length;
  let alertMode = dangerCount >= 3;
  if (alertMode) {
    let flash = sin(frameCount * 0.2) > 0;
    stroke(flash ? color(255, 0, 0, 220) : color(255, 60, 60, 80));
    strokeWeight(3);
  } else {
    stroke(0, 255, 0, 160);
    strokeWeight(1.5);
  }
  circle(0, 0, 400);
  
  // 目標點更新與繪製
  let mx = mouseX - 300;
  let my = mouseY - height / 2;
  
  for (let t of targets) {
    // 掃描線掃過時點亮
    let ta = (degrees(atan2(t.y, t.x)) + 360) % 360;
    if (abs((angle % 360) - ta) < 3) t.brightness = 255;
    
    // 繪製目標點
    if (t.brightness > 5) {
      noStroke();
      fill(t.col[0], t.col[1], t.col[2], t.brightness);
      circle(t.x, t.y, 12);
      t.brightness *= 0.97; // 亮度衰退
    }
    
    // Hover 標籤
    if (dist(mx, my, t.x, t.y) < 20 && t.brightness > 5) {
      let ang = int((degrees(atan2(t.y, t.x)) + 360) % 360);
      noStroke();
      fill(0, 0, 0, 160);
      rect(t.x + 10, t.y - 22, 90, 40, 4);
      fill(t.col[0], t.col[1], t.col[2]);
      textSize(13);
      textAlign(LEFT, TOP);
      text(t.label, t.x + 15, t.y - 18);
      fill(180, 255, 180);
      text(ang + "°", t.x + 15, t.y - 3);
    }
  }
  
  // 掃描尾光（發光效果）
  for (let i = 0; i < 40; i++) {
    let a = radians(angle - i * 2.5);
    stroke(0, 255, 80, map(i, 0, 40, 200, 0));
    strokeWeight(map(i, 0, 40, 2, 0.3));
    line(0, 0, 200 * cos(a), 200 * sin(a));
  }
  
  // 掃描線（三層發光疊加）
  stroke(180, 255, 200, 50);
  strokeWeight(7);
  line(0, 0, 200 * cos(radians(angle)), 200 * sin(radians(angle)));
  stroke(0, 255, 100, 150);
  strokeWeight(3);
  line(0, 0, 200 * cos(radians(angle)), 200 * sin(radians(angle)));
  stroke(255, 255, 255, 200);
  strokeWeight(1);
  line(0, 0, 200 * cos(radians(angle)), 200 * sin(radians(angle)));
  
  pop();
  
  // ── HUD 資訊 ──
  let currentAngle = int(angle % 360);
  noStroke();
  fill(0, 200, 0, 200);
  textSize(14);
  textAlign(LEFT, TOP);
  text("掃描角度：" + currentAngle + "°", 10, 10);
  text("方位：" + getDirection(currentAngle), 10, 30);
  
  // ── 右側統計面板 ──
  let counts = { "危險": 0, "警告": 0, "安全": 0 };
  for (let t of targets) counts[t.label]++;
  
  fill(0, 220, 0, 180);
  textSize(16);
  textAlign(LEFT, TOP);
  text("目標統計", 598, 30);
  
  let entries = [
    { label: "危險", col: [255, 60, 60] },
    { label: "警告", col: [255, 220, 0] },
    { label: "安全", col: [60, 255, 60] }
  ];
  for (let i = 0; i < entries.length; i++) {
    let e = entries[i];
    noStroke();
    fill(e.col[0], e.col[1], e.col[2]);
    circle(610, 85 + i * 42, 12);
    fill(200, 255, 200);
    textSize(15);
    textAlign(LEFT, CENTER);
    text(e.label + "：" + counts[e.label], 622, 85 + i * 42);
  }
  
  // 總目標數
  fill(0, 200, 0, 150);
  textSize(13);
  textAlign(LEFT, TOP);
  text("總計：" + targets.length + " 個", 598, 180);
  
  // 清除按鈕
  drawClearButton();
  
  // 警報文字
  if (alertMode) {
    let flash = sin(frameCount * 0.2) > 0;
    fill(flash ? color(255, 50, 50, 230) : color(255, 150, 150, 120));
    noStroke();
    textSize(20);
    textAlign(CENTER, TOP);
    text("⚠ 警報！危險目標 ≥ 3", width / 2, 12);
  }
  
  // 新增目標提示（1 秒）
  if (showMsg && millis() - msgTimer < 1000) {
    fill(255, 255, 100, 200);
    textSize(16);
    textAlign(CENTER, TOP);
    text("✅ 已新增目標", 300, 55);
  } else {
    showMsg = false;
  }
  
  angle += 1.5; // 旋轉速度
}