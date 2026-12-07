// 행성 — 태양은 당긴다. 행성은 앞으로 나아가려 한다. 그 둘이 맞서는 동안 행성은 돈다.
// 행성마다 두 팔이 반대로 뻗는다.
//  · 태양 쪽 팔 = 태양이 당기는 힘
//  · 바깥쪽 팔 = 앞으로 나아가려다 궤도 밖으로 밀려나는 힘
// 두 팔이 같으면 원을 그리며 돈다. 당기는 팔이 길면 안으로 끌려 들어가고, 미는 팔이 길면 바깥으로 밀려난다.
//
// 행성 둘
//  · 내 행성(큰 원)       : 내가 밀당에 끼어들 수 있다
//  · 다른 행성(작은 원)   : 내가 통제할 수 없다. 내가 무엇을 하든 자기 궤도를 돈다
//
// 인터랙션
//  · 마우스 누르고 있기   : 당기기 — 태양이 내 행성을 더 세게 당긴다 → 안으로 끌려 들어간다
//  · 스페이스 누르고 있기 : 밀기 — 내 행성을 나아가는 쪽으로 민다 → 빨라지며 바깥으로 벌어진다
//  · 떼면 원래 힘으로 돌아오고, 붙은 속도만큼 반대로 흔들리다 천천히 원래 궤도로 돌아온다

let sun, GM, R0, pullMul = 1, pushAmt = 0;
let mine, other;

class Planet {
  constructor(r, speedScale, size, ink, controllable) {
    this.pos = createVector(sun.x + r, sun.y);
    this.vel = createVector(0, -circularSpeed(r) * speedScale);
    this.size = size; this.ink = ink; this.controllable = controllable;
    this.home = r;                       // 밀당이 끝나면 돌아갈 궤도
    this.force = createVector(0, 0);
  }
  update() {
    let mul = this.controllable ? pullMul : 1;   // 통제할 수 없는 행성은 내 손길과 무관
    let steps = constrain(ceil(this.vel.mag() * 3), 4, 40);
    let edge = min(width, height) * 0.42;
    for (let k = 0; k < steps; k++) {
      let d = p5.Vector.sub(sun, this.pos);
      let r = max(d.mag(), 1);
      this.force = d.copy().setMag(pullAt(r) * mul);
      this.vel.add(p5.Vector.mult(this.force, 1 / steps));
      // 화면 끝 가까이 가면 바깥으로 나가는 속도를 부드럽게 꺾어 되돌린다
      if (r > edge) {
        let out = d.copy().mult(-1 / r);
        let vr = this.vel.dot(out);
        if (vr > 0) this.vel.sub(p5.Vector.mult(out, vr * 0.08 / steps * (r - edge) / 20));
        this.vel.add(p5.Vector.mult(out, -(r - edge) * 0.0015 / steps)); // 바깥에선 안쪽으로 살짝 되밀기
      }
      // 내 행성만: 밀당이 끝나면 천천히 원래 궤도(home)로 돌아오려는 성질
      if (this.controllable) {
        let back = constrain((this.home - r) / this.home, -0.5, 0.5);   // 바깥이면 조금 느리게 → 안으로
        let vc = circularSpeed(max(r, R0 * 0.3)) * (1 + 0.25 * back);
        let tangent = createVector(-d.y, d.x).normalize();
        if (tangent.dot(this.vel) < 0) tangent.mult(-1);
        this.vel.lerp(tangent.mult(vc), (pushAmt > 0.05 || pullMul > 1.05 ? 0.0015 : 0.004) / steps);
      }
      // 밀기: 내 행성을 나아가는 방향으로 민다 (속도가 붙으며 바깥으로 벌어진다)
      if (this.controllable && pushAmt > 0.001) {
        let ahead = this.vel.copy().normalize();
        let room = constrain((edge - r) / (edge * 0.25), 0, 1);   // 화면 끝에 가까울수록 덜 밀린다
        this.vel.add(ahead.mult(pushAmt * 0.012 * room / steps));
      }
      this.vel.limit(circularSpeed(R0) * 3.2);
      this.pos.add(p5.Vector.mult(this.vel, 1 / steps));
    }
  }
  draw() {
    let d = p5.Vector.sub(sun, this.pos);
    let r = max(d.mag(), 1);
    let u = d.copy().mult(1 / r);                       // 태양 쪽 방향
    // 당기는 힘(태양 쪽)과 미는 힘(바깥쪽: 앞으로 나아가려다 궤도 밖으로 밀려나는 힘)
    let vr = this.vel.dot(u);
    let vt2 = max(this.vel.magSq() - vr * vr, 0);       // 궤도를 따라 도는 속도²
    let pull = this.force.mag();
    let push = vt2 / r;
    let unit = 42 / pullAt(R0);                          // 평소 원 궤도일 때 두 팔 모두 42px
    let Lin = min(pull * unit, 170), Lout = min(push * unit, 170);

    // 태양과 이어주는 옅은 끈
    stroke(255, 22 * this.ink); strokeWeight(1);
    line(sun.x, sun.y, this.pos.x, this.pos.y);
    // 당기는 팔 (태양 쪽) / 미는 팔 (바깥쪽). 길이 = 힘의 세기. 긴 쪽이 이긴다
    strokeWeight(1.6);
    stroke(255, 220 * this.ink);
    line(this.pos.x, this.pos.y, this.pos.x + u.x * Lin, this.pos.y + u.y * Lin);
    stroke(255, 220 * this.ink);
    line(this.pos.x, this.pos.y, this.pos.x - u.x * Lout, this.pos.y - u.y * Lout);
    // 팔 끝의 작은 점
    noStroke(); fill(255, 220 * this.ink);
    circle(this.pos.x + u.x * Lin, this.pos.y + u.y * Lin, 3);
    circle(this.pos.x - u.x * Lout, this.pos.y - u.y * Lout, 3);
    // 행성
    stroke(240, 255 * this.ink); strokeWeight(1.4); fill(20);
    circle(this.pos.x, this.pos.y, this.size);
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  init();
}

function init() {
  sun = createVector(width / 2, height / 2);
  R0 = min(width, height) * 0.3;
  GM = 2.2 * 2.2 * R0;
  mine = new Planet(R0, 1, 12, 1, true);
  // 다른 행성: 안쪽에서, 원보다 살짝 느리게 출발해 찌그러진 타원으로 돈다
  other = new Planet(R0 * 0.55, 0.88, 8, 0.6, false);
  other.pos = p5.Vector.add(sun, createVector(-R0 * 0.55, 0));
  other.vel.mult(-1);
}

// 태양이 당기는 힘 (태양 가까이선 끝없이 커지지 않게 부드럽게)
function pullAt(r) { let soft = sq(R0 * 0.18); return GM * r / pow(r * r + soft, 1.5); }
// 그 거리에서 원을 그리며 돌 수 있는 속도: 당기는 힘과 나아가는 힘이 딱 맞서는 속도
function circularSpeed(r) { return sqrt(pullAt(r) * r); }

function draw() {
  background(20);
  // 누르는 동안 태양이 서서히 더 세게 당기고, 떼면 서서히 원래대로 (내 행성에만)
  pullMul = lerp(pullMul, mouseIsPressed ? 2.2 : 1, 0.03);
  // 스페이스를 누르는 동안 서서히 더 세게 밀고, 떼면 서서히 멈춘다 (내 행성에만)
  pushAmt = lerp(pushAmt, keyIsDown(32) ? 1 : 0, 0.05);

  other.update();
  mine.update();
  other.draw();
  mine.draw();

  noStroke(); fill(240);
  circle(sun.x, sun.y, 10 + (pullMul - 1) * 3);
}

// 창 크기가 바뀌어도 처음부터 다시 시작하지 않고 이어간다
function keyPressed() { if (key === ' ') return false; } // 스페이스로 페이지가 스크롤되지 않게

function windowResized() {
  let ow = width, oh = height;
  resizeCanvas(windowWidth, windowHeight);
  if (ow === width && oh === height) return;
  let s = min(width, height) / min(ow, oh);
  let oldSun = sun.copy();
  sun = createVector(width / 2, height / 2);
  for (let p of [mine, other]) {
    p.pos = p5.Vector.add(sun, p5.Vector.sub(p.pos, oldSun).mult(s));
    p.vel.mult(sqrt(s));
  }
  R0 *= s; GM *= s;
}
