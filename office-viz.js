
(function () {
  window.__officeVizFactory = function (deps) {
    
    
    var getData = deps.getData;
    var displayName = deps.displayName, displayRole = deps.displayRole;
    var sanitizeInternalPath = deps.sanitizeInternalPath;
  
  var P = { bg: '', fg: '', muted: '', card: '', border: '', stateBlue: '', stateYellow: '', danger: '' };
  function readPalette() {
    
    var cs = getComputedStyle(document.documentElement);
    P.bg = cs.getPropertyValue('--bg').trim();
    P.fg = cs.getPropertyValue('--fg').trim();
    P.muted = cs.getPropertyValue('--muted').trim();
    P.card = cs.getPropertyValue('--card').trim();
    P.border = cs.getPropertyValue('--border').trim();
    
    P.stateBlue = cs.getPropertyValue('--state-blue').trim();
    P.stateYellow = cs.getPropertyValue('--state-yellow').trim();
    P.danger = cs.getPropertyValue('--danger').trim();
  }
  function hexA(hex, a) {   
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  readPalette();

  
  var canvas = document.getElementById('office');
  var ctx = canvas.getContext('2d');
  var CW = canvas.width, CH = canvas.height;
  var BASE = 'img/';

  var floorImg = new Image(); floorImg.src = BASE + 'floor.png';
  var loungeImg = new Image(); loungeImg.src = BASE + 'lounge.png';
  var meetingImg = new Image(); meetingImg.src = BASE + 'meeting.png';
  var deskImgs = [new Image(), new Image(), new Image()];
  deskImgs[0].src = BASE + 'desk-1.png'; deskImgs[1].src = BASE + 'desk-2.png'; deskImgs[2].src = BASE + 'desk-3.png';
  var avatars = {};
  var failedAvatars = {};   

  
  var LOUNGE = { x: 0, y: 0, w: 462, h: 220 };
  var WALL_H = 70;           
  var MEETING = { x: 718, y: 0, w: 560, h: 251 };  
  var DW = 140, DH = 117;   
  var ZZ_W = 117, ZZ_H = 140; 

  
  
  
  
  
  
  
  var SLOT_GEOM = [
    { desk: { x: 118, y: 395, v: 1 }, work: { ax: 142.5, ay: 463.8 } },  
    { desk: { x: 375, y: 338, f: 1 }, work: { ax: 445, ay: 367.94 } },   
    { desk: { x: 515, y: 338, f: 1 }, work: { ax: 585, ay: 367.94 } },
    { desk: { x: 655, y: 338, f: 1 }, work: { ax: 725, ay: 367.94 } },
    { desk: { x: 795, y: 338, f: 1 }, work: { ax: 865, ay: 367.94 } },
    { desk: { x: 935, y: 338, f: 1 }, work: { ax: 1005, ay: 367.94 } },
    { desk: { x: 375, y: 475 },       work: { ax: 445, ay: 557.94 } },   
    { desk: { x: 515, y: 475 },       work: { ax: 585, ay: 557.94 } },
    { desk: { x: 655, y: 475 },       work: { ax: 725, ay: 557.94 } },
    { desk: { x: 795, y: 475 },       work: { ax: 865, ay: 557.94 } },
    { desk: { x: 935, y: 475 },       work: { ax: 1005, ay: 557.94 } },
  ];
  
  var SLOT_CAP = SLOT_GEOM.length;
  
  
  
  var SELF_SLOT_INDEX = [0, 2, 5, 7, 9, 6, 8, 4, 3, 1, 10];

  
  
  
  
  var ROSTER = {};        
  var ROSTER_ORDER = [];  
  function ensureRoster() {
    ROSTER = {}; ROSTER_ORDER = [];
    if (getData() && Array.isArray(getData().members)) {
      getData().members.forEach(function (m, i) {
        if (!m || !m.id) return;
        ROSTER[m.id] = {
          name: m.name || m.id, role: m.role || '', name_en: m.name_en || '',
          avatar: m.avatar || '', slotIdx: i
        };
        ROSTER_ORDER.push(m.id);
      });
    }
  }
  
  
  
  function memberList() { return ROSTER_ORDER.length ? ROSTER_ORDER : []; }
  
  
  
  
  function slotIndexFor(i) {
    return window.__CUSTOMER ? i : (SELF_SLOT_INDEX[i] !== undefined ? SELF_SLOT_INDEX[i] : i);
  }
  function activeDeskIds() {
    if (!ROSTER_ORDER.length) return window.__CUSTOMER ? [] : null;
    var out = [];
    for (var i = 0; i < ROSTER_ORDER.length && i < SLOT_CAP; i++) {
      var gi = slotIndexFor(i);
      if (out.indexOf(gi) < 0) out.push(gi);
    }
    return out;   
  }
  
  var BUBBLE_ROLE_SHORT = {
    'CEO/主控': 'CEO', '开发/产品': '开发', '营销/内容': '营销', '竞品情报': '竞品',
    '测试/验收': '测试', 'UI/UX 设计': 'UI/UX设计', '核心开发/系统工程师': '核心开发'
  };
  function memberInfo(id) {
    var r = ROSTER[id];
    if (!r) return null;
    var role = r.role || '';
    return { name: r.name, name_en: r.name_en, role: BUBBLE_ROLE_SHORT[role] || role };
  }
  
  
  var AVATAR_COLORS = ['#5b8def', '#34a36b', '#c084fc', '#e2725b', '#f59e0b', '#14b8a6', '#ef6a8a', '#64748b'];
  function avatarColor(id) {
    var h = 0, s = String(id || '');
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return AVATAR_COLORS[h % AVATAR_COLORS.length];
  }
  function isCeoId(id) { return /^ceo$/i.test(String(id || '')); }
  function drawAvatarPlaceholder(ctx, x, y, r, id, info) {
    ctx.fillStyle = avatarColor(id);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    if (isCeoId(id) || ((info && info.role) || '').indexOf('CEO') >= 0) {
      
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = Math.max(1.4, r * 0.07); ctx.lineCap = 'round';
      var R = r * 0.52;
      for (var k = 0; k < 6; k++) {
        var a = -Math.PI / 2 + k * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(x, y, R * 0.3, 0, Math.PI * 2); ctx.fill();
      for (var k2 = 0; k2 < 6; k2++) {
        var a2 = -Math.PI / 2 + k2 * Math.PI / 3;
        ctx.beginPath(); ctx.arc(x + Math.cos(a2) * R, y + Math.sin(a2) * R, R * 0.16, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      var nm = ((info && (info.name_en || info.name)) || id || '?').trim();
      var ch = nm.charAt(0);
      ctx.font = '600 ' + Math.round(r * 1.02) + 'px system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ch.toUpperCase(), x, y + 1);
    }
  }
  
  function workingPos(id) {
    var r = ROSTER[id];
    if (r) {
      var gi = slotIndexFor(Math.min(r.slotIdx, SLOT_CAP - 1));
      var g = SLOT_GEOM[gi];
      return (g && g.work) || null;
    }
    return null;   
  }
  
  
  function ceoId() { return ROSTER_ORDER.length ? ROSTER_ORDER[0] : null; }   

  
  
  
  
  var DEBUG_STATE = null;   
  try { DEBUG_STATE = new URLSearchParams(location.search).get('state'); } catch (e) {}
  function resolveState(m) {
    if (m && m.state) {
      var s = String(m.state);
      if (s === 'idle') return 'idle';
      return 'working';   
    }
    if (m && m.status === 'active') {
      return (m.action === 'meet') ? 'meeting' : 'working';   
    }
    return 'idle';   
  }
  
  function memberState(id) {
    if (!getData() || !Array.isArray(getData().members)) return 'idle';
    for (var i = 0; i < getData().members.length; i++) {
      if (getData().members[i].id === id) {
        var m = getData().members[i];
        if (m.state) return String(m.state);
        return (m.status === 'active') ? 'working' : 'idle';
      }
    }
    return 'idle';
  }
  
  
  
  function stateColor(st) {
    if (st === 'searching' || st === 'writing') return P.stateBlue || '#2563eb';
    if (st === 'awaiting') return P.stateYellow || '#d97706';
    if (st === 'suspended') return '#ea580c';   
    if (st === 'blocked') return P.danger || '#dc2626';
    if (st === 'idle') return '#9ca3af';
    return '#16a34a';   
  }
  
  
  var STATE_DETAIL_PREFIX = {
    '正在写代码': 'stateCoding', '正在写作': 'stateWriting', '监控中': 'stateMonitoring',
    '测试中': 'stateTesting', '客服处理中': 'stateSupport', '财务处理中': 'stateFinance',
    '运维中': 'stateOps', '执行中': 'stateExecuting', '等待审批': 'stateAwaiting',
    '阻塞中': 'stateBlocked', '任务挂起': 'stateSuspended'
  };
  function stateDetailText(m) {
    if (!m || !m.state_detail) return '';
    var d = String(m.state_detail);
    var i = d.indexOf('：');
    var prefix = (i > 0) ? d.slice(0, i) : d;
    var title = (i > 0) ? d.slice(i + 1) : '';
    var key = STATE_DETAIL_PREFIX[prefix];
    return d;   
  }
  
  function memberByDisplayName(name) {
    if (!getData() || !Array.isArray(getData().members)) return null;
    for (var i = 0; i < getData().members.length; i++) {
      var m = getData().members[i];
      if (m.name === name || m.name_en === name) return m;
    }
    return null;
  }
  function stateOf(id) {
    if (DEBUG_STATE) return DEBUG_STATE;   
    if (!getData()) return 'working';
    
    
    
    
    var mt = getData().meeting;
    if (mt && mt.active === true && Array.isArray(mt.attendees) && mt.attendees.indexOf(id) >= 0) {
      return 'meeting';
    }
    var m = getData().members && getData().members.find(function (x) { return x.id === id; });
    return resolveState(m);
  }
  
  
  
  var LOUNGE_SEATS = [
    { id: 'lounge-s1', ax: 153, ay: 95 },   
    { id: 'lounge-s2', ax: 213, ay: 95 },   
    { id: 'lounge-s3', ax: 110, ay: 162 },  
    { id: 'lounge-s4', ax: 270, ay: 162 },  
  ];
  var idleSeatAssign = {};   
  function computeSeats() {
    idleSeatAssign = {};
    var seatIdx = 0;
    memberList().forEach(function (id) {
      
      
      if (id === ceoId()) return;
      if (stateOf(id) !== 'idle') return;
      if (seatIdx < LOUNGE_SEATS.length) idleSeatAssign[id] = LOUNGE_SEATS[seatIdx++];
    });
  }
  
  
  
  
  
  
  
  
  
  
  
  
  
  var MT_S0 = 462 / 1262;                 
  var MT_P1_X = 0, MT_P1_W = 487;         
  var MT_P2_X = 487, MT_P2_W = 203;       
  var MT_P3_X = 690, MT_P3_W = 416;       
  var MT_P3B_X = 895, MT_P3B_W = 211;     
  var meetingScale = MT_S0;               
  var meetingSeatAssign = {};   
  var meetingSeats = [];        
  var NO_MEETING_IDS = [];      
  
  
  
  
  
  
  
  
  function buildMeetingSeats() {
    var n = memberList().length;                 
    var x = (n % 2 === 1) ? n : (n + 1);                       
    var m = (x - 1) / 2;                                       
    var seats = [];
    seats.push({ ax: 809, ay: 152 });                          
    var base = (meetingScale >= MT_S0 - 1e-6);                 
    for (var i = 0; i < m; i++) {                              
      var ax = base ? (874 + i * 75) : Math.round(718 + (428 + i * 203) * meetingScale);
      seats.push({ ax: ax, ay: 86 });                          
      seats.push({ ax: ax, ay: 217 });                         
    }
    return seats;                                              
  }
  
  
  function meetingP2Count() {
    var n = memberList().length;
    var x = (n % 2 === 1) ? n : (n + 1);
    var m = (x - 1) / 2;
    return m - 2;
  }
  
  
  
  
  function meetingScaleFor() {
    var p2c = meetingP2Count();
    var n = memberList().length;
    var x = (n % 2 === 1) ? n : (n + 1);
    var m = (x - 1) / 2;
    var p3w = MT_P3_W;                                   
    var totalW = MT_P1_W + p2c * MT_P2_W + p3w;
    var segs = p2c + 2;                                        
    var availW = MEETING.w - (Math.ceil(segs / 2) + 2);        
    return Math.min(MT_S0, availW / totalW);
  }
  function computeMeetingSeats() {
    meetingSeatAssign = {};
    var seats = meetingSeats = buildMeetingSeats();   
    
    
    
    var seatIdx = 1;
    var cid = ceoId();
    if (NO_MEETING_IDS.indexOf(cid) < 0 && stateOf(cid) === 'meeting') {
      meetingSeatAssign[cid] = seats[0];
    }
    memberList().forEach(function (id) {
      if (id === cid) return;                 
      if (NO_MEETING_IDS.indexOf(id) >= 0) return;
      if (stateOf(id) !== 'meeting') return;
      if (seatIdx < seats.length) meetingSeatAssign[id] = seats[seatIdx++];
    });
  }
  
  
  function drawSeatCircles() {
    for (var i = 0; i < meetingSeats.length; i++) {
      var s = meetingSeats[i];
      ctx.beginPath();
      ctx.arc(s.ax, s.ay, 15, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  
  function memberPos(id) {
    var s = stateOf(id);
    if (s === 'idle') {
      var seat = idleSeatAssign[id];
      return seat ? { ax: seat.ax, ay: seat.ay } : workingPos(id);   
    }
    if (s === 'meeting') {
      var mseat = meetingSeatAssign[id];
      return mseat ? { ax: mseat.ax, ay: mseat.ay } : workingPos(id);   
    }
    
    return workingPos(id);
  }

  
  
  
  
  
  var AISLE_Y = 290;     
  var BOT_Y = 640;       
  var RIGHT_X = 1100;    
  var LEFT_X = 305;      
  var TBL_TOP = 100;     
  
  
  function meetingRightX() {
    var p2c = meetingP2Count();
    var n = memberList().length;
    var x = (n % 2 === 1) ? n : (n + 1);
    var m = (x - 1) / 2;
    var p3x = MT_P3_X;                                           
    var p3Start = MEETING.x + Math.round((MT_P1_W + p2c * MT_P2_W) * meetingScale);
    var tableRight = p3Start + Math.round((970 - p3x) * meetingScale);   
    return Math.max(RIGHT_X, Math.round(tableRight) + 24);
  }
  var MOVE_SPEED = 0.6;  
  function zoneOf(p) {
    if (p.y <= 251 && p.x >= 718) return 'meeting';
    if (p.y <= 220 && p.x < 462) return 'lounge';
    return 'desk';
  }
  
  function pathTo(from, to) {
    var fz = zoneOf(from), tz = zoneOf(to);
    if (fz === tz) return [{ x: to.x, y: to.y }];          
    var pts = [];
    var wy = to.y < 455 ? AISLE_Y : BOT_Y;                 
    var isHead = to.y >= 110 && to.y <= 195 && to.x < 824;  
    if (fz === 'desk') {
      var sy = from.y < 455 ? AISLE_Y : BOT_Y;             
      if (tz === 'meeting') {
        pts.push({ x: from.x, y: sy }, { x: meetingRightX(), y: sy }, { x: meetingRightX(), y: to.y });
        if (isHead) {                                      
          pts[2] = { x: meetingRightX(), y: TBL_TOP };
          pts.push({ x: 790, y: TBL_TOP }, { x: 790, y: to.y });
        }
        pts.push({ x: to.x, y: to.y });
      } else {                                             
        pts.push({ x: from.x, y: sy }, { x: LEFT_X, y: sy }, { x: LEFT_X, y: to.y }, { x: to.x, y: to.y });
      }
    } else if (fz === 'meeting') {
      if (tz === 'desk') {
        if (from.y >= 110 && from.y <= 195) {              
          pts.push({ x: from.x, y: AISLE_Y }, { x: meetingRightX(), y: AISLE_Y });
        } else {                                           
          pts.push({ x: meetingRightX(), y: from.y });
        }
        pts.push({ x: meetingRightX(), y: wy }, { x: to.x, y: wy }, { x: to.x, y: to.y });
      } else {                                             
        if (from.y >= 110 && from.y <= 195) {
          pts.push({ x: from.x, y: AISLE_Y });             
        } else {
          pts.push({ x: 790, y: from.y }, { x: 790, y: AISLE_Y });  
        }
        pts.push({ x: LEFT_X, y: AISLE_Y }, { x: LEFT_X, y: to.y }, { x: to.x, y: to.y });
      }
    } else {                                               
      if (tz === 'meeting') {
        pts.push({ x: from.x, y: AISLE_Y }, { x: meetingRightX(), y: AISLE_Y }, { x: meetingRightX(), y: to.y });
        if (isHead) {
          pts[2] = { x: meetingRightX(), y: TBL_TOP };
          pts.push({ x: 790, y: TBL_TOP }, { x: 790, y: to.y });
        }
        pts.push({ x: to.x, y: to.y });
      } else {                                             
        if (to.y >= 455) {                                 
          pts.push({ x: from.x, y: AISLE_Y }, { x: LEFT_X, y: AISLE_Y }, { x: LEFT_X, y: BOT_Y }, { x: to.x, y: BOT_Y }, { x: to.x, y: to.y });
        } else {
          pts.push({ x: from.x, y: AISLE_Y }, { x: to.x, y: AISLE_Y }, { x: to.x, y: to.y });
        }
      }
    }
    return pts;
  }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  var anims = {};                                          
  function ensureAnim(id, t) {
    if (!anims[id]) {
      anims[id] = { cur: { x: t.x, y: t.y }, target: { x: t.x, y: t.y }, pts: [], seg: 0, segStart: null, t0: 0, durs: [], moving: false };
    }
  }
  
  function planAnim(id, to) {
    var a = anims[id]; if (!a) return;
    var pts = pathTo({ x: a.cur.x, y: a.cur.y }, to);
    var lens = [], total = 0;
    for (var i = 0; i < pts.length; i++) {
      var d = i === 0 ? Math.hypot(pts[0].x - a.cur.x, pts[0].y - a.cur.y) : Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      lens.push(d); total += d;
    }
    var dur = Math.max(500, Math.min(1500, total / MOVE_SPEED));   
    a.durs = lens.map(function (d) { return total > 0 ? dur * d / total : 0; });
    a.pts = pts; a.seg = 0; a.t0 = performance.now(); a.moving = true;
    a.segStart = { x: a.cur.x, y: a.cur.y };
    a.target = { x: to.x, y: to.y };
  }
  
  function tickAnim(id, now) {
    var a = anims[id]; if (!a || !a.moving) return;
    var el = now - a.t0, d = a.durs[a.seg], end = a.pts[a.seg];
    if (d <= 0) {
      a.seg++; a.t0 = now; a.segStart = { x: a.cur.x, y: a.cur.y };
      if (a.seg >= a.pts.length) { a.moving = false; a.cur.x = a.target.x; a.cur.y = a.target.y; }
      return;
    }
    var t = Math.min(el / d, 1), e = easeInOutCubic(t);
    a.cur.x = a.segStart.x + (end.x - a.segStart.x) * e;
    a.cur.y = a.segStart.y + (end.y - a.segStart.y) * e;
    if (t >= 1) {
      a.seg++;
      if (a.seg >= a.pts.length) { a.moving = false; a.cur.x = a.target.x; a.cur.y = a.target.y; }
      else { a.segStart = { x: end.x, y: end.y }; a.t0 = now; }
    }
  }

  function drawImgFit(img, x, y, w, h) {
    if (!img || !img.complete || !img.naturalWidth) return;
    ctx.drawImage(img, x, y, w, h);
  }
  
  
  
  
  
  function drawMeetingTable() {
    if (!meetingImg.complete || !meetingImg.naturalWidth) {
      
      
      
      var s = meetingScale, p2c = meetingP2Count();
      var n = memberList().length;
      var xseats = (n % 2 === 1) ? n : (n + 1);
      var m = (xseats - 1) / 2;
      var p3w = (m % 2 === 0) ? MT_P3_W : MT_P3B_W;
      var tW = Math.round((MT_P1_W + p2c * MT_P2_W + p3w) * s);   
      var tX = MEETING.x;                                          
      var tMaxW = (MEETING.x + MEETING.w) - tX - 4;                
      if (tW > tMaxW) tW = tMaxW;
      roundRect(tX, 110, tW, 85, 12);
      ctx.fillStyle = hexA(P.card, 0.85);
      ctx.fill();
      ctx.strokeStyle = hexA(P.border, 0.6);
      ctx.lineWidth = 2;
      ctx.stroke();
      drawSeatCircles();
      return;
    }
    var s = meetingScale, p2c = meetingP2Count();
    var ih = meetingImg.naturalHeight, dh = MEETING.h;
    var n = memberList().length;
    var xseats = (n % 2 === 1) ? n : (n + 1);
    var m = (xseats - 1) / 2;
    
    
    
    
    
    
    
    var p3x = MT_P3_X, p3w = MT_P3_W;                          
    var x = MEETING.x;
    ctx.drawImage(meetingImg, MT_P1_X, 0, MT_P1_W, ih, x, MEETING.y, Math.round(MT_P1_W * s), dh);
    x += Math.round(MT_P1_W * s);
    
    var uw = Math.round(MT_P2_W * s);
    for (var i = 0; i < p2c; i++) {
      ctx.drawImage(meetingImg, MT_P2_X, 0, MT_P2_W, ih, x, MEETING.y, uw, dh);
      x += uw;
    }
    
    ctx.drawImage(meetingImg, p3x, 0, p3w, ih, x, MEETING.y, Math.round(p3w * s), dh);
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  
  
  
  function drawMeetingTopic() {
    var mt = getData() && getData().meeting;
    if (!mt || mt.active !== true || !mt.context || !mt.context.topic) return;
    var t = String(mt.context.topic);
    if (!t) return;
    ctx.font = '12px sans-serif';
    var tw = ctx.measureText(t).width;
    var padX = 10, h = 24, x = MEETING.x + 8, y = 52;
    var w = Math.min(tw + padX * 2, MEETING.x + MEETING.w - 8 - x);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    ctx.fillStyle = dark ? hexA(P.card, 0.92) : hexA(P.card, 0.94);
    ctx.strokeStyle = P.border;
    ctx.lineWidth = 1;
    roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.fg;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(t, x + padX, y + h / 2, w - padX * 2);
  }

  function draw() {
    var now = performance.now();
    ctx.clearRect(0, 0, CW, CH);
    
    meetingScale = meetingScaleFor();

    
    if (floorImg.complete && floorImg.naturalWidth) {
      var pat = ctx.createPattern(floorImg, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, CW, CH);
    } else {
      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, CW, CH);
    }

    
    ctx.fillStyle = P.border;
    ctx.fillRect(0, 0, CW, WALL_H);

    
    if (loungeImg.complete && loungeImg.naturalWidth) {
      var LS = 0.6;                                  
      var s = LOUNGE.w / loungeImg.naturalWidth * LS;
      ctx.drawImage(loungeImg, WALL_H, LOUNGE.y, LOUNGE.w * LS, loungeImg.naturalHeight * s);
    }
    
    
    drawMeetingTable();
    drawMeetingTopic();   

    
    
    var deskIds = activeDeskIds();   
    function drawSlotDesk(i) {
      var g = SLOT_GEOM[i];
      if (!g) return;
      var d = g.desk;
      if (d.v) {   
        var zimg = deskImgs[0];
        if (zimg.complete && zimg.naturalWidth) {
          ctx.save();
          ctx.translate(d.x + ZZ_W / 2, d.y + ZZ_H / 2);
          ctx.rotate(Math.PI / 2);
          ctx.drawImage(zimg, -DW / 2, -DH / 2, DW, DH);
          ctx.restore();
        }
      } else {
        var img = deskImgs[2];
        if (d.f && img.complete && img.naturalWidth) {
          ctx.save();
          ctx.translate(d.x + DW / 2, d.y + DH / 2);
          ctx.rotate(Math.PI);
          ctx.drawImage(img, -DW / 2, -DH / 2, DW, DH);
          ctx.restore();
        } else {
          drawImgFit(img, d.x, d.y, DW, DH);
        }
      }
    }
    if (deskIds === null) {
      for (var si = 0; si < SLOT_CAP; si++) drawSlotDesk(si);   
    } else {
      deskIds.forEach(drawSlotDesk);   
    }

    computeSeats();   
    computeMeetingSeats();   
    
    
    
    memberList().forEach(function (id) {
      var info = memberInfo(id);
      if (!info) return;
      var pos = memberPos(id);
      if (!pos) return;
      var av = avatars[id];
      var avR = 24;                            
      
      ensureAnim(id, { x: pos.ax, y: pos.ay });
      var a = anims[id];
      if (pos.ax !== a.target.x || pos.ay !== a.target.y) planAnim(id, { x: pos.ax, y: pos.ay });
      tickAnim(id, now);
      var ax = a.cur.x, ay = a.cur.y;          
      if (a.moving) ay += Math.sin(now / 70) * 2;   
      ctx.save();
      ctx.beginPath(); ctx.arc(ax, ay, avR, 0, Math.PI * 2); ctx.clip();
      if (av) ctx.drawImage(av, ax - avR, ay - avR, avR * 2, avR * 2);
      else drawAvatarPlaceholder(ctx, ax, ay, avR, id, info);   
      ctx.restore();
      
      
      var st = memberState(id);
      var stColor = stateColor(st);
      var breath = (st === 'working');
      var pulse = 0.5 + 0.5 * Math.sin(now / 400);
      var headY = ay - avR - 5;                
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      var bubbleBg = dark ? hexA(P.card, 0.92) : hexA(P.card, 0.94);
      var bubbleBorder = P.border;
      var nameColor = P.fg;
      var roleColor = P.muted;
      
      ctx.font = '12px sans-serif';
      var nw = ctx.measureText(displayName(info.name)).width;
      ctx.font = '10px sans-serif';
      var rw = ctx.measureText(displayRole(info.role)).width;
      var dotD = 12, gap = 5, padX = 8;
      var textW = Math.max(nw, rw);
      var bw = padX * 2 + dotD + gap + textW;
      var bh = 32;
      var bx = ax - bw / 2;
      if (bx + bw > CW - 2) bx = CW - bw - 2;   
      var by = headY - 6 - bh;
      roundRect(bx, by, bw, bh, 7);
      ctx.fillStyle = bubbleBg; ctx.fill();
      ctx.strokeStyle = bubbleBorder; ctx.lineWidth = 1; ctx.stroke();
      
      var dotX = bx + padX + dotD / 2;
      var dotY = by + 10;
      ctx.beginPath(); ctx.arc(dotX, dotY, breath ? 4 + pulse * 2 : 4, 0, Math.PI * 2);
      ctx.fillStyle = stColor;
      
      
      if (breath || st === 'idle') ctx.globalAlpha = 0.6 + pulse * 0.4;
      ctx.fill(); ctx.globalAlpha = 1;
      
      if (st === 'suspended') {
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('!', dotX, dotY + 0.5);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      }
      
      var textX = bx + padX + dotD + gap;
      ctx.textAlign = 'left';
      ctx.fillStyle = nameColor; ctx.font = '12px sans-serif';
      ctx.fillText(displayName(info.name), textX, by + 14);
      ctx.fillStyle = roleColor; ctx.font = '10px sans-serif';
      ctx.fillText(displayRole(info.role), textX, by + 27);
    });

    requestAnimationFrame(draw);
  }

    return {
      readPalette: readPalette, draw: draw,
      avatars: avatars, failedAvatars: failedAvatars,
      stateDetailText: stateDetailText, memberByDisplayName: memberByDisplayName,
      ensureRoster: ensureRoster, memberList: memberList
    };
  };
})();
